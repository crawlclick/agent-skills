---
name: verify-ai-crawler
description: Decide whether an HTTP request really came from an AI crawler or agent (GPTBot, ChatGPT-User, ClaudeBot, PerplexityBot, Googlebot, ChatGPT agent and others) using the CrawlClick crawler registry, vendor-published IP ranges, forward-confirmed reverse DNS and Web Bot Auth (RFC 9421) signatures. Use when writing bot rules, log analysis, WAF rules, or any code that must not trust a User-Agent string.
---

# Verify an AI crawler request

**Status: Live.** A `User-Agent` is a claim anyone can send. Identify with the registry, then
prove with vendor-published evidence. Code that does this: `@crawlclick/sdk`
(<https://github.com/crawlclick/crawlclick-js>), `crawlclick` for Python
(<https://github.com/crawlclick/crawlclick-python>), the `crawlclick verify …` CLI
(<https://github.com/crawlclick/crawlclick-cli>), or copy the reference code on the docs pages below.

## 1. Identify (a claim)

Registry: <https://docs.crawlclick.com/crawlers.json> (source repo
<https://github.com/crawlclick/crawler-registry>). Lower-case the whole `User-Agent`, walk
`agents` **in file order**, first entry with a `ua_match` token anywhere in the string wins. Never
sort first. If nothing matches and both `Signature` and `Signature-Input` are present, match the
`Signature-Agent` URL (case-insensitive, trailing slashes removed) against `signature_agent`.

## 2. Prove (strongest first; keep the highest confirmed tier)

| Tier | Rank | Verified |
|---|---|---|
| `none` / `ua_only` / `signature_present` | 0 / 1 / 2 | no |
| `ip_range` | 3 | yes |
| `rdns` | 4 | yes |
| `signature` | 5 | yes |

- **Published IP ranges** (`ip_range_source`): JSON `{"prefixes":[{"ipv4Prefix"|"ipv6Prefix": …}]}`.
  Amazon embeds the JSON in an HTML page with `&quot;` entities and lists host addresses (no `/`
  → `/32` or `/128`). Skip unreadable entries; malformed ≠ empty; never replace a good cached
  list with an empty or failed fetch; follow redirects; refresh hourly-to-daily, never on the
  request path. Use the **connecting address** (never client `X-Forwarded-For`), unmap
  `::ffff:a.b.c.d`. Only a non-empty list can refute.
- **Forward-confirmed reverse DNS** (`rdns_suffixes`): PTR → first name ending with a suffix
  (suffixes start with a dot, so `evilgooglebot.com` fails) → forward A/AAAA must include the
  address. No PTR / wrong suffix / forward mismatch refute; a DNS *error* is not evidence. Cache
  verdicts (~1 h). CrawlClick's production edge does not use rDNS; ranges and signatures suffice.
- **Web Bot Auth** (`key_directory`, `signature_agent`): keys from the JWK set at
  `/.well-known/http-message-signatures-directory` (`OKP`/`Ed25519`, 32-byte `x`, indexed by RFC
  7638 thumbprint and by `kid`). Verify the first `Signature-Input` member: `keyid` required
  (unknown key id = no evidence, not a refutation); `alg` absent or `ed25519`; must cover
  `@method`, `@authority`, `@path`; `created` and `expires` required, window ≤ 3600 s, `created`
  ≤ 60 s in the future, now ≤ `expires` + 60 s; 64-byte signature; supported components are
  `@method`, `@authority`, `@path` and header names only; the key's vendor must equal the claimed
  agent's vendor. Signature base: one `"name": value` line per component, then
  `"@signature-params": <params as sent>`, joined by `\n`, no trailing newline.

## 3. Combine

An **authoritative** failure (address outside a held non-empty list, a failed or out-of-window
signature by a held key, another vendor's key, malformed `Signature-Input`, an rDNS refutation)
means spoof suspected — it overrides any confirmation. Treat verified tiers as identity, everything
else as unverified, and serve a refuted request as any unverified client.

CrawlClick bills a placement only when the agent is `ad_eligible`, its phase is `search_index`,
`user_live` or `agentic`, its tier is verified, and nothing authoritative contradicted it.

## Docs

<https://docs.crawlclick.com/verification/> ·
<https://docs.crawlclick.com/verification/registry/> ·
<https://docs.crawlclick.com/verification/ip-ranges/> ·
<https://docs.crawlclick.com/verification/reverse-dns/> ·
<https://docs.crawlclick.com/verification/web-bot-auth/> ·
<https://docs.crawlclick.com/crawlers/>
