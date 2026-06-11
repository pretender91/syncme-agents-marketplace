# Agents Marketplace

Minimal marketplace repository for distributing plugins to agents/Codex and Claude.

There is no UI. Each platform has its own marketplace file, and both marketplace files point to the shared `plugins/` directory:

```text
.
├── .agents/
│   └── marketplace.json
├── .claude-plugin/
│   └── marketplace.json
├── plugins/
│   └── syncme-plugin/
│       ├── .codex-plugin/plugin.json
│       ├── .claude-plugin/plugin.json
│       ├── .mcp.json
│       ├── assets/
│       └── skills/
│           └── check-phone/SKILL.md
└── scripts/
    ├── sync-marketplaces.mjs
    └── validate-marketplaces.mjs
```

## How It Works

`.agents/marketplace.json` is the catalog for Codex/agent-compatible plugins.

`.claude-plugin/marketplace.json` is the catalog for Claude-compatible plugins.

Each item in a marketplace points to a plugin folder by `path`. Because the plugin folder is shared, `.agents/marketplace.json` and `.claude-plugin/marketplace.json` can both reference the same plugin directory with different platform entries.

Agents/Codex marketplace entries point to `.codex-plugin/plugin.json`:

```json
{
  "path": "../plugins/syncme-plugin",
  "entry": ".codex-plugin/plugin.json"
}
```

Claude marketplace entries point to `.claude-plugin/plugin.json`:

```json
{
  "path": "../plugins/syncme-plugin",
  "entry": ".claude-plugin/plugin.json"
}
```

## Add a Plugin

Create a folder under `plugins/`:

```text
plugins/my-plugin/
├── .codex-plugin/
│   └── plugin.json
├── .claude-plugin/
│   └── plugin.json
├── .mcp.json
├── assets/
└── skills/
    └── my-skill/SKILL.md
```

The sync script reads platform manifests directly. For Codex/agents, add:

```json
{
  "name": "my-plugin",
  "version": "0.1.0",
  "description": "Longer plugin description.",
  "keywords": ["example"],
  "skills": "./skills/",
  "mcpServers": "./.mcp.json",
  "interface": {
    "displayName": "My Plugin",
    "shortDescription": "Short marketplace summary"
  }
}
```

For Claude, add `plugins/my-plugin/.claude-plugin/plugin.json`. If a plugin supports only one platform, include only that platform folder.

## Sync

Regenerate marketplace files from `plugins/*/plugin.json`:

```bash
npm run sync
```

This updates:

- `.agents/marketplace.json`
- `.claude-plugin/marketplace.json`

## Validate

```bash
npm run validate
```

The validator checks that every marketplace entry has:

- `id`
- `name`
- `version`
- `path`
- an existing plugin folder
- an existing plugin manifest

## Check

Run sync and validation together:

```bash
npm run check
```
