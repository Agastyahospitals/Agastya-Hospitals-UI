/**
 * Production Static Site Generator (SSG) for Agastya Hospitals
 *
 * Uses Vite's SSR bundle (dist-ssr/entry-server.js) and React's renderToString
 * with pre-fetched live backend API data so that EVERY static and dynamic HTML
 * file in dist/ contains the EXACT React UI DOM and react-helmet-async SEO tags.
 *
 * Runs during `npm run build` after `vite build` and `vite build --ssr`.
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from "fs";
import { join, dirname, resolve } from "path";
import { fileURLToPath, pathToFileURL } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DIST_DIR = resolve(__dirname, "../dist");
const SSR_ENTRY_PATH = resolve(__dirname, "../dist-ssr/entry-server.js");
const BACKEND_URL =
  process.env.VITE_API_URL || "https://agastya-hospitals-backend.onrender.com/api";

async function fetchJSON(url, label) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`SSG API Error [${label}]: HTTP ${res.status} ${res.statusText} (${url})`);
  }
  return res.json();
}

function serializeStateForScript(state) {
  return JSON.stringify(state)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

function stripDefaultSeoTags(html) {
  return html
    .replace(/<title>[\s\S]*?<\/title>/i, "")
    .replace(/<meta\s+name=["']description["'][\s\S]*?\/>/gi, "")
    .replace(/<meta\s+name=["']robots["'][\s\S]*?\/>/gi, "")
    .replace(/<link\s+rel=["']canonical["'][\s\S]*?\/>/gi, "")
    .replace(/<meta\s+property=["']og:[^"']+["'][\s\S]*?\/>/gi, "")
    .replace(/<meta\s+name=["']twitter:[^"']+["'][\s\S]*?\/>/gi, "")
    .replace(/<script\s+type=["']application\/ld\+json["'][\s\S]*?<\/script>/gi, "");
}

function createHtmlFromSsr(baseTemplate, { appHtml, helmet, clientState, compiledCss }) {
  let html = stripDefaultSeoTags(baseTemplate);

  const normalizeHelmetTags = (str) =>
    (str || "").replace(
      /<(meta|link)\s+data-rh="true"\s+([^>]*?)\s*\/?>/gi,
      '<$1 $2 data-rh="true" />'
    );
  const cleanTitle = (helmet?.title?.toString() || "").replace(/<title\s+data-rh="true">/i, "<title>");
  const helmetHead = [
    cleanTitle,
    normalizeHelmetTags(helmet?.meta?.toString()),
    normalizeHelmetTags(helmet?.link?.toString()),
    helmet?.script?.toString() || "",
  ]
    .filter(Boolean)
    .join("\n  ");

  // Inject Helmet SEO tags into <head> after viewport meta (or before </head>)
  if (html.includes('<meta name="viewport"')) {
    html = html.replace(
      /(<meta\s+name=["']viewport["'][^>]*>)/i,
      `$1\n  ${helmetHead}`
    );
  } else {
    html = html.replace("</head>", `  ${helmetHead}\n</head>`);
  }

  // Inline compiled CSS so saved HTML / View Source works self-contained
  if (compiledCss && !html.includes('id="inlined-app-styles"')) {
    const safeCss = compiledCss.replace(/<\/style>/gi, "<\\/style>");
    html = html.replace("</head>", `<style id="inlined-app-styles">\n${safeCss}\n</style>\n</head>`);
  }

  // Inject serialized Redux preloaded state before client module script
  const stateScript = `<script>window.__PRELOADED_STATE__ = ${serializeStateForScript(clientState)};</script>`;
  if (/<script\s+type="module"/i.test(html)) {
    html = html.replace(/(<script\s+type="module")/i, `${stateScript}\n  $1`);
  } else {
    html = html.replace("</body>", `${stateScript}\n</body>`);
  }

  // Replace empty <div id="root"></div> with exact rendered React HTML
  const rootMarker = '<div id="root"></div>';
  const rootIdx = html.indexOf(rootMarker);
  if (rootIdx !== -1) {
    html =
      html.slice(0, rootIdx) +
      `<div id="root">${appHtml}</div>` +
      html.slice(rootIdx + rootMarker.length);
  } else {
    html = html.replace(
      /<div id="root">[\s\S]*?<\/div>(?=\s*<script|\s*<\/body>)/i,
      `<div id="root">${appHtml}</div>`
    );
  }

  return html;
}

function writeRouteHtml(route, html) {
  if (route === "/" || route === "") {
    writeFileSync(join(DIST_DIR, "index.html"), html, "utf-8");
    return;
  }
  const cleanRoute = route.startsWith("/") ? route.slice(1) : route;
  const dir = join(DIST_DIR, cleanRoute);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), html, "utf-8");

  try {
    const htmlFile = join(DIST_DIR, `${cleanRoute}.html`);
    mkdirSync(dirname(htmlFile), { recursive: true });
    writeFileSync(htmlFile, html, "utf-8");
  } catch {
    // Ignore if .html alias file cannot be written
  }
}

export async function runSSG() {
  console.log("\n🚀 Starting React SSR Static Site Generation (SSG) for Agastya Hospitals...\n");

  const indexPath = join(DIST_DIR, "index.html");
  if (!existsSync(indexPath)) {
    throw new Error("dist/index.html not found! Run 'vite build' first.");
  }
  if (!existsSync(SSR_ENTRY_PATH)) {
    throw new Error(
      "dist-ssr/entry-server.js not found! Run 'vite build --ssr src/entry-server.jsx --outDir dist-ssr' first."
    );
  }

  const baseTemplate = readFileSync(indexPath, "utf-8");
  const { render } = await import(pathToFileURL(SSR_ENTRY_PATH).href);

  // Load compiled CSS to inline into each page
  let compiledCss = "";
  const assetsDir = join(DIST_DIR, "assets");
  if (existsSync(assetsDir)) {
    const cssFiles = readdirSync(assetsDir).filter((f) => f.endsWith(".css"));
    for (const file of cssFiles) {
      compiledCss += readFileSync(join(assetsDir, file), "utf-8") + "\n";
    }
  }
  console.log(`  ✓ Loaded ${(compiledCss.length / 1024).toFixed(1)} KB of compiled CSS`);

  // Fetch all live API datasets in parallel (fail loudly if backend is unreachable)
  console.log(`📥 Fetching live data from ${BACKEND_URL}...`);
  const [blogsRes, specsRes, docsRes, pkgsRes] = await Promise.all([
    fetchJSON(`${BACKEND_URL}/blogs`, "blogs"),
    fetchJSON(`${BACKEND_URL}/specialities`, "specialities"),
    fetchJSON(`${BACKEND_URL}/doctors`, "doctors"),
    fetchJSON(`${BACKEND_URL}/health-packages`, "health-packages"),
  ]);

  const blogs = blogsRes.data || blogsRes || [];
  const specialties = specsRes.data || specsRes || [];
  const doctors = docsRes.data || docsRes || [];
  const healthPackages = pkgsRes.data || pkgsRes || [];

  if (!Array.isArray(specialties) || specialties.length === 0) {
    throw new Error("SSG API Error: /specialities returned empty data; aborting build.");
  }
  if (!Array.isArray(doctors) || doctors.length === 0) {
    throw new Error("SSG API Error: /doctors returned empty data; aborting build.");
  }
  if (!Array.isArray(blogs) || blogs.length === 0) {
    throw new Error("SSG API Error: /blogs returned empty data; aborting build.");
  }

  console.log(`  ✓ Loaded ${blogs.length} blogs`);
  console.log(`  ✓ Loaded ${specialties.length} specialties`);
  console.log(`  ✓ Loaded ${doctors.length} doctors`);
  console.log(`  ✓ Loaded ${healthPackages.length} health packages\n`);

  // Full Redux state used during server renderToString
  const fullServerState = {
    specialties: { specialties: { data: specialties }, loading: false, error: null },
    doctors: { data: doctors, loading: false, error: null },
    blogs: { blogs: { data: blogs }, status: "succeeded", error: null },
    healthPackages: { packages: healthPackages, loading: false, error: null },
  };

  // Slim lists for client hydration (excludes heavy HTML bodies except for active route)
  const slimSpecialties = specialties.map(({ pageDescription, ...rest }) => rest);
  const slimBlogs = blogs.map(({ blogContent, ...rest }) => rest);

  const renderAndWrite = (route, breadcrumb, clientOverrides = {}) => {
    const serverState = {
      ...fullServerState,
      breadcrumb,
    };
    const { appHtml, helmet } = render(route, serverState);

    const clientState = {
      specialties: {
        specialties: { data: clientOverrides.specialties || slimSpecialties },
        loading: false,
        error: null,
      },
      doctors: {
        data: clientOverrides.doctors || [],
        loading: false,
        error: null,
      },
      blogs: {
        blogs: { data: clientOverrides.blogs || [] },
        status: clientOverrides.blogs ? "succeeded" : "idle",
        error: null,
      },
      healthPackages: {
        packages: clientOverrides.healthPackages || [],
        loading: false,
        error: null,
      },
      breadcrumb,
    };

    const html = createHtmlFromSsr(baseTemplate, {
      appHtml,
      helmet,
      clientState,
      compiledCss,
    });
    writeRouteHtml(route, html);
  };

  let count = 0;

  // 1. Static Routes
  console.log("🌐 Rendering Core Static Routes with React SSR...");
  const staticRouteDefs = [
    { path: "/", trail: ["Home"], title: "", includeHomeData: true },
    { path: "/about", trail: ["Home", "About Us"], title: "" },
    { path: "/specialties", trail: ["Home", "Specialties"], title: "" },
    { path: "/find-doctor", trail: ["Home", "Find a Doctor"], title: "", includeDoctors: true },
    { path: "/patient", trail: ["Home", "Patient Services"], title: "" },
    { path: "/blog", trail: ["Home", "Blog"], title: "", includeBlogsList: true },
    { path: "/health-packages", trail: ["Home", "Health Packages"], title: "", includePackages: true },
    { path: "/careers", trail: ["Home", "Careers"], title: "" },
    { path: "/book-appointment", trail: ["Home", "Book Appointment"], title: "", includeDoctors: true },
    { path: "/patient-care", trail: ["Home", "Patient Care"], title: "" },
    { path: "/news-and-updates", trail: ["Home", "News & Updates"], title: "" },
    { path: "/contact-us", trail: ["Home", "Contact Us"], title: "" },
    { path: "/privacy-policy", trail: ["Home", "Privacy Policy"], title: "" },
    { path: "/terms-and-conditions", trail: ["Home", "Terms & Conditions"], title: "" },
    { path: "/free-second-opinion", trail: ["Home", "Get Expert Second Opinion"], title: "" },
    { path: "/medical-reports", trail: ["Home", "Medical Reports"], title: "" },
    { path: "/leadership-team", trail: ["Home", "Leadership Team"], title: "" },
    { path: "/achievements", trail: ["Home", "Achievements"], title: "" },
    { path: "/awards-recognition", trail: ["Home", "Awards & Recognition"], title: "" },
    { path: "/international-patient", trail: ["Home", "International Patient"], title: "" },
    { path: "/gallery", trail: ["Home", "Gallery"], title: "" },
  ];

  for (const r of staticRouteDefs) {
    const clientOverrides = {};
    if (r.includeHomeData) {
      clientOverrides.doctors = doctors;
      clientOverrides.blogs = slimBlogs;
      clientOverrides.healthPackages = healthPackages;
    } else {
      if (r.includeDoctors) clientOverrides.doctors = doctors;
      if (r.includeBlogsList) clientOverrides.blogs = slimBlogs;
      if (r.includePackages) clientOverrides.healthPackages = healthPackages;
    }
    renderAndWrite(r.path, { trail: r.trail, title: r.title }, clientOverrides);
    count++;
  }

  // 2. Dynamic Blog Pages (/blog/:slug & /blogs/:slug)
  console.log(`📝 Rendering ${blogs.length} Dynamic Blog Pages (Dual Routes)...`);
  for (const blog of blogs) {
    if (!blog.url) continue;
    const slug = blog.url.trim();
    const breadcrumb = { trail: ["Home", "Blog"], title: blog.title };
    const blogsForClient = slimBlogs.map((b) => (b.url === slug ? blog : b));

    renderAndWrite(`/blog/${slug}`, breadcrumb, { blogs: blogsForClient });
    count++;
    renderAndWrite(`/blogs/${slug}`, breadcrumb, { blogs: blogsForClient });
    count++;
  }

  // 3. Dynamic Specialty Pages (/specialty/:slug & /specialties/:slug)
  console.log(`🏥 Rendering ${specialties.length} Dynamic Specialty Pages (Dual Routes)...`);
  for (const spec of specialties) {
    if (!spec.specialityName) continue;
    const rawName = spec.specialityName.trim();
    const cleanNameSlug = rawName
      .toLowerCase()
      .replace(/&/g, "and")
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-");

    const slugs = [cleanNameSlug];
    if (spec.urlSlug) {
      const dbSlug = spec.urlSlug
        .toLowerCase()
        .trim()
        .replace(/&/g, "and")
        .replace(/[^\w\s-]/g, "")
        .replace(/\s+/g, "-");
      if (!slugs.includes(dbSlug)) slugs.push(dbSlug);
    }

    const specsForClient = slimSpecialties.map((s) =>
      s.specialityID === spec.specialityID ? spec : s
    );
    const breadcrumb = { trail: ["Home", rawName], title: rawName };

    for (const slug of slugs) {
      renderAndWrite(`/specialty/${slug}`, breadcrumb, {
        specialties: specsForClient,
        doctors,
      });
      count++;
      renderAndWrite(`/specialties/${slug}`, breadcrumb, {
        specialties: specsForClient,
        doctors,
      });
      count++;
    }
  }

  // 4. Dynamic Doctor Pages (/doctor/:slug & /doctors/:slug)
  console.log(`👨‍⚕️ Rendering ${doctors.length} Dynamic Doctor Pages (Dual Routes)...`);
  for (const doc of doctors) {
    if (!doc.fullName) continue;
    const name = doc.fullName.trim();
    const slug = name.toLowerCase().replace(/[.\s]+/g, "-").replace(/^-+|-+$/g, "");
    const breadcrumb = { trail: ["Home", name], title: name };

    renderAndWrite(`/doctor/${slug}`, breadcrumb, { doctors });
    count++;
    renderAndWrite(`/doctors/${slug}`, breadcrumb, { doctors });
    count++;
  }

  // 5. 404 Page (dist/404.html)
  console.log("🚫 Rendering 404 Not Found Page (dist/404.html)...");
  const notFoundRes = render("/404-not-found", {
    ...fullServerState,
    breadcrumb: { trail: ["Home", "404"], title: "Page Not Found" },
  });
  const notFoundHtml = createHtmlFromSsr(baseTemplate, {
    appHtml: notFoundRes.appHtml,
    helmet: notFoundRes.helmet,
    clientState: {
      specialties: { specialties: { data: slimSpecialties }, loading: false, error: null },
      doctors: { data: [], loading: false, error: null },
      blogs: { blogs: { data: [] }, status: "idle", error: null },
      healthPackages: { packages: [], loading: false, error: null },
      breadcrumb: { trail: ["Home", "404"], title: "Page Not Found" },
    },
    compiledCss,
  });
  writeFileSync(join(DIST_DIR, "404.html"), notFoundHtml, "utf-8");

  console.log(`\n✅ React SSR SSG COMPLETE! Successfully pre-rendered ${count} pages into dist/`);
  console.log("   - Every route contains the EXACT React UI DOM matching live render");
  console.log("   - Per-page SEO (<title>, meta, canonical, OG, Twitter, JSON-LD) via react-helmet-async");
  console.log("   - Inlined CSS + preloaded Redux state + Vite client script preserved\n");
}

if (process.argv[1] && process.argv[1].endsWith("generate-ssg.js")) {
  runSSG().catch((err) => {
    console.error("SSG Error:", err);
    process.exit(1);
  });
}
