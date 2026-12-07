'use strict';

const { Actor } = require('apify');
const {
  normalizeUrl,
  parseRobotsTxt,
  extractHtmlSignals,
  scoreAndRecommend,
  buildLlmsTxtDraft
} = require('./auditor');

async function fetchText(url, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'AISearchReadinessAuditor/1.0 (+https://apify.com)' }
    });
    const text = res.ok ? await res.text() : '';
    return { ok: res.ok, status: res.status, text: text.slice(0, 250000) };
  } catch (err) {
    return { ok: false, status: 0, text: '', error: err && err.message ? err.message : String(err) };
  } finally {
    clearTimeout(timer);
  }
}

Actor.main(async () => {
  const input = (await Actor.getInput()) || {};
  const urls = Array.isArray(input.urls) ? input.urls : [];
  const generateLlmsTxt = input.generateLlmsTxt !== false;
  const timeoutMs = Math.max(2000, Math.min(15000, Number(input.timeoutMs) || 8000));

  for (const rawUrl of urls) {
    let parsed;
    try {
      parsed = normalizeUrl(rawUrl);
    } catch (err) {
      await Actor.pushData({ url: String(rawUrl), error: err.message, score: 0, grade: 'F' });
      continue;
    }

    const origin = parsed.origin;
    const [pageRes, robotsRes, llmsRes, llmsFullRes, agentRes, x402Res] = await Promise.all([
      fetchText(parsed.href, timeoutMs),
      fetchText(origin + '/robots.txt', timeoutMs),
      fetchText(origin + '/llms.txt', timeoutMs),
      fetchText(origin + '/llms-full.txt', timeoutMs),
      fetchText(origin + '/.well-known/agent.json', timeoutMs),
      fetchText(origin + '/.well-known/x402.json', timeoutMs)
    ]);

    const signals = extractHtmlSignals(pageRes.text);
    const robots = parseRobotsTxt(robotsRes.text);
    const discovery = {
      hasRobotsTxt: robotsRes.ok,
      hasLlmsTxt: llmsRes.ok && llmsRes.text.trim().length > 10,
      hasLlmsFullTxt: llmsFullRes.ok && llmsFullRes.text.trim().length > 10,
      hasAgentJson: agentRes.ok && agentRes.text.trim().startsWith('{'),
      hasX402Json: x402Res.ok && x402Res.text.trim().startsWith('{')
    };

    const evalRes = scoreAndRecommend(signals, robots, discovery);
    const record = {
      url: parsed.href,
      httpStatus: pageRes.status,
      auditedAt: new Date().toISOString(),
      score: evalRes.score,
      grade: evalRes.grade,
      title: signals.title,
      description: signals.description,
      canonical: signals.canonical,
      hasOpenGraph: signals.hasOg,
      schemaTypes: signals.schemaTypes,
      aiCrawlersAllowed: robots.allowedCount,
      aiCrawlersTotal: robots.totalBots,
      blockedAiCrawlers: robots.blockedBots,
      aiCrawlerMatrix: robots.botStatus,
      discovery,
      recommendations: evalRes.recommendations,
      generatedLlmsTxtDraft: generateLlmsTxt ? buildLlmsTxtDraft(parsed.href, signals) : undefined
    };

    await Actor.pushData(record);
    try {
      await Actor.charge({ eventName: 'url-audited', count: 1 });
    } catch (_) {
      // Local runs without PPE billing context safely ignore charge errors
    }
  }
});
