# AI Search & Agent-Readiness Auditor (GEO · llms.txt · AI Bots · Schema · MCP)

Audit any website in milliseconds for **AI Search (ChatGPT, Perplexity, Claude, Gemini)** and **Autonomous AI Agent** readiness — without browsers or proxies.

## What This Actor Audits (Per URL)
1. **10 Major AI Crawlers (`robots.txt`):** `GPTBot`, `OAI-SearchBot`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`, `CCBot`, `Bytespider`, `Applebot-Extended`, `Amazonbot`, `Meta-ExternalAgent`.
2. **AI & Agent Discovery Files:** `/llms.txt`, `/llms-full.txt`, `/.well-known/agent.json`, `/.well-known/x402.json`.
3. **Structured Data & SEO Signals:** Schema.org JSON-LD `@type` extraction (`Organization`, `Product`, `SoftwareApplication`, `FAQPage`, `Article`, etc.), `<title>`, `<meta name="description">`, `<link rel="canonical">`, and OpenGraph tags.
4. **0–100 GEO Score + Actionable Fix Checklist + Auto-Generated `llms.txt` Draft:** Ready to paste into your site root or feed directly into Clay, n8n, Make, or MCP AI agent pipelines.

## Example Input
```json
{
  "urls": [
    "https://ontechnologyco.github.io/figma-agentspec-pro/",
    "https://ontechnologyco.github.io/soltail-radar/"
  ],
  "generateLlmsTxt": true,
  "timeoutMs": 8000
}
```

## Example Output Item
```json
{
  "url": "https://ontechnologyco.github.io/figma-agentspec-pro/",
  "httpStatus": 200,
  "score": 90,
  "grade": "A",
  "schemaTypes": ["SoftwareApplication"],
  "aiCrawlersAllowed": 10,
  "aiCrawlersTotal": 10,
  "blockedAiCrawlers": [],
  "discovery": {
    "hasRobotsTxt": true,
    "hasLlmsTxt": true,
    "hasLlmsFullTxt": false,
    "hasAgentJson": false,
    "hasX402Json": false
  },
  "recommendations": [
    "Optional: Add /.well-known/agent.json or /.well-known/x402.json for autonomous AI agent discovery."
  ],
  "generatedLlmsTxtDraft": "# AgentSpec Pro ..."
}
```

## Use Cases
- **SEO & GEO Agencies:** Batch-audit 500+ prospect websites in seconds and attach the auto-generated `llms.txt` draft to outreach reports.
- **MCP AI Agents (Claude / Cursor / LangChain):** Connect via Apify MCP Server to check whether a target domain allows AI crawlers and exposes structured schema before indexing.
- **Security:** Built-in SSRF protection blocks `localhost`, loopback, link-local, and private RFC1918 IP ranges.

## Pricing (Pay-Per-Event)
- **$0.01 per audited URL (`url-audited`)** — ultra-low compute footprint (pure HTTP fetch, zero headless browser overhead).
