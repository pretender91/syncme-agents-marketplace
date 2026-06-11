# Claude MCP Setup

Use this reference when SyncMe MCP tools are unavailable in Claude.

## Important OAuth Note

SyncMe uses OAuth. Configure SyncMe through Claude's supported MCP or connector setup flow and complete the authorization from there. If an authorization link redirects to a localhost callback that is not being handled, that Claude client does not support this direct OAuth flow for the current setup.

## Claude Code

```bash
claude mcp add --transport http syncme https://mcp.sync.me/mcp
```

## Claude Desktop

**Via app menu:** Settings → Developer → Edit Config — add the `syncme` entry to `mcpServers`, save, then restart.

**Or via config file** — add to `claude_desktop_config.json`, then restart Claude Desktop.

## Config File Location

macOS:

```text
~/Library/Application Support/Claude/claude_desktop_config.json
```

Windows:

```text
%APPDATA%\Claude\claude_desktop_config.json
```

## Configuration

Add or merge this entry into the top-level `mcpServers` object:

```json
{
  "mcpServers": {
    "syncme": {
      "type": "http",
      "url": "https://mcp.sync.me/mcp"
    }
  }
}
```

If `mcpServers` already exists, add only the `syncme` entry inside it.

After restart, verify that this tool is available:

- `check_credits`
