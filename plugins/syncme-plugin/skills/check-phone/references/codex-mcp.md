# Codex MCP Setup

Use this reference when SyncMe MCP tools are unavailable in Codex.

## Via app menu

Settings → MCP Servers → Add Server → enter name `syncme` and URL `https://mcp.sync.me/mcp`.

## Via CLI

```bash
codex mcp add --transport http syncme https://mcp.sync.me/mcp
```

After adding, verify that `check_phone_number` is available.
