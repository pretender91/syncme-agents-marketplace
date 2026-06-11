import { promises as fs } from "node:fs";
import path from "node:path";

const rootDir = path.resolve(new URL("..", import.meta.url).pathname);
const pluginsDir = path.join(rootDir, "plugins");

const marketplaces = {
  agents: {
    target: "agents",
    file: path.join(rootDir, ".agents", "marketplace.json"),
    entry: ".codex-plugin/plugin.json"
  },
  claude: {
    target: "claude",
    file: path.join(rootDir, ".claude-plugin", "marketplace.json"),
    entry: ".claude-plugin/plugin.json"
  }
};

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

function pluginIdFromDir(pluginDir) {
  return path.basename(pluginDir);
}

function firstValue(...values) {
  return values.find((value) => value !== undefined && value !== null && value !== "");
}

function marketplaceEntry(pluginPackage, platformName, marketplace) {
  const pluginDir = pluginPackage.dir;
  const platformPlugin = pluginPackage.manifests[platformName];
  const rootPlugin = pluginPackage.manifests.root;
  const fallbackPlugin = pluginPackage.manifests.agents ?? pluginPackage.manifests.claude;

  const id = firstValue(rootPlugin?.id, platformPlugin?.id, pluginIdFromDir(pluginDir));
  const displayName = firstValue(
    platformPlugin?.interface?.displayName,
    rootPlugin?.interface?.displayName,
    fallbackPlugin?.interface?.displayName,
    platformPlugin?.name,
    rootPlugin?.name,
    id
  );
  const summary = firstValue(
    platformPlugin?.interface?.shortDescription,
    rootPlugin?.interface?.shortDescription,
    fallbackPlugin?.interface?.shortDescription,
    platformPlugin?.summary,
    rootPlugin?.summary,
    fallbackPlugin?.summary,
    platformPlugin?.description,
    rootPlugin?.description,
    fallbackPlugin?.description
  );
  const tags = firstValue(
    platformPlugin?.keywords,
    rootPlugin?.keywords,
    fallbackPlugin?.keywords,
    platformPlugin?.tags,
    rootPlugin?.tags,
    fallbackPlugin?.tags,
    []
  );

  return {
    id,
    name: displayName,
    version: firstValue(platformPlugin?.version, rootPlugin?.version, fallbackPlugin?.version),
    type: firstValue(platformPlugin?.type, rootPlugin?.type, fallbackPlugin?.type, "plugin"),
    summary,
    path: path.relative(path.dirname(marketplace.file), pluginDir),
    entry: marketplace.entry,
    tags
  };
}

async function readPlugins() {
  if (!(await exists(pluginsDir))) return [];

  const entries = await fs.readdir(pluginsDir, { withFileTypes: true });
  const plugins = [];

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;

    const pluginDir = path.join(pluginsDir, entry.name);
    const codexManifestPath = path.join(pluginDir, ".codex-plugin", "plugin.json");
    const claudeManifestPath = path.join(pluginDir, ".claude-plugin", "plugin.json");
    const rootManifestPath = path.join(pluginDir, "plugin.json");

    let manifestPath = null;
    if (await exists(rootManifestPath)) {
      manifestPath = rootManifestPath;
    } else if (await exists(codexManifestPath)) {
      manifestPath = codexManifestPath;
    } else if (await exists(claudeManifestPath)) {
      manifestPath = claudeManifestPath;
    } else {
      continue;
    }

    plugins.push({
      dir: pluginDir,
      manifests: {
        root: (await exists(rootManifestPath)) ? await readJson(rootManifestPath) : null,
        agents: (await exists(codexManifestPath)) ? await readJson(codexManifestPath) : null,
        claude: (await exists(claudeManifestPath)) ? await readJson(claudeManifestPath) : null
      },
      manifest: await readJson(manifestPath)
    });
  }

  plugins.sort((a, b) => pluginIdFromDir(a.dir).localeCompare(pluginIdFromDir(b.dir)));
  return plugins;
}

const plugins = await readPlugins();

for (const [platformName, marketplace] of Object.entries(marketplaces)) {
  const packages = plugins
    .filter((plugin) => plugin.manifests[platformName])
    .map((plugin) => marketplaceEntry(plugin, platformName, marketplace))
    .filter(Boolean);

  const data = {
    schemaVersion: "1.0.0",
    target: marketplace.target,
    packages
  };

  await fs.mkdir(path.dirname(marketplace.file), { recursive: true });
  await fs.writeFile(marketplace.file, `${JSON.stringify(data, null, 2)}\n`);
}

console.log(`Synced ${plugins.length} plugin(s) into ${Object.keys(marketplaces).length} marketplace(s).`);
