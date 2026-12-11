// QA only. The browser receives a transient hook. Production has no test globals.
const { chromium } = require("playwright-core");
const fs = require("node:fs"),
  path = require("node:path"),
  { pathToFileURL } = require("node:url");
const root = path.resolve(process.argv[2] || path.join(__dirname, ".."));
const label = process.argv[3] || "candidate";
const report = { label, checks: [], errors: [] };
const check = (name, pass, detail = "") => {
  report.checks.push({ name, pass: !!pass, detail });
  console.log(
    pass ? "PASS" : "FAIL",
    name,
    JSON.stringify(detail).slice(0, 210),
  );
};
async function run(browser, flat) {
  const page = await browser.newPage({
    viewport: flat ? { width: 390, height: 844 } : { width: 960, height: 540 },
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(90000);
  page.on("pageerror", (e) => {
    report.errors.push(e.stack);
    console.log(e.message);
  });
  page.on("console", (m) => {
    if (m.type() === "error") {
      report.errors.push(m.text().slice(0, 900));
      console.log(m.text().slice(0, 250));
    }
  });
  await page.addInitScript(
    ({ flat }) => {
      if (flat) {
        const get = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (key, ...args) {
          return key === "webgl2" ? null : get.call(this, key, ...args);
        };
      }
      localStorage.setItem(
        "waterloo-explorer-settings",
        '{"quality":"auto","sound":false,"time":"afternoon"}',
      );
    },
    { flat },
  );
  await page.route("**/campus-engine.js*", async (route) => {
    const src = fs.readFileSync(path.join(root, "campus-engine.js"), "utf8");
    const hook =
      "(window.qa={n,t,r,a,h,v,E,e,g,b,c,En,jr,Dl,Ut,Mt,xt,yt,Q,sky,Wt,j,mt,Ue,Et,Kt," +
      "status:()=>({cycling:K,flight:v.active,overhead,riding:g.riding,yaw:S,started:C})," +
      "tick(dt){g.update(dt);jr(dt);Dl(dt)},select:selectView})";
    const i = src.lastIndexOf("requestAnimationFrame(ea)");
    if (i < 0) throw Error("Startup hook missing");
    await route.fulfill({
      contentType: "application/javascript",
      body: src.slice(0, i) + hook + src.slice(i + 25),
    });
  });
  const time = Date.now();
  await page.goto(pathToFileURL(path.join(root, "index.html")).href);
  await page.waitForFunction(
    () => window.qa || document.querySelector(".failed"),
  );
  const state = await page.evaluate(() => ({
    renderer: !!window.qa?.e?.info,
    overhead: window.qa?.status().overhead,
    start: !document.getElementById("play").disabled,
  }));
  check(
    flat ? "WebGL fallback" : "3D startup",
    state.start && state.overhead === flat,
    { state, ms: Date.now() - time },
  );
  if (!state.start) return;
  await page.screenshot({
    path: label + (flat ? "-mobile.png" : "-title.png"),
  });
  if (!flat) {
    const perf = await page.evaluate(() => {
      const { e, En, a, r, h } = qa,
        gl = e.getContext(),
        ext = gl.getExtension("WEBGL_debug_renderer_info");
      const times = [],
        row = new Uint8Array(4);
      for (let i = 0; i < 17; i++) {
        const t = performance.now();
        En(1 / 60);
        gl.readPixels(2, 2, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, row);
        if (i >= 4) times.push(performance.now() - t);
      }
      times.sort((a, b) => a - b);
      let invalid = [],
        tri = 0;
      r.traverse((o) => {
        if (!o.matrixWorld.elements.every(Number.isFinite))
          invalid.push(o.name);
        const geom = o.geometry;
        if (
          geom?.attributes.position &&
          !geom.attributes.position.array.every(Number.isFinite)
        )
          invalid.push(o.name);
      });
      return {
        median: times[6],
        p90: times[11],
        size: [gl.drawingBufferWidth, gl.drawingBufferHeight],
        gpu: ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
        calls: e.info.render.calls,
        tri: e.info.render.triangles,
        invalid,
        trees: h.trees.length,
        stairs: h.stairs.runs.length,
        bridges: h.bridges.length,
        glError: gl.getError(),
      };
    });
    report.perf = perf;
    check(
      "frame readback + geometry",
      perf.glError === 0 && !perf.invalid.length,
      perf,
    );
    if (process.env.PERFONLY) {
      await page.close();
      return;
    }
  }

  if (!flat) {
    const sizes = await page.evaluate(() => {
      const { n } = qa;
      const data = JSON.parse(JSON.stringify(n));
      return {
        buildings: data.buildings.length,
        paths: data.paths.length,
        fixtures: data.furniture?.length,
        sampleCount: data.terrain.detail?.rowDeltaCm.length,
      };
    });
    check(
      "map data export",
      sizes.buildings > 100 &&
        sizes.paths > 100 &&
        sizes.fixtures > 400 &&
        sizes.sampleCount > 180000,
      sizes,
    );
  }
  await page.locator("#play").click();
  await page.keyboard.down("w");
  const move = await page.evaluate(() => {
    const { b, En, tick, h, a } = qa,
      orig = b.clone();
    for (let i = 0; i < 24; i++) tick(0.03);
    En(0);
    return {
      walk: b.distanceTo(orig),
      ...qa.status(),
      open: !h.blocked(b.x, b.z, 0.23),
      eye: a.position.y,
    };
  });
  await page.keyboard.up("w");
  check("free roam", move.started && move.open && move.walk > 0.1, move);
  if (flat) {
    await page.locator("#mini-button").click();
    check("mobile map", await page.locator("#search-field").isVisible());
    await page.close();
    return;
  }
  await page.keyboard.down("q");
  const camera = await page.evaluate(() => {
    const { a, h, tick } = qa,
      prev = a.quaternion.clone();
    for (let i = 0; i < 20; i++) tick(0.035);
    const p = a.position;
    return {
      angle: prev.angleTo(a.quaternion),
      clear: p.y - h.groundHeight(p.x, p.z),
      blocked: h.blocked(p.x, p.z, 0.1),
    };
  });
  await page.keyboard.up("q");
  check(
    "camera turn + ground clearance",
    camera.angle > 0.15 && camera.clear > 0.1 && !camera.blocked,
    camera,
  );
  await page.keyboard.press("v");
  await page.evaluate(() => qa.En(0));
  check(
    "illustrated map mode",
    await page.evaluate(() => qa.status().overhead),
  );
  await page.keyboard.press("v");
  await page.evaluate(() => qa.En(0));
  await page.keyboard.press("m");
  await page.waitForSelector("#search-field");
  for (const code of [
    "MC",
    "DC",
    "M3",
    "M4",
    "QNC",
    "DP",
    "SLC",
    "PAC",
    "E5",
    "E7",
    "RCH",
    "CMH",
    "UWP",
  ]) {
    await page.fill("#search-field", code);
    const text = await page.locator("#results").innerText();
    check(
      "map lookup " + code,
      text.toUpperCase().includes(code),
      text.slice(0, 50),
    );
  }

  for (const keyword of [
    "PSE",
    "Engineering 7",
    "Math Three",
    "University of Waterloo Place",
  ]) {
    await page.fill("#search-field", keyword);
    const result = await page.locator("#results").innerText();
    check(
      "alternate name " + keyword,
      result.includes(
        keyword === "Math Three"
          ? "M3"
          : keyword.endsWith("Place")
            ? "UWP"
            : "E7",
      ),
      result.slice(0, 90),
    );
  }
  await page.evaluate(() => {
    qa.xt()?.close();
  });
  const destinations = await page.evaluate(() => {
    const { h, n, Ut, b, En, a, Wt } = qa;
    const result = [];
    for (const code of [
      "MC",
      "DC",
      "M3",
      "M4",
      "QNC",
      "DP",
      "SLC",
      "PAC",
      "E5",
      "E7",
      "RCH",
      "CMH",
      "UWP",
    ]) {
      const goal = n.buildings.find(
        (t) => (t.short === code || t.ref === code) && !t.part,
      );
      if (!goal) {
        result.push([code, "absent"]);
        continue;
      }
      const before = b.clone();
      Ut(goal);
      const nearest = Math.min(
        ...goal.ring.map(([x, z]) => Math.hypot(x - b.x, z - b.z)),
      );
      result.push([
        code,
        Math.round(nearest),
        !h.blocked(b.x, b.z, 0.4),
        Math.round(b.y * 10) / 10,
      ]);
    }
    return result;
  });
  check(
    "landing points",
    destinations.every((x) => x[1] < 80 && x[2]),
    destinations,
  );
  await page.evaluate(() => {
    location.hash = "slc-bike";
  });
  await page.waitForTimeout(200);
  const ride = await page.evaluate(() => qa.status().cycling);
  if (!ride) await page.keyboard.press("b");
  await page.keyboard.down("w");
  const bike = await page.evaluate(() => {
    const { b, tick, h } = qa,
      old = b.clone();
    for (let i = 0; i < 30; i++) tick(0.03);
    return {
      ...qa.status(),
      travel: b.distanceTo(old),
      safe: !h.blocked(b.x, b.z, 0.23),
    };
  });
  await page.keyboard.up("w");
  check(
    "cycling and clearance",
    bike.cycling && bike.safe && bike.travel > 0.05,
    bike,
  );
  if (bike.cycling) await page.keyboard.press("b");
  const route = await page.evaluate(() => {
    const { Wt, n, b } = qa;
    const goal = n.buildings.find((b) => b.short === "MC" && !b.part);
    return Wt.showWalkingRoute(b, goal).length;
  });
  check("route from SLC to MC", route > 1, route);

  const track = await page.evaluate(() => {
    const { h, g } = qa;
    const island = g.stations.find((s) => s.id === "waterloo"),
      roughness = [],
      grades = [];
    let previous,
      maxStep = 0,
      blocked = 0,
      samples = 0;
    for (const side of [-1, 1]) {
      previous = undefined;
      for (let i = -30; i <= 29; i += 0.25) {
        const u = side * 1.14,
          x = 229.06 + 0.81915 * u - 0.57358 * i,
          z = -192.5 - 0.57358 * u - 0.81915 * i;
        const y = h.groundHeight(x, z);
        if (h.blocked(x, z, 0.3)) blocked++;
        if (previous !== undefined)
          maxStep = Math.max(maxStep, Math.abs(previous - y));
        previous = y;
        samples++;
      }
    }
    for (const p of island.platforms) {
      const path = g.debug.paths[p.lineIndex];
      let last = null;
      for (let i = -30; i <= 30; i += 0.5) {
        const y = path.sample(p.distance + i).y;
        grades.push(y);
        if (last !== null) roughness.push(Math.abs(y - last));
        last = y;
      }
    }
    return {
      samples,
      blocked,
      maxStep,
      maxGradeChange: Math.max(...roughness),
      deck: island.y,
      rail: Math.max(...grades) + 0.189,
    };
  });
  check(
    "platform clearances and rail continuity",
    track.blocked === 0 &&
      track.maxStep < 0.18 &&
      track.maxGradeChange < 0.06 &&
      Math.abs(track.deck - track.rail - 0.35) < 0.08,
    track,
  );
  const transit = await page.evaluate(() => {
    const { g, b, h } = qa;
    const results = [];
    for (const dir of ["northbound", "southbound"]) {
      const station = g.stations.find((v) => v.id === "waterloo"),
        platform = station.platforms.find((p) => p.direction === dir);
      b.set(platform.x, platform.deck, platform.z);
      g.callAt("waterloo", dir);
      g.update(0);
      const accessible = g.nearby(b, dir),
        boarded = g.board(b, dir);
      const start = g.ridePose();
      for (let i = 0; i < 50; i++) g.update(0.1);
      const end = g.ridePose(),
        next = g.arriveNext(),
        exit = g.exit();
      results.push({
        dir,
        boarded,
        near: accessible?.canBoard,
        moved: Math.hypot(end.x - start.x, end.z - start.z),
        next: next?.name,
        exit: !!exit,
      });
    }
    return results;
  });
  check(
    "ION call, board, movement, next stop and exit",
    transit.every(
      (t) => t.near && t.boarded && t.moved > 1 && t.next && t.exit,
    ),
    transit,
  );
  await page.evaluate(() => qa.Q());
  await page.keyboard.down("w");
  const flight = await page.evaluate(() => {
    const { b, Q, tick, a, h, v } = qa;
    const copy = b.clone();
    for (let i = 0; i < 48; i++) tick(0.033);
    return {
      ...qa.status(),
      travel: b.distanceTo(copy),
      height: b.y - h.groundHeight(b.x, b.z),
      finite: a.position.toArray().every(Number.isFinite),
    };
  });
  await page.keyboard.up("w");
  check(
    "free flight",
    flight.flight && flight.finite && flight.height > 3 && flight.travel > 1,
    flight,
  );
  const race = await page.evaluate(() => {
    const { sky, b, v, h, tick } = qa;
    sky.brief();
    document.getElementById("race-go").click();
    const ready = sky.active && v.active;
    const blocked = [];
    for (let i = 0; i < 94; i++) tick(0.035);
    const origin = b.clone(),
      indices = [];
    for (const gate of sky.course) {
      const start = b.clone();
      for (let i = 1; i <= 40; i++) {
        const t = i / 40,
          x = start.x + (gate.x - start.x) * t,
          y = start.y + (gate.y - 1.2 - start.y) * t,
          z = start.z + (gate.z - start.z) * t;
        if (!v.clearAt(x, y, z, 0.6, 1)) blocked.push([gate.name, i]);
        b.set(x, y, z);
        sky.update(0.04, gate.angle, { velocity: { x: 0, z: 23 } });
        if (!sky.active || sky.course[sky.index] !== gate) break;
      }
      indices.push(sky.index);
    }
    const record = JSON.parse(
      localStorage.getItem("waterloo-explorer.sky.v1") || "null",
    );
    const ok = !!record && record.splits?.length === 8;
    if (ok) {
      document.getElementById("race-ghost").checked = true;
      document.getElementById("race-go").click();
      for (let i = 0; i < 110; i++) tick(0.035);
    }
    const ghost = !!sky.ghost;
    sky.stop();
    return {
      ready,
      indices,
      blocked: blocked.length,
      examples: blocked.slice(0, 4),
      saved: ok,
      ghost,
    };
  });
  check(
    "eight-ring sweep, ghost save and replay",
    race.ready && !race.blocked && race.saved && race.ghost,
    race,
  );
  const times = await page.evaluate(() => {
    const { c, En } = qa,
      sun = [];
    for (const key of ["morning", "afternoon", "golden", "night", "live"]) {
      const input = document.getElementById("time");
      if (!input.querySelector('option[value="' + key + '"]')) continue;
      input.value = key;
      input.dispatchEvent(new Event("input"));
      En(0.015);
      sun.push([
        key,
        ...c.sun.position
          .clone()
          .sub(c.sun.target.position)
          .normalize()
          .toArray()
          .map((n) => Math.round(n * 100) / 100),
      ]);
    }
    return sun;
  });
  check(
    "sun position, presets and live time",
    times.length === 5 &&
      times[0][1] > 0 &&
      times[1][1] < 0 &&
      times[2][2] < 0.25,
    times,
  );
  await page.close();
}
(async () => {
  const browser = await chromium.launch({
    channel: process.env.PW_CHANNEL || "chrome",
    headless: true,
    args: [
      "--enable-unsafe-swiftshader",
      "--disable-extensions",
      "--disable-component-update",
    ],
  });
  try {
    await run(browser, false);
    if (!process.env.PERFONLY) await run(browser, true);
  } catch (e) {
    report.errors.push(e.stack);
    console.log(e.stack);
  } finally {
    fs.writeFileSync(label + ".json", JSON.stringify(report, null, 2));
    await browser.close();
    if (report.errors.length || report.checks.some((x) => !x.pass))
      process.exitCode = 1;
  }
})();
