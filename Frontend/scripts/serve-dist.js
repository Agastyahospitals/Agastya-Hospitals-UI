/**
 * Local Static Preview & On-Demand SSR Server for Agastya Hospitals
 *
 * Serves the pre-rendered static HTML files from dist/ for all built routes.
 * If a newly published dynamic route (/blog/:slug, /doctor/:slug, /specialty/:slug)
 * is not yet in dist/, renders it live via dist-ssr/entry-server.js from the
 * backend API so newly created CMS pages return HTTP 200 + full View Source HTML
 * without waiting for a rebuild.
 *
 * Usage: node scripts/serve-dist.js
 */

import { createServer } from "http";
import { readFileSync, existsSync, statSync } from "fs";
import { join, dirname, resolve } from "path";
import { fileURLToPath, pathToFileURL } from "url";
import { createHtmlFromSsr, loadCompiledCss } from "./ssg-html.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DIST_DIR = resolve(__dirname, "../dist");
const SSR_ENTRY_PATH = resolve(__dirname, "../dist-ssr/entry-server.js");
const BACKEND_URL =
  process.env.VITE_API_URL || "https://agastya-hospitals-backend.onrender.com/api";

let cliPort = null;
let cliHost = "0.0.0.0";
for (let i = 2; i < process.argv.length; i++) {
  const arg = process.argv[i];
  if (arg === "--port" && process.argv[i + 1]) {
    cliPort = parseInt(process.argv[i + 1], 10);
    i++;
  } else if (arg.startsWith("--port=")) {
    cliPort = parseInt(arg.split("=")[1], 10);
  } else if (arg === "--host" && process.argv[i + 1]) {
    cliHost = process.argv[i + 1];
    i++;
  } else if (arg.startsWith("--host=")) {
    cliHost = arg.split("=")[1];
  } else if (/^\d+$/.test(arg)) {
    cliPort = parseInt(arg, 10);
  }
}

const PREFERRED_PORTS = (process.env.PORT || cliPort)
  ? [parseInt(process.env.PORT || cliPort, 10)]
  : [5137, 3003, 3002, 4173, 5000];

const mimeTypes = {
  ".html": "text/html",
  ".js": "application/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".xml": "application/xml",
  ".txt": "text/plain",
};

if (!existsSync(DIST_DIR)) {
  console.error("❌ dist/ folder not found. Please run 'npm run build' first!");
  process.exit(1);
}

// Optional live SSR fallback state (when dist-ssr + _spa-shell.html exist)
const spaShellPath = join(DIST_DIR, "_spa-shell.html");
const baseTemplate = existsSync(spaShellPath) ? readFileSync(spaShellPath, "utf-8") : null;
const compiledCss = loadCompiledCss(DIST_DIR);
let ssrRenderPromise = null;
function getSsrRender() {
  if (!existsSync(SSR_ENTRY_PATH) || !baseTemplate) return Promise.resolve(null);
  if (!ssrRenderPromise) {
    ssrRenderPromise = import(pathToFileURL(SSR_ENTRY_PATH).href)
      .then((m) => m.render)
      .catch(() => null);
  }
  return ssrRenderPromise;
}

const dynamicCache = new Map();
const CACHE_TTL_MS = 60 * 1000;

async function fetchJsonSafe(url) {
  const res = await fetch(url);
  if (!res.ok) return null;
  return res.json();
}

const normalizeSlug = (s) =>
  String(s || "").toLowerCase().replace(/&/g, "and").replace(/[^\w]/g, "");

