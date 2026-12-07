'use strict';

const AI_BOTS = [
  'GPTBot',
  'OAI-SearchBot',
  'ClaudeBot',
  'PerplexityBot',
  'Google-Extended',
  'CCBot',
  'Bytespider',
  'Applebot-Extended',
  'Amazonbot',
  'Meta-ExternalAgent'
];

function isPrivateHost(hostname) {
  const h = String(hostname || '').toLowerCase().replace(/^\[|\]$/g, '');
  if (!h || h === 'localhost' || h.endsWith('.local') || h.endsWith('.internal')) return true;
  if (h === '::1' || h.startsWith('fe80:') || h.startsWith('fc') || h.startsWith('fd')) return true;
  const m = h.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (m) {
    const a = Number(m[1]), b = Number(m[2]);
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 192 && b === 168) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
  }
  return false;
}

function normalizeUrl(rawUrl) {
  const s = String(rawUrl || '').trim();
  const withProto = /^https?:\/\//i.test(s) ? s : 'https://' + s;
  const u = new URL(withProto);
  if (u.protocol !== 'http:' && u.protocol !== 'https:') {
    throw new Error('Unsupported protocol: ' + u.protocol);
  }
  if (isPrivateHost(u.hostname)) {
    throw new Error('Blocked private/local host: ' + u.hostname);
  }
  return u;
}

function parseRobotsTxt(robotsText) {
  const lines = String(robotsText || '').split(/\r?\n/);
  const rules = {};
  let currentAgents = [];
  for (const raw of lines) {
    const line = raw.replace(/#.*$/, '').trim();
    if (!line) continue;
    const idx = line.indexOf(':');
    if (idx < 0) continue;
    const key = line.slice(0, idx).trim().toLowerCase();
    const val = line.slice(idx + 1).trim();
    if (key === 'user-agent') {
      const agent = val.toLowerCase();
      currentAgents = [agent];
      if (!rules[agent]) rules[agent] = { allow: [], disallow: [] };
    } else if ((key === 'disallow' || key === 'allow') && currentAgents.length) {
      for (const a of currentAgents) {
        if (!rules[a]) rules[a] = { allow: [], disallow: [] };
        rules[a][key].push(val);
      }
    }
  }

  const botStatus = {};
  const wildcard = rules['*'] || { allow: [], disallow: [] };
  for (const bot of AI_BOTS) {
    const specific = rules[bot.toLowerCase()];
    const active = specific || wildcard;
    const blockedRoot = active.disallow.some((d) => d === '/' || d === '/*') && !active.allow.some((a) => a === '/');
    botStatus[bot] = blockedRoot ? 'blocked' : 'allowed';
  }
  const allowedCount = Object.values(botStatus).filter((v) => v === 'allowed').length;
  const blockedBots = Object.keys(botStatus).filter((k) => botStatus[k] === 'blocked');
  return { botStatus, allowedCount, totalBots: AI_BOTS.length, blockedBots };
}

function extractHtmlSignals(html) {
  const text = String(html || '');
  const titleM = text.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleM ? titleM[1].replace(/\s+/g, ' ').trim().slice(0, 140) : '';

  const descM = text.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i)
    || text.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i);
  const description = descM ? descM[1].replace(/\s+/g, ' ').trim().slice(0, 300) : '';

  const canonM = text.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i);
  const canonical = canonM ? canonM[1].trim() : '';

  const hasOg = /<meta[^>]+property=["']og:title["']/i.test(text);

  const schemaTypes = [];
  const ldRegex = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = ldRegex.exec(text)) !== null) {
    try {
      const parsed = JSON.parse(m[1].trim());
      const items = Array.isArray(parsed) ? parsed : (parsed['@graph'] ? parsed['@graph'] : [parsed]);
      for (const it of items) {
        if (it && it['@type']) {
          const types = Array.isArray(it['@type']) ? it['@type'] : [it['@type']];
          for (const t of types) schemaTypes.push(String(t));
        }
      }
    } catch (_) {
      schemaTypes.push('INVALID_JSON_LD');
    }
  }

  const headings = [];
  const hRegex = /<h[12][^>]*>([\s\S]*?)<\/h[12]>/gi;
  while ((m = hRegex.exec(text)) !== null && headings.length < 8) {
    const clean = m[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (clean) headings.push(clean.slice(0, 100));
  }

  return { title, description, canonical, hasOg, schemaTypes: [...new Set(schemaTypes)], headings };
}

function scoreAndRecommend(signals, robots, discovery) {
  let score = 0;
  const recommendations = [];

  if (signals.title) score += 10; else recommendations.push('Add a descriptive <title> tag.');
  if (signals.description) score += 10; else recommendations.push('Add a <meta name="description"> summary.');
  if (signals.canonical) score += 8; else recommendations.push('Add a <link rel="canonical"> URL.');
  if (signals.hasOg) score += 7; else recommendations.push('Add OpenGraph (og:title, og:description) metadata.');

  const validSchemas = signals.schemaTypes.filter((t) => t !== 'INVALID_JSON_LD');
  if (validSchemas.length > 0) {
    score += Math.min(20, 12 + validSchemas.length * 4);
  } else {
    recommendations.push('Add Schema.org JSON-LD (Organization, Product, SoftwareApplication, or FAQPage).');
  }

  const botScore = Math.round((robots.allowedCount / robots.totalBots) * 20);
  score += botScore;
  if (robots.blockedBots.length > 0) {
    recommendations.push('Unblock AI search crawlers in robots.txt: ' + robots.blockedBots.join(', '));
  }

  if (discovery.hasLlmsTxt) score += 15; else recommendations.push('Publish /llms.txt at site root to guide ChatGPT, Claude, and Perplexity.');
  if (discovery.hasLlmsFullTxt) score += 4;
  if (discovery.hasAgentJson || discovery.hasX402Json) score += 6;
  else recommendations.push('Optional: Add /.well-known/agent.json or /.well-known/x402.json for autonomous AI agent discovery.');

  score = Math.max(0, Math.min(100, score));
  const grade = score >= 85 ? 'A' : (score >= 70 ? 'B' : (score >= 50 ? 'C' : 'D'));
  return { score, grade, recommendations };
}

function buildLlmsTxtDraft(urlStr, signals) {
  const lines = [
    '# ' + (signals.title || urlStr),
    '',
    '> ' + (signals.description || 'Official web resource at ' + urlStr),
    '',
    '## Primary URL',
    '- ' + urlStr
  ];
  if (signals.headings.length) {
    lines.push('', '## Key Sections');
    for (const h of signals.headings) lines.push('- ' + h);
  }
  return lines.join('\n');
}

module.exports = {
  AI_BOTS,
  isPrivateHost,
  normalizeUrl,
  parseRobotsTxt,
  extractHtmlSignals,
  scoreAndRecommend,
  buildLlmsTxtDraft
};
