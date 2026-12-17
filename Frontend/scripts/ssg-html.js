import { existsSync, readdirSync, readFileSync } from "fs";
import { join } from "path";

export function serializeStateForScript(state) {
  return JSON.stringify(state)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

export function stripDefaultSeoTags(html) {
  return html
    .replace(/<title>[\s\S]*?<\/title>/i, "")
    .replace(/<meta\s+name=["']description["'][\s\S]*?\/>/gi, "")
    .replace(/<meta\s+name=["']robots["'][\s\S]*?\/>/gi, "")
    .replace(/<link\s+rel=["']canonical["'][\s\S]*?\/>/gi, "")
    .replace(/<meta\s+property=["']og:[^"']+["'][\s\S]*?\/>/gi, "")
    .replace(/<meta\s+name=["']twitter:[^"']+["'][\s\S]*?\/>/gi, "")
    .replace(/<script\s+type=["']application\/ld\+json["'][\s\S]*?<\/script>/gi, "");
}

export function loadCompiledCss(distDir) {
  let compiledCss = "";
  const assetsDir = join(distDir, "assets");
  if (existsSync(assetsDir)) {
    const cssFiles = readdirSync(assetsDir).filter((f) => f.endsWith(".css"));
    for (const file of cssFiles) {
      compiledCss += readFileSync(join(assetsDir, file), "utf-8") + "\n";
    }
  }
  return compiledCss;
}

export function createHtmlFromSsr(baseTemplate, { appHtml, helmet, clientState, compiledCss }) {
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

  if (html.includes('<meta name="viewport"')) {
    html = html.replace(
      /(<meta\s+name=["']viewport["'][^>]*>)/i,
      `$1\n  ${helmetHead}`
    );
  } else {
    html = html.replace("</head>", `  ${helmetHead}\n</head>`);
  }

  if (compiledCss && !html.includes('id="inlined-app-styles"')) {
    const safeCss = compiledCss.replace(/<\/style>/gi, "<\\/style>");
    html = html.replace("</head>", `<style id="inlined-app-styles">\n${safeCss}\n</style>\n</head>`);
  }

  const stateScript = `<script>window.__PRELOADED_STATE__ = ${serializeStateForScript(clientState)};</script>`;
  if (/<script\s+type="module"/i.test(html)) {
    html = html.replace(/(<script\s+type="module")/i, `${stateScript}\n  $1`);
  } else {
    html = html.replace("</body>", `${stateScript}\n</body>`);
  }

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