async function tryDynamicSsr(reqUrl) {
  const cleanReq = reqUrl.replace(/^\/|\/$/g, "");
  const match = cleanReq.match(/^(blogs?|doctors?|specialt(?:y|ies))\/([^/]+)$/i);
  if (!match) return null;

  const [, prefix, rawSlug] = match;
  const slug = decodeURIComponent(rawSlug).trim();
  const cacheKey = `${prefix.toLowerCase()}/${slug}`;
  const cached = dynamicCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return cached.html;
  }

  const render = await getSsrRender();
  if (!render) return null;

  const [blogsRes, specsRes, docsRes] = await Promise.all([
    fetchJsonSafe(`${BACKEND_URL}/blogs`),
    fetchJsonSafe(`${BACKEND_URL}/specialities`),
    fetchJsonSafe(`${BACKEND_URL}/doctors`),
  ]);

  const blogs = blogsRes?.data || blogsRes || [];
  const specialties = Array.isArray(specsRes?.data || specsRes) ? (specsRes?.data || specsRes) : [];
  const doctors = docsRes?.data || docsRes || [];
  const slimSpecialties = specialties.map(({ pageDescription, ...rest }) => rest);
  const slimBlogs = blogs.map(({ blogContent, ...rest }) => rest);

  let breadcrumb = null;
  let clientState = null;

  if (/^blogs?$/i.test(prefix)) {
    const blog = blogs.find((b) => (b.url || "").trim().toLowerCase() === slug.toLowerCase());
    if (!blog) return null;
    breadcrumb = { trail: ["Home", "Blog"], title: blog.title };
    clientState = {
      specialties: { specialties: { data: slimSpecialties }, loading: false, error: null },
      doctors: { data: [], loading: false, error: null },
      blogs: { blogs: { data: slimBlogs.map((b) => (b.url === blog.url ? blog : b)) }, status: "succeeded", error: null },
      healthPackages: { packages: [], loading: false, error: null },
      breadcrumb,
    };
  } else if (/^doctors?$/i.test(prefix)) {
    const target = slug.toLowerCase().replace(/[.\s-]+/g, "");
    const doc = doctors.find((d) => (d.fullName || "").toLowerCase().replace(/[.\s-]+/g, "") === target);
    if (!doc) return null;
    breadcrumb = { trail: ["Home", doc.fullName.trim()], title: doc.fullName.trim() };
    clientState = {
      specialties: { specialties: { data: slimSpecialties }, loading: false, error: null },
      doctors: { data: doctors, loading: false, error: null },
      blogs: { blogs: { data: [] }, status: "idle", error: null },
      healthPackages: { packages: [], loading: false, error: null },
      breadcrumb,
    };
  } else {
    const cleanTarget = normalizeSlug(slug);
    const spec = specialties.find((s) => {
      const n1 = normalizeSlug(s.specialityName);
      const n2 = normalizeSlug(s.urlSlug);
      return n1 === cleanTarget || n2 === cleanTarget;
    });
    if (!spec) return null;
    breadcrumb = { trail: ["Home", spec.specialityName.trim()], title: spec.specialityName.trim() };
    clientState = {
      specialties: {
        specialties: { data: slimSpecialties.map((s) => (s.specialityID === spec.specialityID ? spec : s)) },
        loading: false,
        error: null,
      },
      doctors: { data: doctors, loading: false, error: null },
      blogs: { blogs: { data: [] }, status: "idle", error: null },
      healthPackages: { packages: [], loading: false, error: null },
      breadcrumb,
    };
  }

  const serverState = {
    specialties: { specialties: { data: specialties }, loading: false, error: null },
    doctors: { data: doctors, loading: false, error: null },
    blogs: { blogs: { data: blogs }, status: "succeeded", error: null },
    healthPackages: { packages: [], loading: false, error: null },
    breadcrumb,
  };

  const { appHtml, helmet } = render(reqUrl, serverState);
  const html = createHtmlFromSsr(baseTemplate, {
    appHtml,
    helmet,
    clientState,
    compiledCss,
  });

  dynamicCache.set(cacheKey, { html, ts: Date.now() });
  return html;
}

