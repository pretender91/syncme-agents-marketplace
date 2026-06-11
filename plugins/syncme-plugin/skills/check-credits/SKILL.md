---
name: check-credits
description: Check the authenticated user's Caller ID lookup credit balance. Use when the user asks how many credits they have, asks for lookup balance, or says things like "check credits", "credits balance", or "how many lookups do I have left?".
---

# Caller ID Credits Skill

## Purpose

Check the user's available Caller ID lookup credits. Treat MCP tool results as the source of truth. Never invent balances.

## Response Language

Respond in the same language the user used in the request.

## Required MCP Tools

Requires the SyncMe MCP server.

- `check_credits`: returns the authenticated user's credit balance.

## Authorization Boundary

Authorization is a user action. Do not open auth URLs, run `/mcp`, edit MCP config, complete OAuth callbacks, or try alternate transports.

If SyncMe is unavailable or unauthorized, ask the user to connect it manually and wait:

`To connect SyncMe, run /mcp in Claude Code and select "SyncMe" to authenticate. In Claude Desktop, go to Customize → Personal Plugins → SyncMe plugin → Connectors →  SyncMe -> Install. Once done, come back and I will check your credits.`

## Workflow

`check_credits` results are never cached — always call the tool to get a fresh balance.

1. Attempt the requested SyncMe MCP tool call only if the tool is already available in the current environment. If it is unavailable or unauthorized, do not attempt setup or authorization; follow Authorization Boundary.
2. Call `check_credits` with no input.
3. Render the result:

```markdown
💳 **Credits balance**

💚 Available: <balance>
📊 Used: <used_credits> of <total_credits>

🛒 [Get more credits](https://mcp.sync.me/pricing)
```

Omit lines with missing or `null` values. Always show the `🛒 Get more credits` line.

## Missing Tool Behavior

If `check_credits` is unavailable or the MCP server is not authorized, follow Authorization Boundary.

If they need platform-specific setup details, point them to:

- Claude: `references/claude-desktop-mcp.md`
- Codex: `references/codex-mcp.md`
