#!/usr/bin/env node
/**
 * Publish the safari packages in src/data/new-safari-packages.json to Supabase.
 *
 * Usage:
 *   node scripts/publish-safari-packages.mjs --dry-run   # validate only
 *   node scripts/publish-safari-packages.mjs             # insert missing packages
 *   node scripts/publish-safari-packages.mjs --update    # insert missing + refresh existing
 *
 * Idempotent: by default packages whose slug already exists are skipped, so
 * admin edits are never overwritten. Pass --update to sync the JSON over them.
 * Requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

function loadEnv() {
  const env = {};
  try {
    const raw = readFileSync(resolve(process.cwd(), ".env.local"), "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
      if (match) env[match[1]] = match[2].trim().replace(/^["']|["']$/g, "");
    }
  } catch {
    // Fall back to the process environment.
  }
  return { ...env, ...process.env };
}

const env = loadEnv();
const url = env.NEXT_PUBLIC_SUPABASE_URL;
const key = env.SUPABASE_SERVICE_ROLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}

const dryRun = process.argv.includes("--dry-run");
const update = process.argv.includes("--update");
const packages = JSON.parse(
  readFileSync(resolve(process.cwd(), "src/data/new-safari-packages.json"), "utf8")
);

const headers = {
  apikey: key,
  Authorization: `Bearer ${key}`,
  "Content-Type": "application/json",
};

function toRow(pkg) {
  return {
    name: pkg.name,
    slug: pkg.slug,
    type: pkg.type,
    image: pkg.image,
    price: pkg.price,
    price_kes: pkg.priceKES ?? null,
    duration: pkg.duration,
    accommodation: pkg.accommodation,
    meals: pkg.meals,
    transport: pkg.transport,
    activities: pkg.activities ?? [],
    description: pkg.description,
    highlights: pkg.highlights ?? [],
    included: pkg.included ?? [],
    excluded: pkg.excluded ?? [],
    itinerary: pkg.itinerary ?? [],
    optional_activities: pkg.optionalActivities ?? [],
    notes: pkg.notes ?? "",
  };
}

async function existing(slug) {
  const res = await fetch(
    `${url}/rest/v1/tour_packages?select=slug&slug=eq.${encodeURIComponent(slug)}`,
    { headers }
  );
  if (!res.ok) throw new Error(`Lookup failed (${res.status}): ${await res.text()}`);
  return (await res.json()).length > 0;
}

async function insert(row) {
  const res = await fetch(`${url}/rest/v1/tour_packages`, {
    method: "POST",
    headers: { ...headers, Prefer: "return=minimal" },
    body: JSON.stringify(row),
  });
  if (!res.ok) throw new Error(`Insert failed (${res.status}): ${await res.text()}`);
}

async function patch(slug, row) {
  const res = await fetch(
    `${url}/rest/v1/tour_packages?slug=eq.${encodeURIComponent(slug)}`,
    {
      method: "PATCH",
      headers: { ...headers, Prefer: "return=minimal" },
      body: JSON.stringify(row),
    }
  );
  if (!res.ok) throw new Error(`Update failed (${res.status}): ${await res.text()}`);
}

let inserted = 0;
let skipped = 0;
let failed = 0;

for (const pkg of packages) {
  const row = toRow(pkg);
  if (dryRun) {
    console.log(`[dry-run] ${pkg.slug} -> ${row.duration}, $${row.price}, ${row.type}, ${row.itinerary.length} days`);
    continue;
  }
  try {
    if (await existing(pkg.slug)) {
      if (!update) {
        console.log(`skip    ${pkg.slug} (already published)`);
        skipped += 1;
        continue;
      }
      await patch(pkg.slug, row);
      console.log(`updated ${pkg.slug} ($${row.price}, ${row.duration})`);
      inserted += 1;
      continue;
    }
    await insert(row);
    console.log(`added   ${pkg.slug} ($${row.price}, ${row.duration})`);
    inserted += 1;
  } catch (error) {
    console.error(`failed  ${pkg.slug}: ${error.message}`);
    failed += 1;
  }
}

if (!dryRun) {
  console.log(`\nDone. added=${inserted} skipped=${skipped} failed=${failed}`);
}
if (failed > 0) process.exit(1);
