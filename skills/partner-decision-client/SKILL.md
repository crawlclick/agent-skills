---
name: partner-decision-client
description: Add CrawlClick sponsored placements to a chat app, agent search API or data/RAG API through the partner decision API - POST /v1/decide, show the disclosure, then confirm with an Ed25519-signed receipt to /v1/decide/receipts. Use when wiring decide/render/confirm, generating or rotating receipt keys, handling decide or receipt status codes, rendering a placement in chat, HTML or API output, or reviewing a partner integration for disclosure compliance.
---

# Partner decision client (decide → show → confirm)

**Status: Coming.** The decision service is built and tested but not yet open to partners. No
partner account, key or base URL exists yet; CrawlClick issues a `ccp_…` key and the base URL when
it opens (apply at <https://www.crawlclick.com/request-access/>). You can build and test now; say
so plainly rather than implying it is live.

## Configuration (server-side only)

`CRAWLCLICK_DECISION_URL`, `CRAWLCLICK_PARTNER_KEY` (`ccp_…`, scopes `decide` + `receipts`),
`CRAWLCLICK_RECEIPT_KEY` (Ed25519 32-byte seed, unpadded base64url),
`CRAWLCLICK_RECEIPT_KEY_ID`. Read them from the environment or a secret store, never literals,
never logged. The service sends no CORS headers: **never put a key in browser or app code.** For
mobile apps use `crawlclick-ios` / `crawlclick-android` / `crawlclick-flutter`, which talk only to
your own backend; your backend holds the keys.

Libraries: `@crawlclick/sdk` (<https://github.com/crawlclick/crawlclick-js>) or `crawlclick` for
Python (<https://github.com/crawlclick/crawlclick-python>) — check their README for exact names
(`PartnerClient.fromEnv()`, `decide`, `render`, `confirm`). Or copy the reference client:
<https://docs.crawlclick.com/partners/reference-client/>.

## 1. Decide — in the answer path, never blocking it

`POST {CRAWLCLICK_DECISION_URL}/v1/decide`, `Authorization: Bearer ccp_…`, JSON, every field
optional: `query` (cut to 500 chars), `topics` (first 30, trimmed, lower-cased, entries > 60
chars dropped), `url` (your reference to where the answer appears, cut to 2048), `safe` (default
`true`; send `false` for non-brand-safe conversations). `channel`, `consumer`, `tier` are ignored.

- Use a short client timeout (the reference client uses 400 ms). On timeout, error or any
  non-`200`, show the answer **without** a placement. **Never retry `/v1/decide`.**
- `200 {"filled": false}` (optionally `"reason": "daily_fill_cap"`) is normal. Don't retry it.
- A fill has `decision_id` (opaque `ccx1.…`; store exactly), `expires_at` (Unix s, +900 s),
  `disclosure {format: "inline_prefix", label: "Sponsored", passage, advertiser}`,
  `campaign_id`, `creative_id`, `landing_url`, `marker`, and `price_micros` (integer
  micro-dollars — the advertiser's price, not your earnings; never use floats).
- Refusals: `401 invalid_key`, `429 rate_limited`, `400 bad_request`. Body ≤ 65,536 bytes with a
  `Content-Length` (no chunked bodies).

## 2. Show — disclosure is a condition of payment

- Show `disclosure.passage` **verbatim**, as its own paragraph after your answer; or show the claim
  (passage minus `Sponsored: `) with `label` and `advertiser` visibly attached in the same block.
- Never present it as your own recommendation. Never put it in an LLM prompt, never summarise,
  translate or shorten it — append it after the model finishes.
- In HTML escape all three fields as text; link only to `landing_url` with `rel="sponsored"`.
- In API/agent output return it as a separate, marked `sponsored` entry with the passage text
  unchanged — never mixed into ranked results.

## 3. Confirm — only what was actually shown

`POST /v1/decide/receipts`, body `{"decision_id", "key_id", "signature"}`. Signature: Ed25519
(RFC 8032, no pre-hash) over the UTF-8 bytes `crawlclick-receipt-v1` + `\n` + `decision_id`, no
trailing newline, encoded unpadded base64url (86 chars). Test vector — seed of 32 zero bytes
(`AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA`, never a real key), public key
`O2onvM62pC1io6jQKm8Nc2UyFXcd4kOmOsBIoYtZ2ik`, decision_id
`ccx1.test-vector-claims.test-vector-tag` → signature
`E2zAaiduYv_g3SUEJo_YIzHCI5qB9KRyr4-ayEgUSQ5f6408mX9oat3g0kvCu64dxYWwsfocnwZMe59tgOObBQ`.

| Answer | Meaning | Retry? |
|---|---|---|
| `202 {"recorded": true}` | billable serve | final |
| `200 {"recorded": false, "duplicate": true}` | already confirmed | final |
| `202 {"recorded": false, "code": "budget_exhausted"}` | not billed, not your error | final |
| `503`, `429`, transport failure | | yes: same body, backoff, honour `Retry-After`, stop before `expires_at` |
| `400`, `401 invalid_key` / `bad_receipt_signature`, `403 not_your_decision`, `410 decision_expired` | | **never** |

Keep a serve log (decision_id, campaign, creative, time shown, each receipt attempt and answer);
it is what reconciliation compares against.

**Keys:** generate an Ed25519 pair, keep the seed secret, send CrawlClick the raw 32-byte public
key (unpadded base64url) and a key id (1–64 of `A-Za-z0-9._-`, globally unique — include your
name). Rotate by registering a new key, switching, then asking CrawlClick to revoke the old one.

## Never

Promise advertisers clicks or outcomes; quote prices, floors or revenue shares (link
<https://www.crawlclick.com/pricing/>); confirm a placement you dropped or showed without its
disclosure.

## Docs

<https://docs.crawlclick.com/partners/> · <https://docs.crawlclick.com/partners/decide/> ·
<https://docs.crawlclick.com/partners/disclosure/> · <https://docs.crawlclick.com/partners/receipts/> ·
<https://docs.crawlclick.com/partners/reference-client/> · <https://docs.crawlclick.com/reference/errors/>
