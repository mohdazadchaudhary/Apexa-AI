/**
 * Verify the role knowledge base against real job postings.
 *
 * Data source: Adzuna job search API (free tier, official API - no scraping).
 * Create an app at https://developer.adzuna.com and export ADZUNA_APP_ID and
 * ADZUNA_APP_KEY (optionally ADZUNA_COUNTRY, default "in").
 *
 * Usage:
 *   node scripts/verify-role-data.mjs           # print proposed values
 *   node scripts/verify-role-data.mjs --write   # apply salary + provenance to roles.json
 *
 * The salary figures are median min/max of live postings with a salary,
 * converted to lakhs per annum (LPA) - the same unit roles.json uses.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const rolesPath = join(root, "src", "config", "roles.json");
const roles = JSON.parse(readFileSync(rolesPath, "utf8"));

const appId = process.env.ADZUNA_APP_ID;
const appKey = process.env.ADZUNA_APP_KEY;
const country = process.env.ADZUNA_COUNTRY ?? "in";

if (!appId || !appKey) {
  console.log("Missing ADZUNA_APP_ID / ADZUNA_APP_KEY - cannot verify role data.");
  console.log("1. Create a free app at https://developer.adzuna.com");
  console.log("2. Then run (PowerShell):");
  console.log('   $env:ADZUNA_APP_ID="your-id"; $env:ADZUNA_APP_KEY="your-key"');
  console.log("   node scripts/verify-role-data.mjs");
  process.exit(0);
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

const proposals = [];

for (const role of roles) {
  const url =
    `https://api.adzuna.com/v1/api/jobs/${country}/search/1` +
    `?app_id=${encodeURIComponent(appId)}&app_key=${encodeURIComponent(appKey)}` +
    `&results_per_page=50&what=${encodeURIComponent(role.title)}&content-type=application/json`;

  let data;
  try {
    const response = await fetch(url);
    if (!response.ok) {
      console.error(`${role.id}: HTTP ${response.status}`);
      continue;
    }
    data = await response.json();
  } catch (error) {
    console.error(`${role.id}: request failed (${error.message})`);
    continue;
  }

  const results = data.results ?? [];
  const salaries = results
    .filter((posting) => typeof posting.salary_min === "number" && typeof posting.salary_max === "number")
    .map((posting) => [posting.salary_min, posting.salary_max]);

  if (salaries.length === 0) {
    console.log(`${role.id}: no salary data in ${results.length} postings - keeping current values`);
    continue;
  }

  const minLpa = Math.round((median(salaries.map(([min]) => min)) / 100000) * 10) / 10;
  const maxLpa = Math.round((median(salaries.map(([, max]) => max)) / 100000) * 10) / 10;

  proposals.push({ id: role.id, current: role.salary_lpa, proposed: [minLpa, maxLpa], postings: salaries.length });
}

console.table(proposals);

if (process.argv.includes("--write") && proposals.length > 0) {
  const today = new Date().toISOString().slice(0, 10);
  for (const proposal of proposals) {
    const role = roles.find((item) => item.id === proposal.id);
    if (!role) continue;
    role.salary_lpa = proposal.proposed;
    role.market_data = { source: "adzuna", verified_at: today, sample_size: proposal.postings };
  }
  writeFileSync(rolesPath, `${JSON.stringify(roles, null, 2)}\n`);
  console.log(`Updated ${rolesPath}`);
}
