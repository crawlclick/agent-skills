# CrawlClick agent skills

[![CI](https://github.com/crawlclick/agent-skills/actions/workflows/ci.yml/badge.svg)](https://github.com/crawlclick/agent-skills/actions/workflows/ci.yml)
[![License](https://img.shields.io/github/license/crawlclick/agent-skills)](LICENSE)

Skills that teach coding agents — Claude Code, Codex, Cursor, and anything else that reads
[Agent Skills](https://agentskills.io) or plain Markdown instructions — how to integrate with
[CrawlClick](https://www.crawlclick.com) correctly: the exact routes, headers, status codes,
retry rules and disclosure rules, and what is Live versus Coming.

| Skill | Use it to | Status |
|---|---|---|
| [`integrate-publisher`](skills/integrate-publisher/SKILL.md) | Put a site on the CrawlClick edge: TXT verification, origin rules, routing, headers, fail-open, token rotation, integration check | Live (invite-only pilot) |
| [`verify-ai-crawler`](skills/verify-ai-crawler/SKILL.md) | Tell a real AI crawler from a spoofed user agent: registry, IP ranges, reverse DNS, Web Bot Auth | Live |
| [`partner-decision-client`](skills/partner-decision-client/SKILL.md) | Add disclosed placements to a chat app, agent search API or data API: decide, show, signed receipt | Coming |
| [`conversion-postback`](skills/conversion-postback/SKILL.md) | Capture `cc_click` and report conversions server-to-server | Coming |
| [`use-crawlclick-cli`](skills/use-crawlclick-cli/SKILL.md) | Run the `crawlclick` CLI with `--json` | per command |

Plus [`mcp/earn-connector.md`](mcp/earn-connector.md): the Earn MCP connector (Coming) for MCP clients.

**Coming** means the code exists and is tested but is not yet open to outside callers. Access to
the publisher pilot and to partner keys is reviewed: <https://www.crawlclick.com/request-access/>.

## Install

**Claude Code** — personal skills live in `~/.claude/skills/`, project skills in `.claude/skills/`:

```bash
git clone https://github.com/crawlclick/agent-skills
mkdir -p ~/.claude/skills
cp -R agent-skills/skills/* ~/.claude/skills/        # or: .claude/skills/ inside one project
```

**Codex, Cursor, and other agents** — copy the `skills/` folder into your repository (for example
`.agents/skills/`) and point your agent's instructions file (`AGENTS.md`, `.cursor/rules`, …) at
it, or paste the relevant `SKILL.md` into the rules. Each file is self-contained Markdown.

**Any agent, no install** — the docs are published for retrieval:
<https://docs.crawlclick.com/llms.txt> (index) and <https://docs.crawlclick.com/llms-full.txt>
(full text), plus the registry at <https://docs.crawlclick.com/crawlers.json>.

## Related repositories

- [`crawlclick-js`](https://github.com/crawlclick/crawlclick-js) — TypeScript SDK (`@crawlclick/sdk`)
- [`crawlclick-python`](https://github.com/crawlclick/crawlclick-python) — Python SDK (`crawlclick`)
- [`crawlclick-cli`](https://github.com/crawlclick/crawlclick-cli) — the `crawlclick` command
- [`crawler-registry`](https://github.com/crawlclick/crawler-registry) — the AI crawler registry as open data
- [`examples`](https://github.com/crawlclick/examples) — example publisher site, advertiser landing page, partner chat

## Ground rules every skill follows

CrawlClick outcomes are measured, never guaranteed: no skill promises citations, mentions,
rankings or referrals, and none quotes prices (see <https://www.crawlclick.com/pricing/>).
Credentials are read from environment variables on a server and never placed in browser or app
code. Money is integer micro-dollars.

## Contributing

See [AGENTS.md](AGENTS.md). Every fact must be traceable to a page on docs.crawlclick.com;
`node scripts/check-skills.mjs` must pass.

## Releasing

1. Record changes under `## [Unreleased]` in [CHANGELOG.md](CHANGELOG.md).
2. To release, rename that section to `## [X.Y.Z] - YYYY-MM-DD` and merge it.
3. Tag and push: `git tag vX.Y.Z && git push origin vX.Y.Z`.

The release workflow publishes a GitHub Release with that changelog section as its notes, and fails if the section is missing.

## Licence

[Apache-2.0](LICENSE).
