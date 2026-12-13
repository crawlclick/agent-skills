# AGENTS.md — crawlclick/agent-skills

Orientation for an agent working on (or with) this repo.

## What this is

Agent skills for integrating with CrawlClick's public surfaces, in the Agent Skills format
(`skills/<name>/SKILL.md`, YAML frontmatter with `name` and `description`, then concise
instructions). A coding agent loads a skill when its description matches the task.

| Skill | Surface | Status |
|---|---|---|
| `integrate-publisher` | Publisher edge | Live (invite-only pilot) |
| `verify-ai-crawler` | Crawler verification + registry | Live |
| `partner-decision-client` | Partner decision API | Coming |
| `conversion-postback` | Conversion postback | Coming |
| `use-crawlclick-cli` | The `crawlclick` CLI | mixed, per command |

`mcp/earn-connector.md` documents the Earn MCP connector (Coming) for MCP clients.

## Rules for editing a skill

1. **Read the source, never invent.** Every route, header, field, status, limit and env var must
   be on a page of <https://docs.crawlclick.com> (whose facts are read from the CrawlClick API's
   code). If it is not there, leave it out.
2. **Live vs Coming is honest.** Say "Coming" for anything not open to outside callers.
3. **Measured, never guaranteed.** No promise of a citation, mention, ranking, referral, click or
   outcome. No prices, floors, revenue shares or payout figures — link
   <https://www.crawlclick.com/pricing/>. No "only/first/#1" claims.
4. **Credentials from the environment only**, server-side, never literals, never logged, never in
   browser or app code. Money is integer micro-dollars.
5. Keep each SKILL.md short; link to the docs page for detail. `description` says *when* to use
   the skill, ≤ 1024 characters; `name` matches the folder.

## Checks

```bash
node scripts/check-skills.mjs                     # frontmatter + structure (CI runs this)
DOCS_DIR=../docs-crawlclick-com node scripts/check-skills.mjs   # also every docs.crawlclick.com link → an existing page
```