const server = createServer(async (req, res) => {
  const reqUrl = req.url.split("?")[0];
  let filePath = join(DIST_DIR, reqUrl === "/" ? "index.html" : reqUrl);

  const hasAssetExt = /\.(css|js|png|jpg|jpeg|webp|svg|ico|woff|woff2|ttf|json|xml|txt)$/i.test(reqUrl);
  if (hasAssetExt && !existsSync(filePath)) {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("404 Asset Not Found");
    return;
  }

  let isNotFound = false;
  if (!existsSync(filePath) || (existsSync(filePath) && statSync(filePath).isDirectory())) {
    const subIndex = join(filePath, "index.html");
    const htmlFile = filePath + ".html";
    if (existsSync(subIndex)) {
      filePath = subIndex;
    } else if (existsSync(htmlFile)) {
      filePath = htmlFile;
    } else {
      let foundAlias = false;
      const cleanReq = reqUrl.replace(/^\/|\/$/g, "");
      const aliasPairs = [
        ["specialties/", "specialty/"],
        ["specialty/", "specialties/"],
        ["doctors/", "doctor/"],
        ["doctor/", "doctors/"],
        ["blogs/", "blog/"],
        ["blog/", "blogs/"],
      ];
      for (const [prefix, target] of aliasPairs) {
        if (cleanReq.startsWith(prefix)) {
          const rest = cleanReq.slice(prefix.length);
          const candidate1 = join(DIST_DIR, target, rest, "index.html");
          const candidate2 = join(DIST_DIR, target, rest + ".html");
          if (existsSync(candidate1)) {
            filePath = candidate1;
            foundAlias = true;
            break;
          } else if (existsSync(candidate2)) {
            filePath = candidate2;
            foundAlias = true;
            break;
          }
        }
      }

      if (!foundAlias) {
        try {
          const liveHtml = await tryDynamicSsr(reqUrl);
          if (liveHtml) {
            res.writeHead(200, {
              "Content-Type": "text/html; charset=utf-8",
              "Cache-Control": "public, max-age=0, must-revalidate",
              "X-Content-Type-Options": "nosniff",
            });
            res.end(liveHtml);
            return;
          }
        } catch (err) {
          console.warn("[serve-dist] Live SSR fallback error:", err.message);
        }

        isNotFound = true;
        const notFoundPath = join(DIST_DIR, "404.html");
        filePath = existsSync(notFoundPath) ? notFoundPath : join(DIST_DIR, "index.html");
      }
    }
  }

  try {
    const content = readFileSync(filePath);
    const ext = "." + filePath.split(".").pop();
    const contentType = mimeTypes[ext] || "application/octet-stream";
    res.writeHead(isNotFound ? 404 : 200, {
      "Content-Type": contentType,
      "Cache-Control": isNotFound
        ? "no-cache, no-store, must-revalidate"
        : ext === ".html"
          ? "public, max-age=0, must-revalidate"
          : "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    });
    res.end(content);
  } catch (err) {
    res.writeHead(500);
    res.end(`Server Error: ${err.message}`);
  }
});

function listenOnAvailablePort(portsIndex = 0) {
  if (portsIndex >= PREFERRED_PORTS.length) {
    console.error("❌ Could not find an open port.");
    process.exit(1);
  }

  const port = PREFERRED_PORTS[portsIndex];
  server.listen(port, cliHost, () => {
    const displayHost = cliHost === "0.0.0.0" ? "localhost" : cliHost;
    console.log(`\n🌐 Local Pre-rendered Preview Server running at:`);
    console.log(`   > http://${displayHost}:${port}`);
    console.log(`\n💡 Open any route in browser (e.g. http://${displayHost}:${port}/about)`);
    console.log(`   Press Ctrl+U (or Right-Click -> View Page Source) to view full pre-rendered HTML!\n`);
  });

  server.on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      listenOnAvailablePort(portsIndex + 1);
    } else {
      console.error("Server error:", err);
    }
  });
}

listenOnAvailablePort();
