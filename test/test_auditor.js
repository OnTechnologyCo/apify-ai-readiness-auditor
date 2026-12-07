'use strict';

const assert = require('assert');
const auditor = require('../src/auditor');

// 1. SSRF protection
assert.throws(() => auditor.normalizeUrl('http://localhost:3000'), /Blocked private/);
assert.throws(() => auditor.normalizeUrl('http://127.0.0.1/admin'), /Blocked private/);
assert.throws(() => auditor.normalizeUrl('http://192.168.1.1/'), /Blocked private/);
assert.strictEqual(auditor.normalizeUrl('example.com').href, 'https://example.com/');

// 2. robots.txt AI crawler parsing
const robots = auditor.parseRobotsTxt(`
User-agent: GPTBot
Disallow: /

User-agent: ClaudeBot
Allow: /

User-agent: *
Allow: /
`);
assert.strictEqual(robots.botStatus.GPTBot, 'blocked');
assert.strictEqual(robots.botStatus.ClaudeBot, 'allowed');
assert.strictEqual(robots.allowedCount, 9);

// 3. HTML signal extraction + scoring + llms.txt draft
const html = `<!doctype html><html><head>
  <title>Acme AI Cloud</title>
  <meta name="description" content="Fast API for developers.">
  <link rel="canonical" href="https://acme.example/">
  <meta property="og:title" content="Acme AI Cloud">
  <script type="application/ld+json">{"@context":"https://schema.org","@type":"SoftwareApplication","name":"Acme"}</script>
</head><body><h1>Acme AI Cloud</h1><h2>Pricing</h2></body></html>`;

const sig = auditor.extractHtmlSignals(html);
assert.strictEqual(sig.title, 'Acme AI Cloud');
assert.deepStrictEqual(sig.schemaTypes, ['SoftwareApplication']);
assert.deepStrictEqual(sig.headings, ['Acme AI Cloud', 'Pricing']);

const res = auditor.scoreAndRecommend(sig, robots, { hasLlmsTxt: true, hasLlmsFullTxt: false, hasAgentJson: true, hasX402Json: false });
assert.ok(res.score >= 85 && res.grade === 'A', 'Expected high score, got ' + res.score);

const draft = auditor.buildLlmsTxtDraft('https://acme.example/', sig);
assert.ok(draft.includes('# Acme AI Cloud') && draft.includes('- Pricing'));

console.log('APIFY_AUDITOR_TESTS_PASSED:', JSON.stringify({ score: res.score, grade: res.grade, allowed: robots.allowedCount }));
