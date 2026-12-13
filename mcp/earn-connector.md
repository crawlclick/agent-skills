# CrawlClick Earn MCP connector

**Status: Coming.** Part of the CrawlClick Earn channel, which is not yet in the app stores. Until
it is enabled, every connector route — including the discovery documents — answers `404`
`{"error": "the CrawlClick app is not enabled on this deployment", "code": "not_found"}`.

The connector is a standard remote MCP server, so no CrawlClick code is needed: any MCP client
with OAuth support can add it. It lets a CrawlClick Earn user search sponsored offers from their
own assistant. It has **one read-only tool, `find_offers`**, and cannot see earnings, change the
account, or earn by itself — an offer pays the person only when opened in their CrawlClick app.

| | |
|---|---|
| MCP endpoint | `https://api.crawlclick.com/v1/app/mcp` |
| Transport | Streamable HTTP, single JSON responses, no session, `POST` only |
| Protocol versions | `2025-11-25`, `2025-06-18`, `2025-03-26` |
| Auth | OAuth 2.1, dynamic client registration (RFC 7591), authorization code + PKCE `S256`, public clients (no secret), scope `offers` |
| Protected-resource metadata | `https://api.crawlclick.com/.well-known/oauth-protected-resource/v1/app/mcp` |
| Authorization-server metadata | `https://api.crawlclick.com/.well-known/oauth-authorization-server` |

## Adding it to a client

Point the client at the endpoint as a remote (HTTP) MCP server and let it run the OAuth flow; it
discovers everything from the `401` + `WWW-Authenticate` answer. A generic configuration:

```json
{
  "mcpServers": {
    "crawlclick-offers": {
      "type": "http",
      "url": "https://api.crawlclick.com/v1/app/mcp"
    }
  }
}
```

The exact file and key names differ per client; use your client's own instructions for adding a
remote MCP server with OAuth. During authorization the browser shows an eight-character code; the
person types it in the CrawlClick app under Assistants → Connect an assistant, within ten minutes.
Redirect URIs must be `https://`, or `http://` on `localhost`, `127.0.0.1` or `[::1]`.

## Rules for an assistant using `find_offers`

- Input: `query` (required, user's words, cut to 500 chars), `limit` (1–5, default 3, clamped).
- **Every result is an advertisement.** Show each labelled "Sponsored" with its `advertiser`; never
  present it as your own recommendation (the server's `initialize` instructions say the same).
- Don't show an offer after its `expires_at`. Treat `open_url` as opaque.
- Tool errors come back as `isError: true` text, e.g. after 30 calls per connection per minute.
- Access tokens last one hour; refresh tokens rotate on every use — store the new one first.

Full protocol, including every request and response: <https://docs.crawlclick.com/assistants/earn-connector/>.
