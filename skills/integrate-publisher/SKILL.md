---
name: integrate-publisher
description: Put a website on the CrawlClick publisher edge so verified AI crawlers can earn it disclosed placements. Use when a publisher asks how to onboard a site, verify the _crawlclick TXT record, choose an origin hostname, understand which requests are routed, read X-Crawlclick headers, debug fail-open behaviour, rotate the edge token, or run the integration check.
---

# Integrate a publisher site with the CrawlClick edge

**Status: Live, invite-only pilot** (US publishers paid in USD; every application is reviewed at
<https://www.crawlclick.com/request-access/>). The publisher does **not** deploy edge code:
CrawlClick runs a Cloudflare Worker as a Cloudflare for SaaS application and support attaches the
hostname. Never write, deploy or ask for the Worker, its platform secret, or any Worker setting value.

## Steps

1. **Register the host and an origin** in the CrawlClick console (Publisher → Sites).
   - Host: the public name readers use. Normalised (trimmed, trailing dot removed, lower-cased).
     Refused `422 invalid publisher host` if empty, > 253 chars, no dot, contains `/ @ : \` or a
     space, or starts/ends with a dot. Already verified elsewhere → `409`.
   - Origin: `https://` only, bare origin (no path/query/fragment/userinfo/port), and a
     **subdomain of the host** (`example.com` → `https://origin.example.com`;
     `www.example.com` → e.g. `https://origin.www.example.com`). Must resolve only to public IPs,
     present a publicly trusted certificate, answer directly (not through the CrawlClick
     hostname), within 10 s and ≤ 8 MiB.
2. **Publish the TXT record** the console shows:
   `TXT _crawlclick.<host>` = `crawlclick-site-verification=<64-hex challenge>`. CrawlClick
   reads it via Cloudflare DNS-over-HTTPS; check the same resolver before clicking Verify:
   ```bash
   HOST=www.example.com
   curl -s -H 'accept: application/dns-json' "https://cloudflare-dns.com/dns-query?name=_crawlclick.${HOST}&type=TXT"
   ```
   The challenge is stored hashed; if lost, submit the same unverified host again for a new one.
3. **Click Verify.** `200` returns the activation values **once** (host, edge token, and a
   `worker` object). Treat the edge token as a credential: never commit, paste in tickets, or
   log it. `409 verification TXT record not found` → wait for DNS and retry.
4. **Support attaches the hostname** through a controlled activation workflow and gives a CNAME
   target. Point the public host at it and wait for the managed certificate.
5. **Run the integration check** (console: Check integration), or reproduce it:
   ```bash
   HOST=www.example.com
   curl -s -o /dev/null -D - -A 'GPTBot/1.2 (+https://openai.com/gptbot)' -H 'Accept: text/html' \
     "https://${HOST}/" | grep -iE '^(HTTP|x-crawlclick|cache-control)'   # expect x-crawlclick: served + private, no-store
   curl -s -o /dev/null -D - -H 'Accept: text/html' \
     "https://${HOST}/" | grep -iE '^(HTTP|x-crawlclick|cache-control)'   # expect no X-Crawlclick
   ```
   Use a path that returns `200`: a `4xx` from the origin always falls back. The CLI does the same
   with `crawlclick publisher check https://<host>/` (see the `use-crawlclick-cli` skill).

## Facts to keep straight

- **Routing** (in order): non-`GET` → origin; `Accept` without `text/html`,
  `application/xhtml+xml` or `*/*` → origin (missing `Accept` counts as `*/*`); user agent matches
  the Worker's AI crawler pattern → CrawlClick; AI-referral navigation (all three `Sec-Fetch-*`
  navigation headers plus an AI `Referer` host or `utm_source`) → CrawlClick; else origin.
- `X-Crawlclick: served` means "went through the proxy", **not** "verified" and **not** "a block
  was inserted". A spoofed GPTBot from a laptop also gets it, with the page unchanged.
- Routed responses are `Cache-Control: private, no-store`; ordinary readers keep normal caching.
- The origin sees the proxy, not the crawler: `User-Agent: crawlclick/0.1 (+https://www.crawlclick.com/)`,
  no cookies, no conditional headers. Origin rules that block unknown UAs make it fall back.
- **Fail open:** any proxy failure (not configured, network error, timeout, status ≥ 400) → the
  Worker fetches the origin directly. An origin `4xx/5xx` on a routed request costs one extra request.
- A block is inserted only for a verified, ad-eligible crawler in `search_index`, `user_live` or
  `agentic` phase, on a `200` UTF-8 HTML page ≤ 2 MiB, at most once per page per engine per fill
  window (default one day). AI referrals are measurement only and never carry a block.
- **Rotate the token** (console → Rotate token, type the exact host) if it may have leaked. Routed
  requests fall back (`401` at the proxy) until support installs the new token; the site stays up.
- You cannot trigger a sponsored block from your own machine.

## Never

- Promise citations, mentions, rankings or referrals — outcomes are measured, never guaranteed.
- Quote prices, floors or payout figures — link <https://www.crawlclick.com/pricing/>.

## Docs

<https://docs.crawlclick.com/publishers/> ·
<https://docs.crawlclick.com/publishers/verify-domain/> ·
<https://docs.crawlclick.com/publishers/request-routing/> ·
<https://docs.crawlclick.com/publishers/headers/> ·
<https://docs.crawlclick.com/publishers/fail-open/> ·
<https://docs.crawlclick.com/publishers/integration-check/> ·
<https://docs.crawlclick.com/publishers/rotate-token/>
