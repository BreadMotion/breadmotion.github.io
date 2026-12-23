const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { parseEnv } = require("node:util");

// Publishable settings only. Translation and Search Console load their credentials separately.
const keys = [
  "BASE_URL", "SITE_OFFLINE", "NODE_ENV", "COMMENT_PROVIDER", "POST_API_URL",
  "GISCUS_REPO", "GISCUS_REPO_ID", "GISCUS_CATEGORY", "GISCUS_CATEGORY_ID",
  "GISCUS_THEME", "GISCUS_MAPPING",
];
try {
  const settings = parseEnv(readFileSync(join(__dirname, "../.env"), "utf8"));
  for (const key of keys) {
    if (process.env[key] === undefined && settings[key] !== undefined) process.env[key] = settings[key];
  }
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
