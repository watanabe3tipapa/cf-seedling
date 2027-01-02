// mercury-editor を固定 SHA で vendor/ へ用意し、そのままのビルドで dist を作る。
// CI では actions/checkout 済みの vendor/ を検出して clone をスキップします。
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(here, "..");
const vendorDir =
  process.env.MERCURY_VENDOR_DIR ?? join(projectRoot, "vendor/mercury-editor");
const editorDir = join(vendorDir, "packages/editor");
const sha = readFileSync(join(projectRoot, "mercury.sha"), "utf8").trim();

function run(cmd, args, cwd) {
  console.log(`> ${cmd} ${args.join(" ")}`);
  execFileSync(cmd, args, { cwd, stdio: "inherit" });
}

if (!existsSync(join(vendorDir, ".git"))) {
  run("git", ["clone", "https://github.com/watanabe3tipapa/mercury-editor.git", vendorDir], projectRoot);
}
run("git", ["checkout", sha], vendorDir);
run("npm", ["ci"], editorDir);
run("npm", ["run", "build"], editorDir);
console.log("built:", join(editorDir, "dist"));
