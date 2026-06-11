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

## Workflow

`check_credits` results are never cached — always call the tool to get a fresh balance.

1. Call `check_credits` with no input.
2. Render the result:

```markdown
💳 **Credits balance**

💚 Available: <balance>
📊 Used: <used_credits> of <total_credits>

🛒 [Get more credits](https://mcp.sync.me/pricing)
```

Omit lines with missing or `null` values. Always show the `🛒 Get more credits` line.

## Missing Tool Behavior

If `check_credits` is unavailable, tell the user the SyncMe MCP server is not connected and share the relevant setup instructions:

- Claude: `references/claude-desktop-mcp.md`
- Codex: `references/codex-mcp.md`
