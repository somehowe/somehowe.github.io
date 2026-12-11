// Run with Node, playwright-core and installed Chrome. PW_CHANNEL can override Chrome.
"use strict";

const { chromium } = require("playwright-core");
const { readFileSync } = require("node:fs");
const { resolve } = require("node:path");
const { pathToFileURL } = require("node:url");

const campus = resolve(__dirname, "..");
const url = pathToFileURL(resolve(campus, "index.html")).href;
const source = readFileSync(resolve(campus, "campus-engine.js"), "utf8");

// Pause only the Playwright copy after world construction. Advance the flock
// with a fixed time step independent of the host GPU and display frame rate.
const hook = "requestAnimationFrame(ea)";
const start = source.lastIndexOf(hook);
if (start < 0) throw new Error("Update the campus-engine startup hook before running this test.");
const instrumented =
  source.slice(0, start) + "(window.centralCheck = {world:h,flock:E})" + source.slice(start + hook.length);

function inspect() {
  const { world, flock } = window.centralCheck || {};
  if (!world?.group || !flock?.group)
    throw new Error(document.querySelector(".failed")?.textContent || "Campus or flock unavailable");
  function check(condition, message) {
    if (!condition) throw new Error(message);
  }

  // Local (u,v) metres relative to the named campus frame. Include each
  // segment's endpoints so the turn onto the DP ramp is sampled explicitly.
  const pride = [179.08, 218.75, 0.15],
    dp = [151.23, 218.64, 0.457];
  const routes = [];
  let samples = 0;
  function walk(label, points, [x, z, yaw] = [0, 0, 0], chair = false) {
    const c = Math.cos(yaw),
      s = Math.sin(yaw);
    let previous,
      maxStep = 0,
      hits = 0,
      count = 0,
      low = Infinity,
      high = -Infinity;
    for (let j = 1; j < points.length; j++) {
      const [a, b] = points[j - 1],
        [d, e] = points[j];
      const n = Math.ceil(Math.hypot(d - a, e - b) * 10);
      for (let k = 0; k <= n; k++) {
        const u = a + ((d - a) * k) / n,
          v = b + ((e - b) * k) / n;
        const X = x + c * u + s * v,
          Z = z - s * u + c * v;
        const y = world.groundHeight(X, Z);
        const where = label + " at " + X.toFixed(2) + ", " + Z.toFixed(2);
        check(Number.isFinite(y), where + " has invalid terrain");
        if (world.blocked(X, Z, 0.4)) {
          check(chair && X >= 191.2 && X <= 192.1, where + " is unexpectedly blocked");
          hits++;
        }
        check(world.ceilingHeight(X, Z) - y >= 2.17, where + " has insufficient headroom");
        maxStep = Math.max(maxStep, Math.abs(y - (previous ?? y)));
        previous = y;
        low = Math.min(low, y);
        high = Math.max(high, y);
        count++;
      }
    }
    check(maxStep <= 0.2, label + " step too high at " + maxStep + " m");
    if (chair) check(hits >= 6 && hits <= 10, "Incorrect chair footprint, saw " + hits + " collisions");
    else samples += count;
    routes.push({
      label,
      count,
      hits,
      maxStep: +maxStep.toFixed(3),
      low: +low.toFixed(3),
      high: +high.toFixed(3),
    });
    return { end: previous, rise: previous - low, maxStep };
  }
  walk("Tatham west path", [
    [194.6, 251.59],
    [219.65, 305.39],
  ]);
  walk("Deck east-west", [
    [189, 215.74],
    [194, 216.01],
    [195.7, 218.03],
    [201.15, 218.03],
  ]);
  walk("Sign path", [
    [204.4, 201.2],
    [222.93, 225.65],
  ]);
  walk("Benches", [
    [158.24, 227.92],
    [170.1, 223.11],
    [186.96, 214.93],
  ]);
  walk("Deck north-south", [
    [195.2, 210],
    [195.2, 225],
  ]);
  walk("Deck south edge", [
    [189.54, 222.44],
    [201.61, 223.15],
  ]);
  walk(
    "Pride south",
    [
      [-5.4, 33.75],
      [5.4, 33.75],
    ],
    pride,
  );
  walk(
    "Pride centre",
    [
      [-5.4, 23.26],
      [5.4, 23.26],
    ],
    pride,
  );
  walk(
    "Pride north",
    [
      [-5.4, 12.4],
      [5.4, 12.4],
    ],
    pride,
  );
  walk(
    "Pride length",
    [
      [0, 12],
      [0, 35],
    ],
    pride,
  );
  const ramp = walk(
    "DP ramp",
    [
      [15.3, 8],
      [15.3, 1.188],
      [2, 1.188],
      [2, -3.48],
    ],
    dp,
  );
  const stairs = walk(
    "DP stairs",
    [
      [1.52, 7],
      [1.52, -3.48],
    ],
    dp,
  );
  // The two approaches start at different elevations on the sloping plaza.
  check(
    ramp.rise > 0.9 && stairs.rise > 1 && Math.abs(stairs.end - ramp.end) < 0.03,
    "DP stairs and ramp should climb to the same porch level",
  );
  check(ramp.maxStep < 0.065, "DP ramp has an unexpected lip");
  walk("SLC entrance", [
    [-79.2, -100.2],
    [-93.71, -93.54],
  ]);
  walk(
    "PAC steps",
    [
      [0, 20],
      [0, 0.345],
    ],
    [-165.29, -41.58, -0.287],
  );
  walk(
    "Gathering Circle",
    [
      [-9.5, 0],
      [9.5, 0],
    ],
    [-85.02, -132.8, 0],
  );
  walk(
    "At sign",
    [
      [-3, 2.14],
      [3, 2.14],
    ],
    [209.15, 216.89, 2.217],
  );
  walk(
    "Through chair",
    [
      [188.65, 216.18],
      [194.99, 217.3],
      [201.9, 217.92],
    ],
    undefined,
    true,
  );

  // Check the platform surface separately from the paths that approach it.
  const deck = world.groundHeight(195.2, 218.03);
  function obstacle(label, x, z) {
    check(world.blocked(x, z, 0.31), label + " did not collide at " + x + ", " + z);
    check(Math.abs(world.groundHeight(x, z) - deck) < 0.01, label + " is off the flat deck");
  }
  for (const [x, z] of [
    [192.08, 218.63],
    [197.29, 215.12],
    [198.18, 220.34],
  ]) {
    obstacle("Umbrella", x, z);
    for (let j = 0; j < 4; j++) {
      const angle = (j * Math.PI) / 2 + 0.41;
      obstacle("Chair", x + 1.375 * Math.sin(angle), z + 1.375 * Math.cos(angle));
    }
  }

  // Wide margins admit trim and planting but catch vertices accidentally
  // authored in world coordinates and transformed again by the local frame.
  const bounds = {
    "Tatham Centre": [193, 233, 252, 326],
    "Dana Porter Library": [103, 160, 179, 237],
    "Arts Quad": [155, 204, 221, 257],
    PAC: [-226, -163, -115, -24],
    "SLC and PAC": [-138, -139, -75, -62],
    "BMH Green": [-100, -145, -70, -121],
  };
  const found = new Set();
  let triangles = 0,
    meshes = 0;
  world.group.traverse((mesh) => {
    const area = mesh.name.split(" • ")[0];
    if (!mesh.isMesh || !Object.hasOwn(bounds, area)) return;
    const g = mesh.geometry;
    check(
      g.index?.count && g.attributes.position.array.every(Number.isFinite),
      mesh.name + " has invalid geometry",
    );
    g.computeBoundingBox();
    const { min, max } = g.boundingBox;
    const [west, north, east, south] = bounds[area];
    check(
      min.x >= west && max.x <= east && min.z >= north && max.z <= south && min.y >= -6 && max.y < 51,
      mesh.name + " outside expected bounds",
    );
    found.add(area);
    triangles += g.index.count / 3;
    meshes++;
  });
  check(
    found.size === Object.keys(bounds).length && meshes >= 8,
    "Missing central geometry: " + [...found].join(", "),
  );

  // Keep the real starting population, including distant geese. Check the
  // active matrix ranges on each step through collection, flight and landing.
  const near = { x: 218.14, z: 223.4, y: world.groundHeight(218.14, 223.4) + 1.54 };
  const parts = [];
  flock.group.traverse((mesh) => {
    if (mesh.isInstancedMesh) parts.push(mesh);
  });
  const bodies = flock.group.getObjectByName("Canada geese • mantle, folded wings and tail");
  const legs = flock.group.getObjectByName("Canada geese • legs");
  const feet = flock.group.getObjectByName("Canada geese • webbed feet");
  const necks = flock.group.getObjectByName("Canada geese • head and neck");
  const flight = flock.group.getObjectByName("Following airborne Canada geese");
  check(bodies && legs && feet && necks && flight?.children.length, "Missing goose meshes");
  function matrices() {
    check(
      necks.count === bodies.count && legs.count === 2 * bodies.count && feet.count === legs.count,
      "Ground flock part counts disagree",
    );
    for (const part of parts) {
      const matrix = part.instanceMatrix;
      check(part.count >= 0 && part.count <= matrix.count, part.name + " instance count overflow");
      for (let i = 0; i < 16 * part.count; i++)
        if (!Number.isFinite(matrix.array[i])) throw new Error(part.name + " has non-finite matrix data");
    }
  }
  flock.refreshVisible(near);
  matrices();
  check(bodies.count > 0, "No local geese at the quad");
  const joined = flock.honk(near);
  check(
    joined > 0 && flock.following === joined && flock.honk(near) === 0,
    "Honk collection or duplicate collection failed",
  );
  const foot = feet.instanceMatrix.array.slice(0, 32);
  for (let i = 0; i < 30; i++) {
    flock.update(1 / 60, near, { airborne: false });
    matrices();
  }
  check(
    foot.some((v, i) => Math.abs(feet.instanceMatrix.array[i] - v) > 0.001),
    "Feet did not move",
  );
  check(flock.beginFlight(near, 0) === joined, "Flight changed follower count");
  for (let i = 1; i <= 180; i++) {
    flock.update(1 / 60, { ...near, y: near.y + 22, z: near.z - (16 * i) / 180 }, { airborne: true });
    matrices();
  }
  const air = flock.flightSnapshot();
  check(air.length === joined && new Set(air.map((b) => b.slot)).size === joined, "Inconsistent flying formation");
  check(
    air.every((b) => [b.x, b.y, b.z, b.yaw, b.bank].every(Number.isFinite) && !b.landing) &&
      air.some((b) => b.y > near.y + 3),
    "Geese failed to climb",
  );
  check(
    flight.children.every((part) => part.count === joined),
    "Invisible or missing flying parts",
  );
  for (let i = 0; i < 900; i++) {
    flock.update(1 / 60, { ...near, z: near.z - 16 }, { airborne: false });
    matrices();
  }
  check(
    flock.airborneCount === 0 && flock.following === joined && flight.children.every((part) => part.count === 0),
    "Flock failed to land or lost followers",
  );
  return { routes, samples, meshes, triangles, joined };
}

async function run() {
  const browser = await chromium.launch({
    channel: process.env.PW_CHANNEL || "chrome",
    headless: true,
    args: ["--enable-unsafe-swiftshader", "--disable-extensions", "--disable-component-update"],
  });
  try {
    const page = await browser.newPage({ viewport: { width: 896, height: 504 } });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.setDefaultTimeout(90000);
    await page.route(/\/campus-engine\.js(?:\?.*)?$/, (route) =>
      route.fulfill({
        contentType: "application/javascript",
        body: instrumented,
      }),
    );
    await page.goto(url);
    await page.waitForFunction(() => window.centralCheck || document.querySelector(".failed"));
    const report = await page.evaluate(inspect);
    if (errors.length) throw new Error(errors.join("\n"));
    if (process.argv.includes("--verbose")) console.table(report.routes);
    console.log(
      "Central checks passed",
      report.samples,
      "clear samples, 15 deck obstacles,",
      report.meshes,
      "meshes,",
      report.triangles,
      "triangles,",
      report.joined,
      "geese collected, flown and landed",
    );
  } finally {
    await browser.close();
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
