# Client setup

Every client connects to the same server: `https://mcp.readyregs.com/mcp` over Streamable HTTP.

- **No key:** leave the `Authorization` header out, or leave the key variable empty. You get the free tier.
- **With a key:** send `Authorization: Bearer <key>`. Keys start with `rr_live_` and come from your account at [readyregs.com](https://readyregs.com). Keep the key in an environment variable or your client's secret storage, not in a file you commit.

## Cursor

Install **Gulf E-Invoicing Readiness** from the Cursor Marketplace and set `READYREGS_API_KEY` in the plugin settings, or leave it empty.

Without the plugin, copy [cursor/mcp.json](cursor/mcp.json) into `.cursor/mcp.json` in your project or `~/.cursor/mcp.json` for all projects. It reads the key from the `READYREGS_API_KEY` environment variable.

## Grok Bot

Install **Gulf E-Invoicing Readiness** from the Grok Bot plugin catalog. The plugin uses the same manifest as Cursor (`.cursor-plugin/plugin.json` and `mcp.json` in the repository root) and asks for `READYREGS_API_KEY` as an optional setting.

## Claude Code

```bash
# free tier
claude mcp add --transport http readyregs https://mcp.readyregs.com/mcp

# with a key
claude mcp add --transport http readyregs https://mcp.readyregs.com/mcp --header "Authorization: Bearer $READYREGS_API_KEY"
```

Or put [claude-code/.mcp.json](claude-code/.mcp.json) in your project root to share the server with your team. It reads `READYREGS_API_KEY` from the environment and falls back to the free tier when it is not set.

## Claude Desktop and claude.ai

See [claude-desktop/README.md](claude-desktop/README.md).

## VS Code

Copy [vscode/mcp.json](vscode/mcp.json) to `.vscode/mcp.json` in your workspace, or run **MCP: Add Server** from the Command Palette, choose HTTP and paste the server URL. The file uses VS Code's `servers` format with `"type": "http"` and asks for the key once through an input prompt, then keeps it in VS Code's secret storage. Leave the prompt empty to stay on the free tier.

## Windsurf

Merge [windsurf/mcp_config.json](windsurf/mcp_config.json) into `~/.codeium/windsurf/mcp_config.json`, then refresh the MCP servers in Cascade. To use a key, add `"headers": { "Authorization": "Bearer <key>" }` next to `serverUrl`.

## REST API (ERPs, workflow tools and CI)

Systems that don't speak MCP can call the same tools as plain JSON at `https://mcp.readyregs.com/v1`, for example `POST /v1/validate`, `POST /v1/convert` or `POST /v1/map-fields`. The OpenAPI 3.1 spec at `https://mcp.readyregs.com/v1/openapi.json` imports into Postman, Insomnia, Zapier, Make, n8n or an SDK generator. Keys, limits and the free tier are the same as MCP.

```bash
curl -s 'https://mcp.readyregs.com/v1/validate?country=AE' \
  -H "Content-Type: application/xml" \
  --data-binary @invoice.xml
```

## Registries

| Registry | Listing source |
| --- | --- |
| Official MCP Registry | [server.json](../server.json), published with `mcp-publisher` under `io.github.coreymcd37/gulf-einvoice-readiness` |
| Smithery | The server URL. Smithery reads tools from the server and its card at `/.well-known/mcp/server-card.json` |
| Glama | This repository, with ownership in [glama.json](../glama.json) |
