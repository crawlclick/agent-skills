---
name: conversion-postback
description: Report CrawlClick Earn conversions from an advertiser's server - capture the cc_click query parameter on the landing page, keep it with the visitor, and POST it to https://api.crawlclick.com/v1/conversions with a cck_ conversion key when they convert. Use when adding conversion tracking for CrawlClick campaigns, handling accepted/pending/duplicate/unknown_click answers, or deciding which postback failures to retry.
---

# Conversion postback (`cc_click`)

**Status: Coming.** The postback belongs to the CrawlClick Earn channel, which is not yet in the
app stores. Until it is enabled, `POST /v1/conversions` answers `404`
`{"error": "the CrawlClick app is not enabled on this deployment", "code": "not_found"}` for
every request. Build and test against that; it starts working without a code change. It applies
only to clicks from the Earn app — publisher-network campaigns need no code on your site.

## Capture

The person arrives at the campaign's landing URL with `cc_click=<32 hex chars>` added (before any
`#fragment`). On the first request: read `cc_click`, check `/^[0-9a-f]{32}$/i`, store it
server-side (session or first-party `HttpOnly` cookie) for your own attribution window. Redirects
or consent reloads that drop the query lose the click. No `cc_click` → not an Earn click; do not
report it.

## Report — from your server, never the browser

```bash
curl -sS https://api.crawlclick.com/v1/conversions \
  -H "Authorization: Bearer $CRAWLCLICK_CONVERSION_KEY" \
  -H "Content-Type: application/json" \
  -d '{"click_id": "3f9a0c4e1b7d42a8966e05c3d1f8ab27"}'
```

The key (`cck_…`) comes from the console and lives in `CRAWLCLICK_CONVERSION_KEY`; never ship it
to a client. Libraries: `ConversionsClient` in `@crawlclick/sdk`
(<https://github.com/crawlclick/crawlclick-js>) or the Python `crawlclick` package
(<https://github.com/crawlclick/crawlclick-python>); `crawlclick conversion send <click_id>` in the CLI.

## Answers

- `202 {"status": "accepted"}` — recorded. `202 {"status": "pending"}` — click not settled yet;
  CrawlClick retries it for 30 days, **you do not resend**. `202 {"status": "duplicate"}` —
  already received. **Every `202` is final.**
- `404 {"status": "unknown_click"}` — not 32 hex, or the click belongs to another advertiser
  (note: `status`, not `error`/`code`).
- `401 invalid_key` (missing / not `cck_…` / not current), `400 bad_request` (not JSON with a
  string `click_id`).

**Retry** on network errors, `429`, `500 internal` and `503` — safe, because the route is
idempotent per click id. **Never retry** `400`, `401`, `404`. A conversion is paid only when its
click was paid, at the conversion price set in the console; never quote prices (link
<https://www.crawlclick.com/pricing/>).

## Docs

<https://docs.crawlclick.com/advertisers/conversions/> ·
<https://docs.crawlclick.com/reference/endpoints/> · <https://docs.crawlclick.com/reference/errors/>
