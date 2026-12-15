import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Plugin } from "vite";

/**
 * Build-time THIRD_PARTY_LICENSES.txt.
 *
 * MIT, ISC, BSD, Apache-2.0 and the SIL Open Font License all ask that their copyright and license
 * notice travel with every copy of the code, and the minified bundle is such a copy (Vite strips the
 * license comments). So after bundling, this collects every npm package that actually ended up in the
 * output (JS modules from each chunk, plus assets such as font files) and writes one notices file with
 * each package's name, version, license and full license text. Dev-only tools never reach the bundle,
 * so they are not listed.
 */
export const LICENSES_FILE = "THIRD_PARTY_LICENSES.txt";

type Pkg = { name: string; version: string; license: string; text: string };

export function thirdPartyLicenses(): Plugin {
  return {
    name: "third-party-licenses",
    apply: "build",
    generateBundle(_options, bundle) {
      const files = new Set<string>();
      for (const output of Object.values(bundle)) {
        if (output.type === "chunk") output.moduleIds.forEach((id) => files.add(id));
        else output.originalFileNames.forEach((name) => files.add(name));
      }

      const packages = new Map<string, Pkg>();
      for (const file of files) {
        const root = packageRoot(file);
        if (!root || packages.has(root)) continue;
        const pkg = readPackage(root);
        if (pkg) packages.set(root, pkg);
      }

      const sorted = [...packages.values()].sort((a, b) => a.name.localeCompare(b.name) || a.version.localeCompare(b.version));
      if (sorted.some((pkg) => !pkg.text)) {
        const missing = sorted.filter((pkg) => !pkg.text).map((pkg) => `${pkg.name}@${pkg.version}`);
        this.warn(`no license file found for ${missing.join(", ")}; listed with its license name only`);
      }
      this.emitFile({ type: "asset", fileName: LICENSES_FILE, source: render(sorted) });
    },
  };
}

/** The directory of the npm package a bundled file came from, or undefined for the site's own code. */
function packageRoot(file: string): string | undefined {
  const path = file.replace(/^\0/, "").split("?")[0]!.replaceAll("\\", "/");
  const marker = "/node_modules/";
  const at = path.lastIndexOf(marker);
  if (at === -1) return undefined;
  const rest = path.slice(at + marker.length).split("/");
  const depth = rest[0]!.startsWith("@") ? 2 : 1;
  if (rest.length <= depth) return undefined;
  return path.slice(0, at + marker.length) + rest.slice(0, depth).join("/");
}

function readPackage(root: string): Pkg | undefined {
  const manifest = join(root, "package.json");
  if (!existsSync(manifest)) return undefined;
  const json = JSON.parse(readFileSync(manifest, "utf8")) as { name?: string; version?: string; license?: string | { type?: string } };
  if (!json.name) return undefined;
  const license = typeof json.license === "string" ? json.license : (json.license?.type ?? "UNKNOWN");
  const notices = readdirSync(root)
    .filter((name) => /^(licen[cs]e|copying|notice)(\..*)?$/i.test(name))
    .sort()
    .map((name) => readFileSync(join(root, name), "utf8").trim());
  return { name: json.name, version: json.version ?? "", license, text: notices.join("\n\n") };
}

function render(packages: Pkg[]): string {
  const rule = "=".repeat(78);
  const header = [
    "Third-party software in this site",
    "",
    "This site bundles the open-source packages below. Each one's copyright and license notice",
    "follows, as its license asks. The site's own code is MIT licensed (see the repository's LICENSE).",
    "",
    `${packages.length} packages:`,
    ...packages.map((pkg) => `  ${pkg.name}@${pkg.version} (${pkg.license})`),
  ].join("\n");
  const sections = packages.map((pkg) =>
    [rule, `${pkg.name}@${pkg.version}`, `License: ${pkg.license}`, rule, "", pkg.text || "(no license file shipped with this package)"].join("\n"),
  );
  return [header, ...sections].join("\n\n\n") + "\n";
}
