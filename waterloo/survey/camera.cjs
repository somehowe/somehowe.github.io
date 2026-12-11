const { chromium } = require("playwright-core"),
  fs = require("fs"),
  path = require("path"),
  { pathToFileURL } = require("url");
const [folder = path.join(__dirname, ".."), dir = "shots", ...keys] =
  process.argv.slice(2);
const cams = JSON.parse(
  fs.readFileSync(process.env.VIEWS || path.join(__dirname, "views.json")),
);
const stats = {};
let errors = 0;
const base = pathToFileURL(path.resolve(folder, "index.html")).toString();
(async () => {
  const browser = await chromium.launch({
    channel: process.env.PW_CHANNEL || "chrome",
    headless: true,
    args: [
      "--enable-unsafe-swiftshader",
      "--disable-extensions",
      "--disable-background-timer-throttling",
      "--disable-component-update",
    ],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: +process.env.W || 896, height: +process.env.H || 504 },
    });
    page.setDefaultTimeout(90000);
    page.on("pageerror", (e) => {
      errors++;
      console.error(e.stack);
    });
    page.on("console", (m) => {
      if (m.type() === "error") errors++;
      if (m.type() === "error" || m.type() === "warning")
        console.log(m.text().slice(0, 1700));
    });
    await page.route("**/campus-engine.js*", async (route) => {
      let src = fs.readFileSync(folder + "/campus-engine.js", "utf8");
      const start = src.lastIndexOf("requestAnimationFrame(ea)");
      if (start < 0) throw Error("no hook");
      src =
        src.slice(0, start) +
        `(window.camTest={a,e,r,h,c,n,g,b,E,T,y,x,v,m,p,ht,En,Ue,Et,sky,play:()=>requestAnimationFrame(ea)})` +
        src.slice(start + 25);
      await route.fulfill({ contentType: "application/javascript", body: src });
    });
    let t = Date.now();
    await page.goto(base);
    await page.waitForFunction(
      () => window.camTest || document.querySelector(".failed"),
    );
    console.log(
      "loaded",
      Date.now() - t,
      await page.evaluate(() => [
        document.body.className,
        !!window.camTest,
        window.camTest?.e.info?.render,
      ]),
    );
    fs.mkdirSync(dir, { recursive: true });
    for (let k of keys.length ? keys : Object.keys(cams)) {
      if (!cams[k]) throw Error("Unknown pose " + k);
      const data = await page.evaluate(
        ({ cam, quality, hour, name, frames }) => {
          const { a, e, r, h, c, E, T, y, x, v, m, p, ht, Ue, Et } = camTest;
          if (!e.info) throw Error("No WebGL");
          if (name.startsWith("ION")) {
            const south = name.startsWith("IONW") || ["IONdeck"].includes(name);
            camTest.g.callAt("waterloo", south ? "southbound" : "northbound");
            camTest.g.callAt("laurier", south ? "northbound" : "southbound");
          }
          const [x0, z0, bearing, pitch, fov, alt = 1.65] = cam,
            rad = Math.PI / 180;
          T.group.visible = y.group.visible = x.group.visible = false;
          if (quality && Ue.quality !== quality) {
            Ue.quality = quality;
            Et();
            h.setQuality(quality);
          }
          if (hour) c.setTime(hour);
          let eye = [x0, h.groundHeight(x0, z0) + alt, z0],
            look;
          if (Array.isArray(x0)) {
            eye = x0;
            look = z0;
            a.fov = bearing;
          } else {
            look = [
              x0 + Math.sin(rad * bearing) * 20,
              eye[1] + 20 * Math.tan(rad * pitch),
              z0 - 20 * Math.cos(rad * bearing),
            ];
            a.fov = (2 * Math.atan(Math.tan(rad * fov * 0.5) / a.aspect)) / rad;
          }
          a.position.set(...eye);
          a.lookAt(...look);
          a.updateProjectionMatrix();
          ht.set(...eye);
          E.refreshVisible(ht);
          m.update(0, ht);
          p.update(0, ht);
          h.updateSurface(ht.x, ht.z);
          c.update(a, ht);
          const timing = {};
          if (frames) {
            const gl = e.getContext(),
              pixel = new Uint8Array(4),
              samples = [];
            for (let i = 0; i < frames + 5; i++) {
              const step = performance.now();
              camTest.g.update(0.016);
              m.update(0.016, ht);
              p.update(0.016, ht);
              h.updateSurface(ht.x, ht.z);
              c.update(a, ht);
              e.render(r, a);
              gl.readPixels(1, 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
              if (i >= 5) samples.push(performance.now() - step);
            }
            samples.sort((a, b) => a - b);
            timing.median = +samples[Math.floor(frames / 2)].toFixed(2);
            timing.p90 = +samples[Math.floor(frames * 0.9)].toFixed(2);
          }
          e.render(r, a);
          return {
            url: e.domElement.toDataURL("image/jpeg", 0.95),
            calls: e.info.render.calls,
            tri: e.info.render.triangles,
            y: eye[1].toFixed(2),
            blockedAtGrade: h.blocked(eye[0], eye[2], 0.15),
            ...timing,
          };
        },
        {
          cam: cams[k],
          name: k,
          quality: process.env.Q,
          hour: process.env.HOUR,
          frames: +process.env.FRAMES || 0,
        },
      );
      fs.writeFileSync(
        path.join(dir, k + ".jpg"),
        Buffer.from(data.url.split(",")[1], "base64"),
      );
      delete data.url;
      stats[k] = data;
      console.log(k, Date.now() - t, JSON.stringify(data));
    }
    fs.writeFileSync(
      path.join(dir, "report.json"),
      JSON.stringify(stats, null, 2),
    );
    if (errors) throw Error(errors + " browser errors");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
