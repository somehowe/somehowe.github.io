// Run with Node and playwright-core. The default channel is installed Google Chrome.
// Set PW_CHANNEL to msedge or chromium to use an alternate Playwright browser channel.
"use strict";

const { chromium } = require("playwright-core");
const { readFileSync } = require("node:fs");
const { resolve } = require("node:path");
const { pathToFileURL } = require("node:url");

const campus = resolve(__dirname, "..");
const url = pathToFileURL(resolve(campus, "index.html")).href;
const source = readFileSync(resolve(campus, "campus-engine.js"), "utf8");

// Only the in-memory test page receives this change. Capture the constructed
// world after hash navigation and before starting the continuous game loop.
const hook = "requestAnimationFrame(ea)";
const start = source.lastIndexOf(hook);
if (start < 0) throw new Error("Update the campus-engine startup hook before running this test.");
const instrumented =
  source.slice(0, start) + "(window.mathCheckWorld = h)" + source.slice(start + hook.length);

function inspect(historical) {
  const world = window.mathCheckWorld;
  if (!world?.group) throw new Error(document.querySelector(".failed")?.textContent || "Campus did not load");
  const failures = [];
  const routes = [];
  let samples = 0,
    meshes = 0,
    triangles = 0;
  const coords = (u, v) => [u * 0.895 + v * 0.446, -u * 0.446 + v * 0.895];
  const solid = { solid: true };
  function check(label, u, v, n, du, dv, options = {}) {
    let first,
      previous,
      maxStep = 0;
    for (let i = 0; i < n; i++) {
      const [x, z] = coords(u + i * du, v + i * dv);
      const y = world.groundHeight(x, z);
      const clearance = world.ceilingHeight(x, z) - y;
      const blocked = world.blocked(x, z, 0.35);
      samples++;
      if (!Number.isFinite(y) || blocked !== !!options.solid || (!options.solid && !(clearance >= 2.17))) {
        failures.push({ label, i, x, z, y, clearance, blocked });
      }
      if (i === 0) first = y;
      else maxStep = Math.max(maxStep, Math.abs(y - previous));
      previous = y;
    }
    const rise = previous - first;
    if (!options.solid && maxStep > 0.26) failures.push({ label, maxStep });
    if (options.rise !== undefined && Math.abs(rise - options.rise) > 0.17)
      failures.push({ label, rise, expected: options.rise });
    routes.push({ label, samples: n, rise: +rise.toFixed(2), maxStep: +maxStep.toFixed(2) });
  }

  // Local metres along the building axes. The two DC traversals test the
  // centreline and a parallel path beneath both upper stair galleries.
  check("DC west to east", 145, -60, 365, 0.25, 0);
  check("DC west link", 140, -37, 33, 0, 0.25);
  check("DC gallery underpass", 170.85, -59.16, 158, 0.25, 0);
  check("DC east terrace", 222, -44, 2, 0, 10, solid);
  check("MC west stairs", 2, -21.53, 33, 0.25, 0, { rise: 1.75 });
  check("MC west door", 10.86, -21.53, 1, 0, 0, solid);
  check("MC south stairs", 22.64, -5, 26, 0, -0.25, { rise: -1.6 });
  check("MC south door", 22.64, -11.96, 1, 0, 0, solid);
  check("MC QNC underpass", 6, -12, 16, 0.25, 0);
  check("MC portico", 8.58, -77, 151, 0, 0.25);
  check("MC supports", 6.35, -72.08, 4, 0, 7.72, solid);
  check("M3 stairs", 65.6, -141.2, 21, 0, -0.25, { rise: 0.68 });
  check("M3 door", 65.6, -146.73, 1, 0, 0, solid);
  check("William Tutte Way", 57, -130.5, 361, 0.25, 0);
  check("West service lane", 60.45, -102, 111, 0, -0.25);
  check("QNC entrance", -61, 16.2, 36, 0.25, 0);
  check("QNC west door", -51.42, 16.4, 1, 0, 0, solid);
  check("QNC east approach", 25, 12.5, 22, -0.25, 0);
  check("QNC east door", 18.65, 12.5, 1, 0, 0, solid);
  if (!historical) {
    check("M4 support", 73.36, -134.6, 1, 0, 0, solid);
    check("M4 west fence", 63.84, -122, 64, 0, 0.25, solid);
    check("M4 construction footprint", 96, -113, 1, 0, 0, solid);
    check("M4 undercroft", 101, -88.3, 31, 1, 0);
  }

  // Third-person camera collision uses ceilingHeight. Infinite clearance
  // would let the camera pass through a landing even if walking works.
  for (const u of [171.85, 209.34]) {
    const point = coords(u, -60);
    const gap = world.ceilingHeight(...point) - world.groundHeight(...point);
    if (!(gap >= 3.4 && gap <= 3.6)) failures.push({ label: "DC gallery clearance", u, gap });
  }
  const oldBridge = world.buildings.some((b) => b.id === "historical-dc-mc-span");
  const m4 = world.buildings.some((b) => b.short === "M4");
  if (oldBridge !== historical || m4 === historical)
    failures.push({ label: "DC historical mode", oldBridge, m4 });

  const expected = new Set(["MC", "M3", "QNC", "DC"]);
  if (!historical) expected.add("M4");
  const found = new Set();
  world.group.traverse((mesh) => {
    if (!mesh.isMesh || !mesh.parent?.name.endsWith(" surveyed exterior")) return;
    const code = mesh.parent.name.split(" ")[0];
    if (!["MC", "M3", "QNC", "M4", "DC"].includes(code)) return;
    found.add(code);
    const geometry = mesh.geometry;
    if (!geometry.index?.count || geometry.attributes.position.array.some((x) => !Number.isFinite(x)))
      failures.push({ label: "Invalid geometry", mesh: mesh.name });
    meshes++;
    triangles += (geometry.index?.count || 0) / 3;
  });
  if (found.size !== expected.size || [...expected].some((code) => !found.has(code)))
    failures.push({ label: "Missing or unexpected district geometry", found: [...found] });
  return { samples, meshes, triangles, routes, failures };
}

async function runMode(browser, historical) {
  const label = historical ? "Historical" : "Current";
  const page = await browser.newPage({ viewport: { width: 896, height: 504 } });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  try {
    page.setDefaultTimeout(90000);
    await page.route(/\/campus-engine\.js(?:\?.*)?$/, (route) =>
      route.fulfill({ contentType: "application/javascript", body: instrumented }),
    );
    await page.goto(url + (historical ? "#dc-streetview" : ""));
    await page.waitForFunction(() => window.mathCheckWorld || document.querySelector(".failed"));
    const report = await page.evaluate(inspect, historical);
    if (process.argv.includes("--verbose")) console.table(report.routes);
    const failures = [...errors, ...report.failures];
    if (failures.length) {
      console.error(label, failures.slice(0, 10));
      throw new Error(label + " view failed " + failures.length + " checks");
    }
    console.log(
      label + " view passed",
      report.samples,
      "samples,",
      report.meshes,
      "meshes,",
      report.triangles,
      "triangles",
    );
  } finally {
    await page.close();
  }
}

async function run() {
  const browser = await chromium.launch({
    channel: process.env.PW_CHANNEL || "chrome",
    headless: true,
    args: ["--enable-unsafe-swiftshader", "--disable-extensions", "--disable-component-update"],
  });
  try {
    await runMode(browser, false);
    await runMode(browser, true);
  } finally {
    await browser.close();
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
