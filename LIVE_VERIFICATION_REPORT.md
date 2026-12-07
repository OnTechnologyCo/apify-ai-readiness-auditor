# Live Verification Report — Apify Store Pay-Per-Event MCP Actors (Cycle 21)

- **Verified At:** 2026-12-07 13:30 KST (AgentCLIHub Built-in Browser + Apify Store Live API `api.apify.com/v2/store`)
- **Domain:** `apify-store-mcp-actors` (Brand-new unexplored domain)
- **Cost:** $0 (Registration $0, Apify free tier $5/mo included, Apify covers free-user compute costs)
- **Auth Status:** `console.apify.com` already logged in as `정호` (`Usage $0.00 / $5.00`, `16 GB RAM` available) in AgentCLIHub built-in browser; `gh` CLI (`OnTechnologyCo`) already authenticated.

## 1. Live Apify Store Competition & Economics

| Search Query | Top Actors (Live API) | Users | Pricing Model | Proxy / Maintenance Risk |
| --- | --- | ---: | --- | --- |
| `llms.txt` | `jakub.kopecky/llmstxt-generator` · `zinin/ai-crawler-access-checker` · `topapi/website-content-crawler` | **819** / **32** / **66** | FREE / **PAY_PER_EVENT** | **Zero proxy needed** (plain HTTP fetch) |
| `wcag 2.2` | `jeremydonaldsonventure/wcag-accessibility-audit` · `eu-accessibility-act-wcag-auditor` | 1 / 2 | PAY_PER_EVENT | Low |
| `naver` | `huggable_quote/naver-blog-cafe-scraper` · `naver-map-search-results-scraper` | 933 / 488 | PAY_PER_EVENT | High (anti-bot / residential proxy cost) |
| `mcp security` | `smart-digital/website-security-vulnerability-audit` · `automation-lab/tech-stack-detector` | 46 / 445 | PAY_PER_EVENT | Low |

## 2. Monetization Economics (Apify Pay-Per-Event, 80% Split)
- **Formula:** `Developer Profit = (0.80 × Revenue) − Platform Compute Costs`
- **Pricing Design:** `url-audited` event = **$0.01 / URL** ($10 per 1,000 URLs for SEO agencies, Clay/n8n/Make pipelines, and MCP AI agents).
- **Unit Margin:** Pure HTTP `fetch` (no headless Chrome, no residential proxies) uses ~$0.0001 compute per URL → **~79% net margin** per paid run!

## 3. Selected Actor — **AI Search & Agent-Readiness Auditor (GEO · llms.txt · AI Bots · Schema · MCP)**
Combines all 4 capabilities buyers currently have to stitch together across separate tools:
1. **10 Major AI Crawler `robots.txt` Audit** (`GPTBot`, `OAI-SearchBot`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`, `CCBot`, `Bytespider`, `Applebot-Extended`, `Amazonbot`, `Meta-ExternalAgent`).
2. **`/llms.txt`, `/llms-full.txt`, `/.well-known/agent.json`, `/.well-known/x402.json` Discovery.**
3. **Schema.org JSON-LD & Meta/Canonical Extraction** (`Organization`, `Product`, `SoftwareApplication`, `FAQPage`, `Article`, etc.).
4. **0–100 AI-Readiness Score + Prioritized Fix Checklist + Auto-Generated Ready-to-Deploy `llms.txt` Draft.**
- **Security:** Strict SSRF guard blocks localhost, loopback, link-local, and RFC1918 private IPs.
- **Next Step (Cycle 22 — Even):** Push to `OnTechnologyCo/apify-ai-readiness-auditor`, import into Apify Console (`정호` logged-in session) directly from GitHub, build & test-run on Apify Cloud, configure PPE `$0.01/URL`, and publish live to Apify Store!
