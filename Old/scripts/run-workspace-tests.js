const { spawnSync } = require("child_process");
const path = require("path");

const cwd = process.cwd();

const preflight = spawnSync(process.execPath, [path.join("scripts", "preflight-workspace.js")], {
  cwd,
  stdio: "inherit"
});

if (preflight.status !== 0) {
  process.exit(preflight.status ?? 1);
}

const pnpm = spawnSync("corepack", ["pnpm", "-r", "test"], {
  cwd,
  stdio: "inherit",
  shell: true
});

process.exit(pnpm.status ?? 1);
