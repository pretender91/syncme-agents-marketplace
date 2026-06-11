import { promises as fs } from "node:fs";
import path from "node:path";

const rootDir = path.resolve(new URL("..", import.meta.url).pathname);

const marketplaces = [
  {
    name: "agents",
    file: ".agents/marketplace.json",
    format: "packages"
  },
  {
    name: "claude",
    file: ".claude-plugin/marketplace.json",
    format: "claude"
  }
];

async function readJson(filePath) {
  return JSON.parse(await fs.readFile(filePath, "utf8"));
}

async function exists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

function validatePackage(pkg) {
  const errors = [];
  const required = ["id", "name", "version", "type", "summary", "path", "entry"];

  for (const field of required) {
    if (!pkg[field]) errors.push(`missing required field: ${field}`);
  }

  if (pkg.id && !/^[a-z0-9][a-z0-9._-]*[a-z0-9]$/.test(pkg.id)) {
    errors.push("id must be lowercase and may contain letters, numbers, dots, underscores, and hyphens");
  }

  if (pkg.version && !/^[0-9]+\.[0-9]+\.[0-9]+(?:[-+][0-9A-Za-z.-]+)?$/.test(pkg.version)) {
    errors.push("version must be semantic version format");
  }

  return errors;
}

function validateClaudePlugin(plugin) {
  const errors = [];
  const required = ["name", "description", "source"];

  for (const field of required) {
    if (!plugin[field]) errors.push(`missing required field: ${field}`);
  }

  if (!plugin.author || typeof plugin.author !== "object") {
    errors.push("missing required field: author");
  }

  return errors;
}

const failures = [];

for (const marketplace of marketplaces) {
  const marketplacePath = path.join(rootDir, marketplace.file);
  const baseDir = path.dirname(marketplacePath);

  try {
    const data = await readJson(marketplacePath);

    if (marketplace.format === "claude") {
      const marketplaceErrors = [];
      if (!data.name) marketplaceErrors.push("missing required field: name");
      if (!data.owner || typeof data.owner !== "object") marketplaceErrors.push("missing required field: owner");
      if (!Array.isArray(data.plugins)) marketplaceErrors.push("plugins must be an array");

      if (marketplaceErrors.length > 0) {
        failures.push({ scope: marketplace.file, errors: marketplaceErrors });
        continue;
      }

      for (const plugin of data.plugins) {
        const errors = validateClaudePlugin(plugin);
        const pluginDir = path.join(rootDir, plugin.source ?? "");
        const entryPath = path.join(pluginDir, ".claude-plugin", "plugin.json");

        if (plugin.source && !(await exists(pluginDir))) {
          errors.push(`plugin folder does not exist: ${plugin.source}`);
        }

        if (plugin.source && !(await exists(entryPath))) {
          errors.push(`plugin entry does not exist: ${path.join(plugin.source, ".claude-plugin/plugin.json")}`);
        }

        if (errors.length > 0) {
          failures.push({ scope: `${marketplace.name}:${plugin.name ?? "unknown"}`, errors });
        }
      }

      continue;
    }

    if (!Array.isArray(data.packages)) {
      failures.push({ scope: marketplace.file, errors: ["packages must be an array"] });
      continue;
    }

    for (const pkg of data.packages) {
      const errors = validatePackage(pkg);
      const pluginDir = path.join(baseDir, pkg.path ?? "");
      const entryPath = path.join(pluginDir, pkg.entry ?? "");

      if (pkg.path && !(await exists(pluginDir))) {
        errors.push(`plugin folder does not exist: ${pkg.path}`);
      }

      if (pkg.path && pkg.entry && !(await exists(entryPath))) {
        errors.push(`plugin entry does not exist: ${path.join(pkg.path, pkg.entry)}`);
      }

      if (errors.length > 0) {
        failures.push({ scope: `${marketplace.name}:${pkg.id ?? "unknown"}`, errors });
      }
    }
  } catch (error) {
    failures.push({ scope: marketplace.file, errors: [error.message] });
  }
}

if (failures.length > 0) {
  for (const failure of failures) {
    console.error(failure.scope);
    for (const error of failure.errors) {
      console.error(`  - ${error}`);
    }
  }
  process.exit(1);
}

console.log(`Validated ${marketplaces.length} marketplace(s).`);
