---
name: use-crawlclick-cli
description: Drive the crawlclick command-line tool to inspect the AI crawler registry, verify a user agent, IP, reverse DNS or Web Bot Auth signed request, check a publisher site's edge integration, generate and test partner receipt keys, and send conversion postbacks. Use when an agent needs CrawlClick answers from a shell, wants machine-readable --json output, or is scripting checks in CI.
---

# Use the `crawlclick` CLI

Source and install: <https://github.com/crawlclick/crawlclick-cli> (npm `@crawlclick/cli`, binary
`crawlclick`; until it is on the npm registry, install from GitHub as its README says). Always run
`crawlclick --help` and `crawlclick <command> --help` first: the help output is authoritative over
this summary. Pass `--json` for machine-readable output and branch on the exit code.

| Task | Command | Surface status |
|---|---|---|
| List / show registry agents | `crawlclick registry list` · `crawlclick registry show <id>` | Live |
| Who does this UA claim to be? | `crawlclick verify ua "<user-agent>"` | Live |
| Is this address in the vendor's ranges? | `crawlclick verify ip <ip> [--agent <id>]` | Live |
| Forward-confirmed reverse DNS | `crawlclick verify rdns <ip>` | Live |
| Verify a Web Bot Auth signed request | `crawlclick verify request --headers <file>` | Live |
| Publisher edge integration check | `crawlclick publisher check https://<host>/` | Live (invite-only pilot) |
| Receipt key pair | `crawlclick partner keygen` | Coming |
| Sign / test a receipt | `crawlclick partner sign <decision_id>` | Coming |
| Ask for a placement | `crawlclick partner decide "<query>" [--topic t]` | Coming |
| Confirm a placement | `crawlclick partner confirm <decision_id> --expires-at <unix>` | Coming |
| Conversion postback | `crawlclick conversion send <click_id>` | Coming (answers 404 until Earn is enabled) |
| Links to docs, llms.txt, registry | `crawlclick docs` | — |

Credentials come only from the environment: `CRAWLCLICK_PARTNER_KEY`, `CRAWLCLICK_DECISION_URL`,
`CRAWLCLICK_RECEIPT_KEY`, `CRAWLCLICK_RECEIPT_KEY_ID`, `CRAWLCLICK_CONVERSION_KEY`. Never put a key
on the command line (it lands in shell history) or in output you paste anywhere.

Interpretation rules (see the `verify-ai-crawler` and `integrate-publisher` skills):

- A UA match is a claim; only `ip_range`, `rdns` or `signature` are verified.
- `x-crawlclick: served` on the publisher check means routed through CrawlClick, not verified and
  not that a block was inserted. A sponsored block cannot be triggered from your own machine.
- `partner keygen` prints a private seed: store it in a secret manager immediately; send CrawlClick
  only the public key and key id. Check a signer with the test vector on
  <https://docs.crawlclick.com/partners/receipts/>.

Docs index for agents: <https://docs.crawlclick.com/llms.txt> (full text:
<https://docs.crawlclick.com/llms-full.txt>).
