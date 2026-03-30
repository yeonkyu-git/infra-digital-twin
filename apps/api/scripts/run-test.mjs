import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

function findByBasename(rootDir, basename) {
  const entries = readdirSync(rootDir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = join(rootDir, entry.name);
    if (entry.isDirectory()) {
      const nested = findByBasename(fullPath, basename);
      if (nested) {
        return nested;
      }
      continue;
    }

    if (entry.isFile() && entry.name === basename) {
      return fullPath;
    }
  }

  return null;
}

const args = process.argv.slice(2).filter((arg) => arg !== "--");
const testFiles = args.map((arg) => {
  const absolute = resolve(arg);
  if (existsSync(absolute) && statSync(absolute).isFile()) {
    return absolute;
  }

  const found = findByBasename(process.cwd(), arg);
  if (found) {
    return found;
  }

  throw new Error(`Could not find '${arg}'`);
});

const result = spawnSync(process.execPath, ["--test", ...testFiles], {
  stdio: "inherit"
});

process.exit(result.status ?? 1);
