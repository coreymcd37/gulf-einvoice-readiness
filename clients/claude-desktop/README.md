# Claude Desktop and claude.ai

## Custom connector without a key

On plans that support custom connectors, open **Settings**, then **Connectors**, choose **Add custom connector**, and enter:

- Name: `ReadyRegs Gulf E-Invoicing`
- URL: `https://mcp.readyregs.com/mcp`

Custom connectors do not send custom headers, so this connects without a key.

## With an API key: mcp-remote

[claude_desktop_config.json](claude_desktop_config.json) starts `mcp-remote`, which connects to the server and adds your key as a header. It needs Node.js.

1. Open **Settings**, then **Developer**, then **Edit Config**.
2. Merge the `readyregs` entry into `mcpServers`.
3. Replace `rr_live_your_key_here` with your key and restart Claude Desktop.

The key sits in `env` rather than in `args`, which avoids quoting problems with the space after `Bearer` on Windows.
