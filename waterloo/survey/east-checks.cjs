// Run with Node, playwright-core and the installed Google Chrome.
"use strict";
const { chromium } = require("playwright-core");
const { readFileSync } = require("node:fs");
const { resolve } = require("node:path");
const { pathToFileURL } = require("node:url");

const campus = resolve(__dirname, "..");
const url = pathToFileURL(resolve(campus, "index.html")).href;
const source = readFileSync(resolve(campus, "campus-engine.js"), "utf8");
// Keep the production files intact. Pause the test page before the first
// continuous frame so only the controlled updates below advance the actors.
const hook = "requestAnimationFrame(ea)";
const start = source.lastIndexOf(hook);
if (start < 0) throw new Error("Update the campus-engine startup hook before running this test.");
const instrumented =
  source.slice(0, start) +
  "(window.eastChecks = { world: h, paths: n.paths, traffic: m, students: p })" +
  source.slice(start + hook.length);

function inspect() {
  const { world, paths, traffic, students } = window.eastChecks;
  const failures = [],
    routes = [],
    probes = [];
  const round = (value) => +value.toFixed(3);
  const radius = 0.34;
  function checkPoint(label, x, z, solid = false) {
    const y = world.groundHeight(x, z);
    const clearance = world.ceilingHeight(x, z) - y;
    const blocked = world.blocked(x, z, radius);
    if (!Number.isFinite(y) || solid !== blocked || (!solid && !(clearance >= 2.17)))
      failures.push({ label, x, z, y, clearance, blocked });
    return { label, x, z, y, clearance };
  }

  // Wall nodes are physical ends of exterior paths. The camera stops
  // short of the wall even though the original line reaches the facade.
  const ways = [
    [182950755, "E5 terrace"],
    [182950756, "E5 doors", "end"],
    [265309878, "E5 rail crossing"],
    [265309885, "E5 west path"],
    [265309887, "E5 stair base"],
    [741772411, "PSE atrium", "start"],
    [741772412, "PSE shelter"],
    [382676551, "E6 service lane"],
    [186942848, "RCH north plaza"],
    [186942857, "RCH upper approach"],
    [186942872, "RCH lower approach"],
    [186942877, "RCH north frontage"],
    [187714497, "RCH north doors", "start"],
    [186942860, "RCH east path"],
    [186942869, "RCH south doors", "end"],
    [187709353, "RCH upper south approach"],
    [709818270, "CMH doors", "start"],
    [1315227752, "CMH south path"],
    [1370439154, "CMH service crossing"],
    [1370439155, "CMH entrance approach"],
    [145078999, "UW Place courts", "end"],
  ];
  function record(label, points, direction = 0) {
    let maxStep = 0;
    for (let i = 1; i < points.length; i++) {
      const change = points[i].y - points[i - 1].y;
      maxStep = Math.max(maxStep, Math.abs(change));
      if (Math.abs(change) > 0.24 || change * direction < -0.02) failures.push({ ...points[i], change });
    }
    const route = {
      label,
      samples: points.length,
      rise: round(points.at(-1).y - points[0].y),
      maxStep: round(maxStep),
      surfaceError: 0,
    };
    routes.push(route);
    for (const point of points) probes.push({ ...point, route });
    return route;
  }
  for (const [id, label, wall] of ways) {
    const line = paths.find((path) => path.id === id)?.points;
    if (!line || line.length < 2) throw new Error("Missing path " + id);
    const points = [];
    for (let i = 1; i < line.length; i++) {
      const [x, z] = line[i - 1],
        dx = line[i][0] - x,
        dz = line[i][1] - z;
      const length = Math.hypot(dx, dz),
        n = Math.ceil(length / 0.23);
      for (let j = i === 1 ? 0 : 1; j <= n; j++) {
        if (wall === "start" && i === 1 && (length * j) / n < 0.6) continue;
        if (wall === "end" && i === line.length - 1 && (length * (n - j)) / n < 0.6) continue;
        points.push(checkPoint(label, x + (dx * j) / n, z + (dz * j) / n));
      }
    }
    record(label, points);
  }

  for (const [id, label, steps] of [
    [182090042, "E5 west stairs", 32],
    [182950655, "RCH south stairs", -19],
    [182950660, "RCH north stairs", -16],
    [709818271, "CMH stairs", -9],
  ]) {
    const run = world.stairs.runs.find((s) => s.id === id);
    if (!run || run.n !== Math.abs(steps)) throw new Error("Unexpected step count on " + label);
    const points = [];
    for (let j = 0; j <= run.n * 4; j++) {
      const d = (run.span * j) / (run.n * 4);
      points.push(checkPoint(label, run.x + d * run.dx, run.z + d * run.dz));
    }
    const rise = record(label, points, Math.sign(steps)).rise;
    if (Math.abs(rise - steps * 0.16) > 0.12) failures.push({ label, rise, steps });
  }
  for (const [name, x, z] of [
    ["E5 to E3", 312, -72.75],
    ["PSE to E6", 387, -172],
  ]) {
    const point = checkPoint(name, x, z);
    if (!(point.clearance > 7 && point.clearance < 10)) failures.push(point);
  }
  for (const [x, z] of [
    [323.6, -81.72],
    [334.62, -92.66],
    [290.2, -55.34],
  ])
    checkPoint("Engineering bridge pier", x, z, true);
  for (const [x, z] of [
    [324, -134],
    [348, -160],
    [626, 121],
    [259, 120],
    [709, 98],
  ])
    checkPoint("Interior solid", x, z, true);

  const expected = { E5: 1, E7: 2, RCH: 1, CMH: 1, UWP: 7 };
  let meshes = 0,
    triangles = 0;
  world.group.traverse((mesh) => {
    const code = mesh.userData?.landmark;
    if (!Object.hasOwn(expected, code)) return;
    const { index, attributes } = mesh.geometry;
    const { position, normal, color, glazing } = attributes;
    if (
      !index?.count ||
      !position ||
      !normal ||
      !color ||
      !glazing ||
      index.array.some((i) => i >= position.count) ||
      Object.values(attributes).some(
        (attr) => attr.count !== position.count || !attr.array.every(Number.isFinite),
      ) ||
      glazing.array.some((v) => v < 0 || v > 1) ||
      (!mesh.name.includes("bike shelter") && !glazing.array.some((v) => v > 0))
    )
      failures.push({ label: "Invalid exterior geometry", name: mesh.name });
    expected[code]--;
    meshes++;
    triangles += (index?.count || 0) / 3;
  });
  if (Object.values(expected).some((n) => n !== 0))
    failures.push({ label: "Unexpected exterior batch counts", difference: expected });

  // Independently interpolate the rendered triangles at the route samples.
  // Stream them once through a small spatial index of occupied 3 m cells.
  const bins = new Map(),
    cell = (x) => Math.floor(x / 3),
    key = (x, z) => x * 10000 + z;
  for (const p of probes) {
    const k = key(cell(p.x), cell(p.z));
    if (!bins.has(k)) bins.set(k, []);
    bins.get(k).push(p);
  }
  world.group.traverse((mesh) => {
    const terrain = mesh.name.startsWith("Terrain ");
    if (
      !terrain &&
      !mesh.name.startsWith("Campus stair treads") &&
      !["E5", "CMH"].includes(mesh.userData?.landmark)
    )
      return;
    const pos = mesh.geometry.attributes.position.array,
      idx = mesh.geometry.index.array;
    for (let i = 0; i < idx.length; i += 3) {
      const a = idx[i] * 3,
        b = idx[i + 1] * 3,
        c = idx[i + 2] * 3;
      const x = pos[a],
        z = pos[a + 2],
        bx = pos[b],
        bz = pos[b + 2],
        cx = pos[c],
        cz = pos[c + 2];
      const det = (bx - x) * (cz - z) - (cx - x) * (bz - z);
      if (Math.abs(det) < 1e-8) continue;
      // Slabs and treads cover the intentionally depressed terrain below
      // stairs. Ignore thin trim, railings and non-horizontal faces.
      if (!terrain && (Math.abs(det) < 0.12 || pos[a + 1] !== pos[b + 1] || pos[a + 1] !== pos[c + 1]))
        continue;
      const u0 = cell(Math.min(x, bx, cx)),
        u1 = cell(Math.max(x, bx, cx));
      const v0 = cell(Math.min(z, bz, cz)),
        v1 = cell(Math.max(z, bz, cz));
      for (let u = u0; u <= u1; u++)
        for (let v = v0; v <= v1; v++) {
          const bucket = bins.get(key(u, v));
          if (!bucket) continue;
          for (const point of bucket) {
            const dx = point.x - x,
              dz = point.z - z;
            const p = (dx * (cz - z) - dz * (cx - x)) / det,
              q = (dz * (bx - x) - dx * (bz - z)) / det;
            if (p < -1e-6 || q < -1e-6 || p + q > 1.000001) continue;
            // Undo the renderer's 4 cm terrain offset. Exclude overhead canopies.
            const y = (1 - p - q) * pos[a + 1] + p * pos[b + 1] + q * pos[c + 1] + (terrain ? 0.04 : 0);
            if (terrain || y < point.y + 0.75) point.surface = Math.max(point.surface ?? -Infinity, y);
          }
        }
    }
  });
  for (const { route, x, z, y, surface } of probes) {
    const error = Math.abs(surface - y);
    route.surfaceError = Math.max(route.surfaceError, round(error));
    if (!(error <= 0.24)) failures.push({ label: route.label + " surface", x, z, y, surface });
  }

  // Advance the real route solvers, alternating sparse and crowded areas.
  const bodies = students.group.getObjectByName("Student jackets and backpacks");
  const shoes = students.group.getObjectByName("Student shoes");
  const wheels = traffic.group.getObjectByName("Rolling car wheels");
  const distant = traffic.group.getObjectByName("Distant tires");
  const shadows = traffic.group.getObjectByName("Vehicle contact shadows");
  let walkers = 0,
    vehicles = 0,
    worstContact = 0;
  const viewpoints = [
    [158, 240],
    [158, -95],
    [343, -141],
    [24, -35],
    [-96, -20],
    [622, 110],
  ];
  for (const [x, z] of viewpoints)
    for (let step = 0; step < 100; step++) {
      students.update(0.083, { x, z });
      traffic.update(0.083, { x, z });
      for (const group of [students.group, traffic.group])
        for (const mesh of group.children) {
          if (!mesh.isInstancedMesh) continue;
          if (mesh.count > mesh.instanceMatrix.count || !mesh.instanceMatrix.array.every(Number.isFinite))
            throw new Error("Invalid instance transforms for " + mesh.name);
        }
      const stats = traffic.stats();
      vehicles += shadows.count;
      if (
        shoes.count !== 2 * bodies.count ||
        wheels.count + distant.count !== 4 * shadows.count ||
        stats.visible + stats.visibleParked !== shadows.count
      )
        failures.push({ label: "Actor instance counts", x, z, step });
      const b = bodies.instanceMatrix.array,
        s = shoes.instanceMatrix.array;
      for (let j = 0; j < bodies.count; j++) {
        walkers++;
        const px = b[16 * j + 12],
          pz = b[16 * j + 14];
        if (world.blocked(px, pz, 0.28)) failures.push({ label: "Walker obstruction", px, pz });
        for (let k = 0; k < j; k++)
          if (Math.hypot(px - b[k * 16 + 12], pz - b[k * 16 + 14]) < 0.35)
            failures.push({ label: "Walker overlap", px, pz });
        // Sole bottom is 81 mm below the shoe pivot in model coordinates.
        const gap = (k) => s[k + 13] - 0.081 * s[k + 5] - world.groundHeight(s[k + 12], s[k + 14]);
        const error = Math.abs(Math.min(gap(32 * j), gap(32 * j + 16)));
        if (!(error <= 0.12)) failures.push({ label: "Foot contact", px, pz, error });
        worstContact = Math.max(worstContact, error);
      }
    }
  if (!walkers) failures.push({ label: "No pedestrians were visible" });
  if (!vehicles) failures.push({ label: "No vehicles were visible" });
  return {
    routes,
    samples: probes.length,
    meshes,
    triangles,
    walkers,
    vehicles,
    worstContact: round(worstContact),
    failures,
  };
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
    await page.route("**/campus-engine.js*", (route) =>
      route.fulfill({ contentType: "application/javascript", body: instrumented }),
    );
    await page.goto(url);
    await page.waitForFunction(() => window.eastChecks || document.querySelector(".failed"));
    if (await page.locator(".failed").count()) throw new Error(await page.locator(".failed").innerText());
    const report = await page.evaluate(inspect);
    if (process.argv.includes("--verbose")) console.table(report.routes);
    const failures = [...errors, ...report.failures];
    if (failures.length) {
      console.error(failures.slice(0, 10));
      throw new Error("East campus failed " + failures.length + " checks");
    }
    console.log(
      "East campus passed",
      report.samples,
      "route samples,",
      report.meshes,
      "meshes,",
      report.triangles,
      "triangles,",
      report.walkers,
      "walker and",
      report.vehicles,
      "vehicle positions in 600 updates",
    );
    console.log("Maximum absolute shoe contact error", report.worstContact, "m");
  } finally {
    await browser.close();
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
