// Module hooks that let `node --test` import the page templates (lib/site/*.tsx) the way Next.js builds them:
// TypeScript and JSX are compiled with the project's own TypeScript, imports without an extension find their
// .ts/.tsx file, "@/..." is the repository root, and the few Next.js modules the templates touch are replaced by
// small stand-ins (nothing here runs a server). Register with `register("./tsx-hooks.mjs", import.meta.url)`.
import fs from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";

const ROOT = new URL("../", import.meta.url);
const STUBS = {
  "next/script": "export default function Script() { return null; }",
  "next/cache": "export const unstable_cache = (fn) => fn; export const revalidatePath = () => {}; export const revalidateTag = () => {};",
  "next/headers": "export const headers = async () => new Headers(); export const cookies = async () => ({ get: () => undefined });",
  "next/navigation": "export const redirect = () => { throw new Error('redirect'); }; export const notFound = () => { throw new Error('notFound'); };",
};

const inRepo = (url) => url.startsWith(ROOT.href) && !url.includes("/node_modules/");

export async function resolve(specifier, context, next) {
  if (STUBS[specifier]) return { url: `data:text/javascript,${encodeURIComponent(STUBS[specifier])}`, shortCircuit: true };
  const parent = context.parentURL ?? "";
  const local = specifier.startsWith("@/") ? new URL(specifier.slice(2), ROOT).href : (specifier.startsWith(".") && inRepo(parent) ? new URL(specifier, parent).href : null);
  if (local && !/\.(?:m?[jt]sx?|json)$/.test(local)) {
    for (const ext of [".ts", ".tsx", "/index.ts", "/index.tsx"]) {
      if (fs.existsSync(fileURLToPath(local + ext))) return { url: local + ext, shortCircuit: true };
    }
  }
  if (local) return next(local, context);
  return next(specifier, context);
}

export async function load(url, context, next) {
  if (inRepo(url) && /\.tsx?$/.test(url)) {
    const source = fs.readFileSync(fileURLToPath(url), "utf8");
    const out = ts.transpileModule(source, {
      fileName: fileURLToPath(url),
      compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, allowImportingTsExtensions: true, rewriteRelativeImportExtensions: false },
    });
    return { format: "module", source: out.outputText, shortCircuit: true };
  }
  return next(url, context);
}

export const repoUrl = (p) => pathToFileURL(fileURLToPath(new URL(p, ROOT))).href;
