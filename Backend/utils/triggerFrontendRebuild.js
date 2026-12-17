const axios = require("axios");

let rebuildTimer = null;

/**
 * Triggers a Render Static Site rebuild (via RENDER_DEPLOY_HOOK_URL) whenever
 * public content (blogs, doctors, specialities, health packages) changes.
 * Debounced by 5 seconds so batch edits fire a single rebuild, and completely
 * non-blocking so API responses never fail or stall.
 */
function triggerFrontendRebuild(reason = "content update") {
  const hookUrl = process.env.RENDER_DEPLOY_HOOK_URL;
  if (!hookUrl) return;

  if (rebuildTimer) clearTimeout(rebuildTimer);
  rebuildTimer = setTimeout(() => {
    rebuildTimer = null;
    axios
      .post(hookUrl)
      .then(() => {
        console.log(`[DeployHook] Triggered frontend rebuild (${reason})`);
      })
      .catch((err) => {
        console.warn(`[DeployHook] Failed to trigger rebuild (${reason}):`, err.message);
      });
  }, 5000);
}

module.exports = triggerFrontendRebuild;

