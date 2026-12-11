// Waterloo Explorer runtime. Three.js r180 is shared with the district modules.
(() => {
  const {
    BufferGeometry: qt,
    BufferAttribute: ne,
    Color: Pt,
    Float32BufferAttribute: Bt,
    Vector3: O,
    CylinderGeometry: ie,
    Quaternion: $t,
    BoxGeometry: Zt,
    Group: Ft,
    Mesh: Nt,
    MeshLambertMaterial: zt,
    DoubleSide: te,
    ShapeUtils: Je,
    Vector2: Ct,
    TorusGeometry: Es,
    MathUtils: St,
    MeshPhongMaterial: Ss,
    Shape: Pe,
    ExtrudeGeometry: Ve,
    SphereGeometry: Qe,
    DataTexture: pi,
    RepeatWrapping: Xe,
    SRGBColorSpace: ce,
    LinearFilter: Ze,
    LinearMipmapLinearFilter: fn,
    MeshBasicMaterial: Ce,
    CatmullRomCurve3: Yi,
    TubeGeometry: _s,
    CanvasTexture: ye,
    PlaneGeometry: Ie,
    ShapeGeometry: Br,
    IcosahedronGeometry: Ji,
    InstancedMesh: we,
    Object3D: ze,
    DynamicDrawUsage: pn,
    RedFormat: _o,
    ConeGeometry: Er,
    Int8BufferAttribute: fr,
    Uint8BufferAttribute: pr,
    Path: bs,
    Vector4: Le,
    CircleGeometry: Rn,
    Matrix4: pe,
    Euler: dn,
    LineSegments: Ms,
    LineBasicMaterial: qi,
    StaticDrawUsage: cr,
    AdditiveBlending: Rs,
    ClampToEdgeWrapping: hi,
    NoColorSpace: oi,
    ShaderMaterial: Tn,
    Points: Mr,
    BackSide: sn,
    HemisphereLight: Ur,
    DirectionalLight: Nr,
    FogExp2: vr,
    WebGLRenderer: el,
    Scene: Ar,
    PerspectiveCamera: un,
    PCFShadowMap: Fr
  } = CampusThree;
  function me(n, t = !1) {
    let e = n[0].index !== null,
      i = new Set(Object.keys(n[0].attributes)),
      s = new Set(Object.keys(n[0].morphAttributes)),
      o = {},
      r = {},
      a = n[0].morphTargetsRelative,
      c = new qt(),
      l = 0;
    for (let h = 0; h < n.length; ++h) {
      let u = n[h],
        d = 0;
      if (e !== (u.index !== null))
        return (
          console.error(
            "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
              h +
              ". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.",
          ),
          null
        );
      for (let f in u.attributes) {
        if (!i.has(f))
          return (
            console.error(
              "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
                h +
                '. All geometries must have compatible attributes; make sure "' +
                f +
                '" attribute exists among all geometries, or in none of them.',
            ),
            null
          );
        (o[f] === void 0 && (o[f] = []), o[f].push(u.attributes[f]), d++);
      }
      if (d !== i.size)
        return (
          console.error(
            "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
              h +
              ". Make sure all geometries have the same number of attributes.",
          ),
          null
        );
      if (a !== u.morphTargetsRelative)
        return (
          console.error(
            "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
              h +
              ". .morphTargetsRelative must be consistent throughout all geometries.",
          ),
          null
        );
      for (let f in u.morphAttributes) {
        if (!s.has(f))
          return (
            console.error(
              "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
                h +
                ".  .morphAttributes must be consistent throughout all geometries.",
            ),
            null
          );
        (r[f] === void 0 && (r[f] = []), r[f].push(u.morphAttributes[f]));
      }
      if (t) {
        let f;
        if (e) f = u.index.count;
        else if (u.attributes.position !== void 0)
          f = u.attributes.position.count;
        else
          return (
            console.error(
              "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
                h +
                ". The geometry must have either an index or a position attribute",
            ),
            null
          );
        (c.addGroup(l, f, h), (l += f));
      }
    }
    if (e) {
      let h = 0,
        u = [];
      for (let d = 0; d < n.length; ++d) {
        let f = n[d].index;
        for (let g = 0; g < f.count; ++g) u.push(f.getX(g) + h);
        h += n[d].attributes.position.count;
      }
      c.setIndex(u);
    }
    for (let h in o) {
      let u = qf(o[h]);
      if (!u)
        return (
          console.error(
            "THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " +
              h +
              " attribute.",
          ),
          null
        );
      c.setAttribute(h, u);
    }
    for (let h in r) {
      let u = r[h][0].length;
      if (u === 0) break;
      ((c.morphAttributes = c.morphAttributes || {}),
        (c.morphAttributes[h] = []));
      for (let d = 0; d < u; ++d) {
        let f = [];
        for (let A = 0; A < r[h].length; ++A) f.push(r[h][A][d]);
        let g = qf(f);
        if (!g)
          return (
            console.error(
              "THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " +
                h +
                " morphAttribute.",
            ),
            null
          );
        c.morphAttributes[h].push(g);
      }
    }
    return c;
  }
  function qf(n) {
    let t,
      e,
      i,
      s = -1,
      o = 0;
    for (let l = 0; l < n.length; ++l) {
      let h = n[l];
      if (
        (t === void 0 && (t = h.array.constructor), t !== h.array.constructor)
      )
        return (
          console.error(
            "THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.",
          ),
          null
        );
      if ((e === void 0 && (e = h.itemSize), e !== h.itemSize))
        return (
          console.error(
            "THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.",
          ),
          null
        );
      if ((i === void 0 && (i = h.normalized), i !== h.normalized))
        return (
          console.error(
            "THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.",
          ),
          null
        );
      if ((s === -1 && (s = h.gpuType), s !== h.gpuType))
        return (
          console.error(
            "THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.",
          ),
          null
        );
      o += h.count * e;
    }
    let r = new t(o),
      a = new ne(r, e, i),
      c = 0;
    for (let l = 0; l < n.length; ++l) {
      let h = n[l];
      if (h.isInterleavedBufferAttribute) {
        let u = c / e;
        for (let d = 0, f = h.count; d < f; d++)
          for (let g = 0; g < e; g++) {
            let A = h.getComponent(d, g);
            a.setComponent(d + u, g, A);
          }
      } else r.set(h.array, c);
      c += h.count * e;
    }
    return (s !== void 0 && (a.gpuType = s), a);
  }
  var Io = [0.895, -0.446],
    Do = [0.446, 0.895],
    Po = 11.6;
  function ue(n, t, e) {
    return [n * Io[0] + t * Do[0], e, n * Io[1] + t * Do[1]];
  }
  function wv([n, t]) {
    return [n * Io[0] + t * Io[1], n * Do[0] + t * Do[1]];
  }
  function $h(n) {
    let e =
      n.reduce((i, s, o) => {
        let r = n[(o + 1) % n.length];
        return i + s[0] * r[1] - r[0] * s[1];
      }, 0) > 0
        ? 1
        : -1;
    return n
      .map((i, s) => {
        let o = n[(s + 1) % n.length],
          r = Math.hypot(o[0] - i[0], o[1] - i[1]),
          a = (o[0] - i[0]) / r,
          c = (o[1] - i[1]) / r;
        return { a: i, b: o, length: r, du: a, dv: c, nu: c * e, nv: -a * e };
      })
      .filter((i) => i.length > 0.25);
  }
  function $i(n, t, e, i = 0.15) {
    return ue(n.a[0] + n.du * t + n.nu * i, n.a[1] + n.dv * t + n.nv * i, e);
  }
  function Ev() {
    let n = [];
    function t(a, c) {
      let l = a.index ? a.toNonIndexed() : a;
      (l !== a && a.dispose(), l.deleteAttribute("uv"));
      let h = new Pt(c),
        u = new Float32Array(l.attributes.position.count * 3);
      for (let d = 0; d < l.attributes.position.count; d++) h.toArray(u, d * 3);
      (l.setAttribute("color", new ne(u, 3)), n.push(l));
    }
    function e(a, c, l, h, u) {
      let d = new qt();
      (d.setAttribute(
        "position",
        new Bt([...a, ...c, ...l, ...a, ...l, ...h], 3),
      ),
        d.computeVertexNormals(),
        t(d, u));
    }
    function i(a, c, l, h, u, d, f = 0.15) {
      l - c < 0.025 ||
        u - h < 0.015 ||
        e($i(a, c, h, f), $i(a, l, h, f), $i(a, l, u, f), $i(a, c, u, f), d);
    }
    function s(a, c, l, h) {
      let u = new O(...a),
        d = new O(...c),
        f = d.clone().sub(u),
        g = new ie(l, l, f.length(), 6);
      (g.applyQuaternion(
        new $t().setFromUnitVectors(new O(0, 1, 0), f.clone().normalize()),
      ),
        g.translate(...u.add(d).multiplyScalar(0.5).toArray()),
        t(g, h));
    }
    function o(a, c, l, h, u, d, f) {
      let g = new Zt(h, u, d);
      (g.rotateY(Math.atan2(0.446, 0.895)),
        g.translate(...ue(a, c, l)),
        t(g, f));
    }
    function r() {
      let a = new Ft();
      if (((a.name = "Davis Centre ribbon-window wings"), !n.length)) return a;
      let c = me(n, !1);
      n.forEach((h) => h.dispose());
      let l = new Nt(c, new zt({ vertexColors: !0, side: te }));
      return (
        (l.name = "Bronze ribbed wings and continuous glazing"),
        (l.castShadow = l.receiveShadow = !0),
        (l.userData.landmark = "DC"),
        a.add(l),
        a
      );
    }
    return { add: t, panel: i, quad: e, bar: s, box: o, finish: r };
  }
  function _v(n) {
    let t = [0, n.length],
      e = (s) => {
        if (Math.abs(n.du) > 0.001) {
          let o = (s - n.a[0]) / n.du;
          o > 0 && o < n.length && t.push(o);
        }
      },
      i = (s) => {
        if (Math.abs(n.dv) > 0.001) {
          let o = (s - n.a[1]) / n.dv;
          o > 0 && o < n.length && t.push(o);
        }
      };
    for (let s of [
      104, 130.4, 145.5, 157.3, 166.6, 169.4, 169.85, 175.5, 203.1, 211.55, 212, 224.9, 235,
    ])
      e(s);
    for (let s of [-106.85, -93.25, -91, -66, -66.8, -53.6, -52.3, -35.2, -31.4, -27.6, 14.5])
      i(s);
    return (
      t.sort((s, o) => s - o),
      t.slice(1).flatMap((s, o) => {
        let r = t[o],
          a = (r + s) / 2,
          c = n.a[0] + n.du * a,
          l = n.a[1] + n.dv * a;
        return l > 14.5
          ? []
          : l > -91 &&
              l < -66 &&
              ((c > 145.5 && c < 169.85) || (c > 211.55 && c < 235))
            ? []
            : (l > -52.3 && l < -27.6 &&
                ((c > 157.3 && c < 169.85) || (c > 211.55 && c < 224.9))) ||
                (l > -35.2 && l < -31.4 && c > 130.4 && c < 157.3)
              ? []
              : c > 103.7 && c < 166.8 && l > -107 && l < -93.2
                ? []
                : l > -66.85 &&
                    l < -53.55 &&
                    (Math.abs(c - 169.6) < 0.5 || Math.abs(c - 211.8) < 0.5)
                  ? []
                  : (Math.abs(l + 106.5) < 0.7 || Math.abs(l - 13.85) < 0.55) &&
                      ((c > 169.35 && c < 175.55) || (c > 203.05 && c < 212.05))
                    ? []
                    : [[r, s]];
      })
    );
  }
  function Ns(n, t, e, i, s, o, r = "#999b8a") {
    n.panel(t, e, i, s, o, r, 0.165);
    for (let a = s + 0.09; a < o - 0.015; a += 0.12)
      (n.panel(t, e, i, a, a + 0.025, "#737f73", 0.18),
        n.panel(t, e, i, a + 0.026, a + 0.043, "#b1b6a3", 0.183));
  }
  function il(n, t, e, i, s, o, r = 0) {
    n.panel(t, e, i, s, o, "#3b6575", 0.19);
    let a = Math.max(1, Math.round((i - e) / 1.68)),
      c = (i - e) / a;
    for (let l = 0; l < a; l++) {
      let h = e + l * c + 0.03,
        u = e + (l + 1) * c - 0.03;
      (n.panel(
        t,
        h,
        u,
        s + 0.055,
        o - 0.055,
        (l + r) % 9 === 0 ? "#91b2b5" : "#608d9e",
        0.205,
      ),
        (l + r * 3) % 13 === 1 &&
          n.panel(t, h, u, o - 0.42, o - 0.055, "#aabeb5", 0.215));
    }
    for (let l = 0; l <= a; l++)
      n.panel(t, e + l * c - 0.026, e + l * c + 0.026, s, o, "#b9c6bd", 0.235);
    for (let l of [s, o])
      n.panel(t, e, i, l - 0.045, l + 0.045, "#c2cbc0", 0.25);
  }
  function Sv(n, t, e, i, s, o) {
    let r = [
      [0.55, 2.9],
      [4.35, 6.65],
      [8.15, 10.4],
    ];
    (n.panel(t, e, i, s, s + Po, "#9a9c8b", 0.15),
      n.panel(t, e, i, s, s + 3.55, "#c0c0a9", 0.16));
    let a = 3;
    for (let c = 0; c < r.length; c++) {
      let [l, h] = r[c];
      (c > 0 && Ns(n, t, e, i, s + a, s + l - 0.08),
        il(n, t, e, i, s + l, s + h, o + c * 5),
        (a = h + 0.08));
    }
    (Ns(n, t, e, i, s + a, s + Po - 0.18),
      n.panel(t, e, i, s + Po - 0.18, s + Po + 0.06, "#c8cfc1", 0.24),
      n.panel(t, e, i, s + 0.05, s + 0.24, "#aaac96", 0.25));
  }
  function Jf(n, t, e, i, s) {
    let o = [],
      r = [
        [n + s, e + s, Math.PI],
        [t - s, e + s, -Math.PI / 2],
        [t - s, i - s, 0],
        [n + s, i - s, Math.PI / 2],
      ];
    for (let [a, c, l] of r)
      for (let h = 0; h <= 6; h++)
        o.push([
          a + Math.cos(l + (h * Math.PI) / 12) * s,
          c + Math.sin(l + (h * Math.PI) / 12) * s,
        ]);
    return o;
  }
  function Tv(n, t) {
    let e = Jf(104, 166.6, -106.8, -93.5, 0.85);
    for (let i of $h(e)) {
      let s = [0, i.length];
      for (let [o, r] of [
        [0, 114.8],
        [1, -99.1],
      ]) {
        let a = o === 0 ? i.du : i.dv;
        if (Math.abs(a) > 0.001) {
          let c = (r - i.a[o]) / a;
          c > 0 && c < i.length && s.push(c);
        }
      }
      s.sort((o, r) => o - r);
      for (let o = 1; o < s.length; o++) {
        let r = s[o - 1],
          a = s[o] - r,
          c = r + a / 2,
          l = i.a[0] + i.du * c,
          h = i.a[1] + i.dv * c;
        if (l < 114.81 && h < -99.09) continue;
        let u = { ...i, a: [i.a[0] + i.du * r, i.a[1] + i.dv * r], length: a };
        (n.panel(u, 0, u.length, t + 4.5, t + 13.6, "#8d9285", 0.055),
          Ns(n, u, 0, u.length, t + 4.5, t + 5.05),
          il(n, u, 0, u.length, t + 5.1, t + 8.05, 4),
          Ns(n, u, 0, u.length, t + 8.12, t + 9.35, "#969b8c"),
          il(n, u, 0, u.length, t + 9.4, t + 12.45, 9),
          Ns(n, u, 0, u.length, t + 12.52, t + 13.42),
          n.panel(u, 0, u.length, t + 13.42, t + 13.65, "#cbd3c5", 0.15),
          n.panel(u, 0, u.length, t + 4.45, t + 4.65, "#a6b7b0", 0.12));
      }
    }
    for (let i = 107; i < 157; i += 13.8)
      (n.bar(
        ue(i, -93.18, t + 12.8),
        ue(i + 12.4, -93.18, t + 4.7),
        0.027,
        "#a43c31",
      ),
        n.bar(
          ue(i, -93.18, t + 4.7),
          ue(i + 12.4, -93.18, t + 12.8),
          0.027,
          "#a43c31",
        ));
  }
  var zs = Jf(104, 114.8, -106.8, -99.1, 1.75),
    tu = zs.map(([n, t]) => {
      let [e, , i] = ue(n, t, 0);
      return [e, i];
    });
  function Rv(n, t) {
    for (let i of $h(zs)) {
      n.panel(i, 0, i.length, t + 0.12, t + 8.65, "#6996a5", 0.21);
      let s = Math.max(1, Math.round(i.length / 1.15)),
        o = i.length / s;
      for (let r = 0; r < 6; r++) {
        let a = t + 0.18 + r * 1.385,
          c = Math.min(t + 8.58, a + 1.32);
        for (let l = 0; l < s; l++) {
          let h = l * o + 0.045,
            u = (l + 1) * o - 0.045,
            d = new Pt(r < 2 ? "#5c8186" : r < 4 ? "#638894" : "#7299a6");
          if (
            (d.offsetHSL(
              0,
              0,
              (((l * 7 + r * 3) % 5) - 2) * 0.006 + i.nu * 0.012,
            ),
            n.panel(i, h, u, a, c, d, 0.224),
            r > 2 && u - h > 0.1)
          ) {
            let f = 0.22 + ((l + r) % 3) * 0.11;
            n.quad(
              $i(i, h, c - 0.08, 0.226),
              $i(i, u, c - f, 0.226),
              $i(i, u, c, 0.226),
              $i(i, h, c, 0.226),
              "#7f9fa7",
            );
          }
          n.panel(i, h, h + 0.045, a, c, "#4c707b", 0.229);
        }
      }
      for (let r = 0; r <= s; r++)
        n.panel(
          i,
          (r * i.length) / s - 0.035,
          (r * i.length) / s + 0.035,
          t + 0.1,
          t + 8.7,
          "#c1cdc6",
          0.25,
        );
      for (let r of [0.2, 1.47, 2.75, 4.1, 5.45, 6.93, 8.4])
        n.panel(i, 0, i.length, t + r, t + r + 0.1, "#c5d0c7", 0.27);
      (Ns(n, i, 0, i.length, t + 8.72, t + 10.3, "#a2a492"),
        il(n, i, 0, i.length, t + 10.4, t + 12.1, 2),
        Ns(n, i, 0, i.length, t + 12.2, t + 15.8, "#a5a590"),
        n.panel(i, 0, i.length, t + 14.1, t + 14.65, "#51665d", 0.2));
      for (let r = 14.15; r < 14.63; r += 0.13)
        n.panel(i, 0, i.length, t + r, t + r + 0.035, "#bcc5b6", 0.24);
      n.panel(i, 0, i.length, t + 15.8, t + 16.05, "#c5cebf", 0.25);
    }
    let e = Je.triangulateShape(
      zs.map((i) => new Ct(...i)),
      [],
    );
    for (let [i, s, o] of e)
      n.quad(
        ue(...zs[i], t + 16),
        ue(...zs[s], t + 16),
        ue(...zs[o], t + 16),
        ue(...zs[o], t + 16),
        "#788576",
      );
  }
  function Cv(n, t, e, i, s, o = 0) {
    let r = (f, g, A) =>
        ue(
          t + Math.cos(o) * f + Math.sin(o) * A,
          e - Math.sin(o) * f + Math.cos(o) * A,
          i + g,
        ),
      a = r(0, 0.35, -0.6),
      c = r(0, 0.35, 0.6),
      l = r(0, 0.96, -0.35),
      h = r(0, 0.95, 0.37),
      u = r(0, 0.37, -0.06);
    for (let [f, g] of [
      [a, u],
      [a, l],
      [l, u],
      [l, h],
      [h, u],
      [h, c],
    ])
      n.bar(f, g, 0.022, s);
    n.bar(l, r(0, 1.04, -0.38), 0.017, "#b8c6bf");
    let d = new Zt(0.22, 0.055, 0.28);
    (d.rotateY(Math.atan2(0.446, 0.895) + o),
      d.translate(...r(0, 1.06, -0.38)),
      n.add(d, "#293830"),
      n.bar(h, r(0, 1.09, 0.35), 0.022, "#b8c6bf"),
      n.bar(r(-0.29, 1.09, 0.36), r(0.29, 1.09, 0.36), 0.021, "#b8c6bf"));
    for (let f of [-0.6, 0.6]) {
      let g = new Es(0.32, 0.024, 6, 22);
      (g.rotateY(
        Math.atan2(
          Io[0] * Math.cos(o) - Do[0] * Math.sin(o),
          Io[1] * Math.cos(o) - Do[1] * Math.sin(o),
        ),
      ),
        g.translate(...r(0, 0.35, f)),
        n.add(g, "#34443a"));
      for (let A = 0; A < 10; A++) {
        let m = (A * Math.PI) / 5;
        n.bar(
          r(0, 0.35, f),
          r(0, 0.35 + Math.sin(m) * 0.29, f + Math.cos(m) * 0.29),
          0.0045,
          "#bac8c1",
        );
      }
      n.bar(r(-0.065, 0.35, f), r(0.065, 0.35, f), 0.022, "#b3c0b8");
    }
  }
  var Zf = [
      { u: 102.4, v: -105, color: "#3e719f", angle: Math.PI / 2 },
      { u: 102.4, v: -103.7, color: "#cfa541", angle: Math.PI / 2 },
      { u: 102.4, v: -102.4, color: "#3a4d42", angle: Math.PI / 2 },
      { u: 120, v: -104.2, color: "#9f4b40", angle: 0 },
      { u: 121.3, v: -104.2, color: "#475e66", angle: 0 },
      { u: 107, v: -98.3, color: "#57758e", angle: Math.PI / 2 },
      { u: 109.5, v: -98.3, color: "#697469", angle: Math.PI / 2 },
      { u: 112, v: -98.3, color: "#a29e73", angle: Math.PI / 2 },
      { u: 151, v: -65, color: "#3d4c42", angle: Math.PI / 2 },
      { u: 155, v: -65, color: "#486b99", angle: Math.PI / 2 },
      { u: 159, v: -65, color: "#9f4b40", angle: Math.PI / 2 },
      { u: 157.3, v: -53.25, color: "#47534a", angle: Math.PI / 2 },
      { u: 160.7, v: -53.25, color: "#b5a157", angle: Math.PI / 2 },
      { u: 164.1, v: -53.25, color: "#557b92", angle: Math.PI / 2 },
      { u: 217.6, v: -53.3, color: "#583d36", angle: Math.PI / 2 },
      { u: 219.4, v: -53.3, color: "#2e4149", angle: Math.PI / 2 },
      { u: 220.5, v: -53.3, color: "#414d64", angle: Math.PI / 2 },
      { u: 226.2, v: -53.5, color: "#586847", angle: Math.PI / 2 },
      { u: 228.3, v: -53.5, color: "#444853", angle: Math.PI / 2 },
      { u: 216.9, v: -65.2, color: "#2b3847", angle: Math.PI / 2 },
      { u: 220, v: -66.1, color: "#8f4b46", angle: Math.PI / 2 },
      { u: 223.8, v: -67, color: "#455135", angle: Math.PI / 2 },
      { u: 227.9, v: -67.8, color: "#415577", angle: Math.PI / 2 },
    ],
    Kf = [
      { u: 115.5, v: -94.6, color: "#316ba2" },
      { u: 116, v: -93.5, color: "#3579b6" },
      { u: 116.5, v: -92.4, color: "#306fa6" },
      { u: 117, v: -91.3, color: "#505a57", waste: !0 },
    ],
    eu = [
      ...Zf.map((n) => ({ ...n, radius: 0.88 })),
      ...Kf.map((n) => ({ ...n, radius: 0.62 })),
    ].map(({ u: n, v: t, radius: e }) => {
      let [i, , s] = ue(n, t, 0);
      return { x: i, z: s, radius: e };
    });
  function Pv(n, floorAt) {
    for (let e of Kf) {
      let { u: i, v: s, color: o, waste: r } = e;
      const t = floorAt(i, s);
      (n.box(i, s, t + 0.68, 0.82, 1.12, 0.78, o),
        n.box(i, s, t + 1.26, 0.9, 0.105, 0.86, r ? "#6c7770" : "#4e8dc0"),
        n.box(
          i - 0.015,
          s,
          t + 1.32,
          0.75,
          0.035,
          0.68,
          r ? "#7b8278" : "#639dca",
        ),
        n.bar(
          ue(i + 0.36, s - 0.3, t + 0.14),
          ue(i + 0.36, s + 0.3, t + 0.14),
          0.13,
          "#33413c",
        ),
        n.bar(
          ue(i + 0.43, s - 0.23, t + 1.15),
          ue(i + 0.43, s + 0.23, t + 1.15),
          0.045,
          "#263b36",
        ));
      let a = i - 0.416;
      if (
        (n.quad(
          ue(a, s - 0.22, t + 0.78),
          ue(a, s + 0.22, t + 0.78),
          ue(a, s + 0.22, t + 0.98),
          ue(a, s - 0.22, t + 0.98),
          "#d9e2d7",
        ),
        !r)
      ) {
        let c = a - 0.002;
        (n.bar(
          ue(c, s - 0.085, t + 0.82),
          ue(c, s, t + 0.94),
          0.012,
          "#41755c",
        ),
          n.bar(
            ue(c, s, t + 0.94),
            ue(c, s + 0.085, t + 0.82),
            0.012,
            "#41755c",
          ),
          n.bar(
            ue(c, s + 0.085, t + 0.82),
            ue(c, s - 0.085, t + 0.82),
            0.012,
            "#41755c",
          ));
      }
    }
  }
  function Iv(n, floorAt) {
    for (let e of Zf) Cv(n, e.u, e.v, floorAt(e.u,e.v), e.color, e.angle);
    for (let e of [107.15, 109.65, 112.15]) {
      const t = floorAt(e,-98.3);
      (n.bar(ue(e, -98.85, t), ue(e, -98.85, t + 0.72), 0.028, "#7f968d"),
        n.bar(
          ue(e, -98.85, t + 0.72),
          ue(e, -97.75, t + 0.72),
          0.028,
          "#7f968d",
        ),
        n.bar(ue(e, -97.75, t + 0.72), ue(e, -97.75, t), 0.028, "#7f968d"));
    }
    for (let e of [-105.4, -104.1, -102.8]) {
      const t = floorAt(102.5,e);
      (n.bar(ue(101.8, e, t), ue(101.8, e, t + 0.72), 0.028, "#7f968d"),
        n.bar(ue(101.8, e, t + 0.72), ue(103.3, e, t + 0.72), 0.028, "#7f968d"),
        n.bar(ue(103.3, e, t + 0.72), ue(103.3, e, t), 0.028, "#7f968d"));
    }
  }
  function Yf(n, t, e, i, s, o) {
    let r = o + Po + 0.075;
    n.quad(ue(t, i, r), ue(e, i, r), ue(e, s, r), ue(t, s, r), "#828b7d");
    for (let a = i + 4; a < s; a += 4)
      n.quad(
        ue(t, a, r + 0.008),
        ue(e, a, r + 0.008),
        ue(e, a + 0.035, r + 0.008),
        ue(t, a + 0.035, r + 0.008),
        "#9ca294",
      );
    for (let a of [t, e])
      n.box(a, (i + s) / 2, r + 0.08, 0.18, 0.18, s - i, "#b8c1b1");
  }
  function jf(n, ground) {
    function floorAt(u, v) {
      const [x, , z] = ue(u, v, 0);
      return ground(x,z);
    }
    let t = Ev(),
      e = n.pad || 0,
      i = n.ring.map(wv);
    ($h(i).forEach((o, r) => {
      for (let [a, c] of _v(o)) Sv(t, o, a, c, e, r);
    }),
      Tv(t, e),
      Rv(t, e),
      Iv(t, floorAt),
      Pv(t, floorAt),
      Yf(t, 158.1, 169.3, -27.6, 13.5, e),
      Yf(t, 212.1, 224.1, -27.6, 13.5, e));
    let s = t.finish();
    return (
      (s.userData.source = "https://www.ikoy.com/project/william-davis/"),
      (s.userData.obstacles = eu),
      (s.userData.westStairRing = tu),
      (s.userData.westStairTop = 16),
      (s.userData.mainWingTop = Po),
      (s.userData.galleryFloor = 4.5),
      (s.userData.galleryRoof = 13.6),
      s
    );
  }
  var Wn = (n, t, e = 0) => [n * 0.895 + t * 0.446, e, -n * 0.446 + t * 0.895];
  function $f(n, t) {
    return [
      (n * 0.895 - t * 0.446) / 0.999941,
      (n * 0.446 + t * 0.895) / 0.999941,
    ];
  }
  function Un(n, t, e, i) {
    return [
      [n, t],
      [e, t],
      [e, i],
      [n, i],
    ].map(([s, o]) => {
      let [r, , a] = Wn(s, o);
      return [r, a];
    });
  }
  var sl = Un(170.32, -66.78, 211.1, -53.6),
    tp = Un(164.5, -62.3, 216.6, -57.7),
    ep = [Un(168.9, -106.65, 175.35, 14.14), Un(203.2, -106.65, 212.16, 14.14)];
  function np() {
    let [n, , t] = Wn(152.5, -60.2);
    return { x: n, z: t, yaw: Math.atan2(0.895, -0.446) };
  }
  function ip(n, t) {
    let e = t.pad || 0,
      i = (d, f, g) => Wn(d, f, e + g),
      s = -106.52,
      o = 13.88,
      r = new Ft();
    r.name = "Davis Centre clear glazing";
    let a = (d, f, g, A, m) => n.quad(i(...d), i(...f), i(...g), i(...A), m),
      c = (d, f, g, A) => n.bar(i(...d), i(...f), g, A),
      l = "#ced8d7",
      h = "#527e83";
    for (let d of [-1, 1]) {
      let v = function (E, T, C, P, I) {
          x.set(I);
          for (let D of [E, T, C, E, C, P])
            (p.push(...i(...D)), y.push(x.r, x.g, x.b));
        },
        f = d < 0 ? 169.6 : 211.8,
        g = d < 0 ? 4.86 : 5.19,
        A = f - d * g,
        m = (E, T) => [
          f - d * g * (1 - Math.cos(E)),
          T,
          10.5 + 5.5 * Math.sin(E),
        ],
        p = [],
        y = [],
        x = new Pt(),
        w = [s, -93.7, -68.1, -62.3, -57.7, -52, 13.88];
      for (let E = 0; E < w.length - 1; E++) {
        let T = w[E],
          C = w[E + 1],
          P = Math.round((C - T) / 1.65);
        for (let D = 0; D < P; D++) {
          let L = St.lerp(T, C, D / P),
            z = St.lerp(T, C, (D + 1) / P),
            Z = E === 3 ? 3.65 : 0.1;
          (v(
            [f, L, Z],
            [f, z, Z],
            [f, z, 10.5],
            [f, L, 10.5],
            (D + E) % 6 === 0 ? "#47767c" : "#365f66",
          ),
            c([f, L, Z], [f, L, 10.5], 0.048, l));
          for (let Y = 0; Y < 8; Y++) {
            let nt = (Y * Math.PI) / 16,
              rt = ((Y + 1) * Math.PI) / 16;
            (v(
              m(nt, L),
              m(nt, z),
              m(rt, z),
              m(rt, L),
              Y % 3 === 0 ? "#689aaa" : "#2a5667",
            ),
              c(m(nt, L), m(rt, L), D % 3 === 0 ? 0.079 : 0.045, l));
          }
        }
        let I = E === 3;
        for (let D of [1.43, 2.87, 4.32, 5.85, 7.38, 8.95, 10.49])
          (!I || D > 3.6) &&
            c([f + d * 0.035, T, D], [f + d * 0.035, C, D], 0.044, l);
      }
      for (let E = 1; E <= 8; E++)
        c(m((E * Math.PI) / 16, s), m((E * Math.PI) / 16, o), 0.048, l);
      for (let [E, T] of [
        [s, -66.8],
        [-53.6, o],
      ]) {
        for (let C of [3.77, 7.55, 11.32]) {
          let P = A + d * Math.min(g * 0.48, 3.1);
          (a([A, E, C], [P, E, C], [P, T, C], [A, T, C], "#a5a69c"),
            a(
              [P, E, C],
              [P, T, C],
              [P, T, C - 0.29],
              [P, E, C - 0.29],
              "#7c9297",
            ),
            c([P, E, C + 0.94], [P, T, C + 0.94], 0.044, "#ddb849"));
          for (let I = E + 0.4; I < T; I += 3.75)
            c([P, I, C], [P, I, C + 0.94], 0.028, h);
        }
        a([A, E, 0.1], [A, T, 0.1], [A, T, 13], [A, E, 13], "#849492");
      }
      for (let E of [s, o]) {
        for (let T = 0; T < 8; T++) {
          let C = m((T * Math.PI) / 16, E),
            P = m(((T + 1) * Math.PI) / 16, E);
          (v([C[0], E, 0.1], [P[0], E, 0.1], P, C, "#83a7ad"),
            c(C, P, 0.095, l));
        }
        for (let T = Math.min(A, f) + 1.2; T < Math.max(A, f); T += 2) {
          let C = Math.acos(St.clamp(1 - Math.abs(T - f) / g, 0, 1));
          c([T, E, 0.15], [T, E, 10.5 + 5.5 * Math.sin(C)], 0.058, l);
        }
      }
      for (let E of [-102.6, -78.1, -48.9, -29.2, -9.2, 10.6]) {
        let T = f + d * 0.68,
          C = 3.21,
          P = 13.81;
        c([T, E, 0], [T, E, P], 0.53, h);
        c([T, E, P - 0.13], [T, E, P + 0.03], 0.67, "#47646d");
        for (let L = 4; L < P; L += 2.25)
          c([T, E, L], [T, E, L + 0.085], 0.544, "#618387");
        let I = [T, E, P];
        for (let L = 1; L <= 12; L++) {
          let z = (L * Math.PI) / 24,
            N = [T - d * C * (1 - Math.cos(z)), E, P + C * Math.sin(z)];
          (c(I, N, 0.54, h), (I = N));
        }
        let D = [A - d * 2.1, E, P + C];
        (c(I, D, 0.54, h), c(D, [D[0], E, 15.95], 0.54, h));
        c([A, E, P + C], [A - d * 2.16, E, P + C], 0.65, "#abb2ad");
        for (const dx of [0, 0.14, 2]) {
          c([A-d*dx, E, P+C], [A-d*(dx+.065), E, P+C], .69, "#5b625f");
        }
      }
      // Keep the centre open for the public through path. The exterior
      // vestibule, stayed red canopy and masts are batched in math.js.
      for (const [start,end] of [[-64.65, -62.31], [-57.69, -55.35]]) {
        v([f+d*.24,start,.09], [f+d*.24,end,.09], [f+d*.24,end,3.45],
          [f+d*.24,start,3.45], "#31565a");
      }
      let R = new qt();
      (R.setAttribute("position", new Bt(p, 3)),
        R.setAttribute("color", new Bt(y, 3)),
        R.computeVertexNormals());
      let _ = new Ss({
          vertexColors: !0,
          side: te,
          transparent: !0,
          opacity: 0.44,
          depthWrite: !1,
          specular: 10137264,
          shininess: 50,
        }),
        M = new Nt(R, _);
      ((M.userData.landmark = "DC"), (M.renderOrder = 2), r.add(M));
    }
    // The glazed strips flank the two lower roof wells in math.js.
    return (
      a(
        [166.1, -66.75, 0.08],
        [215.1, -66.75, 0.08],
        [215.1, -53.6, 0.08],
        [166.1, -53.6, 0.08],
        "#999c97",
      ),
      a(
        [173.2, -66.78, 11.75],
        [207.7, -66.78, 11.75],
        [207.7, -53.57, 11.75],
        [173.2, -53.57, 11.75],
        "#dddcd0",
      ),
      r
    );
  }
  var Yr = [
    {
      cut: Un(146.4, -91, 169.48, -66.22),
      ring: [
        [146.95, -86.7],
        [166.55, -90.65],
        [169.48, -89.2],
        [169.48, -68.1],
        [166.55, -66.52],
        [147.12, -70.6],
      ],
      height: 4.5,
    },
    {
      cut: Un(211.94, -91, 235, -66.22),
      ring: [
        [211.96, -89.22],
        [215.2, -90.56],
        [234.55, -86.65],
        [234.75, -70.5],
        [215.2, -66.53],
        [211.96, -68.12],
      ],
      height: 4.5,
    },
  ];
  // Single-storey lecture pavilions have a shallow pitch. The three
  // transverse red beams on each roof follow the 2026 orthophoto.
  function sp(batch, dc) {
    const point = (u,v,h) => Wn(u,v,dc.pad+h);
    const red = "#b72337";
    for (const [index, {ring}] of Yr.entries()) {
      const east = index === 1;
      const offset = (u) => east ? 234.65-u : u-147.04;
      const roof = (u) => 4.15 + Math.max(0, Math.min(19.6,offset(u))) * .086;
      const mid = point(east ? 224 : 157, -78.6, roof(east ? 224 : 157));
      for (let k=0;k<ring.length;k++) {
        const [u,v] = ring[k], [x,z] = ring[(k+1)%ring.length];
        const h=roof(u), y=roof(x);
        const top=point(u,v,h), end=point(x,z,y);
        batch.quad(top,end,mid,mid,"#9db9b6");
        batch.quad(point(u,v,-.65),point(x,z,-.65),end,top,"#d3d7cd");
        batch.bar(top,end,.066,"#abbeb9");
        const count = Math.round(Math.hypot(x-u,z-v)/1.18);
        for(let n=0;n<count;n++) {
          const a=St.lerp(u,x,n/count), b=St.lerp(v,z,n/count);
          batch.bar(point(a,b,.09),point(a,b,roof(a)),.018,"#a3aea8");
        }
      }
      for (const distance of [6.26,11.77,16.24]) {
        const x = east ? 234.65-distance : 147.04+distance;
        const t = -86.74-distance*.203-.23, b = -70.58+distance*.206+.23;
        const h = roof(x);
        for (const v of [t,b]) {
          batch.bar(point(x,v,-.42),point(x,v,h+1.08),.196,red);
          for (const y of [h+.04,h+.78]) {
            batch.bar(point(x,v,y),point(x,v,y+.061),.238,red);
          }
        }
        for (const dx of [-.08,.08]) {
          batch.quad(point(x+dx,t,h),point(x+dx,b,h),point(x+dx,b,h+.82),
            point(x+dx,t,h+.82),red);
        }
        batch.quad(point(x-.14,t,h+.82),point(x-.14,b,h+.82),
          point(x+.14,b,h+.82),point(x+.14,t,h+.82),"#db4952");
      }
    }
  }
  var Lo = [70.8, -87.9],
    ol = [106, -99.6],
    Xn = 5.1,
    qe = Math.hypot(ol[0] - Lo[0], ol[1] - Lo[1]),
    rp = (ol[0] - Lo[0]) / qe,
    ap = (ol[1] - Lo[1]) / qe,
    Dv = -ap,
    Bv = rp,
    Bo = [5.8, 18.1, 31],
    gn = Xn / 2 + 0.28;
  function Lv(n, t) {
    return [Lo[0] + rp * n + Dv * t, Lo[1] + ap * n + Bv * t];
  }
  function cp(n, t, e) {
    let [i, s] = Lv(n, t);
    return Wn(i, s, e);
  }
  function nu(n, t, e, i) {
    return [
      [n, e],
      [t, e],
      [t, i],
      [n, i],
    ].map(([s, o]) => {
      let [r, , a] = cp(s, o, 0);
      return [r, a];
    });
  }
  var iu = [
    {
      id: "historical-dc-mc-span",
      ring: nu(-0.1, qe + 0.1, -gn - 0.07, gn + 0.07),
      low: 4.4,
      high: 13.8,
    },
    ...Bo.map((n, t) => ({
      id: "historical-dc-mc-crossbeam-" + t,
      ring: nu(n - 0.25, n + 0.25, -gn - 0.2, gn + 0.2),
      low: 4.02,
      high: 4.64,
    })),
    ...Bo.flatMap((n, t) =>
      [-1, 1].map((e) => ({
        id: "historical-dc-mc-post-" + t + "-" + e,
        ring: nu(n - 0.45, n + 0.45, e * gn - 0.45, e * gn + 0.45),
        low: 0,
        high: 14.06,
      })),
    ),
  ];
  function op() {
    let n = [];
    function t(o, r) {
      let a = o.index ? o.toNonIndexed() : o;
      (a !== o && o.dispose(), a.deleteAttribute("uv"));
      let c = new Pt(r),
        l = new Float32Array(a.attributes.position.count * 3);
      for (let h = 0; h < a.attributes.position.count; h++) c.toArray(l, h * 3);
      (a.setAttribute("color", new ne(l, 3)), n.push(a));
    }
    function e(o, r, a, c, l) {
      let h = new qt();
      (h.setAttribute(
        "position",
        new Bt([...o, ...r, ...a, ...o, ...a, ...c], 3),
      ),
        h.computeVertexNormals(),
        t(h, l));
    }
    function i(o, r, a, c) {
      let l = new O(...o),
        h = new O(...r),
        u = h.clone().sub(l),
        d = new ie(a, a, u.length(), 6);
      (d.applyQuaternion(
        new $t().setFromUnitVectors(new O(0, 1, 0), u.normalize()),
      ),
        d.translate(...l.add(h).multiplyScalar(0.5).toArray()),
        t(d, c));
    }
    function s(o, r) {
      let a = me(n, !1);
      n.forEach((l) => l.dispose());
      let c = new Nt(a, o);
      return ((c.name = r), (c.receiveShadow = !0), (c.castShadow = !0), c);
    }
    return { quad: e, bar: i, finish: s };
  }
  function lp(n) {
    let t = n?.pad || 0,
      e = op(),
      i = op(),
      s = (d, f, g) => cp(d, f, t + g),
      o = (d, f, g, A, m, p, y = e) =>
        y.quad(s(d, g, A), s(f, g, A), s(f, g, m), s(d, g, m), p),
      r = "#b3323e",
      a = "#b5c3bf",
      c = "#9b9a87",
      l = "#2f4248";
    for (let d of [-1, 1]) {
      let f = (d * Xn) / 2;
      for (let [g, A] of [
        [4.52, 5.1],
        [8.1, 9.39],
        [12.46, 13.57],
      ]) {
        o(0, qe, f, g, A, c);
        for (let m = g + 0.075; m < A - 0.025; m += 0.13)
          (o(0, qe, f + d * 0.023, m, m + 0.024, "#737e73"),
            o(0, qe, f + d * 0.026, m + 0.027, m + 0.043, "#b3b7a5"));
      }
      for (let [g, [A, m]] of [
        [5.12, 8.06],
        [9.43, 12.42],
      ].entries()) {
        for (let y = 0; y < 22; y++) {
          let x = (qe * y) / 22,
            v = (qe * (y + 1)) / 22;
          (o(
            x + 0.035,
            v - 0.035,
            f,
            A,
            m,
            (y + g * 3) % 7 === 0 ? "#7aa1a9" : "#568393",
            i,
          ),
            e.bar(s(x, f + d * 0.043, A), s(x, f + d * 0.043, m), 0.037, a));
        }
        e.bar(s(qe, f + d * 0.043, A), s(qe, f + d * 0.043, m), 0.037, a);
        for (let y of [A, m])
          e.bar(s(0, f + d * 0.045, y), s(qe, f + d * 0.045, y), 0.045, a);
        e.bar(
          s(0.4, f - d * 0.36, A + 0.65),
          s(qe - 0.4, f - d * 0.36, A + 0.65),
          0.034,
          "#ceb95b",
        );
        for (let y = 2; y < qe; y += 4.5)
          e.bar(
            s(y, f - d * 0.36, A - 0.15),
            s(y, f - d * 0.36, A + 0.66),
            0.025,
            "#3d5558",
          );
      }
      (o(0, qe, f, 4.42, 4.61, l), o(0, qe, f, 13.57, 13.78, "#546469"));
    }
    (e.quad(
      s(0, -Xn / 2, 4.44),
      s(qe, -Xn / 2, 4.44),
      s(qe, Xn / 2, 4.44),
      s(0, Xn / 2, 4.44),
      "#b6b9ad",
    ),
      e.quad(
        s(0, -Xn / 2, 13.72),
        s(0, Xn / 2, 13.72),
        s(qe, Xn / 2, 13.72),
        s(qe, -Xn / 2, 13.72),
        "#727a74",
      ));
    for (let d = 2.4; d < qe; d += 2.4)
      e.bar(s(d, -Xn / 2, 4.425), s(d, Xn / 2, 4.425), 0.012, "#838f88");
    e.bar(s(0, 0, 4.425), s(qe, 0, 4.425), 0.012, "#838f88");
    for (let d of Bo) {
      for (let f of [-1, 1]) {
        let g = f * gn;
        (e.bar(s(d, g, 0.04), s(d, g, 13.91), 0.245, r),
          e.bar(s(d, g, 0), s(d, g, 0.43), 0.4, "#93998e"),
          e.bar(s(d, g, 0.42), s(d, g, 0.57), 0.29, "#a64447"));
        for (let A of [4.55, 12.95])
          e.bar(s(d, g, A), s(d, g - f * 0.5, A), 0.13, r);
      }
      e.quad(
        s(d - 0.19, -gn, 4.06),
        s(d + 0.19, -gn, 4.06),
        s(d + 0.19, gn, 4.06),
        s(d - 0.19, gn, 4.06),
        "#96343e",
      );
      for (let f of [-1, 1])
        e.quad(
          s(d + f * 0.19, -gn, 4.06),
          s(d + f * 0.19, gn, 4.06),
          s(d + f * 0.19, gn, 4.61),
          s(d + f * 0.19, -gn, 4.61),
          r,
        );
    }
    for (let d of [-1, 1])
      for (let f = 1; f < Bo.length; f++) {
        let g = Bo[f - 1],
          A = Bo[f],
          m = d * (gn + 0.015);
        (e.bar(s(g, m, 12.92), s(A, m, 4.72), 0.026, "#963b38"),
          e.bar(s(g, m, 4.72), s(A, m, 12.92), 0.026, "#963b38"));
      }
    let h = new Ft();
    ((h.name = "Historical MC\u2013DC skybridge (removed December 2024)"),
      h.add(
        e.finish(
          new zt({ vertexColors: !0, side: te }),
          "MC\u2013DC bronze ribbons, silver mullions and red steel",
        ),
      ));
    let u = i.finish(
      new Ss({
        vertexColors: !0,
        side: te,
        transparent: !0,
        opacity: 0.7,
        depthWrite: !1,
        shininess: 45,
        specular: 10072238,
      }),
      "MC\u2013DC two-storey ribbon glazing",
    );
    return (
      (u.renderOrder = 2),
      (u.castShadow = !1),
      h.add(u),
      (h.userData.historical = !0),
      (h.userData.removed = "December 2024"),
      (h.userData.collisionEnvelopes = iu.map((d) => ({
        ...d,
        ring: d.ring.map((f) => [...f]),
        low: t + d.low,
        high: t + d.high,
      }))),
      h
    );
  }
  var Ii = (n, t) => [n * 0.895 + t * 0.446, -n * 0.446 + t * 0.895],
    Ho = [
      [72, -124],
      [159, -124],
      [159, -106.6],
      [103, -106.6],
      [103, -94],
      [96, -94],
      [91, -96],
      [75, -112],
      [71, -117],
      [71, -121],
    ],
    Hv = [
      [70.5, -124],
      [140.8, -124],
      [140.8, -93.8],
      [70.5, -93.8],
    ],
    Uv = [
      [133.7, -93.5],
      [140.3, -93.5],
      [140.3, -91.4],
      [133.7, -91.4],
    ],
    zv = [
      [145.8, -105.5],
      [157.2, -105.5],
      [157.2, -99.8],
      [145.8, -99.8],
    ],
    hp = [
      { a: [72.7, -92.25], b: [83, -92.25], screen: !0 },
      { a: [88, -92.25], b: [99, -92.25], screen: !0 },
      { a: [101.2, -94.3], b: [101.2, -101.5], screen: !1 },
      { a: [68.8, -116], b: [68.8, -105], screen: !1 },
    ],
    su = [
      [
        [68.1, -116.7],
        [72, -124.5],
        [103.5, -124.5],
        [104, -93.8],
        [101.8, -91.35],
        [71.5, -91.35],
        [68.1, -104.8],
      ],
      [
        [129.5, -106.9],
        [145.7, -106.9],
        [145.7, -90.9],
        [129.5, -90.9],
      ],
      [
        [145.5, -106],
        [159, -106],
        [159, -98.8],
        [145.5, -98.8],
      ],
    ].map((n) => n.map((t) => Ii(...t))),
    Nv = hp.map(({ a: n, b: t }) => {
      let e = Math.hypot(t[0] - n[0], t[1] - n[1]),
        i = (-(t[1] - n[1]) / e) * 0.22,
        s = ((t[0] - n[0]) / e) * 0.22;
      return {
        ring: [
          [n[0] + i, n[1] + s],
          [t[0] + i, t[1] + s],
          [t[0] - i, t[1] - s],
          [n[0] - i, n[1] - s],
        ].map((r) => Ii(...r)),
        minHeight: 0,
        height: 2.15,
      };
    }),
    up = Ho.map((n) => Ii(...n)),
    Fv = Hv.map((n) => Ii(...n)),
    ou = [
      { ring: up, minHeight: 0, height: 13.7 },
      { ring: Fv, minHeight: 13.7, height: 27.4 },
      { ring: Uv.map((n) => Ii(...n)), minHeight: 0, height: 25.7 },
      { ring: zv.map((n) => Ii(...n)), minHeight: 0, height: 2.45 },
      ...Nv,
    ],
    ru = [
      [72.5, -96],
      [80, -96],
      [87.5, -96],
      [134, -91.7],
      [137, -91.7],
      [140, -91.7],
    ].map((n) => {
      let [t, e] = Ii(...n);
      return { x: t, z: e, radius: 0.55 };
    });
  function dp(n) {
    let t = new Ft();
    ((t.name = "Mathematics 4 construction \u2014 Fall 2026"),
      (t.userData.construction2026 = !0),
      (t.userData.footprint = up),
      (t.userData.volumes = ou),
      (t.userData.obstacles = ru),
      (t.userData.siteRings = su));
    let e = n?.pad || 0,
      i = Math.atan2(0.446, 0.895),
      s = [],
      o = new Pt();
    function r(m, p, y) {
      let [x, v] = Ii(m, p);
      return new O(x, e + y, v);
    }
    function a(m, p) {
      let y = m.index ? m.toNonIndexed() : m;
      (y !== m && m.dispose(), o.set(p));
      let x = new Float32Array(y.attributes.position.count * 3);
      for (let v = 0; v < y.attributes.position.count; v++) o.toArray(x, v * 3);
      (y.setAttribute("color", new ne(x, 3)),
        y.attributes.uv ||
          y.setAttribute(
            "uv",
            new Bt(new Float32Array(y.attributes.position.count * 2), 2),
          ),
        s.push(y));
    }
    function c(m, p, y, x, v, w, b) {
      a(new Zt(x, v, w).rotateY(i).translate(...r(m, p, y).toArray()), b);
    }
    function l(m, p, y, x, v, w) {
      a(new ie(x, x, v, 10).translate(...r(m, p, y).toArray()), w);
    }
    function h(m, p, y, x) {
      let v = r(...m),
        w = r(...p),
        b = w.clone().sub(v),
        S = new ie(y, y, b.length(), 5);
      (S.applyQuaternion(
        new $t().setFromUnitVectors(new O(0, 1, 0), b.normalize()),
      ),
        S.translate(...v.add(w).multiplyScalar(0.5).toArray()),
        a(S, x));
    }
    function u(m, p, y, x) {
      let v = new Pe();
      (m.forEach(([w, b], S) => {
        let [R, _] = Ii(w, b);
        S ? v.lineTo(R, -_) : v.moveTo(R, -_);
      }),
        v.closePath(),
        a(
          new Ve(v, { depth: y - p, bevelEnabled: !1 })
            .rotateX(-Math.PI / 2)
            .translate(0, e + p, 0),
          x,
        ));
    }
    for (let { a: m, b: p, screen: y } of hp) {
      let x = p[0] - m[0],
        v = p[1] - m[1],
        w = Math.hypot(x, v),
        b = Math.ceil(w / 3.4),
        S = i - Math.atan2(v, x),
        R = (_, M) => [m[0] + x * _, m[1] + v * _, M];
      for (let _ = 0; _ < b; _++) {
        let M = _ / b,
          E = (_ + 1) / b,
          T = (M + E) / 2,
          [C, P] = R(T, 0),
          I = w / b;
        y &&
          (a(
            new Zt(I - 0.07, 1.43, 0.035)
              .rotateY(S)
              .translate(...r(C, P, 1.12).toArray()),
            _ % 2 ? "#303c3a" : "#354340",
          ),
          a(
            new Zt(I, 0.42, 0.43)
              .rotateY(S)
              .translate(...r(C, P, 0.21).toArray()),
            "#b3b5ac",
          ));
        for (let L of [0.36, 2.06]) h(R(M, L), R(E, L), 0.031, "#a4b4b6");
        for (let L = 0.55; L < 2.03; L += 0.25)
          h(R(M, L), R(E, L), 0.007, "#acbabb");
        let D = Math.ceil(I / 0.19);
        for (let L = 0; L <= D; L++) {
          let z = M + ((E - M) * L) / D;
          h(
            R(z, 0.36),
            R(z, 2.06),
            L === 0 || L === D ? 0.031 : 0.007,
            "#a9b9ba",
          );
        }
      }
      for (let _ = 0; _ <= b; _++) {
        let [M, E] = R(_ / b, 0);
        c(M, E, 0.09, 0.68, 0.18, 0.34, y ? "#9fa7a2" : "#404b4c");
      }
    }
    u(Ho, 0.05, 13.65, "#65747a");
    let d = Ho.map(([m, p]) => [
      111 + (m - 111) * 1.003,
      -110 + (p + 110) * 1.009,
    ]);
    (u(d, 0.02, 0.18, "#a6aaa3"),
      u(d, 6.65, 6.88, "#c6c7bc"),
      u(d, 13.43, 13.7, "#c1c4bc"));
    for (let [m, p] of Ho.map((y, x) => [y, Ho[(x + 1) % Ho.length]])) {
      let y = p[0] - m[0],
        x = p[1] - m[1],
        v = Math.hypot(y, x),
        w = Math.max(1, Math.round(v / 2.6)),
        b = [(x / v) * 0.045, (-y / v) * 0.045],
        S = i - Math.atan2(x, y),
        R = m[1] <= -123 || m[0] >= 103;
      for (let _ = 0; _ < w; _++) {
        let M = m[0] + (y * (_ + 0.5)) / w + b[0],
          E = m[1] + (x * (_ + 0.5)) / w + b[1];
        for (let [P, I] of [
          [3.32, 5.8],
          [10.13, 5.95],
        ]) {
          let D = R
            ? _ % 6 === 2
              ? "#a5ada8"
              : "#33454c"
            : _ % 7 === 0
              ? "#b0b3a1"
              : "#4e707a";
          a(
            new Zt(v / w - 0.12, I, 0.07)
              .rotateY(S)
              .translate(...r(M, E, P).toArray()),
            D,
          );
        }
        let T = m[0] + (y * _) / w + b[0] * 2,
          C = m[1] + (x * _) / w + b[1] * 2;
        c(T, C, 6.7, 0.075, 13.3, 0.075, "#b9c2c2");
        for (let P of [3.35, 10.15])
          a(
            new Zt(v / w - 0.12, 0.055, 0.09)
              .rotateY(S)
              .translate(...r(M, E, P).toArray()),
            "#a8b7b7",
          );
      }
      if (R) {
        let _ = Math.ceil(v / 0.64);
        for (let M = 0; M <= _; M++) {
          let E = m[0] + (y * M) / _ + b[0] * 3,
            T = m[1] + (x * M) / _ + b[1] * 3;
          c(E, T, 6.74, 0.048, 13.3, 0.048, "#aab9ba");
        }
        for (let M of [1.1, 7.95]) {
          let E = (m[0] + p[0]) / 2 + b[0] * 4,
            T = (m[1] + p[1]) / 2 + b[1] * 4;
          a(
            new Zt(v, 0.1, 0.07).rotateY(S).translate(...r(E, T, M).toArray()),
            "#ac4641",
          );
        }
      }
    }
    (c(105.65, -108.9, 20.55, 70.3, 13.7, 30.2, "#318ac9"),
      c(105.65, -108.9, 27.48, 71.1, 0.23, 31, "#71848d"),
      c(105.65, -108.9, 13.67, 70.9, 0.26, 30.8, "#bcc0b8"));
    for (let m of [-124.03, -93.77])
      for (let p = 71.4, y = 0; p < 140.3; p += 1.35, y++)
        (c(
          p,
          m,
          20.55,
          1.34,
          13.6,
          0.023,
          ["#398fc9", "#3388c5", "#3d95ce", "#348dc9"][y % 4],
        ),
          c(
            p - 0.65,
            m + (m < -100 ? -0.016 : 0.016),
            20.55,
            0.017,
            13.5,
            0.015,
            "#70aad1",
          ));
    function f(m, p, y, x, v, w = 0, b = 0) {
      let S = b % 13 === 0 ? "#344e61" : b % 3 === 0 ? "#638ca6" : "#719fbc";
      (c(
        m,
        p,
        y,
        w ? 0.085 : x + 0.21,
        v + 0.21,
        w ? x + 0.21 : 0.085,
        "#d9ded6",
      ),
        c(
          m + w * 0.052,
          p + (w ? 0 : p < -100 ? -0.052 : 0.052),
          y,
          w ? 0.045 : x,
          v,
          w ? x : 0.045,
          S,
        ),
        v > 2.3 &&
          c(
            m + w * 0.083,
            p + (w ? 0 : p < -100 ? -0.083 : 0.083),
            y - 0.34,
            w ? 0.03 : x,
            0.045,
            w ? x : 0.03,
            "#c0c9ca",
          ));
    }
    for (let m of [-124.08, -93.72])
      for (let p = 0, y = 72.9; y < 139; y += 3.12, p++)
        for (let [x, v, w] of [
          [16.03, 3.1, 1.22],
          [20.5, 1.72, 0.95],
          [24.74, 1.72, 0.95],
        ])
          f(y, m, x, w, v, !1, p);
    for (let m = 0, p = -121.7; p < -95; p += 3.35, m++)
      for (let [y, x] of [
        [16.03, 3.1],
        [20.5, 1.72],
        [24.74, 1.72],
      ])
        (f(70.43, p, y, 0.98, x, -1, m), f(140.87, p, y, 0.98, x, 1, m + 3));
    for (let [m, p] of [
      [72.5, -96],
      [80, -96],
      [87.5, -96],
    ])
      (l(m, p, 6.8, 0.43, 13.6, "#c3c2b5"),
        l(m, p, 0.3, 0.55, 0.6, "#9d9f93"),
        l(m, p, 1.5, 0.438, 0.8, "#d57a49"));
    for (let m of [-124.08, -93.72]) {
      let p = m < -100 ? -1 : 1;
      for (let y = 14.4; y < 27; y += 1.18)
        c(105.65, m, y, 70.2, 0.019, 0.025, "#71a5c8");
      for (let y = 72.2; y < 140; y += 3.12)
        for (let x of [14.15, 18.35, 22.55, 26.75])
          (c(y, m + p * 0.15, x, 0.21, 0.095, 0.3, "#858e8f"),
            c(y, m + p * 0.29, x + 0.07, 0.21, 0.2, 0.045, "#afb5b1"));
    }
    c(140.99, -100.65, 20.55, 0.12, 13.36, 12.4, "#d9dcd5");
    for (let m = -106.3; m < -94.4; m += 1.22)
      c(141.064, m, 20.55, 0.026, 13.3, 0.02, "#b7bdba");
    for (let m of [14.8, 18.95, 23.08, 26.92])
      c(141.066, -100.65, m, 0.027, 0.027, 12.4, "#b6bcb9");
    for (let m of [-103.4, -97.9])
      (c(141.074, m, 21, 0.035, 2.42, 1.95, "#26323a"),
        c(141.1, m - 1, 21, 0.045, 2.5, 0.055, "#c3ccc8"),
        c(141.1, m + 1, 21, 0.045, 2.5, 0.055, "#c3ccc8"));
    c(141, -113.1, 20.5, 0.13, 12.9, 10.1, "#27373d");
    for (let m = -117.8; m < -108.2; m += 0.64)
      c(141.1, m, 20.5, 0.075, 12.85, 0.065, "#b8c3c4");
    for (let m of [14.2, 18.9, 23.2, 26.8])
      c(141.13, -113.1, m, 0.08, 0.1, 10.1, "#b2bdbd");
    for (let m of [134, 137, 140])
      for (let p of [-93.2, -91.7])
        h([m, p, 0.22], [m, p, 25.6], 0.043, "#9aabad");
    for (let m of [2.4, 5.5, 8.6, 11.7, 14.8, 17.9, 21, 24.1]) {
      (c(137, -92.45, m, 6.2, 0.12, 1.75, "#b19a76"),
        h([134, -91.65, m + 1], [140, -91.65, m + 1], 0.035, "#be7550"));
      for (let p of [134, 137])
        (h([p, -91.68, m], [p + 3, -91.68, m + 3.1], 0.026, "#a4b5b6"),
          h([p + 3, -91.68, m], [p, -91.68, m + 3.1], 0.026, "#a4b5b6"));
    }
    for (let [m, p, y, x, v] of [
      [148, -103.6, 2.5, 1.45, 1.8],
      [151.2, -103.6, 2.5, 1.45, 2.1],
      [154.5, -102.7, 2.5, 1.45, 1.5],
    ]) {
      (c(m, p, 0.14, y + 0.08, 0.28, x + 0.08, "#a18a64"),
        c(m, p, v / 2 + 0.28, y, v, x, "#b3b5a7"));
      for (let w = 0.42; w < v + 0.28; w += 0.19)
        c(m, p, w, y + 0.02, 0.026, x + 0.02, "#d2d5c8");
      for (let w of [-0.62, 0.62])
        c(m + w, p, v / 2 + 0.28, 0.065, v + 0.03, x + 0.025, "#9eaa9e");
    }
    c(154.4, -100.8, 0.58, 2.55, 0.6, 1.15, "#d26636");
    for (let m of [153.55, 155.25])
      for (let p of [-101.35, -100.25])
        a(
          new ie(0.25, 0.25, 0.18, 10)
            .rotateX(Math.PI / 2)
            .rotateY(i)
            .translate(...r(m, p, 0.3).toArray()),
          "#333c3f",
        );
    for (let m of [-1, 1]) {
      let p = -100.8 + m * 0.43;
      (h([153.6, p, 0.8], [155.2, p, 1.55], 0.048, "#697c80"),
        h([155.2, p, 0.8], [153.6, p, 1.55], 0.048, "#697c80"),
        h([153.25, p, 1.67], [155.55, p, 1.67], 0.045, "#e18e55"),
        h([153.25, p, 2.2], [155.55, p, 2.2], 0.033, "#e18e55"));
      for (let y of [153.25, 154.4, 155.55])
        h([y, p, 1.67], [y, p, 2.2], 0.032, "#e18e55");
    }
    (c(154.4, -100.8, 1.64, 2.5, 0.12, 1.15, "#4b5d63"),
      c(105.65, -124.13, 26.65, 70.5, 0.09, 0.08, "#a5a6a0"),
      c(137.5, -93.67, 20.6, 5.2, 13.3, 0.1, "#c0c2b7"));
    for (let m = 15; m < 26.5; m += 1.25)
      c(137.5, -93.59, m, 5.2, 0.035, 0.045, "#909c9e");
    for (let m of [135.3, 136.8, 138.3, 139.8])
      c(m, -93.57, 20.6, 0.05, 13.3, 0.06, "#d2d4cb");
    let g = me(s, !1);
    s.forEach((m) => m.dispose());
    let A = new Nt(g, new zt({ vertexColors: !0, side: te }));
    return (
      (A.name =
        "M4 November construction shell, facade clips, sheathing and scaffold"),
      (A.castShadow = A.receiveShadow = !0),
      t.add(A),
      t
    );
  }
  var ts = 43250612,
    Os = 43250618,
    Fs = 43250623,
    rl = 382758901,
    al = 440380006,
    Ov = 154608938,
    kv = new Map([
      [ts, 9.2],
      [Os, 10.2],
      [Fs, 9],
      [rl, 10.8],
      [al, 26],
      [Ov, 9.6],
    ]),
    cl = 0.9912279,
    is = 0.1321637,
    ll = (n, t) => [n * cl + t * is, -n * is + t * cl],
    Jr = (n, t, e) => [n * cl - t * is, e, n * is + t * cl];
  function pp(n) {
    for (let t of n) {
      let e = kv.get(Number(t.id));
      e != null &&
        ((t.height = e),
        (t.renderHeight = e),
        (t.skipRendering = !0),
        (t.tags = {
          ...t.tags,
          "model:source": "St Jerome university photographs and campus plan",
        }));
    }
  }
  function Gv() {
    let n = [],
      t = new Pt();
    function e(a, c) {
      let l = a.index ? a.toNonIndexed() : a;
      (l !== a && a.dispose(), l.deleteAttribute("uv"), t.set(c));
      let h = new Float32Array(l.attributes.position.count * 3);
      for (let u = 0; u < l.attributes.position.count; u++) t.toArray(h, u * 3);
      (l.setAttribute("color", new ne(h, 3)), n.push(l));
    }
    function i(a, c, l, h, u) {
      let d = new qt();
      (d.setAttribute(
        "position",
        new Bt([...a, ...c, ...l, ...a, ...l, ...h], 3),
      ),
        d.computeVertexNormals(),
        e(d, u));
    }
    function s(a, c, l, h, u, d, f, g = 0) {
      let A = new Zt(h, u, d);
      (A.rotateY(g), A.translate(a, c, l), e(A, f));
    }
    function o(a, c, l, h) {
      let u = new O(...a),
        d = new O(...c),
        f = d.clone().sub(u),
        g = new ie(l, l, f.length(), 7);
      (g.applyQuaternion(
        new $t().setFromUnitVectors(new O(0, 1, 0), f.normalize()),
      ),
        g.translate(...u.add(d).multiplyScalar(0.5).toArray()),
        e(g, h));
    }
    function r(a) {
      let c = new Ft();
      if (((c.name = a), !n.length)) return c;
      let l = me(n, !1);
      n.forEach((u) => u.dispose());
      let h = new Nt(l, new zt({ vertexColors: !0, side: te }));
      return (
        (h.castShadow = h.receiveShadow = !0),
        (h.userData.landmark = "STJ"),
        c.add(h),
        c
      );
    }
    return { add: e, quad: i, box: s, bar: o, finish: r };
  }
  function Vv(n) {
    return (
      n.reduce((t, e, i) => {
        let s = n[(i + 1) % n.length];
        return t + e[0] * s[1] - s[0] * e[1];
      }, 0) / 2
    );
  }
  function ns(n) {
    let t = Vv(n) > 0 ? 1 : -1;
    return n
      .map((e, i) => {
        let s = n[(i + 1) % n.length],
          o = Math.hypot(s[0] - e[0], s[1] - e[1]),
          r = (s[0] - e[0]) / o,
          a = (s[1] - e[1]) / o;
        return {
          a: e,
          b: s,
          length: o,
          dx: r,
          dz: a,
          nx: a * t,
          nz: -r * t,
          rotation: -Math.atan2(a, r),
        };
      })
      .filter((e) => e.length > 0.16);
  }
  function Cn(n, t, e, i = 0.03) {
    return [n.a[0] + n.dx * t + n.nx * i, e, n.a[1] + n.dz * t + n.nz * i];
  }
  function es(n, t, e, i, s, o, r, a = 0.04) {
    i - e <= 0.01 ||
      o - s <= 0.01 ||
      n.quad(Cn(t, e, s, a), Cn(t, i, s, a), Cn(t, i, o, a), Cn(t, e, o, a), r);
  }
  function tn(n, t, e, i, s, o, r, a, c = 0.09) {
    let l = Cn(t, e, i, c);
    n.box(...l, s, o, r, a, t.rotation);
  }
  function mp(n, t, e, i) {
    let s = (a, c) => (typeof e == "function" ? e(a, c) : e),
      o = t.map(([a, c]) => new Ct(a, c)),
      r = Je.triangulateShape(o, []);
    for (let [a, c, l] of r) {
      let h = [t[a][0], s(...t[a]), t[a][1]],
        u = [t[c][0], s(...t[c]), t[c][1]],
        d = [t[l][0], s(...t[l]), t[l][1]];
      n.quad(h, u, d, d, i);
    }
  }
  function cu(n, t, e, i, s, o, r = "#b98e72") {
    for (let a = s + 0.24; a < o - 0.04; a += 0.26)
      es(n, t, e, i, a, a + 0.012, r, 0.052);
  }
  function ks(
    n,
    t,
    e,
    i,
    s,
    o,
    {
      spacing: r = 1.5,
      offset: a = 0.11,
      tint: c = "#5e858d",
      silver: l = "#c5cecb",
      horizontal: h = 1.55,
    } = {},
  ) {
    es(n, t, e, i, s, o, c, a);
    let u = Math.max(1, Math.round((i - e) / r));
    for (let d = 0; d <= u; d++)
      tn(
        n,
        t,
        e + ((i - e) * d) / u,
        (s + o) / 2,
        0.045,
        o - s,
        0.07,
        l,
        a + 0.025,
      );
    for (let d = s; d < o + 0.01; d += h)
      tn(n, t, (e + i) / 2, d, i - e, 0.045, 0.08, l, a + 0.028);
    tn(n, t, (e + i) / 2, o, i - e, 0.055, 0.08, l, a + 0.028);
  }
  function au(
    n,
    t,
    e,
    i,
    s,
    o,
    r = 0,
    { frame: a = "#d0d3c8", offset: c = 0.1 } = {},
  ) {
    if (
      (es(
        n,
        t,
        e - s / 2 - 0.07,
        e + s / 2 + 0.07,
        i - 0.065,
        i + o + 0.065,
        a,
        c,
      ),
      es(
        n,
        t,
        e - s / 2,
        e + s / 2,
        i,
        i + o,
        r % 5 === 0 ? "#9db8b7" : "#527782",
        c + 0.014,
      ),
      r % 4 !== 0)
    ) {
      let l = s * (r % 3 === 0 ? 0.72 : 0.24);
      es(
        n,
        t,
        e - s / 2 + 0.025,
        e - s / 2 + l,
        i + 0.035,
        i + o - 0.035,
        "#cbd3cc",
        c + 0.022,
      );
      for (let h = 0.09; h < l; h += 0.13)
        es(
          n,
          t,
          e - s / 2 + h,
          e - s / 2 + h + 0.015,
          i + 0.07,
          i + o - 0.07,
          "#e1e2d6",
          c + 0.024,
        );
    }
    (tn(n, t, e, i + o / 2, 0.035, o, 0.055, a, c + 0.04),
      tn(n, t, e, i - 0.055, s + 0.2, 0.075, 0.19, "#c4c5b9", c + 0.07));
  }
  function hl(n, t, e, i, s = 3.1) {
    (ks(n, t, e - s / 2, e + s / 2, i + 0.06, i + 2.63, {
      spacing: s / 2,
      horizontal: 2.63,
      offset: 0.17,
      tint: "#3f6470",
    }),
      tn(n, t, e, i + 1.02, s, 0.065, 0.07, "#c6cfc5", 0.23));
    for (let o of [-1, 1])
      tn(n, t, e + o * 0.14, i + 1.31, 0.035, 0.44, 0.06, "#e4e3cf", 0.26);
  }
  function lu(n, t, e, i, s, o = "#777c77") {
    for (let r of ns(t.ring))
      (es(n, r, 0, r.length, e, e + i, s, 0),
        tn(
          n,
          r,
          r.length / 2,
          e + 0.16,
          r.length,
          0.3,
          0.12,
          "#908f7e",
          0.018,
        ));
    mp(n, t.ring, e + i, o);
  }
  function fp(n, t, e, i, s, o, r) {
    let a = (u, d, f) => Jr(u, d, f),
      c = Math.min((i - t) / 2, (s - e) / 2),
      l = [t + c, e + c],
      h = [i - c, s - c];
    if (i - t >= s - e)
      (n.quad(a(t, e, o), a(i, e, o), a(...h, r), a(...l, r), "#71756d"),
        n.quad(a(i, s, o), a(t, s, o), a(...l, r), a(...h, r), "#61675f"),
        n.quad(a(t, s, o), a(t, e, o), a(...l, r), a(...l, r), "#666d64"),
        n.quad(a(i, e, o), a(i, s, o), a(...h, r), a(...h, r), "#7c8074"));
    else {
      let u = [t + c, e + c],
        d = [i - c, s - c];
      (n.quad(a(t, e, o), a(i, e, o), a(...u, r), a(...u, r), "#71776b"),
        n.quad(a(i, e, o), a(i, s, o), a(...d, r), a(...u, r), "#777c70"),
        n.quad(a(i, s, o), a(t, s, o), a(...d, r), a(...d, r), "#646b62"),
        n.quad(a(t, s, o), a(t, e, o), a(...u, r), a(...d, r), "#646b62"));
    }
  }
  var Wv = {
    A: [
      [
        [0, 0],
        [0.5, 1],
        [1, 0],
      ],
      [
        [0.23, 0.45],
        [0.77, 0.45],
      ],
    ],
    B: [
      [
        [0, 0],
        [0, 1],
        [0.68, 1],
        [1, 0.81],
        [1, 0.65],
        [0.68, 0.5],
        [0, 0.5],
      ],
      [
        [0.68, 0.5],
        [1, 0.34],
        [1, 0.15],
        [0.68, 0],
        [0, 0],
      ],
    ],
    C: [
      [
        [1, 0.86],
        [0.76, 1],
        [0.25, 1],
        [0, 0.75],
        [0, 0.25],
        [0.25, 0],
        [0.76, 0],
        [1, 0.14],
      ],
    ],
    D: [
      [
        [0, 0],
        [0, 1],
        [0.62, 1],
        [1, 0.73],
        [1, 0.27],
        [0.62, 0],
        [0, 0],
      ],
    ],
    E: [
      [
        [1, 1],
        [0, 1],
        [0, 0],
        [1, 0],
      ],
      [
        [0, 0.5],
        [0.8, 0.5],
      ],
    ],
    F: [
      [
        [0, 0],
        [0, 1],
        [1, 1],
      ],
      [
        [0, 0.54],
        [0.8, 0.54],
      ],
    ],
    G: [
      [
        [1, 0.83],
        [0.77, 1],
        [0.25, 1],
        [0, 0.75],
        [0, 0.25],
        [0.25, 0],
        [1, 0],
        [1, 0.45],
        [0.57, 0.45],
      ],
    ],
    H: [
      [
        [0, 0],
        [0, 1],
      ],
      [
        [1, 0],
        [1, 1],
      ],
      [
        [0, 0.5],
        [1, 0.5],
      ],
    ],
    I: [
      [
        [0.5, 0],
        [0.5, 1],
      ],
      [
        [0.13, 1],
        [0.87, 1],
      ],
      [
        [0.13, 0],
        [0.87, 0],
      ],
    ],
    J: [
      [
        [0, 0.2],
        [0.2, 0],
        [0.65, 0],
        [0.86, 0.22],
        [0.86, 1],
      ],
    ],
    L: [
      [
        [0, 1],
        [0, 0],
        [1, 0],
      ],
    ],
    M: [
      [
        [0, 0],
        [0, 1],
        [0.5, 0.44],
        [1, 1],
        [1, 0],
      ],
    ],
    N: [
      [
        [0, 0],
        [0, 1],
        [1, 0],
        [1, 1],
      ],
    ],
    O: [
      [
        [0.25, 0],
        [0, 0.25],
        [0, 0.75],
        [0.25, 1],
        [0.75, 1],
        [1, 0.75],
        [1, 0.25],
        [0.75, 0],
        [0.25, 0],
      ],
    ],
    P: [
      [
        [0, 0],
        [0, 1],
        [0.73, 1],
        [1, 0.78],
        [1, 0.6],
        [0.73, 0.44],
        [0, 0.44],
      ],
    ],
    R: [
      [
        [0, 0],
        [0, 1],
        [0.73, 1],
        [1, 0.78],
        [1, 0.6],
        [0.73, 0.44],
        [0, 0.44],
      ],
      [
        [0.5, 0.44],
        [1, 0],
      ],
    ],
    S: [
      [
        [1, 0.84],
        [0.75, 1],
        [0.25, 1],
        [0, 0.78],
        [0, 0.63],
        [0.24, 0.5],
        [0.78, 0.45],
        [1, 0.25],
        [1, 0.16],
        [0.75, 0],
        [0.25, 0],
        [0, 0.16],
      ],
    ],
    T: [
      [
        [0, 1],
        [1, 1],
      ],
      [
        [0.5, 1],
        [0.5, 0],
      ],
    ],
    U: [
      [
        [0, 1],
        [0, 0.22],
        [0.25, 0],
        [0.75, 0],
        [1, 0.22],
        [1, 1],
      ],
    ],
    V: [
      [
        [0, 1],
        [0.5, 0],
        [1, 1],
      ],
    ],
    W: [
      [
        [0, 1],
        [0.2, 0],
        [0.5, 0.58],
        [0.8, 0],
        [1, 1],
      ],
    ],
    Y: [
      [
        [0, 1],
        [0.5, 0.5],
        [1, 1],
      ],
      [
        [0.5, 0.5],
        [0.5, 0],
      ],
    ],
    "'": [
      [
        [0.5, 1],
        [0.4, 0.76],
      ],
    ],
    ".": [
      [
        [0.43, 0.03],
        [0.57, 0.03],
      ],
    ],
  };
  function Uo(n, t, e, i, s, o) {
    let r = Math.min(s * 0.69, o / (e.length * 1.25)),
      a = s,
      c = (t.length - (e.length * 1.25 - 0.25) * r) / 2;
    for (let l of e) {
      for (let h of Wv[l] || [])
        for (let u = 1; u < h.length; u++) {
          let d = h[u - 1],
            f = h[u],
            g = (f[0] - d[0]) * r,
            A = (f[1] - d[1]) * a,
            m = Math.hypot(g, A),
            p = 0.032 * s,
            y = (-A / m) * p,
            x = (g / m) * p,
            v = (w, b) => Cn(t, c + w, i + b, 0.245);
          n.quad(
            v(d[0] * r + y, d[1] * a + x),
            v(f[0] * r + y, f[1] * a + x),
            v(f[0] * r - y, f[1] * a - x),
            v(d[0] * r - y, d[1] * a - x),
            "#e6e7d9",
          );
        }
      c += r * 1.25;
    }
  }
  function Xv(n, t, e) {
    lu(n, t, e, 25.6, "#a75e4e", "#a5aaa5");
    for (let o of ns(t.ring)) {
      if (o.length < 1.5) continue;
      ks(n, o, 0.08, o.length - 0.08, e + 0.4, e + 3.75, {
        spacing: 1.6,
        horizontal: 3.35,
        tint: "#47747c",
        silver: "#606f71",
      });
      for (let c = 2; c < o.length; c += 6) {
        let l = Cn(o, c, e + 1.98, 0.21);
        n.bar([l[0], e + 0.12, l[2]], [l[0], e + 3.87, l[2]], 0.25, "#b8bcb2");
      }
      let r = Math.max(1, Math.round(o.length / 4.35)),
        a = o.length / r;
      for (let c = 0; c < 6; c++) {
        let l = e + 4.25 + c * 3.42;
        es(n, o, 0.04, o.length - 0.04, l, l + 2.52, "#565c5d", 0.061);
        for (let h = 0; h < r; h++) {
          let u = (h + 0.5) * a,
            d = Math.min(1.14, a * 0.36);
          (au(n, o, u - a * 0.19, l + 0.17, d, 2.11, c * 19 + h, {
            frame: "#53636a",
            offset: 0.095,
          }),
            a > 3.7 &&
              au(n, o, u + a * 0.22, l + 0.17, d * 0.78, 2.11, c * 23 + h + 3, {
                frame: "#53636a",
                offset: 0.095,
              }),
            tn(n, o, (h + 1) * a, l + 1.26, 0.23, 2.55, 0.1, "#ad6451", 0.14));
        }
        (cu(n, o, 0.05, o.length - 0.05, l + 2.56, l + 3.35, "#c17f65"),
          tn(
            n,
            o,
            o.length / 2,
            l + 2.59,
            o.length,
            0.06,
            0.12,
            "#8c594c",
            0.11,
          ));
      }
      tn(n, o, o.length / 2, e + 25.62, o.length, 0.18, 0.2, "#b47b65", 0.1);
    }
    let s = ns(t.ring);
    (Uo(n, s[16], "RYAN HALL", e + 3.96, 0.55, 13),
      Uo(n, s[15], "SIEGFRIED HALL", e + 3.96, 0.55, 16));
    for (let [o, r, a, c] of [
      [-210, 247, 17, 9],
      [-147, 296, 14, 9],
    ]) {
      let l = Jr(o, r, e + 26.2);
      n.box(...l, a, 1.25, c, "#a7aaa1", -Math.asin(is));
      let h = Jr(o + 2.5, r, e + 27);
      n.box(...h, 5, 0.5, 4, "#696f6b", -Math.asin(is));
    }
  }
  function Qv(n, t, e) {
    lu(n, t, e, 10.25, "#a96054", "#b3b9b1");
    for (let o of ns(t.ring)) {
      let r = Cn(o, o.length / 2, 0),
        [a, c] = ll(r[0], r[2]),
        l = a < -131.5 && o.length > 10,
        h = Math.abs(c - 216) < 1 && o.length > 8,
        u = a < -128 && c < 196 && o.length > 9;
      if (l || h)
        (ks(n, o, 0.08, o.length - 0.08, e + 0.12, e + 9.9, {
          spacing: 1.72,
          horizontal: 3.2,
          tint: "#709ca3",
          silver: "#8da5a9",
        }),
          l && hl(n, o, o.length * 0.53, e, 3.5),
          tn(
            n,
            o,
            o.length / 2,
            e + 10.17,
            o.length + 0.45,
            0.27,
            0.5,
            "#d1d5cb",
            0.25,
          ),
          tn(
            n,
            o,
            o.length / 2,
            e + 5.2,
            o.length,
            0.22,
            0.5,
            "#9aabb0",
            0.11,
          ));
      else if (
        (cu(n, o, 0, o.length, e + 0.2, e + 10.03, "#be8170"),
        u &&
          (ks(n, o, 0.08, o.length - 0.08, e + 0.16, e + 4.02, {
            spacing: 1.38,
            horizontal: 3.86,
            tint: "#7197a0",
          }),
          tn(
            n,
            o,
            o.length / 2,
            e + 4.16,
            o.length + 0.5,
            0.25,
            0.72,
            "#d3d8cd",
            0.24,
          )),
        tn(
          n,
          o,
          o.length / 2,
          e + 10.2,
          o.length + 0.2,
          0.2,
          0.3,
          "#b7bdb5",
          0.08,
        ),
        o.length > 9)
      ) {
        let d = o.length * 0.68;
        (ks(n, o, d - 0.72, d + 0.72, e + 1.2, e + 9.95, {
          spacing: 1.44,
          horizontal: 4.3,
          tint: "#7096a0",
        }),
          c > 214 && hl(n, o, o.length * 0.25, e, 2.8));
      }
    }
    let i = ns(t.ring).find((o) => {
      let r = Cn(o, o.length / 2, 0);
      return ll(r[0], r[2])[0] < -131.5 && o.length > 10;
    });
    i && Uo(n, i, "ACADEMIC CENTRE", e + 7.92, 0.38, 11);
    let s = Jr(-132.2, 203.4, e + 4.25);
    n.box(...s, 4.1, 0.28, 15.7, "#d5d9ce", -Math.asin(is));
  }
  function qv(n, t, e) {
    let i = Number(t.id),
      s = i === Os ? 8.8 : i === Fs ? 8.55 : 6.85,
      o = (r, a) =>
        i === Os ? s - 2.1 * St.smoothstep(ll(r, a)[1], 310, 313) : s;
    if (i === Os) {
      for (let r of ns(t.ring))
        n.quad(
          Cn(r, 0, e, 0),
          Cn(r, r.length, e, 0),
          Cn(r, r.length, e + o(...r.b), 0),
          Cn(r, 0, e + o(...r.a), 0),
          "#a5896b",
        );
      mp(n, t.ring, (r, a) => e + o(r, a), "#92958a");
    } else lu(n, t, e, s, i === Fs ? "#a28167" : "#a5896b", "#92958a");
    for (let r of ns(t.ring)) {
      if (r.length < 0.9) continue;
      let a = Cn(r, r.length / 2, 0),
        [c, l] = ll(a[0], a[2]),
        h = i === ts && c > -103 && c < -74 && l < 258 && l > 228,
        u = i === Os && l > 312,
        d = o(a[0], a[2]);
      if (h) {
        (ks(n, r, 0.06, r.length - 0.06, e + 0.25, e + 6.73, {
          spacing: 1.38,
          horizontal: 2.1,
          tint: "#789b9f",
          silver: "#bcc4bc",
        }),
          r.length > 10 && hl(n, r, r.length * 0.5, e),
          tn(
            n,
            r,
            r.length / 2,
            e + 6.98,
            r.length + 0.15,
            0.26,
            0.4,
            "#b6bcae",
            0.18,
          ));
        continue;
      }
      let f = i === ts ? 2 : i === Fs ? 3 : u ? 1 : 3,
        g = i === Fs ? 3.6 : 3.45,
        A = Math.floor(r.length / g);
      if (
        (cu(
          n,
          r,
          0.04,
          r.length - 0.04,
          e + 0.3,
          e + d - 0.12,
          i === ts ? "#bea589" : "#b3977c",
        ),
        u)
      )
        for (let m = 1.35; m < r.length - 0.8; m += 2.4)
          ks(n, r, m - 0.45, m + 0.45, e + 0.35, e + 5.3, {
            spacing: 0.9,
            horizontal: 5,
            tint: "#607d83",
            silver: "#c4c5b2",
          });
      else {
        for (let m = 0; m < f; m++) {
          let p = e + 1 + (m * (d - 0.7)) / f;
          for (let y = 0; y < A; y++)
            au(
              n,
              r,
              ((y + 0.5) * r.length) / A,
              p,
              Math.min(1.68, (r.length / A) * 0.59),
              i === ts ? 1.38 : 1.5,
              m * 17 + y,
            );
        }
        r.length > 14 && i !== Fs && hl(n, r, r.length * 0.5, e);
      }
      (tn(n, r, r.length / 2, e + d, r.length + 0.2, 0.17, 0.3, "#c6c7b6", 0.1),
        tn(
          n,
          r,
          r.length / 2,
          e + d + 0.13,
          r.length + 0.32,
          0.11,
          0.44,
          "#4c5651",
          0.18,
        ));
    }
    if (i === ts) {
      let r = ns(t.ring);
      (Uo(n, r[17], "SWEENEY HALL", e + 5.96, 0.4, 11),
        Uo(n, r[39], "ST. JEROME'S", e + 5.85, 0.42, 9),
        Uo(n, r[39], "UNIVERSITY", e + 5.18, 0.42, 9));
      for (let c of [
        [-176.6, 222.7, -115.4, 237],
        [-161.8, 235.8, -135.6, 258],
        [-168.5, 257.9, -118.8, 272.7],
      ])
        fp(n, ...c, e + 6.95, e + 8.75);
      fp(n, -100.7, 257.8, -43, 272, e + 6.99, e + 9.25);
      let a = Jr(-141.3, 246.8, e + 8.8);
      n.box(...a, 2.9, 0.42, 3, "#d6d6c6", -Math.asin(is));
    }
  }
  function gp(n, t) {
    let e = new Ft();
    e.name = "St. Jerome\u2019s University researched buildings";
    let i = new Map(n.buildings.map((s) => [Number(s.id), s]));
    for (let s of [ts, Os, Fs, rl, al]) {
      let o = i.get(s);
      if (!o) continue;
      let r = o.ring.reduce(
          (h, u) => [h[0] + u[0] / o.ring.length, h[1] + u[1] / o.ring.length],
          [0, 0],
        ),
        a = o.pad ?? t(...r),
        c = Gv();
      s === al ? Xv(c, o, a) : s === rl ? Qv(c, o, a) : qv(c, o, a);
      let l = c.finish(
        s === al
          ? "Siegfried and Ryan Hall residences"
          : s === rl
            ? "SJ2 Academic Centre"
            : s === ts
              ? "Sweeney Hall, Letson atrium and J.R. Finn"
              : s === Os
                ? "SJ1 classrooms, library and Notre Dame Chapel"
                : "Louis Hall",
      );
      e.add(l);
    }
    return e;
  }
  function xp(n, t) {
    let e = new Ft(),
      i = [],
      s = [];
    if (
      ((e.name = "St. Jerome\u2019s Courtyard and Choate Common"),
      !n.buildings.some((B) => B.id === 43250612))
    )
      return { group: e, obstacles: i, trees: s };
    let o = [],
      r = new Pt(),
      a = new O(0, 1, 0);
    function c(B, k) {
      let X = B.index ? B.toNonIndexed() : B;
      (X !== B && B.dispose(), X.deleteAttribute("uv"), r.set(k));
      let H = new Float32Array(X.attributes.position.count * 3);
      for (let et = 0; et < H.length; et += 3) r.toArray(H, et);
      (X.setAttribute("color", new ne(H, 3)), o.push(X));
    }
    function l(B, k, X, H, et, at, dt, gt = 0) {
      c(new Zt(H, et, at).rotateY(gt).translate(B, k, X), dt);
    }
    function h(B, k, X, H, et, at, dt, gt = 10) {
      c(new ie(et, H, at, gt).translate(B, k + at / 2, X), dt);
    }
    function u(B, k, X, H) {
      let et = new O(...B),
        at = new O(...k),
        dt = at.clone().sub(et),
        gt = new ie(X, X, dt.length(), 8);
      (gt.applyQuaternion(new $t().setFromUnitVectors(a, dt.normalize())),
        c(gt.translate(...et.add(at).multiplyScalar(0.5).toArray()), H));
    }
    function d(B, k, X, H, et, at, dt, gt = 0) {
      c(new Qe(1, 14, 10).scale(H, et, at).rotateY(gt).translate(B, k, X), dt);
    }
    function f(B, k, X) {
      i.push({ x: B, z: k, radius: X });
    }
    let g = (B, k) => t.groundHeight(B, k);
    function A(B, k, X, H, et) {
      return [
        B + X * Math.cos(et) + H * Math.sin(et),
        k - X * Math.sin(et) + H * Math.cos(et),
      ];
    }
    function m(B, k, X, H = 1.9) {
      let et = g(B, k),
        at = "#454d49",
        dt = ["#8a8172", "#817a6e", "#94897a"];
      for (let vt of [-1, 1]) {
        let [ht, Gt] = A(B, k, vt * H * 0.37, 0, X);
        (l(ht, et + 0.28, Gt, 0.09, 0.5, 0.45, at, X), f(ht, Gt, 0.26));
      }
      for (let vt = 0; vt < 4; vt++) {
        let [ht, Gt] = A(B, k, 0, -0.2 + vt * 0.13, X);
        l(ht, et + 0.47, Gt, H, 0.065, 0.107, dt[vt % 3], X);
      }
      let [gt, wt] = A(B, k, 0, 0.245, X);
      for (let vt = 0; vt < 3; vt++)
        l(gt, et + 0.66 + vt * 0.13, wt, H, 0.105, 0.068, dt[vt], X);
      f(B, k, 0.33);
    }
    let p = -0.1325,
      y = -153.55,
      x = 219.72,
      v = g(y, x);
    for (let B of [-2.46, 2.46])
      for (let k of [-1.36, 1.36]) {
        let [X, H] = A(y, x, B, k, p);
        (l(X, v + 1.39, H, 0.19, 2.82, 0.19, "#837d70", p), f(X, H, 0.145));
      }
    for (let B of [-1.36, 1.36]) {
      let [k, X] = A(y, x, 0, B, p);
      l(k, v + 2.78, X, 5.68, 0.26, 0.15, "#81796b", p);
    }
    for (let B = -5; B <= 5; B++) {
      let [k, X] = A(y, x, B * 0.5, 0, p);
      l(k, v + 2.97, X, 0.115, 0.19, 3.58, B % 2 ? "#847d70" : "#93897a", p);
    }
    m(y + 0.68, x - 0.46, p, 2.18);
    let w = -162.8,
      b = 218.68,
      S = g(w, b);
    h(w, S + 0.035, b, 1.48, 1.48, 0.12, "#a69b89", 8);
    for (let B = 0; B < 8; B++) {
      let k = ((B + 0.5) * Math.PI) / 4,
        X = w + 1.31 * Math.cos(k),
        H = b + 1.31 * Math.sin(k);
      (h(X, S + 0.1, H, 0.067, 0.067, 2.03, "#976d48", 8), f(X, H, 0.09));
      let et = k + Math.PI / 4;
      u(
        [X, S + 2.12, H],
        [w + 1.31 * Math.cos(et), S + 2.12, b + 1.31 * Math.sin(et)],
        0.065,
        "#a27e57",
      );
    }
    (h(w, S + 2.12, b, 1.6, 1.6, 0.15, "#956e4e", 8),
      h(w, S + 2.27, b, 1.66, 0.16, 0.74, "#746951", 8),
      h(w, S + 3, b, 0.19, 0.075, 0.15, "#68604e", 8));
    let R = -145.93,
      _ = 228.05,
      M = g(R, _);
    h(R, M + 0.025, _, 2.32, 2.29, 0.11, "#aaa393", 36);
    let E = ["#9a9285", "#a2998b", "#b1a697", "#908a7d", "#aa9c8a"];
    for (let B = 0; B < 3; B++)
      for (let k = 0; k < 24; k++) {
        let X = ((k + 0.5 * (B % 2)) * Math.PI) / 12;
        l(
          R + 1.94 * Math.sin(X),
          M + 0.175 + B * 0.135,
          _ + 1.94 * Math.cos(X),
          0.497,
          0.134,
          0.38,
          E[(k * 7 + B) % E.length],
          X,
        );
      }
    for (let B = 0; B < 28; B++) {
      let k = (B * Math.PI) / 14;
      l(
        R + 1.93 * Math.sin(k),
        M + 0.552,
        _ + 1.93 * Math.cos(k),
        0.425,
        0.12,
        0.53,
        "#bbb1a0",
        k,
      );
    }
    (h(R, M + 0.12, _, 0.8, 0.66, 0.29, "#988f7b", 20), f(R, _, 2.17));
    function T(B, k, X, H = !1) {
      let et = g(B, k);
      (h(B, et, k, 0.13, 0.105, 0.75, "#555b53"),
        h(B, et + 0.74, k, X, X, 0.085, "#8c7e6d", 12),
        f(B, k, X));
      for (let at = 0; at < 3; at++) {
        let dt = (at * Math.PI * 2) / 3,
          gt = B + Math.sin(dt) * (X + 0.37),
          wt = k + Math.cos(dt) * (X + 0.37);
        (h(gt, et, wt, 0.17, 0.115, 0.41, "#5c6259"),
          h(gt, et + 0.41, wt, 0.34, 0.34, 0.072, "#918878", 12),
          f(gt, wt, 0.31));
      }
      H &&
        (h(B, et + 0.8, k, 0.032, 0.032, 1.47, "#a29a89"),
        h(B, et + 2.25, k, 1.29, 0.075, 0.43, "#c7c675", 8),
        h(B, et + 2.64, k, 0.055, 0.025, 0.1, "#817d59"));
    }
    (T(-149.22, 246.28, 0.67),
      T(-140.85, 249.3, 0.72, !0),
      m(-148.4, 219.35, p, 1.95));
    let C = -113.85,
      P = 283.47,
      I = g(C, P),
      D = -1.63,
      L = (B, k, X) => {
        let [H, et] = A(C, P, B, X, D);
        return [H, I + k, et];
      },
      z = ["#a5a194", "#b9b5a7", "#9a998d"];
    for (let [B, k, X, H, et] of [
      [0.1, 1.87, 0.2, 1.38, 2],
      [0.59, 1.52, 0.83, 1.04, 0],
      [1.05, 1.59, 0.13, 1.12, 1],
      [1.18, 1.71, 0.14, 1.2, 0],
      [1.29, 1.64, 0.1, 1.16, 1],
      [1.37, 1.49, 0.1, 1.02, 2],
    ])
      l(...L(0, B, 0), k, X, H, z[et], D);
    let N = "#587060",
      Z = "#465d50",
      Y = "#778a72";
    function nt(B, k, X, H, et, at, dt = N) {
      d(...L(B, k, X), H, et, at, dt, D);
    }
    function rt(B, k, X, H = N) {
      u(L(...B), L(...k), X, H);
    }
    function st(B, k, X, H) {
      (l(...L(B, k, X), H, 0.046, 0.17, Z, D + 0.15),
        l(...L(B, k + 0.029, X), H * 0.94, 0.023, 0.16, "#81907b", D + 0.15));
    }
    (h(...L(-0.28, 1.41, -0.02), 0.315, 0.19, 1.05, Z, 16),
      nt(-0.28, 2.53, -0.03, 0.258, 0.39, 0.175),
      nt(-0.27, 3.02, -0.025, 0.153, 0.211, 0.151),
      nt(-0.26, 3.18, -0.043, 0.149, 0.077, 0.149, Z),
      rt([-0.48, 2.7, 0], [-0.6, 2.42, 0.1], 0.091),
      rt([-0.6, 2.42, 0.1], [-0.67, 2.32, 0.26], 0.069),
      nt(-0.68, 2.32, 0.27, 0.07, 0.06, 0.073, Y),
      st(-0.71, 2.3, 0.27, 0.23),
      rt([-0.07, 2.7, -0.01], [0.05, 2.59, -0.105], 0.082),
      rt([0.05, 2.59, -0.105], [0.22, 2.6, -0.105], 0.065));
    for (let B of [-0.44, -0.32, -0.19])
      rt([B, 2.32, 0.143], [B - 0.025, 1.49, 0.2], 0.019, N);
    (nt(0.27, 2.14, 0.02, 0.182, 0.275, 0.13),
      nt(0.24, 2.57, 0.04, 0.125, 0.153, 0.119),
      nt(0.25, 2.66, -0.008, 0.123, 0.074, 0.11, Z));
    for (let B of [0.17, 0.37])
      (rt([B, 1.99, 0.02], [B + 0.02, 1.72, 0.07], 0.096),
        rt([B + 0.02, 1.72, 0.07], [B, 1.45, 0.08], 0.075),
        nt(B, 1.46, 0.11, 0.093, 0.058, 0.14, Z));
    (rt([0.43, 2.32, 0.02], [0.46, 2.15, 0.14], 0.062),
      rt([0.46, 2.15, 0.14], [0.33, 2.14, 0.27], 0.047),
      rt([0.12, 2.31, 0.02], [0.08, 2.14, 0.2], 0.057),
      st(0.21, 2.13, 0.22, 0.3),
      f(C, P, 0.9));
    let lt = C + 0.28,
      K = P - 1.4,
      G = g(lt, K);
    (h(lt, G, K, 0.053, 0.047, 0.76, "#555c53", 8),
      c(
        new Zt(0.69, 0.053, 0.44)
          .rotateX(-0.41)
          .rotateY(D)
          .translate(lt, G + 0.8, K),
        "#acb2a4",
      ),
      f(lt, K, 0.2),
      s.push(
        [-158.1, 225.7, 1.02, 0, 4, "#bf829e"],
        [-153.3, 231.1, 0.9, 0, 3.3, "#b18e82"],
        [-140, 226.6, 0.94, 0, 3.75, "#cc8d9d"],
        [-116.8, 269.8, 0.98, 0, 4.2],
        [-110.3, 277.6, 1.06, 2, 3.6],
        [-125, 289.5, 0.81, 0, 3.55],
      ));
    let q = me(o, !1);
    o.forEach((B) => B.dispose());
    let J = new Nt(q, new zt({ vertexColors: !0 }));
    return (
      (J.name =
        "Courtyard timber, fieldstone, terrace furniture and Funcken bronze"),
      (J.castShadow = J.receiveShadow = !0),
      e.add(J),
      { group: e, obstacles: i, trees: s }
    );
  }
  var ul = [0.928, 0.372],
    yp = [-0.372, 0.928],
    vp = [489.75985, 127.51314],
    xi = (n, t) => [
      vp[0] + ul[0] * n + yp[0] * t,
      vp[1] + ul[1] * n + yp[1] * t,
    ],
    hu = [
      [0, 0],
      [60.22, 0],
      [60.22, 13.14],
      [2.55, 13.14],
      [2.55, 5.29],
      [0, 5.29],
    ],
    ri = [
      [60.22, 5.84],
      [93.98, 5.84],
      [93.98, 11.86],
      [96.9, 13.1],
      [96.9, 18.44],
      [53, 18.44],
      [53, 13.14],
      [60.22, 13.14],
    ],
    Yv = [
      [0, 0],
      [60.22, 0],
      [60.22, 5.84],
      [93.98, 5.84],
      [93.98, 11.86],
      [96.9, 13.1],
      [96.9, 18.44],
      [30, 18.44],
      [30, 13.14],
      [2.55, 13.14],
      [2.55, 5.29],
      [0, 5.29],
    ],
    uu = 331.8,
    Qn = { x: 612.8, z: 138.8, pad: 1.24, length: 2.4, width: 1.9 },
    Zr = Math.atan2(-0.7, 0.714),
    dl = Math.cos(Zr),
    fl = Math.sin(Zr),
    Jv = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([n, t]) => [
      Qn.x + (dl * n * Qn.length) / 2 - (fl * t * Qn.width) / 2,
      Qn.z + (fl * n * Qn.length) / 2 + (dl * t * Qn.width) / 2,
    ]),
    du = Yv.map((n) => xi(...n)),
    Ap = [
      [-1.8, -3],
      [57, -3],
      [57, 2.5],
      [97.5, 2.5],
      [101, 17],
      [103, 24],
      [98, 36],
      [28, 39],
      [-1.8, 30],
    ].map((n) => xi(...n)),
    Zv = [
      [65, 27, 5.3, 2.15, 1.1],
      [74, 27, 5.3, 2.15, 1.1],
      [82, 27, 5.3, 2.15, 1.1],
      [38, 33, 6.3, 2.6, 3.05],
      [46, 33, 6.3, 2.6, 3.05],
    ],
    fu = [
      {
        id: "new-residence-west",
        ring: hu.map((n) => xi(...n)),
        minHeight: 0,
        height: 39.55,
      },
      {
        id: "new-residence-east",
        ring: ri.map((n) => xi(...n)),
        minHeight: 0,
        height: 39.55,
      },
      {
        id: "new-residence-west-terrace",
        ring: [
          [30, 13.14],
          [44.5, 13.14],
          [44.5, 18.44],
          [30, 18.44],
        ].map((n) => xi(...n)),
        minHeight: 0,
        height: 5.81,
      },
      {
        id: "new-residence-centre-terrace",
        ring: [
          [44.5, 13.14],
          [53, 13.14],
          [53, 18.44],
          [44.5, 18.44],
        ].map((n) => xi(...n)),
        minHeight: 0,
        height: 9.49,
      },
      {
        id: "new-residence-west-mechanical",
        ring: [
          [37, 0],
          [60.22, 0],
          [60.22, 13.14],
          [37, 13.14],
        ].map((n) => xi(...n)),
        minHeight: 39.5,
        height: 43,
      },
      {
        id: "nrb-cmh-bridge-footing",
        ring: Jv,
        pad: Qn.pad,
        minHeight: 0,
        height: 1.9,
      },
      ...Zv.map(([n, t, e, i, s], o) => ({
        id: "nrb-materials-" + o,
        ring: [
          [n - e / 2, t - i / 2],
          [n + e / 2, t - i / 2],
          [n + e / 2, t + i / 2],
          [n - e / 2, t + i / 2],
        ].map((r) => xi(...r)),
        minHeight: 0,
        height: s,
      })),
    ],
    Mp = { x: 562.4, z: 237.6, yaw: Math.atan2(532 - 562.4, 152 - 237.6) };
  function Kv() {
    let t = new Uint8Array(16384);
    for (let i = 0; i < 64; i++)
      for (let s = 0; s < 64; s++) {
        let o = (i * 64 + s) * 4,
          r = (s + i * 2) % 29 < 9 && i % 21 < 2;
        ((t[o] = r ? 191 : 255),
          (t[o + 1] = r ? 215 : 255),
          (t[o + 2] = 255),
          (t[o + 3] = 255));
      }
    let e = new pi(t, 64, 64);
    return (
      (e.wrapS = e.wrapT = Xe),
      (e.colorSpace = ce),
      (e.magFilter = Ze),
      (e.minFilter = fn),
      (e.generateMipmaps = !0),
      (e.needsUpdate = !0),
      e
    );
  }
  function bp({ base: n = 0, groundHeight: t = () => Qn.pad } = {}) {
    let e = new Ft();
    ((e.name = "New Residence Building construction \u2014 2026"),
      (e.userData.construction2026 = !0),
      (e.userData.footprint = du),
      (e.userData.volumes = fu),
      (e.userData.base = n));
    let i = { solid: [], membrane: [] },
      s = new Pt(),
      o = (p, y, x) => {
        let [v, w] = xi(p, y);
        return new O(v, n + x, w);
      };
    function r(p, y, x = "solid") {
      let v = p.index ? p.toNonIndexed() : p;
      (v !== p && p.dispose(), s.set(y));
      let w = new Float32Array(v.attributes.position.count * 3);
      for (let b = 0; b < v.attributes.position.count; b++) s.toArray(w, b * 3);
      (v.setAttribute("color", new ne(w, 3)),
        v.attributes.uv ||
          v.setAttribute(
            "uv",
            new Bt(new Float32Array(v.attributes.position.count * 2), 2),
          ),
        i[x].push(v));
    }
    function a(p, y, x, v, w, b = "solid", S = 1, R = 1) {
      let _ = [p, y, x, p, x, v].flatMap((E) => o(...E).toArray()),
        M = new qt();
      (M.setAttribute("position", new Bt(_, 3)),
        M.setAttribute("uv", new Bt([0, 0, S, 0, S, R, 0, 0, S, R, 0, R], 2)),
        M.computeVertexNormals(),
        r(M, w, b));
    }
    function c(p, y, x, v, w, b, S) {
      r(
        new Zt(v, w, b)
          .rotateY(-Math.atan2(ul[1], ul[0]))
          .translate(...o(p, y, x).toArray()),
        S,
      );
    }
    function l(p, y, x, v) {
      let w = o(...p),
        b = o(...y),
        S = b.clone().sub(w),
        R = new ie(x, x, S.length(), 6);
      (R.applyQuaternion(
        new $t().setFromUnitVectors(new O(0, 1, 0), S.normalize()),
      ),
        R.translate(...w.add(b).multiplyScalar(0.5).toArray()),
        r(R, v));
    }
    function h(p, y, x, v) {
      let w = new Pe(
          p.map(([S, R]) => {
            let [_, M] = xi(S, R);
            return new Ct(_, -M);
          }),
        ),
        b = new Ve(w, { depth: x - y, bevelEnabled: !1, curveSegments: 1 });
      (b.rotateX(-Math.PI / 2), b.translate(0, n + y, 0), r(b, v));
    }
    function u(p, y, x, v) {
      let w = y[0] - p[0],
        b = y[1] - p[1],
        S = Math.hypot(w, b),
        R = Math.max(1, Math.round(S / 2.7)),
        _ = [(x * b) / S, (-x * w) / S],
        M = (E, T, C = 0) => [
          p[0] + w * E + _[0] * C,
          p[1] + b * E + _[1] * C,
          T,
        ];
      for (let E = 0; E < R; E++) {
        let T = E / R,
          C = (E + 1) / R,
          P = (E + v) % 13 < 3,
          I = P ? "#bbb4a0" : (E + v) % 4 === 0 ? "#207bb1" : "#216f9f";
        a(
          M(T, 9.5),
          M(C, 9.5),
          M(C, 38.5),
          M(T, 38.5),
          I,
          P ? "solid" : "membrane",
          1.2,
          5.5,
        );
        for (let D = 0; D < 10; D++) {
          let L = 9.5 + D * 2.9,
            z = L + 2.22,
            N = (T + C) * 0.5,
            Z = 0.61 / S,
            Y = (E + D * 3 + v) % 5 === 0 ? "#759ba8" : "#557d8f";
          (a(
            M(N - Z, L + 0.35, 0.038),
            M(N + Z, L + 0.35, 0.038),
            M(N + Z, z, 0.038),
            M(N - Z, z, 0.038),
            Y,
          ),
            a(
              M(N - Z, z, 0.044),
              M(N + Z, z, 0.044),
              M(N + Z, L + 2.68, 0.044),
              M(N - Z, L + 2.68, 0.044),
              "#414a4c",
            ));
          let nt = 0.045;
          for (let rt of [N - Z - 0.009, N + Z + 0.009])
            l(M(rt, L + 0.3, nt), M(rt, L + 2.73, nt), 0.025, "#c4c8bb");
          (E + D + v) % 9 === 0 &&
            a(
              M(N - Z, L + 0.1, 0.046),
              M(N + Z, L + 0.1, 0.046),
              M(N + Z, L + 0.34, 0.046),
              M(N - Z, L + 0.34, 0.046),
              "#c5a87b",
            );
        }
        if (
          (l(M(T, 9.45, 0.06), M(T, 38.8, 0.06), 0.047, "#b7bdb8"), E % 2 === 0)
        )
          for (let D of [0.3, 5.85, 9.35])
            c(
              p[0] + (w * (T + C)) / 2,
              p[1] + (b * (T + C)) / 2,
              D,
              Math.abs(w) > Math.abs(b) ? S / R : 0.24,
              0.22,
              Math.abs(w) > Math.abs(b) ? 0.24 : S / R,
              "#b8bbae",
            );
      }
      for (let E of [9.4, 15.35, 21.12, 26.9, 32.75, 38.6])
        l(M(0, E, 0.1), M(1, E, 0.1), 0.062, "#364b53");
      for (let E = 0; E < R; E++) {
        let T = E / R,
          C = (E + 1) / R,
          P = (E + v) % 7 < 2,
          I = (T + C) / 2;
        if (
          (a(
            M(T, 0.1, -0.1),
            M(C, 0.1, -0.1),
            M(C, 9.3, -0.1),
            M(T, 9.3, -0.1),
            P ? "#3c4849" : "#d2d5cd",
          ),
          P)
        ) {
          for (let D of [2.7, 6.3])
            (l(M(T, D, 0.16), M(C, D, 0.16), 0.032, "#b97d3d"),
              l(M(T, D + 0.5, 0.16), M(C, D + 0.5, 0.16), 0.032, "#b97d3d"));
          (l(M(T, 0.1, 0.2), M(T, 9.3, 0.2), 0.17, "#a7aba2"),
            E % 2 === 0 &&
              a(
                M(T, 0.3, -0.03),
                M(C, 0.3, -0.03),
                M(C, 2.7, -0.03),
                M(T, 2.7, -0.03),
                "#c76733",
              ));
        } else
          E % 3 === 0 &&
            a(
              M(I - 0.5 / S, 1.4, 0.04),
              M(I + 0.5 / S, 1.4, 0.04),
              M(I + 0.5 / S, 4.8, 0.04),
              M(I - 0.5 / S, 4.8, 0.04),
              "#547583",
            );
      }
    }
    function d(p) {
      return p.map((y, x) => {
        let v = p[(x + p.length - 1) % p.length],
          w = p[(x + 1) % p.length],
          b = y[0] - v[0],
          S = y[1] - v[1],
          R = w[0] - y[0],
          _ = w[1] - y[1],
          M = Math.hypot(b, S),
          E = Math.hypot(R, _),
          T = [-S / M, b / M],
          C = [-_ / E, R / E],
          P = 1 + T[0] * C[0] + T[1] * C[1];
        return [
          y[0] + ((T[0] + C[0]) * 0.25) / P,
          y[1] + ((T[1] + C[1]) * 0.25) / P,
        ];
      });
    }
    (h(d(hu), 0.05, 39.4, "#777f79"),
      h(d(ri), 0.05, 39.4, "#7c8178"),
      c(37.25, 15.79, 2.85, 14.5, 5.7, 5.3, "#b8bbb0"),
      c(48.75, 15.79, 4.6, 8.5, 9.2, 5.3, "#8b9694"));
    let f = [
      [[0, 0], [60.22, 0], 1, 2],
      [[2.55, 13.14], [60.22, 13.14], -1, 0],
      [[53, 18.44], [96.9, 18.44], -1, 4],
      [[60.22, 5.84], [93.98, 5.84], 1, 7],
      [[0, 5.29], [0, 0], 1, 2],
      [[2.55, 13.14], [2.55, 5.29], 1, 1],
      [[96.9, 18.44], [96.9, 13.1], 1, 1],
      [[93.98, 11.86], [93.98, 5.84], 1, 3],
      [[60.22, 0], [60.22, 5.84], 1, 0],
      [[53, 13.14], [53, 18.44], -1, 2],
    ];
    for (let p of f) u(...p);
    (h(hu, 39.35, 39.55, "#bdc0b7"),
      h(ri, 39.35, 39.55, "#b7bbb3"),
      c(48.5, 6.6, 41.15, 23, 3, 12.95, "#d0d4c9"));
    for (let p = 38; p < 60; p += 3)
      (c(p, 3.3, 43, 1.5, 0.42, 1.4, "#b5bcb3"),
        c(p, 10.1, 43, 1.5, 0.42, 1.4, "#d6d8cf"));
    for (let [p, y] of [
      [ri[0], ri[1]],
      [ri[1], ri[2]],
      [ri[3], ri[4]],
      [ri[4], ri[5]],
    ]) {
      let x = y[0] - p[0],
        v = y[1] - p[1];
      (a(
        [p[0], p[1], 39.25],
        [y[0], y[1], 39.25],
        [y[0], y[1], 39.9],
        [p[0], p[1], 39.9],
        "#2995b9",
      ),
        l([p[0], p[1], 39.95], [y[0], y[1], 39.95], 0.05, "#bdc5bc"));
    }
    for (let [p, y] of [
      [9, 4],
      [23, 8],
      [70, 11],
      [81, 15],
    ])
      (c(p, y, 39.85, 2.2, 0.8, 1.5, "#a7b3b0"),
        c(p, y, 40.32, 1.6, 0.16, 1.1, "#d0d8d3"));
    for (let p = 1; p < 37; p += 3.1)
      (l([p, 0.2, 39.5], [p, 0.2, 41.1], 0.048, "#9ca7a6"),
        l([p, 12.9, 39.5], [p, 12.9, 41.1], 0.048, "#9ca7a6"));
    (l([1, 0.2, 40.9], [36, 0.2, 40.9], 0.05, "#a9b3b2"),
      l([1, 12.9, 40.9], [36, 12.9, 40.9], 0.05, "#a9b3b2"));
    for (let [p, y, x, v] of [
      [7, 13.7, 29, 9],
      [72, 19, 22.5, 8],
      [92, 19, 33, 7],
    ]) {
      c(p, y, x, v, 0.2, 1.15, "#959d95");
      for (let w of [-1, 1])
        (l(
          [p + w * (v / 2 - 0.2), y, x],
          [p + w * (v / 2 - 0.2), y, x + 1.05],
          0.033,
          "#778781",
        ),
          l(
            [p + w * (v / 2 - 0.2), y, x],
            [p + w * (v / 2 - 0.2), y, 40.2],
            0.018,
            "#52625f",
          ));
      l([p - v / 2, y, x + 1], [p + v / 2, y, x + 1], 0.035, "#a3ada5");
    }
    for (let [p, y] of [
      [65, 27],
      [74, 27],
      [82, 27],
    ])
      (c(p, y, 0.5, 5.2, 1, 2.1, "#d7d2b8"),
        c(p, y, 1.05, 5.25, 0.1, 2.15, "#faf8e6"));
    for (let [p, y, x] of [
      [38, 33, "#e7e9dc"],
      [46, 33, "#c9d6cc"],
    ])
      (c(p, y, 1.5, 6.2, 2.8, 2.5, x),
        c(p, y, 2.96, 6.3, 0.12, 2.6, "#6b7976"));
    let g = t(Qn.x, Qn.z);
    function A(p, y, x) {
      return new O(Qn.x + dl * p - fl * y, g + x, Qn.z + fl * p + dl * y);
    }
    (r(
      new Zt(5, 0.025, 4.2).rotateY(-Zr).translate(...A(0, 0, 0.005).toArray()),
      "#b2a38b",
    ),
      r(
        new Zt(2.4, 0.32, 1.9)
          .rotateY(-Zr)
          .translate(...A(0, 0, 0.12).toArray()),
        "#a09d8f",
      ),
      r(
        new Zt(1.35, 0.52, 0.95)
          .rotateY(-Zr)
          .translate(...A(0, 0, 0.48).toArray()),
        "#9b8b70",
      ));
    function m(p, y, x) {
      let v = A(...p),
        w = A(...y),
        b = w.clone().sub(v),
        S = new ie(x, x, b.length(), 5);
      (S.applyQuaternion(
        new $t().setFromUnitVectors(new O(0, 1, 0), b.normalize()),
      ),
        S.translate(...v.add(w).multiplyScalar(0.5).toArray()),
        r(S, "#776146"));
    }
    for (let p of [-0.55, 0, 0.55])
      for (let y of [-0.35, 0.35]) m([p, y, 0.6], [p, y, 1.8], 0.025);
    for (let p of [0.79, 1.04, 1.29, 1.54, 1.78]) {
      let y = [
        [-0.57, -0.37, p],
        [0.57, -0.37, p],
        [0.57, 0.37, p],
        [-0.57, 0.37, p],
      ];
      for (let x = 0; x < 4; x++) m(y[x], y[(x + 1) % 4], 0.019);
    }
    for (let [p, y] of Object.entries(i)) {
      let x = me(y, !1);
      y.forEach((b) => b.dispose());
      let v = new zt({
          vertexColors: !0,
          side: te,
          ...(p === "membrane" ? { map: Kv() } : {}),
        }),
        w = new Nt(x, v);
      ((w.name =
        p === "membrane"
          ? "NRB temporary blue membrane"
          : "NRB framing, cladding, windows and scaffold"),
        (w.userData.landmark = "NRB"),
        (w.castShadow = w.receiveShadow = !0),
        e.add(w));
    }
    return e;
  }
  var wp = [0.895, -0.446],
    Ep = [0.446, 0.895],
    _p = Math.atan2(0.446, 0.895);
  function pu(n, t) {
    let e = [],
      i = new Pt();
    function s(r, a = "#ffffff") {
      let c = r.index ? r.toNonIndexed() : r;
      (c !== r && r.dispose(), i.set(a));
      let l = new Float32Array(c.attributes.position.count * 3);
      for (let h = 0; h < c.attributes.position.count; h++) i.toArray(l, h * 3);
      (c.setAttribute("color", new ne(l, 3)),
        c.attributes.uv ||
          c.setAttribute(
            "uv",
            new Bt(new Float32Array(c.attributes.position.count * 2), 2),
          ),
        e.push(c));
    }
    function o(r) {
      if (!e.length) return;
      let a = me(e, !1);
      e.forEach((l) => l.dispose());
      let c = new Nt(a, n);
      ((c.name = t), (c.castShadow = !0), (c.receiveShadow = !0), r.add(c));
    }
    return { add: s, finish: o };
  }
  function Sp(n) {
    let t = new Ft();
    t.name = "DC public cross-aisle interior";
    let e = n.pad || 0,
      i = pu(
        new zt({ vertexColors: !0, side: te }),
        "DC concrete galleries, blue glazing and library woodwork",
      ),
      s = pu(
        new zt({ vertexColors: !0 }),
        "DC red molded seats and pink service pipes",
      ),
      o = pu(new Ce({ vertexColors: !0 }), "DC warm interior light strips"),
      r = [];
    function a(M, E, T) {
      return new O(M * wp[0] + E * Ep[0], e + T, M * wp[1] + E * Ep[1]);
    }
    function c(M, E, T, C, P, I, D, L) {
      let z = a(E, T, C);
      M.add(new Zt(P, I, D).rotateY(_p).translate(...z.toArray()), L);
    }
    function l(M, E, T, C, P) {
      let I = a(...E),
        D = a(...T),
        L = D.clone().sub(I),
        z = new ie(C, C, L.length(), 6);
      (z.applyQuaternion(
        new $t().setFromUnitVectors(new O(0, 1, 0), L.normalize()),
      ),
        z.translate(...I.add(D).multiplyScalar(0.5).toArray()),
        M.add(z, P));
    }
    function h(M, E, T) {
      let C = new Yi(
        M.map((P) => a(...P)),
        !1,
        "centripetal",
      );
      s.add(new _s(C, Math.max(12, M.length * 6), E, 8, !1), T);
    }
    function u(M, E, T) {
      let C = a(M, E, 0);
      r.push({ x: C.x, z: C.z, radius: T });
    }
    let d = new Uint8Array(16384 * 4),
      f = 13859;
    for (let M = 0; M < 128; M++)
      for (let E = 0; E < 128; E++) {
        f = (Math.imul(f, 1664525) + 1013904223) >>> 0;
        let T = ((f >>> 24) / 255 - 0.5) * 15,
          C =
            ((E + (M % 4 < 2 ? 1 : 0)) % 3 === 0 ? 3 : -1.5) +
            (M % 3 === 0 ? 1 : 0),
          P = (M * 128 + E) * 4;
        ((d[P] = 145 + T + C),
          (d[P + 1] = 147 + T + C),
          (d[P + 2] = 143 + T + C),
          (d[P + 3] = 255));
      }
    let g = new pi(d, 128, 128);
    ((g.colorSpace = ce),
      (g.wrapS = g.wrapT = Xe),
      (g.magFilter = Ze),
      (g.minFilter = fn),
      (g.generateMipmaps = !0),
      (g.anisotropy = 4),
      (g.needsUpdate = !0));
    let A = [],
      m = [],
      p = [],
      y = new Pt();
    function x(M, E) {
      A.push(...a(M, E, 0.084).toArray());
      let T = E + 0.65 * Math.sin((M - 173) * 0.12),
        C = T < -63.1 ? "#d1d3cf" : T < -57.9 ? "#e2e0da" : "#d9dbd5";
      (y.set(C), m.push(y.r, y.g, y.b), p.push(M * 1.65, E * 1.65));
    }
    for (let M = 0; M < 14; M++)
      for (let E = 0; E < 42; E++) {
        let T = 170.32 + E * 0.970952380952381,
          C = 170.32 + (E + 1) * (40.78 / 42),
          P = -66.73 + M * (13.06 / 14),
          I = -66.73 + (M + 1) * (13.06 / 14);
        for (let D of [
          [T, P],
          [T, I],
          [C, I],
          [T, P],
          [C, I],
          [C, P],
        ])
          x(...D);
      }
    let v = new qt();
    (v.setAttribute("position", new Bt(A, 3)),
      v.setAttribute("color", new Bt(m, 3)),
      v.setAttribute("uv", new Bt(p, 2)),
      v.computeVertexNormals());
    let w = new Nt(v, new zt({ map: g, vertexColors: !0 }));
    ((w.name = "DC variegated woven carpet"), (w.receiveShadow = !0), t.add(w));
    for (let M of [-66.73, -53.67])
      (c(i, 190.7, M, 1.65, 43.6, 3.65, 0.12, "#d3d7cc"),
        c(i, 190.7, M, 6.95, 43.6, 7, 0.12, "#b3c1bf"));
    for (let M of [-66.3, -54.1])
      for (let E of [170.1, 180.4, 190.7, 201, 211.3])
        (c(i, E, M, 5.48, 0.38, 11.28, 0.44, "#dddccf"),
          c(i, E, M, 0.24, 0.49, 0.8, 0.55, "#b4bcb2"),
          u(E, M, 0.31));
    for (let M of [-1, 1]) {
      let E = M < 0 ? -65.1 : -55.3,
        T = M < 0 ? -65.86 : -54.54;
      for (let C of [4.05, 7.65]) {
        (c(i, 190.7, T, C, 43.55, 0.25, 1.62, "#d4d7cd"),
          c(i, 190.7, E, C + 0.48, 43.45, 0.79, 0.055, "#85aec1"),
          c(i, 190.7, E, C - 0.18, 43.55, 0.16, 0.17, "#e7e6da"),
          c(i, 190.7, E + M * 0.04, C - 0.06, 43.5, 0.055, 0.07, "#c67d83"),
          l(i, [169, E, C + 1.02], [212.4, E, C + 1.02], 0.035, "#d9aa42"));
        for (let P = 169.1; P <= 212.4; P += 2.7)
          l(i, [P, E, C + 0.02], [P, E, C + 1.02], 0.022, "#d5a449");
        for (let P = 169.2; P < 212.4; P += 4.3)
          c(i, P, T, C - 0.32, 0.13, 0.18, 1.7, "#aab7b4");
      }
    }
    for (let M of [170, 181, 200.4, 211.4])
      (c(i, M, -60.2, 10.68, 0.32, 0.46, 12.6, "#d4d5c8"),
        c(o, M + 0.38, -60.2, 10.37, 0.07, 0.035, 9.8, "#fff1c9"));
    for (let M of [-65.15, -55.25]) {
      h(
        [
          [169.4, M, 9.45],
          [212.1, M, 9.45],
        ],
        0.22,
        "#d56b7e",
      );
      for (let E of [173.2, 181.8, 190.4, 199, 207.6])
        c(s, E, M, 9.45, 0.065, 0.5, 0.5, "#e28d9a");
    }
    (h(
      [
        [170.25, -65.65, -0.1],
        [170.25, -65.65, 8.55],
        [170.55, -65.5, 9.13],
        [171.35, -65.15, 9.45],
        [173.1, -65.15, 9.45],
      ],
      0.28,
      "#d5647b",
    ),
      h(
        [
          [210.95, -54.65, -0.1],
          [210.95, -54.65, 8.55],
          [210.65, -54.8, 9.13],
          [209.85, -55.25, 9.45],
          [208.1, -55.25, 9.45],
        ],
        0.28,
        "#d5647b",
      ));
    for (let [M, E] of [
      [170.25, -65.65],
      [210.95, -54.65],
    ]) {
      for (let T of [0.65, 3.3, 6, 8.1])
        c(s, M, E, T, 0.61, 0.07, 0.61, "#e490a0");
      u(M, E, 0.34);
    }
    let b = -53.8,
      S = 181.5,
      R = 201.7;
    (c(i, (S + R) / 2, b, 1.63, R - S, 3.45, 0.16, "#345b74"),
      c(i, 191.6, b - 0.06, 3.02, 20.3, 0.35, 0.22, "#a7c0cd"));
    for (let M of [181.8, 184.7, 188, 191.4, 194.8, 198.2, 201.4])
      (c(i, M, b - 0.12, 1.62, 0.29, 3.3, 0.19, "#b37645"),
        c(i, M + 0.15, b - 0.23, 1.62, 0.018, 3.3, 0.025, "#d0a16b"));
    for (let M of [186.4, 196.9]) {
      c(i, M, b - 0.16, 1.17, 2.25, 2.43, 0.11, "#2a4d68");
      for (let E of [-0.54, 0.54])
        (c(i, M + E, b - 0.222, 1.33, 0.92, 1.8, 0.025, "#8b998d"),
          c(i, M + E, b - 0.239, 0.71, 0.91, 0.13, 0.012, "#65786f"),
          c(i, M + E - 0.24, b - 0.244, 1.39, 0.055, 1.58, 0.012, "#b1bdb0"),
          c(i, M + E, b - 0.242, 1.98, 0.9, 0.035, 0.012, "#c4c2a4"),
          c(i, M + E, b - 0.24, 2.62, 0.92, 0.25, 0.025, "#8ea59d"));
      for (let E of [-1.04, 0, 1.04])
        c(i, M + E, b - 0.23, 1.17, 0.085, 2.42, 0.1, "#284e70");
      (c(i, M, b - 0.25, 2.4, 2.24, 0.1, 0.1, "#284e70"),
        c(i, M, b - 0.25, 0.06, 2.24, 0.1, 0.1, "#284e70"));
      for (let E of [-0.12, 0.12])
        l(
          i,
          [M + E, b - 0.33, 0.88],
          [M + E, b - 0.33, 1.34],
          0.022,
          "#dddcc5",
        );
      c(o, M, b - 0.03, 2.79, 2.4, 0.045, 0.13, "#ffefd0");
    }
    if (typeof document < "u") {
      let M = document.createElement("canvas");
      ((M.width = 1024), (M.height = 192));
      let E = M.getContext("2d");
      ((E.fillStyle = "#a8bfca"),
        E.fillRect(0, 0, 1024, 192),
        E.save(),
        E.translate(282, 42),
        E.scale(1.12, 1.12),
        (E.strokeStyle = "#213d50"),
        (E.fillStyle = "#213d50"),
        (E.lineWidth = 8),
        (E.lineCap = "round"),
        (E.lineJoin = "round"));
      let T = (I, D) => {
        (E.save(),
          E.translate(I, 0),
          E.beginPath(),
          D(E),
          E.stroke(),
          E.restore());
      };
      (T(0, (I) => {
        (I.moveTo(0, 0), I.lineTo(0, 90), I.lineTo(53, 90));
      }),
        T(76, (I) => {
          (I.moveTo(0, 30), I.lineTo(0, 90));
        }),
        E.beginPath(),
        E.arc(76, 7, 4.7, 0, Math.PI * 2),
        E.fill(),
        T(103, (I) => {
          (I.moveTo(0, 0),
            I.lineTo(0, 90),
            I.moveTo(0, 46),
            I.bezierCurveTo(18, 18, 52, 29, 52, 59),
            I.bezierCurveTo(52, 89, 20, 105, 0, 76));
        }),
        T(179, (I) => {
          (I.moveTo(0, 30),
            I.lineTo(0, 90),
            I.moveTo(0, 50),
            I.bezierCurveTo(8, 30, 22, 24, 36, 32));
        }),
        T(234, (I) => {
          (I.moveTo(48, 31),
            I.lineTo(48, 90),
            I.moveTo(48, 46),
            I.bezierCurveTo(33, 18, 0, 28, 0, 59),
            I.bezierCurveTo(0, 90, 31, 104, 48, 75));
        }),
        T(307, (I) => {
          (I.moveTo(0, 30),
            I.lineTo(0, 90),
            I.moveTo(0, 50),
            I.bezierCurveTo(8, 30, 22, 24, 36, 32));
        }),
        T(361, (I) => {
          (I.moveTo(0, 30),
            I.lineTo(25, 88),
            I.moveTo(50, 30),
            I.lineTo(20, 108),
            I.bezierCurveTo(16, 121, 8, 124, 0, 121));
        }),
        E.restore());
      let C = new ye(M);
      C.colorSpace = ce;
      let P = new Nt(new Ie(3, 0.56), new zt({ map: C }));
      (P.position.copy(a(196.9, b - 0.28, 3.04)),
        (P.rotation.y = _p + Math.PI),
        (P.name = "Davis Centre Library entrance sign"),
        t.add(P));
    }
    function _(M, E) {
      let T = [
          [0.36, 0.43],
          [0.2, 0.4],
          [-0.03, 0.39],
          [-0.22, 0.43],
          [-0.3, 0.58],
          [-0.32, 0.78],
          [-0.29, 0.94],
          [-0.22, 0.98],
        ],
        C = T.map(([D, L]) => new Ct(D, L));
      C.push(
        ...T.slice()
          .reverse()
          .map(([D, L]) => new Ct(D + 0.04, L - 0.025)),
      );
      let P = new Ve(new Pe(C), { depth: 0.66, bevelEnabled: !1 }),
        I = P.attributes.position;
      for (let D = 0; D < I.count; D++) {
        let L = I.getX(D),
          z = I.getY(D),
          N = I.getZ(D) - 0.33,
          Z = a(M - N, E + L, z);
        I.setXYZ(D, Z.x, Z.y, Z.z);
      }
      (P.computeVertexNormals(), s.add(P, "#d9363d"));
      for (let D of [-0.25, 0.25])
        (l(
          s,
          [M + D, E + 0.18, 0.04],
          [M + D, E + 0.18, 0.41],
          0.026,
          "#b62932",
        ),
          l(
            s,
            [M + D, E - 0.23, 0.04],
            [M + D, E - 0.23, 0.45],
            0.026,
            "#b62932",
          ));
      u(M, E, 0.43);
    }
    for (let M of [177.9, 190, 203]) {
      for (let E of [-0.7, 0, 0.7]) _(M + E, -64.35);
      l(
        s,
        [M - 1.05, -64.35, 0.28],
        [M + 1.05, -64.35, 0.28],
        0.033,
        "#bd3039",
      );
    }
    return (
      i.finish(t),
      s.finish(t),
      o.finish(t),
      (t.userData.obstacles = r),
      (t.userData.clearAisle = { u: [168.6, 212.8], v: [-62.3, -57.7] }),
      (t.userData.source =
        "University-linked Davis Centre atrium panorama 13 and library panorama 14, university interior photographs, IKOY Davis Centre gallery"),
      t
    );
  }
  function jv() {
    let n = document.createElement("canvas");
    ((n.width = 1024), (n.height = 512));
    let t = n.getContext("2d");
    ((t.fillStyle = "#eeeee7"),
      t.fillRect(0, 0, n.width, n.height),
      t.scale(0.5, 0.5),
      (t.textAlign = "center"),
      (t.fillStyle = "#222d33"),
      (t.font = '900 164px Inter, "Segoe UI", Arial, sans-serif'),
      t.fillText("WELCOME", 1024, 649, 1170),
      (t.font = '900 282px Inter, "Segoe UI", Arial, sans-serif'),
      t.fillText("WARRIORS", 1024, 902, 1950));
    let e = new ye(n);
    return (
      (e.colorSpace = ce),
      (e.anisotropy = 4),
      new zt({ map: e, side: te })
    );
  }
  function Tp(n, t) {
    let e = new Ft();
    e.name = "South Campus Hall signed stair entrance";
    let i = t.stairs?.runs.find((T) => T.id === 49063613),
      s = n.buildings.find((T) => T.short === "SCH");
    if (!i || !s || typeof document > "u") return { group: e };
    let o = [314.32, 264.63],
      r = [321.54, 260.62],
      a = Math.hypot(r[0] - o[0], r[1] - o[1]),
      c = (r[0] - o[0]) / a,
      l = (r[1] - o[1]) / a,
      h = -l,
      u = c,
      d = -Math.atan2(l, c),
      f = Math.max(
        i.y + i.rise,
        t.groundHeight(o[0] + h * 0.4, o[1] + u * 0.4),
      ),
      g = Math.abs(i.rise),
      A = Array.from({ length: 7 }, (T, C) => {
        let P = (a * C) / 6,
          I = t.groundHeight(o[0] + c * P + h * 0.4, o[1] + l * P + u * 0.4);
        return new Ct(P, I - f - 0.08);
      }),
      m = new Pe([
        ...A,
        new Ct(a, g * 0.43),
        new Ct(a * 0.73, g * 0.54),
        new Ct(a * 0.52, g * 0.68),
        new Ct(a * 0.23, g * 0.68),
        new Ct(a * 0.23, g),
        new Ct(0, g),
      ]),
      p = new Br(m),
      y = p.getAttribute("position"),
      x = p.getAttribute("uv");
    for (let T = 0; T < x.count; T++) x.setXY(T, y.getX(T) / a, y.getY(T) / g);
    let v = new Nt(p, jv());
    (v.position.set(o[0] + h * 0.18, f + 0.06, o[1] + u * 0.18),
      (v.rotation.y = d),
      (v.receiveShadow = !0),
      (v.name = "Welcome Warriors painted parapet face"),
      e.add(v));
    let w = "#dfdfd3",
      b = "#81a4b1",
      S = "#3d515c",
      R = [],
      _ = new Ft();
    ((_.name = "SCH glazed upper stair entrance"),
      (_.rotation.y = d),
      _.position.set(312.87 + h * 0.15, i.y, 264.15 + u * 0.15));
    let M = (T, C, P, I, D, L, z) => {
      let N = new Zt(I, D, L).toNonIndexed();
      N.translate(T, C, P);
      let Z = new Pt(z),
        Y = new Float32Array(N.attributes.position.count * 3);
      for (let nt = 0; nt < N.attributes.position.count; nt++)
        Z.toArray(Y, nt * 3);
      (N.setAttribute("color", new ne(Y, 3)), R.push(N));
    };
    (M(0, 1.3, -0.02, 2.1, 2.6, 0.06, S),
      M(-0.5, 1.25, 0.025, 0.93, 2.35, 0.045, b),
      M(0.5, 1.25, 0.025, 0.93, 2.35, 0.045, b));
    for (let T of [-1.04, 0, 1.04]) M(T, 1.3, 0.07, 0.055, 2.6, 0.06, w);
    for (let T of [0.08, 2.52]) M(0, T, 0.07, 2.15, 0.065, 0.06, w);
    M(0, 2.64, 0.16, 2.45, 0.18, 0.65, w);
    let E = new Nt(me(R), new zt({ vertexColors: !0 }));
    return (
      (E.castShadow = !0),
      R.forEach((T) => T.dispose()),
      _.add(E),
      e.add(_),
      (e.userData.source =
        "https://uwaterloo.ca/campus-housing/sites/default/files/uploads/images/southcampushall.jpg"),
      (e.userData.approximation =
        "Mapped fa\xE7ade vertices with photograph-estimated parapet proportions and entrance framing."),
      { group: e }
    );
  }
  function mu(n, t) {
    let e = [],
      i = new Pt();
    function s(r, a = "#ffffff") {
      let c = r.index ? r.toNonIndexed() : r;
      (c !== r && r.dispose(), i.set(a));
      let l = new Float32Array(c.attributes.position.count * 3);
      for (let h = 0; h < c.attributes.position.count; h++) i.toArray(l, h * 3);
      (c.setAttribute("color", new ne(l, 3)),
        c.attributes.uv ||
          c.setAttribute(
            "uv",
            new Bt(new Float32Array(c.attributes.position.count * 2), 2),
          ),
        e.push(c));
    }
    function o(r) {
      if (!e.length) return;
      let a = me(e, !1);
      e.forEach((l) => l.dispose());
      let c = new Nt(a, n);
      ((c.name = t), (c.castShadow = !0), (c.receiveShadow = !0), r.add(c));
    }
    return { add: s, finish: o };
  }
  function Rp(n = !1) {
    if (typeof document > "u") return null;
    let t = document.createElement("canvas");
    t.width = t.height = 256;
    let e = t.getContext("2d");
    ((e.fillStyle = n ? "#606860" : "#a5937f"), e.fillRect(0, 0, 256, 256));
    let i = n
        ? ["#7a8073", "#858a7c", "#767d70", "#91978a"]
        : ["#8c7160", "#866b59", "#927765", "#8b705e"],
      s = n ? 6 : 16,
      o = n ? 5 : 8,
      r = 256 / o,
      a = 256 / s;
    for (let l = 0; l < s; l++)
      for (let h = -1; h < o; h++) {
        let u = h * r + ((l % 2) * r) / 2;
        ((e.fillStyle = i[(l * 7 + h + o) % i.length]),
          e.fillRect(u + 0.7, l * a + 0.7, r - 1.4, a - 1.4));
      }
    let c = new ye(t);
    return (
      (c.wrapS = c.wrapT = Xe),
      (c.colorSpace = ce),
      (c.anisotropy = 4),
      c
    );
  }
  function Cp(n, t) {
    let e = Math.hypot(t[0] - n[0], t[1] - n[1]),
      i = (t[0] - n[0]) / e,
      s = (t[1] - n[1]) / e;
    return {
      a: n,
      b: t,
      length: e,
      dx: i,
      dz: s,
      nx: s,
      nz: -i,
      rotation: -Math.atan2(s, i),
    };
  }
  function Pp(n, t) {
    let e = new Ft();
    e.name = "RCH south entrance and terraced planting";
    let i = [],
      s = n.buildings.find((M) => M.short === "RCH" && !M.part);
    if (!s) return { group: e, obstacles: i };
    let o = s.pad ?? t.groundHeight(276, 143),
      r = t.stairs?.runs.find((M) => M.id === 182950655),
      a = r ? r.y + r.rise : o,
      c = Cp([290.17, 143.37], [268.23, 154.26]),
      l = mu(
        new zt({ vertexColors: !0, map: Rp(), side: te }),
        "RCH brown masonry",
      ),
      h = mu(
        new zt({ vertexColors: !0, map: Rp(!0) }),
        "RCH terraced stone planters",
      ),
      u = mu(
        new zt({ vertexColors: !0, side: te }),
        "RCH panel joints, upper windows and entrance frames",
      );
    function d(M, E, T, C = 0.2) {
      return [M.a[0] + M.dx * E + M.nx * C, T, M.a[1] + M.dz * E + M.nz * C];
    }
    function f(M, E, T, C, P, I, D, L = 0.2, z = 1) {
      let N = [
          ...d(E, T, P, L),
          ...d(E, C, P, L),
          ...d(E, C, I, L),
          ...d(E, T, I, L),
        ],
        Z = new qt();
      (Z.setAttribute("position", new Bt(N, 3)),
        Z.setAttribute(
          "uv",
          new Bt([T / z, P / z, C / z, P / z, C / z, I / z, T / z, I / z], 2),
        ),
        Z.setIndex([0, 1, 2, 0, 2, 3]),
        Z.computeVertexNormals(),
        M.add(Z, D));
    }
    function g(M, E, T, C, P, I, D, L, z = 0) {
      let N = new Zt(P, I, D).rotateY(z).translate(E, T, C);
      M.add(N, L);
    }
    function A(M, E, T, C, P, I, D, L = 0.3) {
      let [z, , N] = d(M, E, T, L);
      g(u, z, T, N, C, P, I, D, M.rotation);
    }
    f(l, c, 0, c.length, a, o + 8.05, "#ffffff", 0.19, 1.4);
    let m = 10.9;
    f(u, c, 0.05, m, a + 0.08, a + 2.92, "#3f6672", 0.24);
    for (let M = 0; M <= 10; M++)
      A(c, (M * m) / 10, a + 1.5, 0.055, 2.9, 0.08, "#a3b3ae", 0.3);
    A(c, m / 2, a + 2.55, m, 0.06, 0.09, "#bec9bf", 0.31);
    let p = 5.55,
      y = 2.15;
    for (let M of [p - y / 2, p, p + y / 2])
      A(c, M, a + 1.23, 0.08, 2.42, 0.11, "#d9e1d7", 0.34);
    for (let M of [0.08, 1.04, 2.43])
      A(c, p, a + M, y + 0.12, M === 1.04 ? 0.16 : 0.08, 0.11, "#d9e1d7", 0.35);
    let x = a + 3,
      v = o + 8.05,
      w = (x + v) / 2,
      b = v - x,
      S = d(c, m / 2, w, 0.65);
    g(u, S[0], S[1], S[2], m + 0.28, b, 1.02, "#cbc6b7", c.rotation);
    for (let M of [2.72, 5.44, 8.16])
      A(c, M, w, 0.022, b, 0.035, "#a7a498", 1.18);
    for (let M of [x + b / 3, x + (b * 2) / 3])
      A(c, m / 2, M, m + 0.26, 0.024, 0.035, "#a6a398", 1.18);
    A(c, m / 2, o + 8.08, m + 0.4, 0.1, 1.13, "#e6e3d6", 0.67);
    for (let M of [13.45, 16.55, 19.65]) {
      (f(u, c, M - 0.48, M + 0.48, o + 5.85, o + 8.04, "#515c59", 0.24),
        f(u, c, M - 0.36, M + 0.36, o + 3.4, o + 5.88, "#adc0bd", 0.25));
      for (let E of [-1, 1])
        A(c, M + E * 0.39, o + 4.66, 0.045, 2.58, 0.07, "#d0d6c9", 0.31);
      A(c, M, o + 3.4, 0.84, 0.06, 0.07, "#d0d6c9", 0.31);
    }
    (f(u, c, 11.1, 12.2, a + 0.02, a + 2.65, "#4f443b", 0.26),
      A(c, 12.27, o + 4.05, 0.2, 8.1, 0.22, "#725948", 0.27));
    let R = r?.y ?? t.groundHeight(270.47, 159.44),
      _ = Cp([269.59, 157.07], [263.79, 159.48]);
    f(u, _, 0, _.length, R + 0.06, R + 2.75, "#60828a", 0.23);
    for (let M = 0; M <= 4; M++)
      A(_, (M * _.length) / 4, R + 1.42, 0.07, 2.8, 0.1, "#cdd8cc", 0.3);
    if (
      (A(
        _,
        _.length / 2,
        R + 2.84,
        _.length + 0.12,
        0.25,
        0.26,
        "#343c3b",
        0.28,
      ),
      A(_, _.length / 2, R + 0.08, _.length + 0.1, 0.1, 0.12, "#d4d9cb", 0.29),
      A(_, _.length / 2, R + 1.04, _.length, 0.065, 0.1, "#c6d1c6", 0.31),
      r)
    ) {
      let M = -Math.atan2(r.dz, r.dx),
        E = -r.width / 2 - 0.92;
      for (let T of [1.4, 4, 6.6]) {
        let C = r.x + r.dx * T - r.dz * E,
          P = r.z + r.dz * T + r.dx * E,
          I = t.groundHeight(C, P);
        if (!t.blocked(C, P, 0.22)) {
          (g(h, C, I + 0.44, P, 1.85, 0.9, 1.25, "#ffffff", M),
            g(u, C, I + 0.91, P, 1.92, 0.1, 1.32, "#acb09e", M),
            g(u, C, I + 0.97, P, 1.65, 0.045, 1.08, "#6d6651", M));
          for (let D of [-0.58, 0, 0.58]) {
            let L = C + r.dx * D,
              z = P + r.dz * D,
              N = new Ji(0.32, 0).scale(1, 0.65, 0.8).translate(L, I + 1.1, z);
            (u.add(N, D ? "#859153" : "#72833f"),
              i.push({ x: L, z, radius: 0.64 }));
          }
        }
      }
    }
    if (typeof document < "u") {
      let M = document.createElement("canvas");
      ((M.width = 256), (M.height = 768));
      let E = M.getContext("2d");
      ((E.fillStyle = "#222b28"),
        E.fillRect(0, 0, 256, 768),
        (E.fillStyle = "#e9c327"),
        E.fillRect(0, 0, 256, 130),
        (E.textAlign = "center"),
        (E.fillStyle = "#ffdc23"),
        (E.font = "bold 86px Arial"),
        E.fillText("RCH", 128, 330),
        (E.fillStyle = "#e9eee4"),
        (E.font = "23px Arial"),
        ["J. R. Coutts", "Engineering", "Lecture Hall"].forEach((P, I) =>
          E.fillText(P, 128, 423 + I * 31),
        ));
      let T = new ye(M);
      T.colorSpace = ce;
      let C = new Nt(new Ie(0.43, 1.45), new zt({ map: T }));
      (C.position.set(...d(c, 12.78, o + 1.58, 0.36)),
        (C.rotation.y = Math.atan2(c.nx, c.nz)),
        (C.name = "RCH entrance plaque"),
        e.add(C));
    }
    return (
      l.finish(e),
      h.finish(e),
      u.finish(e),
      (e.userData.source =
        "Public University of Waterloo Campus StoryMap, STOP 1 Rodd Coutts Hall, original 4032 \xD7 3024 exterior photograph"),
      { group: e, obstacles: i }
    );
  }
  var Dp = { DP: 43250626, MC: 43250630, E7: 382735686, CMH: 382872689 },
    $v = new Set([
      513745232, 1028136266, 1028136267, 1028136268, 664040385, 664040387,
      664040390, 664040392, 664040394, 664040399, 664040401, 664040404,
      664040406, 664040408, 1029165527, 657099617, 709818275,
    ]),
    zn = {
      white: "#f2f0e6",
      concrete: "#c0b39a",
      concreteLight: "#d7ccb7",
      recess: "#304d62",
      glass: "#7ba9c1",
      glassLight: "#b1d3df",
      glassDark: "#31556d",
      roof: "#8e9da2",
      brick: "#bc754e",
      brickLight: "#cf9568",
      trim: "#e9d4ad",
      pink: "#f45caa",
      metal: "#87979d",
      blue: "#1386b6",
      shadow: "#7f8e8c",
    },
    tA = new zt({ vertexColors: !0 });
  function Bp(n) {
    for (let [e, i] of Object.entries(Dp))
      if (String(n.id) === String(i)) return e;
    let t = `${n.name || ""} ${n.short || ""} ${n.tags?.ref || ""} ${n.tags?.old_ref || ""}`;
    return /Dana Porter|\bDP\b/.test(t)
      ? "DP"
      : /Mathematics.*Computer|\bMC\b/.test(t)
        ? "MC"
        : /Claudette Millar|\bCMH\b/.test(t)
          ? "CMH"
          : /Engineering 7|Pearl Sullivan|\bE7\b|\bPSE\b/.test(t)
            ? "E7"
            : null;
  }
  function ml(n) {
    return !!Bp(n) || $v.has(Number(n.id));
  }
  function Fo(n, t) {
    let e = n.index ? n.toNonIndexed() : n;
    e !== n && n.dispose();
    let i = new Pt(t),
      s = new Float32Array(e.attributes.position.count * 3);
    for (let o = 0; o < s.length; o += 3)
      ((s[o] = i.r), (s[o + 1] = i.g), (s[o + 2] = i.b));
    return (e.setAttribute("color", new ne(s, 3)), e.deleteAttribute("uv"), e);
  }
  function xn(n, t, e, i, s, o, r, a, c = 0) {
    let l = new Zt(s, o, r);
    (l.rotateY(c), l.translate(t, e, i), n.push(Fo(l, a)));
  }
  function qn(n, t, e, i, s) {
    let o = new Pe(t.map(([a, c]) => new Ct(a, -c))),
      r = new Ve(o, { depth: i, bevelEnabled: !1, steps: 1 });
    (r.rotateX(-Math.PI / 2), r.translate(0, e, 0), n.push(Fo(r, s)));
  }
  function pl(n, t, e) {
    let i = new qt();
    (i.setAttribute("position", new Bt(t.flat(), 3)),
      i.computeVertexNormals(),
      n.push(Fo(i, e)));
  }
  function ss(n) {
    let t = n.slice();
    return (
      t.length > 2 &&
        Math.hypot(t[0][0] - t.at(-1)[0], t[0][1] - t.at(-1)[1]) < 0.01 &&
        t.pop(),
      t
    );
  }
  function Di(n) {
    let t = 0;
    for (let i = 0; i < n.length; i++) {
      let s = n[i],
        o = n[(i + 1) % n.length];
      t += s[0] * o[1] - s[1] * o[0];
    }
    let e = t > 0 ? -1 : 1;
    return n
      .map((i, s) => {
        let o = n[(s + 1) % n.length],
          r = Math.hypot(o[0] - i[0], o[1] - i[1]),
          a = (o[0] - i[0]) / r,
          c = (o[1] - i[1]) / r;
        return {
          a: i,
          b: o,
          length: r,
          dx: a,
          dz: c,
          nx: -c * e,
          nz: a * e,
          rotation: -Math.atan2(c, a),
        };
      })
      .filter((i) => i.length > 0.05);
  }
  function en(n, t, e = 0) {
    return [n.a[0] + n.dx * t + n.nx * e, n.a[1] + n.dz * t + n.nz * e];
  }
  function he(n, t, e, i, s, o, r, a, c = 0) {
    let [l, h] = en(t, e, c);
    xn(n, l, i, h, s, o, r, a, t.rotation);
  }
  function zo(n, t, e, i, s, o, r, a = 0) {
    let c = en(t, e - s / 2, a),
      l = en(t, e + s / 2, a),
      h = [
        [c[0], i - o / 2, c[1]],
        [l[0], i - o / 2, l[1]],
        [l[0], i + o / 2, l[1]],
        [c[0], i + o / 2, c[1]],
      ],
      u = -t.dz * t.nx + t.dx * t.nz > 0;
    (pl(n, u ? [h[0], h[1], h[2]] : [h[2], h[1], h[0]], r),
      pl(n, u ? [h[0], h[2], h[3]] : [h[3], h[2], h[0]], r));
  }
  function Bi(n) {
    let t;
    for (let e of Di(n)) {
      let i = e.dx,
        s = e.dz,
        o = n.map(([u, d]) => [i * u + s * d, -s * u + i * d]),
        r = Math.min(...o.map((u) => u[0])),
        a = Math.max(...o.map((u) => u[0])),
        c = Math.min(...o.map((u) => u[1])),
        l = Math.max(...o.map((u) => u[1])),
        h = (a - r) * (l - c);
      if (!t || h < t.area) {
        let u = [
          [r, c],
          [a, c],
          [a, l],
          [r, l],
        ];
        t = {
          area: h,
          width: a - r,
          depth: l - c,
          rotation: -Math.atan2(s, i),
          x: (i * (r + a)) / 2 - (s * (c + l)) / 2,
          z: (s * (r + a)) / 2 + (i * (c + l)) / 2,
          ring: u.map(([d, f]) => [i * d - s * f, s * d + i * f]),
        };
      }
    }
    return t;
  }
  function No(n, t) {
    let e = Bi(n);
    return n.map(([i, s]) => [e.x + (i - e.x) * t, e.z + (s - e.z) * t]);
  }
  function Gs(n, t, e, i = zn.roof) {
    qn(n, t, e, 0.4, i);
  }
  function eA(n, t, e, i) {
    let o = new Pe();
    (o.moveTo(0, 0),
      o.lineTo(0.65, 0),
      o.lineTo(0.65, 1.5),
      o.quadraticCurveTo(i / 2, 5.7, i - 0.65, 1.5),
      o.lineTo(i - 0.65, 0),
      o.lineTo(i, 0),
      o.lineTo(i, 4.7),
      o.lineTo(0, 4.7),
      o.closePath());
    let r = new Ve(o, { depth: 0.85, bevelEnabled: !1, curveSegments: 9 });
    (r.translate(0, 0, -0.425), r.rotateY(t.rotation));
    let [a, c] = en(t, e);
    (r.translate(a, 0, c), n.push(Fo(r, zn.concreteLight)));
  }
  function Ip(n, t, e, i, s) {
    let o = new O(...t),
      r = new O(...e),
      a = new Zt(i, o.distanceTo(r), i);
    (a.applyQuaternion(
      new $t().setFromUnitVectors(new O(0, 1, 0), r.clone().sub(o).normalize()),
    ),
      a.translate(...o.add(r).multiplyScalar(0.5).toArray()),
      n.push(Fo(a, s)));
  }
  function gl(n, t, e, i, s = 0) {
    he(n, t, e, s + 1.55, i, 3.1, 0.2, "#86b9d1", 0.45);
    for (let o = 0; o <= 4; o++)
      he(
        n,
        t,
        e - i / 2 + (i * o) / 4,
        s + 1.55,
        0.12,
        3.2,
        0.25,
        "#eef1e9",
        0.6,
      );
    he(n, t, e, s + 2.45, i, 0.12, 0.25, "#eef1e9", 0.6);
    for (let o of [-1, 1])
      he(n, t, e + o * 0.35, s + 1.35, 0.08, 0.55, 0.12, "#d8e2df", 0.78);
  }
  function nA(n, t, e, i, s = 5) {
    for (let o = 0; o < s; o++)
      he(
        n,
        t,
        e,
        0.08 + (s - o) * 0.085,
        i,
        0.16 + (s - o) * 0.17,
        0.65,
        "#c8c3ae",
        0.9 + o * 0.62,
      );
    for (let o of [-1, 1]) {
      let r = e + o * (i / 2 - 0.3),
        a = en(t, r, 0.8),
        c = en(t, r, 1.1 + s * 0.62);
      Ip(n, [a[0], 1.9, a[1]], [c[0], 1.03, c[1]], 0.085, "#d4deda");
      for (let l of [0, 0.5, 1]) {
        let h = St.lerp(a[0], c[0], l),
          u = St.lerp(a[1], c[1], l);
        Ip(
          n,
          [h, 0.78 * (1 - l), u],
          [h, St.lerp(1.9, 1.03, l), u],
          0.075,
          "#b2bdb6",
        );
      }
    }
  }
  function gu(n) {
    let t = Di(Bi(ss(n.ring)).ring),
      e = t.filter((i) => i.nz > 0.3).sort((i, s) => s.nx - i.nx)[0] || t[0];
    return {
      front: e,
      start: en(e, e.length / 2, 0.8),
      end: en(e, e.length / 2, 4),
    };
  }
  function iA(n, t, e) {
    let i = Bi(ss(t.ring)).ring,
      s = e.buildings.find((l) => Number(l.id) === 513745232),
      o = s ? ss(s.ring) : No(i, 0.67);
    (qn(n, No(i, 0.82), 0, 5.1, "#6b9fb1"),
      qn(n, i, 4.7, 5.5, zn.white),
      Gs(n, i, 10.2, "#737c76"),
      qn(n, No(o, 0.88), 10.6, 2.8, "#5a5047"),
      qn(n, o, 13.4, 26.6, "#f1efe6"),
      Gs(n, o, 40, "#d2d5d2"));
    let r = Di(i);
    for (let l of r) {
      let h = Math.max(1, Math.round(l.length / 9.8)),
        u = l.length / h;
      for (let f = 0; f < h; f++) {
        (eA(n, l, f * u, u),
          he(n, l, (f + 0.5) * u, 2.55, u - 1, 4.1, 0.15, "#73a2b4", -0.65));
        for (let g = 0; g < 4; g++)
          he(
            n,
            l,
            f * u + 1 + (g * (u - 2)) / 3,
            2.25,
            0.1,
            4,
            0.13,
            "#dbded5",
            -0.5,
          );
      }
      let d = Math.max(1, Math.round(l.length / 2.1));
      for (let f = 0; f < d; f++) {
        let g = ((f + 0.5) * l.length) / d;
        (he(n, l, g, 7.35, 0.75, 3.7, 0.11, "#90bbce", 0.07),
          he(n, l, g - 0.53, 7.35, 0.15, 5.35, 0.35, "#f5f0df", 0.13));
      }
    }
    for (let l of Di(o)) {
      let h = Math.max(1, Math.round(l.length / 1.53));
      for (let u = 0; u < h; u++) {
        let d = ((u + 0.5) * l.length) / h;
        he(n, l, d, 26.7, 0.24, 26.2, 0.52, "#e9e9dd", 0.25);
        for (let f = 0; f < 7; f++)
          (zo(n, l, d + 0.48, 15.3 + f * 3.7, 0.46, 2.55, "#739cad", 0.075),
            he(
              n,
              l,
              d + 0.48,
              14.07 + f * 3.7,
              0.51,
              0.13,
              0.25,
              "#c4c7bc",
              0.11,
            ));
      }
      for (let u = 1; u < 7; u++)
        he(
          n,
          l,
          l.length / 2,
          13.4 + u * 3.7,
          l.length,
          0.08,
          0.1,
          "#cbcbbd",
          0.08,
        );
    }
    let { front: a } = gu(t);
    gl(n, a, a.length / 2, 6.5, 0.9);
    let c = Bi(o);
    (xn(n, c.x, 41.9, c.z, 12.5, 3.2, 8.5, "#897568", c.rotation),
      xn(n, c.x, 43.55, c.z, 12.9, 0.14, 8.9, "#666e6b", c.rotation),
      xn(n, c.x, 44, c.z, 0.1, 6.3, 0.1, "#a2a9a6"));
  }
  function sA(n, t, e, i) {
    let s = [
        [-2, 0],
        [2, 0],
        [1.1, -3],
        [2.6, -18],
        [0, -20],
        [-2.6, -18],
        [-1.1, -3],
      ],
      o = new Pe(s.map(([l, h]) => new Ct(l, h))),
      r = new Ve(o, { depth: 0.12, bevelEnabled: !1 });
    r.rotateY(t.rotation);
    let [a, c] = en(t, e, 0.28);
    (r.translate(a, i, c), n.push(Fo(r, zn.pink)));
  }
  function oA(n, t) {
    let e = ss(t.ring),
      i = Di(e);
    (qn(n, No(e, 0.77), 0, 11.5, "#b2a38e"),
      qn(n, No(e, 0.8), 0, 3.9, "#9f725d"),
      qn(n, e, 11.5, 15.5, zn.concrete),
      Gs(n, e, 27));
    let s = i.filter((a) => a.length > 8);
    for (let a of s) {
      let c = Math.max(1, Math.floor(a.length / 2.7));
      for (let h = 0; h < 2; h++) {
        let u = 19.4 + h * 4.5;
        (he(n, a, a.length / 2, u, a.length - 1, 2.35, 0.12, "#557c8a", 0.065),
          he(
            n,
            a,
            a.length / 2,
            u - 1.25,
            a.length,
            0.18,
            0.9,
            "#ded4ba",
            0.28,
          ));
        for (let d = 0; d <= c; d++)
          he(
            n,
            a,
            ((d + 0.5) * a.length) / (c + 1),
            u,
            0.56,
            2.6,
            0.45,
            zn.white,
            0.2,
          );
      }
      he(n, a, a.length / 2, 14.5, a.length - 0.4, 1.4, 0.15, "#456579", 0.08);
      for (let h of [4.8, 8.3])
        (he(
          n,
          a,
          a.length / 2,
          h,
          Math.max(1, a.length - 6),
          1.8,
          0.1,
          "#537789",
          -4.4,
        ),
          he(
            n,
            a,
            a.length / 2,
            h - 1.1,
            Math.max(1, a.length - 4),
            0.45,
            1.3,
            "#c5b79c",
            -4,
          ));
      let l = Math.max(1, Math.floor(a.length / 9));
      for (let h = 0; h <= l; h++)
        he(
          n,
          a,
          ((h + 0.5) * a.length) / (l + 1),
          5.75,
          1.4,
          11.5,
          1.4,
          zn.concreteLight,
          -0.35,
        );
    }
    let o = s
      .filter((a) => a.length > 20)
      .sort((a, c) => c.nx * 0.4 + c.nz - (a.nx * 0.4 + a.nz))[0];
    if (o) {
      let [a, c] = en(o, o.length * 0.4, -2.1);
      (xn(n, a, 16, c, 7.2, 32, 5.2, zn.concreteLight, o.rotation),
        he(n, o, o.length * 0.4, 32.1, 7.8, 0.3, 5.8, zn.white, -2.1));
      let l = { ...o, a: en(o, o.length * 0.4 - 3.6, 0.6), length: 7.2 };
      (sA(n, l, 3.6, 29.2),
        gl(n, o, o.length * 0.67, 7, 0.4),
        nA(n, o, o.length * 0.67, 9, 7));
      let [h, u] = en(o, o.length * 0.8, 6.7);
      (xn(n, h, 0.45, u, 3.1, 0.65, 1.1, zn.blue, o.rotation + 0.45),
        xn(
          n,
          h + o.dx * 0.6,
          2.1,
          u + o.dz * 0.6,
          0.7,
          3.4,
          1.1,
          zn.blue,
          o.rotation + 0.45,
        ),
        xn(
          n,
          h + o.dx * 1.2,
          3.5,
          u + o.dz * 1.2,
          3,
          0.65,
          1.1,
          zn.blue,
          o.rotation + 0.45,
        ));
    }
    let r = Bi(e);
    xn(n, r.x, 28.3, r.z, 12, 2.6, 8, zn.metal, r.rotation);
  }
  function rA(n) {
    return n.some(([e, i]) => e > 400 && i < -175)
      ? n.filter(([e, i]) => !(e > 380 && i < -168))
      : n;
  }
  function aA(n, t) {
    if (typeof document > "u") return null;
    let e = document.createElement("canvas");
    ((e.width = 1536), (e.height = 512));
    let i = e.getContext("2d"),
      s = i.createLinearGradient(0, 0, 0, 512);
    (s.addColorStop(0, "#b7dce9"),
      s.addColorStop(0.38, "#e4edf0"),
      s.addColorStop(0.56, "#8eacb3"),
      s.addColorStop(0.72, "#cad5ca"),
      s.addColorStop(1, "#90a092"),
      (i.fillStyle = s),
      i.fillRect(0, 0, 1536, 512));
    for (let u = 0; u < 7; u++)
      ((i.fillStyle = u % 2 ? "#e2edf035" : "#546e7c24"),
        i.fillRect(u * 220, 0, 218, 512),
        (i.fillStyle = "#e9f1f075"),
        i.fillRect(u * 220, 0, 2, 512));
    ((i.textAlign = "center"),
      (i.textBaseline = "middle"),
      (i.font = "900 128px Inter, 'Segoe UI', Arial, sans-serif"),
      (i.shadowColor = "#263b456b"),
      (i.shadowBlur = 0),
      (i.shadowOffsetX = 4),
      (i.shadowOffsetY = 5),
      (i.fillStyle = "#4b5963"));
    let o = (u, d, f) => {
      let g = i.measureText(u).width || f;
      (i.save(),
        i.translate(768, d),
        i.scale(f / g, 1),
        i.fillText(u, 0, 0),
        i.restore());
    };
    (o("WATERLOO", 158, 1410),
      (i.font = "850 117px Inter, 'Segoe UI', Arial, sans-serif"),
      o("ENGINEERING", 352, 1430));
    let r = new ye(e);
    r.colorSpace = ce;
    let a = new Nt(new Ie(13.5, 4.4), new zt({ map: r, side: te })),
      [c, l] = en(n, t, 0.69);
    a.position.set(c, 2.65, l);
    let h = -n.dz * n.nx + n.dx * n.nz > 0;
    return (
      (a.rotation.y = n.rotation + (h ? 0 : Math.PI)),
      (a.name = "Mirrored Waterloo Engineering entrance sign"),
      a
    );
  }
  function cA(n, t) {
    let e = ss(t.ring),
      i = rA(e),
      s = 32.5;
    (qn(n, i, 0, s, "#83b2c9"), Gs(n, i, s, "#c9d1d0"));
    let o = Bi(i),
      r = No(i, 0.69);
    (qn(n, r, s + 0.25, 2.8, "#d0d9d8"),
      Gs(n, r, s + 3.05, "#e2e8e5"),
      xn(n, o.x, s + 3.7, o.z, 6, 1.1, 3, "#c0c9c7", o.rotation),
      xn(n, o.x + 4, s + 0.5, o.z + 6, 2.6, 0.7, 2.2, "#a5b1b0", o.rotation));
    let a = Di(i).filter((u) => u.length > 5);
    for (let u of a) {
      let d = Math.max(1, Math.round(u.length / 6.8)),
        f = u.length / d,
        g = 4.2,
        A = 10,
        m = (s - 0.25 - g) / A,
        p = [
          ["#8aabba", "#afc9d4", "#d8e5e8", "#bed4df"],
          ["#8aa4b6", "#a9c3d1", "#d6e3e8", "#bfd2dd"],
          ["#849faf", "#a7c0cf", "#d3e1e7", "#b8cfdc"],
          ["#829bab", "#a6c0ce", "#d8e4e8", "#bed2dd"],
          ["#8ca5b5", "#b0c8d4", "#dce7e9", "#c6d8e0"],
          ["#8aa2b2", "#aec5d1", "#d8e4e8", "#c2d5de"],
        ];
      he(
        n,
        u,
        u.length / 2,
        2.12,
        u.length - 0.08,
        4.12,
        0.12,
        "#77a4b8",
        0.18,
      );
      let y = Math.max(1, Math.round(u.length / 1.7));
      for (let x = 0; x <= y; x++)
        he(n, u, (x * u.length) / y, 2.12, 0.055, 4.15, 0.1, "#c6dce1", 0.27);
      for (let x of [1.05, 4.15])
        he(n, u, u.length / 2, x, u.length, 0.075, 0.12, "#d2e0df", 0.28);
      for (let x = 0; x < A; x++) {
        let v = g + x * m,
          w = v + m - 0.035,
          b = v + m * 0.48,
          S = Math.min(p.length - 1, Math.floor((v - g) / 4.55)),
          R = p[S];
        for (let _ = 0; _ < d; _++) {
          let M = en(u, _ * f, 0.12),
            E = en(u, (_ + 1) * f, 0.12),
            T = en(u, (_ + 0.5) * f, 0.12),
            C = [M[0], v, M[1]],
            P = [E[0], v, E[1]],
            I = [E[0], w, E[1]],
            D = [M[0], w, M[1]],
            L = [T[0], b, T[1]],
            z = [
              [C, P, L],
              [P, I, L],
              [I, D, L],
              [D, C, L],
            ];
          for (let N = 0; N < 4; N++)
            (pl(n, z[N], R[N]), pl(n, [...z[N]].reverse(), R[N]));
        }
        he(n, u, u.length / 2, w, u.length, 0.04, 0.1, "#cedde2", 0.2);
      }
      for (let x = 1; x < 8; x++) {
        let v = x * 4.55;
        v < s &&
          he(n, u, u.length / 2, v, u.length, 0.075, 0.14, "#e0e8e6", 0.24);
      }
      for (let x = 1; x < d * 2; x++)
        he(n, u, (x * f) / 2, (s + g) / 2, 0.028, s - g, 0.08, "#aac6d1", 0.21);
    }
    let c = a.filter((u) => u.length > 25).sort((u, d) => u.nx - d.nx)[0];
    if (c) {
      let u = c.length * 0.83,
        d = 6.3;
      he(n, c, u, s / 2, d, s - 0.2, 0.18, "#69a1b7", 0.37);
      for (let f = 0; f < 8; f++)
        he(n, c, u, f * 4.55, d, 0.08, 0.12, "#c4dbe0", 0.52);
      for (let f = 0; f < 4; f++)
        he(
          n,
          c,
          u - d / 2 + (f * d) / 3,
          s / 2,
          0.06,
          s,
          0.12,
          "#a7c9d5",
          0.53,
        );
    }
    let l = a.filter((u) => u.nz < -0.7).sort((u, d) => d.length - u.length)[0],
      h = null;
    if (l) {
      let u = l.length * 0.76,
        d = 16;
      he(n, l, u, 4.15, d, 0.24, 5.8, "#71858b", 2.4);
      for (let g = 0; g < 4; g++)
        he(
          n,
          l,
          u - d / 2 + 0.7 + (g * (d - 1.4)) / 3,
          2,
          0.18,
          4,
          0.18,
          "#a6babd",
          5.1,
        );
      gl(n, l, u, 5.4);
      let f = l.length * 0.3;
      (he(n, l, f, 4.4, 14.2, 8.1, 0.26, "#3d4c57", 0.25),
        he(n, l, f, 2.65, 13.6, 4.5, 0.28, "#a8c7cf", 0.45));
      for (let g = 1; g < 7; g++)
        he(
          n,
          l,
          f - 6.8 + (g * 13.6) / 7,
          2.65,
          0.035,
          4.5,
          0.12,
          "#d7e4e4",
          0.65,
        );
      for (let g = 0; g < 3; g++)
        he(n, l, f, 0.12 + g * 0.18, 14.8, 0.24, 1, "#bac1b6", 1.3 + g * 0.95);
      h = aA(l, f);
    }
    if (e.some(([u, d]) => u > 400 && d < -175)) {
      let u = [376.8, -168],
        d = [404.8, -180.8],
        f = Math.hypot(d[0] - u[0], d[1] - u[1]),
        g = -Math.atan2(d[1] - u[1], d[0] - u[0]);
      (xn(
        n,
        (u[0] + d[0]) / 2,
        7.2,
        (u[1] + d[1]) / 2,
        f,
        3.7,
        3.1,
        "#90bfd0",
        g,
      ),
        xn(
          n,
          (u[0] + d[0]) / 2,
          5.2,
          (u[1] + d[1]) / 2,
          f,
          0.4,
          3.3,
          "#e9ece3",
          g,
        ),
        xn(
          n,
          (u[0] + d[0]) / 2,
          9.2,
          (u[1] + d[1]) / 2,
          f,
          0.25,
          3.3,
          "#e9ece3",
          g,
        ));
      for (let A = 1; A < 13; A++) {
        let m = A / 13;
        xn(
          n,
          St.lerp(u[0], d[0], m),
          7.2,
          St.lerp(u[1], d[1], m),
          0.08,
          3.7,
          3.2,
          "#d1e0e1",
          g,
        );
      }
    }
    return h ? [h] : [];
  }
  function lA(n, t, e) {
    let i = e.buildings.find((d) => Number(d.id) === 709818275),
      s = e.buildings.find((d) => Number(d.id) === 657099617),
      o = ss(i?.ring || t.ring),
      r = ss(s?.ring || t.ring),
      a = 44;
    (qn(n, r, 0, 4.4, "#aa8067"),
      Gs(n, r, 4.4, "#ced5d3"),
      qn(n, o, 0, a, "#a77c65"),
      Gs(n, o, a, "#d4deda"));
    let c = Di(o).filter((d) => d.length > 5);
    for (let d of c) {
      let f = Math.max(1, Math.round(d.length / 3.25)),
        g = d.length / f;
      for (let A = 0; A < f; A++) {
        let m = (A + 0.5) * g,
          p = A % 7 === 3 || A % 7 === 4;
        he(
          n,
          d,
          m,
          23.5,
          g + 0.04,
          40.7,
          0.13,
          p ? "#d6bb91" : "#9d725d",
          0.08,
        );
        for (let y = 0; y < 12; y++) {
          let x = 5.9 + y * 3.15;
          (zo(n, d, m, x, 1.5, 2.2, "#f0e8cf", 0.2),
            zo(n, d, m, x + 0.04, 1.17, 1.94, "#6a8f9d", 0.3),
            (A * 11 + y * 7) % 6 < 3 &&
              zo(n, d, m, x - 0.18, 1.1, 1.37, "#dce1da", 0.315),
            zo(n, d, m, x - 0.65, 1.12, 0.07, "#cadce0", 0.33),
            zo(n, d, m, x + 0.52, 1.12, 0.055, "#dce1d8", 0.33),
            he(n, d, m, x - 1.05, 1.57, 0.11, 0.34, "#ded4b8", 0.28));
        }
      }
      he(n, d, d.length / 2, 2.1, d.length - 0.15, 3.6, 0.12, "#83adb8", 0.1);
      for (let A = 0; A <= Math.round(d.length / 2.4); A++)
        he(
          n,
          d,
          (A * d.length) / Math.round(d.length / 2.4),
          2.1,
          0.1,
          3.8,
          0.2,
          "#dce4d8",
          0.22,
        );
    }
    let l = Bi(o),
      h =
        c
          .filter((d) => d.length > 8 && d.nz > 0.3)
          .sort((d, f) => {
            let g = en(d, d.length / 2),
              A = en(f, f.length / 2);
            return (
              Math.hypot(g[0] - l.x, g[1] - l.z) -
              Math.hypot(A[0] - l.x, A[1] - l.z)
            );
          })[0] || c[0];
    if (h) {
      let d = h.length * 0.57,
        f = 6.1;
      he(n, h, d, 23.5, f, 40.7, 0.22, "#8fbac8", 0.33);
      for (let m = 0; m < 13; m++)
        he(n, h, d, 3.4 + m * 3.15, f + 0.1, 0.14, 0.25, "#e2e9e2", 0.48);
      for (let m = 0; m < 4; m++)
        he(
          n,
          h,
          d - f / 2 + (m * f) / 3,
          23.5,
          0.09,
          40.7,
          0.25,
          "#dce7e6",
          0.48,
        );
      let g =
          Di(l.ring)
            .filter((m) => m.nz > 0.3)
            .sort((m, p) => p.length - m.length)[0] || h,
        A = Math.min(g.length + 1.5, 57);
      he(n, g, g.length / 2, 4.5, A, 0.72, 4.8, "#cbd6d6", 1.6);
      for (let m = 1; m < 12; m++)
        he(
          n,
          g,
          g.length / 2 - A / 2 + (m * A) / 12,
          4.51,
          0.055,
          0.7,
          4.85,
          "#edf0e8",
          1.62,
        );
      (gl(n, h, d, 7), he(n, h, d, 1.15, 3.4, 0.24, 0.12, "#dce3dd", 0.74));
      for (let m of [-1, 1])
        (he(n, h, d + m * 0.86, 1.85, 0.15, 0.32, 0.04, "#f0cf3d", 0.82),
          he(n, h, d + m * 0.42, 1.15, 0.1, 0.48, 0.07, "#a6b3ae", 0.84));
    }
    for (let d of Di(r).filter((f) => f.length > 10)) {
      he(n, d, d.length / 2, 2.1, d.length - 0.3, 3.5, 0.12, "#9dc6cc", 0.1);
      let f = Math.max(1, Math.round(d.length / 2.7));
      for (let g = 0; g <= f; g++)
        he(n, d, (g * d.length) / f, 2.1, 0.13, 3.7, 0.2, "#d9e2d8", 0.22);
    }
    let u = Bi(o);
    xn(n, u.x, 45, u.z, 8, 2, 5, "#d1d9d6", u.rotation);
  }
  function Lp(n, t = () => 0) {
    let e = new Ft();
    e.name = "Waterloo landmarks";
    let i = {};
    if (!window.WaterlooCentral) i.DP = iA;
    if (!window.WaterlooMath) i.MC = oA;
    if (!window.WaterlooEast) Object.assign(i, { E7:cA, CMH:lA });
    for (let [s, o] of Object.entries(i)) {
      let r = n.landmarks?.[s] || Dp[s],
        a =
          n.buildings.find((f) => String(f.id) === String(r)) ||
          n.buildings.find((f) => Bp(f) === s);
      if (!a?.ring?.length) continue;
      let c = [],
        l = o(c, a, n) || [],
        h = me(c, !1);
      for (let f of c) f.dispose();
      let u = new Nt(h, tA),
        d = Bi(ss(a.ring));
      ((u.position.y = t(d.x, d.z)),
        (u.name = s),
        (u.castShadow = !0),
        (u.receiveShadow = !0));
      for (let f of l) u.add(f);
      ((u.userData = {
        id: a.id,
        landmark: s,
        name: a.name,
        triangles: h.attributes.position.count / 3,
      }),
        e.add(u));
    }
    return (
      (e.userData.triangles = e.children.reduce(
        (s, o) => s + o.userData.triangles,
        0,
      )),
      e
    );
  }
  var Li = St.clamp,
    xl = (n) => n * n * (3 - 2 * n),
    Kr = [
      [290.35, 143.73],
      [280.4, 148.68],
      [276.56, 152.29],
      [279.86, 159.25],
      [293.72, 150.54],
    ];
  function hA(n, t) {
    if (n < 273 || n > 297 || t < 140 || t > 163) return 0;
    let e = !1,
      i = 1 / 0;
    for (let s = 0, o = Kr.length - 1; s < Kr.length; o = s++) {
      let [r, a] = Kr[o],
        [c, l] = Kr[s],
        h = c - r,
        u = l - a,
        d = Li(((n - r) * h + (t - a) * u) / (h * h + u * u), 0, 1);
      ((i = Math.min(i, Math.hypot(n - r - d * h, t - a - d * u))),
        a > t != l > t && n < ((c - r) * (t - a)) / (l - a) + r && (e = !e));
    }
    return e ? 1 : xl(Li(1 - i / 2.6, 0, 1));
  }
  var uA = {
    182950655: {
      width: 7.7,
      count: 18,
      yellow: !0,
      centreRail: !0,
      masonry: !0,
    },
    182950660: {
      width: 7.2,
      count: 18,
      yellow: !0,
      centreRail: !0,
      masonry: !0,
    },
    49063613: { width: 4.5, centreRail: !0 },
    836255148: { width: 3.5 },
  };
  function dA(n, t) {
    let e = n.points.map((A) => [...A]),
      i = e.slice(1).map((A, m) => Math.hypot(A[0] - e[m][0], A[1] - e[m][1])),
      s = i.reduce((A, m) => A + m, 0);
    if (s < 0.3) return [];
    let o = uA[n.id] || {},
      r = Number(n.step_count) || o.count,
      a = Math.max(i.length, r || Math.round(s / 0.48)),
      c = t(...e[0]),
      l = t(...e.at(-1)),
      u =
        (n.incline === "down" || (n.incline !== "up" && l < c) ? -1 : 1) *
        (r ? a * 0.16 : Li(Math.abs(l - c), a * 0.125, a * 0.18)),
      d = (c + l - u) / 2;
    n.porter && (d = n.porter.pad + 0.96);
    let f = 0,
      g = 0;
    return i.flatMap((A, m) => {
      if (A < 0.05) return [];
      let [p, y] = e[m],
        x = (e[m + 1][0] - p) / A,
        v = (e[m + 1][1] - y) / A,
        w = d + (u * g) / a,
        b =
          m === i.length - 1
            ? a
            : Li(Math.round((a * (f + A)) / s), g + 1, a - (i.length - m - 1)),
        S = b - g,
        R = o.width || n.width || 2,
        _ = {
          x: p,
          z: y,
          dx: x,
          dz: v,
          span: A,
          y: w,
          rise: (u * S) / a,
          n: S,
          width: R,
          rails: n.handrail === "yes",
          yellow: o.yellow || n.porter,
          centreRail: o.centreRail || !!n.porter,
          masonry: o.masonry,
          bikeChannel: n["ramp:bicycle"] === "yes",
          wood: n.surface === "wood",
          id: n.id,
          first: m === 0,
          last: m === i.length - 1,
        };
      return ((f += A), (g = b), [_]);
    });
  }
  function Hp(n, t, e, terrain) {
    let i = n.paths.filter(
        (A) =>
          A.type === "steps" &&
          ![182950663, 284110121, 284110126].includes(A.id),
      ),
      s = i.findIndex((A) => A.id === 182950660),
      o = n.paths.find((A) => A.id === 182950663);
    if (s >= 0 && o) {
      let A = i[s];
      i[s] = {
        ...A,
        points: A.points.map((m, p) =>
          m.map((y, x) => (y + o.points[p][x]) / 2),
        ),
      };
    }
    let r = n.buildings.find((A) => A.short === "DP" && !A.part);
    if (r) {
      let A = n.paths.find((v) => v.id === 284110121),
        m = n.paths.find((v) => v.id === 284110126),
        { start: p, end: y } = gu(r),
        x =
          A && m
            ? A.points.map((v, w) => v.map((b, S) => (b + m.points[w][S]) / 2))
            : [p, y];
      i.push({
        id: "porter-front",
        points: x,
        step_count: 6,
        incline: "down",
        width: 8.1,
        handrail: "yes",
        porter: r,
      });
    }
    let a = i.flatMap((A) => dA(A, t));
    for (let A of a) {
      let m = A.x + A.dx * A.span,
        p = A.z + A.dz * A.span,
        y = A.width / 2 + Math.max(5, Math.abs(A.rise) * 2.2) + 4;
      A.bounds = [
        Math.min(A.x, m) - y,
        Math.min(A.z, p) - y,
        Math.max(A.x, m) + y,
        Math.max(A.z, p) + y,
      ];
    }
    let c = e(a, 24),
      l = a.find((A) => A.id === 182950655);
    const couttsNorth = a.find((run) => run.id === 182950660);
    const coutts = n.buildings.find((building) => building.id === 43250607);
    function h(A, m, p, y = !1) {
      // This building spans two grades. Keep the sampled terrain below
      // the perimeter so the east lawn does not climb up the lecture drum.
      if (coutts && terrain && A > 233 && A < 296 && m > 109 && m < 162 && on(A, m, coutts.ring)) {
        p = terrain(A, m);
      }
      let x = -1 / 0,
        v = p;
      for (let w of c(A, m)) {
        let b = (A - w.x) * w.dx + (m - w.z) * w.dz,
          S = Math.abs(-(A - w.x) * w.dz + (m - w.z) * w.dx),
          R = Math.max(0, -b, b - w.span),
          _ = Math.max(0, S - w.width / 2),
          M = Math.max(3.2, Math.abs(w.rise) * 1.9),
          E = Li(1 - _ / M, 0, 1),
          T = Li(
            1 -
              Math.max(0, R - (w.id === "porter-front" ? 0.3 : 1.5)) / (M + 1),
            0,
            1,
          ),
          C = xl(E) * xl(T);
        if (!C) continue;
        let P = C - 2e-4 * (S + R * 2);
        if (P <= x) continue;
        let I = Li(b / w.span, 0, 1),
          D = b <= 0 ? 0 : b >= w.span ? 1 : (Math.floor(I * w.n) + 0.5) / w.n,
          L = S < w.width / 2 + 0.015 && R === 0,
          z = y && L ? I : L ? D : I,
          N = y && L ? 0.26 * Math.min(1, b + 0.04, w.span - b + 0.04) : 0;
        ((v = St.lerp(p, w.y + w.rise * z - N, C)), (x = P));
      }
      if (l) {
        let w = hA(A, m);
        if (w) {
          let b = l,
            S = (A - b.x) * b.dx + (m - b.z) * b.dz,
            R = Math.abs(-(A - b.x) * b.dz + (m - b.z) * b.dx),
            _ = Math.hypot(
              Math.max(0, -S, S - b.span),
              Math.max(0, R - b.width / 2),
            );
          ((w *= xl(Li(_ / 0.75, 0, 1))), (v = St.lerp(v, b.y + b.rise, w)));
        }
      }
      // RCH north. The building pad otherwise pushes through the lower
      // vestibule and the plaza. Register the grade to the averaged north
      // stair, preserving its individual treads and the clearance beneath.
      if (couttsNorth && A > 239 && A < 284 && m > 94 && m < 128) {
        const run = couttsNorth;
        const along = (A - run.x) * run.dx + (m - run.z) * run.dz;
        const across = (m - run.z) * run.dx - (A - run.x) * run.dz;
        const apron = Math.max(across - run.width / 2 - 0.04, along - run.span);
        const boundary = Math.min(along + 9, run.span + 12 - along, across + 6, 10 - across);
        if (apron > 0 && boundary > 0) {
          const blend = xl(Li(apron / 1.25, 0, 1)) * xl(Li(boundary / 2.75, 0, 1));
          const grade = run.y + run.rise * Li(along / run.span, 0, 1);
          v = St.lerp(v, grade, blend);
        }
      }
      return v;
    }
    function u(A) {
      let m = { RCH: 182950655, SCH: 49063613, DP: "porter-front" }[A],
        p = a.find((v) => v.id === m);
      if (!p) return null;
      let y = p.id === "porter-front" ? 0.29 : -1.6,
        x = p.centreRail ? p.width * 0.23 : 0;
      return {
        x: p.x + p.dx * y - p.dz * x,
        z: p.z + p.dz * y + p.dx * x,
        yaw: Math.atan2(p.dx, p.dz),
      };
    }
    let d = l ? [{ type: "plaza", name: "", stairLanding: !0, ring: Kr }] : [],
      f = {
        182950655: "RCH steps",
        182950660: "RCH steps",
        49063613: "South Campus Hall steps",
        "porter-front": "Dana Porter Library steps",
      };
    function g(A, m) {
      for (let p of c(A, m)) {
        if (!f[p.id]) continue;
        let y = (A - p.x) * p.dx + (m - p.z) * p.dz,
          x = Math.abs(-(A - p.x) * p.dz + (m - p.z) * p.dx);
        if (y >= -2 && y <= p.span + 2 && x <= p.width / 2 + 0.7)
          return f[p.id];
      }
      return "";
    }
    for (let A of a.filter((m) => f[m.id])) {
      let m = (w, b) => [A.x + A.dx * w - A.dz * b, A.z + A.dz * w + A.dx * b],
        p = A.width / 2,
        y = A.id === "porter-front" ? 1.4 : 5,
        x = A.id === 182950655 ? 22 : A.id === 49063613 ? 8 : 10,
        v = A.id === 49063613 || A.id === 182950655 ? 3.2 : 0.7;
      d.push({
        type: "plaza",
        name: "",
        stairLanding: !0,
        ring: [
          m(-y, -p - 0.5),
          m(-y, p + 0.5),
          m(A.span, p + 0.5),
          m(A.span + x, p + v),
          m(A.span + x, -p - v),
          m(A.span, -p - 0.5),
        ],
      });
    }
    return { runs: a, sample: h, view: u, nearby: c, location: g, aprons: d };
  }
  function Up(n) {
    let t = [],
      e = [],
      i = [],
      s = new Pt();
    function o(c, l, h, u, d) {
      let f = t.length / 3;
      (t.push(...c, ...l, ...h, ...u), s.set(d));
      for (let g = 0; g < 4; g++) e.push(s.r, s.g, s.b);
      i.push(f, f + 1, f + 2, f, f + 2, f + 3);
    }
    for (let c of n.runs) {
      let g = function (A, m, p, y) {
          let x = new O(...A),
            v = new O(...m),
            w = v.clone().sub(x).normalize(),
            b = new O(-c.dz, 0, c.dx).multiplyScalar(p),
            S = new O().crossVectors(w, b).normalize().multiplyScalar(p),
            R = (E) =>
              [
                [-1, -1],
                [-1, 1],
                [1, 1],
                [1, -1],
              ].map(([T, C]) =>
                E.clone().addScaledVector(b, T).addScaledVector(S, C).toArray(),
              ),
            _ = R(x),
            M = R(v);
          for (let E = 0; E < 4; E++)
            o(_[E], M[E], M[(E + 1) % 4], _[(E + 1) % 4], y);
          (o(..._, y), o(...M, y));
        },
        l = c.width / 2,
        h = c.span / c.n,
        u = (A, m, p) => [
          c.x + c.dx * A - c.dz * m,
          p,
          c.z + c.dz * A + c.dx * m,
        ],
        d = (A) => c.y + c.rise * Li(A / c.span, 0, 1) + 0.016,
        f = c.wood ? "#a08768" : "#bdb8a9";
      for (let A = 0; A < c.n; A++) {
        let m = A * h,
          p = m + h,
          y = d((m + p) / 2),
          x = p >= c.span ? d(c.span) : d(p + h / 2);
        (o(u(m, -l, y), u(m, l, y), u(p, l, y), u(p, -l, y), f),
          o(
            u(p, -l, y),
            u(p, l, y),
            u(p, l, x),
            u(p, -l, x),
            c.wood ? "#71614e" : "#938e83",
          ));
        for (let v of [-l, l])
          o(u(m, v, y), u(p, v, y), u(p, v, y - 0.37), u(m, v, y - 0.37), f);
        if (c.yellow) {
          let v = c.rise < 0 ? p : m,
            w = v + (c.rise < 0 ? -1 : 1) * Math.min(0.052, h * 0.18);
          o(
            u(v, -l, y + 0.004),
            u(v, l, y + 0.004),
            u(w, l, y + 0.004),
            u(w, -l, y + 0.004),
            "#e3b63c",
          );
        }
      }
      if (c.rails) {
        let A = [-l + 0.13, l - 0.13];
        c.centreRail && A.push(0);
        for (let m of A) {
          let p = c.masonry ? "#464746" : "#a1aaa6";
          g(
            u(-0.25, m, d(0) + 0.95),
            u(c.span + 0.25, m, d(c.span) + 0.95),
            0.034,
            p,
          );
          let y = Math.max(1, Math.ceil(c.span / 2.4));
          for (let x = 0; x <= y; x++) {
            let v = (x * c.span) / y;
            g(u(v, m, d(v) - 0.04), u(v, m, d(v) + 0.94), 0.028, p);
          }
        }
      }
      if (c.bikeChannel) {
        let A = l - 0.4;
        o(
          u(0, A - 0.11, d(0) + 0.09),
          u(0, A + 0.11, d(0) + 0.09),
          u(c.span, A + 0.11, d(c.span) + 0.09),
          u(c.span, A - 0.11, d(c.span) + 0.09),
          "#8b918b",
        );
      }
    }
    let r = new qt();
    (r.setAttribute("position", new Bt(t, 3)),
      r.setAttribute("color", new Bt(e, 3)),
      r.setIndex(i),
      r.computeVertexNormals());
    let a = new Nt(r, new zt({ vertexColors: !0, side: te }));
    return (
      (a.name = "Campus stair treads, edge strips and handrails"),
      (a.receiveShadow = !0),
      (a.castShadow = !0),
      a
    );
  }
  function zp(n, t, e, i, s, o, r, a) {
    let c = new Uint8Array(s * o).fill(1),
      l = e / s,
      h = i / o,
      u = r - e / 2,
      d = a - i / 2;
    function f(v, w) {
      let [b, S, R, _] = v;
      for (
        let M = Math.max(0, Math.floor((S - d) / h));
        M <= Math.min(o - 1, Math.floor((_ - d) / h));
        M++
      )
        for (
          let E = Math.max(0, Math.floor((b - u) / l));
          E <= Math.min(s - 1, Math.floor((R - u) / l));
          E++
        ) {
          let T = M * s + E;
          c[T] = Math.max(c[T], w);
        }
    }
    // Refine shared-edge grid around campus and the creek, retain distant LOD.
    f([-720, -620, 940, 660], 2);
    f([-353, -313, 421, 389], 4);
    f([530, -62, 815, 280], 4);
    f([-190, 32, -32, 158], 4);
    f([273, 140, 297, 163], 16);
    // Retain the bench and the steep east face of the railway embankment.
    for(let i=-52;i<=52;i+=8){
      const x=229.06-i*.574,z=-192.50-i*.819;
      f([x-7,z-7,x+7,z+7],16);
    }
    for (let v of t.runs)
      if (
        (f(v.bounds, 4), v.yellow || v.id === 49063613 || v.id === 836255148 ||
        v.id === 182090042 || v.id === 709818271)
      ) {
        let w = v.x + v.dx * v.span,
          b = v.z + v.dz * v.span,
          S = v.width / 2 + 2;
        f(
          [
            Math.min(v.x, w) - S,
            Math.min(v.z, b) - S,
            Math.max(v.x, w) + S,
            Math.max(v.z, b) + S,
          ],
          16,
        );
      }
    let g = [],
      A = [],
      m = [],
      p = new Map(),
      y = 16;
    function x(v, w) {
      let b = w * (s * y + 1) + v,
        S = p.get(b);
      if (S !== void 0) return S;
      let R = v / (s * y),
        _ = w / (o * y),
        M = g.length / 3;
      return (
        g.push(u + e * R, 0, d + i * _),
        A.push(R, 1 - _),
        p.set(b, M),
        M
      );
    }
    for (let v = 0; v < o; v++)
      for (let w = 0; w < s; w++) {
        let b = v * s + w,
          S = c[b],
          R = y / S;
        for (let _ = 0; _ < S; _++)
          for (let M = 0; M < S; M++) {
            let E = w * y + M * R,
              T = v * y + _ * R,
              C = [
                M === 0 && w > 0 ? c[b - 1] : 1,
                _ === S - 1 && v < o - 1 ? c[b + s] : 1,
                M === S - 1 && w < s - 1 ? c[b + 1] : 1,
                _ === 0 && v > 0 ? c[b - s] : 1,
              ];
            if (C.every((L) => L <= S)) {
              let L = x(E, T),
                z = x(E, T + R),
                N = x(E + R, T + R),
                Z = x(E + R, T);
              m.push(L, z, Z, z, N, Z);
              continue;
            }
            let P = [],
              I = [
                [E, T],
                [E, T + R],
                [E + R, T + R],
                [E + R, T],
              ];
            for (let L = 0; L < 4; L++) {
              let z = I[L],
                N = I[(L + 1) % 4],
                Z = Math.max(1, C[L] / S);
              for (let Y = 0; Y < Z; Y++)
                P.push(
                  x(
                    z[0] + ((N[0] - z[0]) * Y) / Z,
                    z[1] + ((N[1] - z[1]) * Y) / Z,
                  ),
                );
            }
            let D = x(E + R / 2, T + R / 2);
            for (let L = 0; L < P.length; L++)
              m.push(D, P[L], P[(L + 1) % P.length]);
          }
      }
    (n.setAttribute("position", new Bt(g, 3)),
      n.setAttribute("uv", new Bt(A, 2)),
      n.setIndex(m));
  }
  var xu = 43250627,
    fA = new Set([
      951370624, 1027588301, 1027588302, 1027588303, 1027588304, 1027588305,
      1027588306, 1027588307, 1027588308, 1027588309, 1027588310,
    ]),
    Np = new Set([951370624, 1027588308, 1027588309, 1027588310]);
  function yl(n) {
    return n.id === xu || n.styleParent?.id === xu || fA.has(Number(n.id));
  }
  function Fp(n, t) {
    let e = Np.has(Number(n.id));
    return {
      ...t,
      wall: e ? "#616a70" : "#b39b75",
      roof: e ? "#c9cecc" : "#7a7c77",
      glass: "#6f9ca5",
      trim: "#c6cbc5",
      base: "#87785f",
    };
  }
  function Op() {
    let n = [];
    function t(o, r) {
      let a = o.index ? o.toNonIndexed() : o;
      (a !== o && o.dispose(), a.deleteAttribute("uv"));
      let c = new Pt(r),
        l = new Float32Array(a.attributes.position.count * 3);
      for (let h = 0; h < a.attributes.position.count; h++) c.toArray(l, h * 3);
      (a.setAttribute("color", new ne(l, 3)), n.push(a));
    }
    function e(o, r, a, c, l) {
      let h = new qt();
      (h.setAttribute(
        "position",
        new Bt([...o, ...r, ...a, ...o, ...a, ...c], 3),
      ),
        h.computeVertexNormals(),
        t(h, l));
    }
    function i(o, r, a, c, l, h, u, d = 0) {
      let f = new Zt(c, l, h);
      (f.rotateY(d), f.translate(o, r, a), t(f, u));
    }
    function s() {
      let o = new Ft();
      if (((o.name = "Student Life Centre researched exterior"), !n.length))
        return o;
      let r = me(n, !1);
      n.forEach((c) => c.dispose());
      let a = new Nt(r, new zt({ vertexColors: !0, side: te }));
      return (
        (a.castShadow = a.receiveShadow = !0),
        (a.userData.landmark = "SLC"),
        o.add(a),
        o
      );
    }
    return { add: t, quad: e, box: i, finish: s };
  }
  function pA(n) {
    return (
      n.reduce((t, e, i) => {
        let s = n[(i + 1) % n.length];
        return t + e[0] * s[1] - s[0] * e[1];
      }, 0) / 2
    );
  }
  function mA(n, t, e) {
    let i = !1;
    for (let s = 0, o = e.length - 1; s < e.length; o = s++) {
      let r = e[s],
        a = e[o];
      r[1] > t != a[1] > t &&
        n < ((a[0] - r[0]) * (t - r[1])) / (a[1] - r[1]) + r[0] &&
        (i = !i);
    }
    return i;
  }
  function Vs(n) {
    let t = pA(n) > 0 ? 1 : -1;
    return n
      .map((e, i) => {
        let s = n[(i + 1) % n.length],
          o = Math.hypot(s[0] - e[0], s[1] - e[1]),
          r = (s[0] - e[0]) / o,
          a = (s[1] - e[1]) / o;
        return {
          a: e,
          b: s,
          length: o,
          dx: r,
          dz: a,
          nx: a * t,
          nz: -r * t,
          rotation: -Math.atan2(a, r),
        };
      })
      .filter((e) => e.length > 0.35);
  }
  function We(n, t, e, i = 0.06) {
    return [n.a[0] + n.dx * t + n.nx * i, e, n.a[1] + n.dz * t + n.nz * i];
  }
  function Nn(n, t, e, i, s, o, r, a = 0.07) {
    o <= s ||
      i - e < 0.025 ||
      n.quad(We(t, e, s, a), We(t, i, s, a), We(t, i, o, a), We(t, e, o, a), r);
  }
  function He(n, t, e, i, s, o, r, a, c = 0.1) {
    let l = We(t, e, i, c);
    n.box(l[0], l[1], l[2], s, o, r, a, t.rotation);
  }
  function kp(n, t = []) {
    let e = [0, n.length];
    for (let i of t)
      for (let s = 0; s < i.length; s++) {
        let o = i[s],
          r = i[(s + 1) % i.length],
          a = r[0] - o[0],
          c = r[1] - o[1],
          l = n.dx * c - n.dz * a;
        if (Math.abs(l) < 1e-8) continue;
        let h = ((o[0] - n.a[0]) * c - (o[1] - n.a[1]) * a) / l,
          u = ((o[0] - n.a[0]) * n.dz - (o[1] - n.a[1]) * n.dx) / l;
        h > 0 && h < n.length && u >= 0 && u <= 1 && e.push(h);
      }
    return (
      e.sort((i, s) => i - s),
      e.slice(1).flatMap((i, s) => {
        let o = e[s],
          r = We(n, (o + i) / 2, 0, -0.03);
        return t.some((a) => mA(r[0], r[2], a)) ? [] : [[o, i]];
      })
    );
  }
  function ai(n, t, e, i, s, o, r = 1.35, a = !1, c = 0.11) {
    Nn(n, t, e, i, s, o, a ? "#86afb8" : "#587f8e", c);
    let l = Math.max(1, Math.ceil((i - e) / r)),
      h = (i - e) / l;
    for (let u = 0; u <= l; u++)
      He(
        n,
        t,
        e + u * h,
        (s + o) / 2,
        0.055,
        o - s,
        0.095,
        "#bac9c9",
        c + 0.03,
      );
    for (let u of [s, o])
      He(n, t, (e + i) / 2, u, i - e, 0.065, 0.1, "#c4cecb", c + 0.04);
  }
  function Gp(n, t, e, i, s = 3.3) {
    (ai(n, t, e - s / 2, e + s / 2, i + 0.1, i + 2.65, s / 2, !1, 0.17),
      He(n, t, e, i + 2.7, s + 0.35, 0.18, 0.26, "#b4bfc0", 0.23),
      He(n, t, e, i + 1, s, 0.075, 0.1, "#d0d7d1", 0.25));
    for (let o of [-1, 1])
      He(n, t, e + o * 0.17, i + 1.34, 0.045, 0.45, 0.1, "#e3dfbd", 0.27);
  }
  function Au(n, t, e, i, s, o, r) {
    for (let a = s + 0.3; a < o - 0.05; a += 0.34)
      Nn(n, t, e, i, a, a + 0.018, r, 0.09);
  }
  function gA(n, t, e) {
    let i = e + (t.minHeight || 0),
      s = e + (t.renderHeight ?? t.height);
    for (let o of Vs(t.ring))
      for (let [r, a] of kp(o, t.voids)) {
        let c = We(o, (r + a) / 2, 0),
          l = c[2] < -61;
        if (
          (Nn(n, o, r, a, i, s, l ? "#606b70" : "#b4a07d", 0.065), a - r < 1.5)
        )
          continue;
        (Au(n, o, r, a, i, s, l ? "#707b7e" : "#c1b193"),
          He(
            n,
            o,
            (r + a) / 2,
            s - 0.12,
            a - r,
            0.22,
            0.23,
            l ? "#c8d0cd" : "#b6b5a7",
          ));
        let h = Math.max(1, Math.floor((a - r) / 2.55)),
          u = (a - r) / h;
        for (let d = 0; d < h; d++) {
          let f = r + (d + 0.5) * u,
            g = Math.min(1.25, u * 0.66);
          if (l)
            ai(
              n,
              o,
              f - g / 2,
              f + g / 2,
              i + 0.35,
              Math.min(s - 0.5, i + 3.45),
              1.1,
              !0,
            );
          else {
            let A = i + 0.85,
              m = Math.min(s - 0.55, i + 2.95);
            (ai(n, o, f - g / 2, f + g / 2, A, m, 0.65, !1),
              He(n, o, f, A - 0.08, g + 0.18, 0.14, 0.17, "#d8cdb3", 0.15));
          }
        }
      }
  }
  function xA(n, t, e) {
    let i = Vs(t.ring),
      s = e + t.height;
    for (let o of i) {
      let r = We(o, o.length / 2, 0);
      if (
        r[0] > -98.4 &&
        r[0] < -72 &&
        r[2] < -28.7 &&
        r[2] > -59.2 &&
        o.nx > 0
      )
        for (let c = 0; c < 3; c++) {
          let l = e + 0.12 + c * 2.6,
            h = Math.min(s - 0.15, l + 2.4);
          (ai(n, o, 0, o.length, l, h, 1.45, !0, 0.145),
            He(n, o, o.length / 2, h, o.length, 0.23, 0.19, "#cbd3d0", 0.22));
        }
    }
  }
  function yA(n, t, e, i, s) {
    let o = new O(...t),
      r = new O(...e),
      a = r.clone().sub(o),
      c = new ie(i / 2, i / 2, a.length(), 4);
    (c.applyQuaternion(
      new $t().setFromUnitVectors(new O(0, 1, 0), a.clone().normalize()),
    ),
      c.translate(...o.add(r).multiplyScalar(0.5).toArray()),
      n.add(c, s));
  }
  function vA(n, t, e) {
    if (typeof document > "u") return null;
    let i = document.createElement("canvas");
    i.width = i.height = 64;
    let s = i.getContext("2d");
    s.fillStyle = "#202723";
    for (let u = 8; u < 64; u += 16)
      for (let d = 8; d < 64; d += 16)
        (s.beginPath(), s.arc(u, d, 1.35, 0, Math.PI * 2), s.fill());
    let o = new ye(i);
    ((o.wrapS = o.wrapT = Xe), (o.colorSpace = ce));
    let r = [
        ...We(n, 0, t, 0.135),
        ...We(n, n.length, t, 0.135),
        ...We(n, n.length, e, 0.135),
        ...We(n, 0, t, 0.135),
        ...We(n, n.length, e, 0.135),
        ...We(n, 0, e, 0.135),
      ],
      a = n.length / 0.2,
      c = (e - t) / 0.2,
      l = new qt();
    (l.setAttribute("position", new Bt(r, 3)),
      l.setAttribute("uv", new Bt([0, 0, a, 0, a, c, 0, 0, a, c, 0, c], 2)));
    let h = new Nt(
      l,
      new Ce({
        map: o,
        transparent: !0,
        depthWrite: !1,
        alphaTest: 0.04,
        side: te,
      }),
    );
    return ((h.name = "Fine bird-safe bridge decals"), h);
  }
  function Mu(n) {
    let t = n.buildings.find((l) => Number(l.id) === 1027588308);
    if (!t) return [];
    let e = [
        (t.ring[0][0] + t.ring.at(-1)[0]) / 2,
        (t.ring[0][1] + t.ring.at(-1)[1]) / 2,
      ],
      i = [
        (t.ring[1][0] + t.ring[2][0]) / 2,
        (t.ring[1][1] + t.ring[2][1]) / 2,
      ],
      s = i[0] - e[0],
      o = i[1] - e[1],
      r = Math.hypot(s, o),
      a = [s / r, o / r],
      c = (l, h) => {
        let u = 1 / 0;
        for (let d of n.paths)
          if (!(
            ![
              "footway",
              "path",
              "pedestrian",
              "steps",
              "service",
              "cycleway",
            ].includes(d.type) ||
            (d.bridge && d.bridge !== "no") ||
            Number(d.layer) > 0
          ))
            for (let f = 1; f < d.points.length; f++) {
              let g = d.points[f - 1],
                A = d.points[f],
                m = A[0] - g[0],
                p = A[1] - g[1],
                y = Math.max(
                  0,
                  Math.min(
                    1,
                    ((l - g[0]) * m + (h - g[1]) * p) / (m * m + p * p || 1),
                  ),
                );
              u = Math.min(
                u,
                Math.hypot(l - g[0] - y * m, h - g[1] - y * p) -
                  (d.width || 2.4) / 2,
              );
            }
        return u;
      };
    return [6, 18, 32, 54].flatMap((l) => {
      for (let h of [0, -1.5, 1.5, -3, 3]) {
        let u = e[0] + a[0] * (l + h),
          d = e[1] + a[1] * (l + h);
        if (c(u, d) > 1.25)
          return [
            { x: u, z: d, radius: 0.78, rotation: -Math.atan2(a[1], a[0]) },
          ];
      }
      return [];
    });
  }
  function AA(n, t, e, i) {
    let s = Vs(t.ring),
      o = t.height,
      r = e + (t.minHeight || 0),
      a = e + o;
    if (t.id === 951370624) {
      for (let c of s)
        c.length > 20 &&
          c.nx > 0.6 &&
          (ai(n, c, 0, c.length, e + 0.3, a - 0.25, 1.5, !1, 0.13),
          He(n, c, c.length / 2, a - 0.1, c.length, 0.22, 0.3, "#d3d9d4", 0.2));
      return;
    }
    if (t.id === 1027588308) {
      for (let c of s) {
        if (c.length < 5) continue;
        (ai(n, c, 0, c.length, r + 0.28, a - 0.38, 1.25, !0, 0.11),
          Nn(n, c, 0, c.length, r + 0.28, r + 0.82, "#afc1bc", 0.145),
          Nn(n, c, 0, c.length, a - 0.95, a - 0.3, "#b5c9c3", 0.145));
        for (let h of [r + 0.26, a - 0.22])
          He(n, c, c.length / 2, h, c.length, 0.3, 0.22, "#cbd5cf", 0.18);
        for (let h = 1.25; h < c.length; h += 1.25)
          He(n, c, h, (r + a) / 2, 0.045, a - r - 0.55, 0.1, "#526a6d", 0.16);
        for (let h = 1; h < c.length - 1; h += 4.8)
          yA(
            n,
            We(c, h, a - 1.8, 0.124),
            We(c, h + 0.55, a - 0.82, 0.124),
            0.035,
            "#dfd8bd",
          );
        let l = vA(c, r + 0.85, a - 0.98);
        l && i.push(l);
      }
      return;
    }
    for (let c of s)
      if (
        (Nn(n, c, 0, c.length, e, a, "#566269"),
        Au(n, c, 0, c.length, e, a, "#637076"),
        He(
          n,
          c,
          c.length / 2,
          a - 0.12,
          c.length + 0.7,
          0.25,
          0.65,
          "#d3d7d0",
          0.18,
        ),
        !(c.length < 5))
      )
        if (t.id === 1027588310 && c.length > 55 && c.nx > 0.65) {
          if (window.WaterlooCentral) continue;
          (ai(n, c, 0, c.length, e + 0.25, e + 5, 1.4, !0, 0.12),
            ai(n, c, 0, c.length, e + 5.35, a - 0.32, 1.1, !0, 0.22),
            Nn(n, c, 0, c.length, a - 1.55, a - 0.32, "#b6c9c5", 0.245),
            Nn(n, c, 0, c.length, e + 5.35, e + 5.95, "#afc3be", 0.245));
          let l = Math.max(1, Math.round(c.length / 4.2));
          for (let h = 0; h <= l; h++)
            He(
              n,
              c,
              (h * c.length) / l,
              e + 2.55,
              0.62,
              5.1,
              0.78,
              "#bfc2b6",
              0.48,
            );
          for (let h = 0.2; h < c.length; h += 1.15)
            He(
              n,
              c,
              h,
              (e + 5.35 + a - 0.2) / 2,
              0.075,
              o - 5.55,
              0.45,
              "#dde0d2",
              0.38,
            );
          He(
            n,
            c,
            c.length / 2,
            e + 5.17,
            c.length + 0.4,
            0.26,
            0.9,
            "#d3d6ca",
            0.43,
          );
          for (let h of [c.length * 0.22, c.length * 0.67]) Gp(n, c, h, e);
        } else if (
          t.id === 1027588309 &&
          (c.nx > 0.65 || (c.nx > 0.45 && c.nz > 0.6))
        ) {
          ai(n, c, 0.5, c.length - 0.5, e + 0.25, a - 0.35, 2, !1, 0.15);
          for (let l = e + 3.2; l < a - 0.3; l += 3.2)
            He(
              n,
              c,
              c.length / 2,
              l,
              c.length - 1,
              0.08,
              0.14,
              "#bac8ca",
              0.22,
            );
          for (let l = 0; l < 4; l++) {
            let h = c.length * 0.28 + l * 0.38;
            Nn(
              n,
              c,
              h,
              h + 0.34,
              e + 1 + l * 0.5,
              e + 4 + l * 1.3,
              ["#b5a144", "#c5b66d", "#d1bc59", "#b2a34c"][l],
              0.18,
            );
          }
        } else if (t.id === 1027588309) {
          let l = c.length * 0.6,
            h = c.length > 15 ? c.length * 0.53 : 2.2;
          ai(n, c, l - h / 2, l + h / 2, e + 0.3, a - 3.25, 1.5, !0, 0.13);
          for (let u = e + 3.6; u < a - 3.2; u += 3.8)
            He(n, c, l, u, h, 0.18, 0.18, "#a9b7b6", 0.18);
          for (let u = a - 3; u < a - 0.2; u += 0.12)
            He(n, c, c.length / 2, u, c.length, 0.045, 0.16, "#343f44", 0.18);
        } else {
          let l = a - 0.9;
          ai(n, c, 0.35, c.length - 0.35, e + 1, l, 1.55, !0, 0.115);
          for (let h = e + 3.6; h < l; h += 3.8)
            He(n, c, c.length / 2, h, c.length, 0.21, 0.18, "#a9b7b6", 0.18);
        }
  }
  function MA(n, t, e) {
    let i = [-79, -9],
      s = (l) => {
        let h = We(l, l.length / 2, 0);
        return Math.hypot(h[0] - i[0], h[2] - i[1]);
      },
      o = Vs(t.ring)
        .filter((l) => l.length > 6 && l.nx > 0.6)
        .sort((l, h) => s(l) - s(h))[0];
    if (!o) return;
    let r = o.length * 0.51,
      a = Math.min(8.8, o.length - 1),
      c = 2;
    for (let l = 0; l < 7; l++)
      He(
        n,
        o,
        r - a / 2 + (l * a) / 6,
        e + 3.2,
        0.14,
        0.2,
        c,
        "#8e6d4c",
        c / 2,
      );
    He(n, o, r, e + 3.25, a, 0.25, 0.2, "#997654", c - 0.05);
  }
  function Vp(n, t) {
    let e = n.buildings.find((c) => c.id === xu);
    if (!e) return new Ft();
    let i = Op(),
      s = e.pad ?? t(-106, -30),
      o = [],
      r = n.buildings.filter(yl);
    for (let c of r)
      c.skipRendering ||
        (Np.has(Number(c.id))
          ? AA(i, c, s, o)
          : (gA(i, c, s), c.id === 1027588307 && (xA(i, c, s), MA(i, c, s))));
    for (let c of Mu(n)) {
      let l = t(c.x, c.z),
        h = s + 3.6;
      i.box(c.x, (l + h) / 2, c.z, 1.1, h - l, 1.1, "#c0c4b7", c.rotation);
    }
    let a = i.finish();
    return (
      o.length && a.add(...o),
      (a.userData.source =
        "https://www.csparch.com/project/university-of-waterloo-student-life-centre/"),
      a
    );
  }
  var yu = 43250596,
    Wp = new Set([1029165518, 1029165519, 1029165520, 1029165521]),
    Xp = new Set([1029165522, 1029165523, 1029165524, 1029165525]);
  function bu(n) {
    let t = Number(n.id);
    return (
      t === yu ||
      n.styleParent?.id === yu ||
      (t >= 1029165514 && t <= 1029165526)
    );
  }
  function Qp(n) {
    for (let t of n)
      ((Wp.has(Number(t.id)) || Xp.has(Number(t.id))) && (t.height = 8),
        Number(t.id) === 1029165526 && (t.height = 13.6));
  }
  function qp(n, t) {
    return {
      ...t,
      wall: "#80654d",
      roof: Number(n.id) === 1029165526 ? "#d7ddd5" : "#626c69",
      glass: "#6e929a",
      trim: "#b9b5a3",
      base: "#86735d",
    };
  }
  function vu(n) {
    return n.reduce(
      (t, e) => [t[0] + e[0] / n.length, t[1] + e[1] / n.length],
      [0, 0],
    );
  }
  function bA(n, t, e, i) {
    let s = t.map((c) => new Ct(...c)),
      o = Je.triangulateShape(s, []),
      r = [];
    for (let c of o)
      for (let l of c) {
        let h = t[l];
        r.push(h[0], e(h), h[1]);
      }
    let a = new qt();
    (a.setAttribute("position", new Bt(r, 3)),
      a.computeVertexNormals(),
      n.add(a, i));
  }
  function wA(n, t, e) {
    let i = t.ring,
      s = vu(i),
      o = i.map(([u, d]) => [
        s[0] + (u - s[0]) * 0.28,
        s[1] + (d - s[1]) * 0.28,
      ]),
      r = e + 8.05,
      a = e + 11.55;
    for (let u = 0; u < i.length; u++) {
      let d = (u + 1) % i.length;
      n.quad(
        [i[u][0], r, i[u][1]],
        [i[d][0], r, i[d][1]],
        [o[d][0], a, o[d][1]],
        [o[u][0], a, o[u][1]],
        "#7b8782",
      );
    }
    let c = -0.29,
      l = s[0],
      h = s[1];
    if ((n.box(l, e + 12.8, h, 3, 2.5, 3, "#a7a89a", c), s[1] > -90)) {
      n.box(l, e + 14.5, h, 3, 0.9, 3, "#b5b5a5", c);
      for (let u of [-0.9, -0.3, 0.3, 0.9]) {
        let d = l + Math.cos(c) * u,
          f = h - Math.sin(c) * u;
        n.box(d, e + 13.5, f + 1.51, 0.025, 3.2, 0.035, "#969c91", c);
      }
    } else {
      n.box(l, e + 14.15, h, 2.65, 1.55, 2.65, "#7fa4ae", c);
      for (let u of [-1, 1])
        (n.box(l + u * 1.3, e + 14.15, h, 0.13, 1.75, 2.8, "#c7cec6", c),
          n.box(l, e + 14.15, h + u * 1.3, 2.8, 1.75, 0.13, "#c7cec6", c));
    }
    n.box(l, e + 15.08, h, 3.2, 0.18, 3.2, "#bac3bb", c);
  }
  function Yp(n, t) {
    if (window.WaterlooCentral?.pacShell) return new Ft();
    let e = n.buildings.find((l) => Number(l.id) === yu);
    if (!e) return new Ft();
    let i = Op(),
      s = e.pad ?? t(-175, -82),
      o = n.buildings.find((l) => Number(l.id) === 1029165526),
      r = vu(o.ring);
    for (let l of Vs(e.ring))
      for (let [h, u] of kp(l, e.voids))
        if (
          (Nn(i, l, h, u, s, s + 8, "#826d55", 0.07),
          Au(i, l, h, u, s, s + 8, "#95816a"),
          He(i, l, (h + u) / 2, s + 7.88, u - h, 0.22, 0.25, "#b4b8aa", 0.14),
          u - h > 15)
        ) {
          let d = (h + u) / 2;
          Nn(i, l, d - 1.2, d + 1.2, s + 3.4, s + 6.9, "#6f7974", 0.15);
          for (let f = s + 3.5; f < s + 6.8; f += 0.17)
            Nn(i, l, d - 1.1, d + 1.1, f, f + 0.04, "#626d69", 0.17);
        }
    for (let l of n.buildings) {
      let h = Number(l.id);
      if (Wp.has(h)) {
        let u = vu(l.ring),
          d = u[0] - r[0],
          f = u[1] - r[1],
          g = Math.hypot(d, f),
          A = [d / g, f / g],
          m = l.ring.map((v) => (v[0] - r[0]) * A[0] + (v[1] - r[1]) * A[1]),
          p = Math.min(...m),
          y = Math.max(...m),
          x = (v) =>
            s +
            13.62 -
            5.55 *
              Math.max(
                0,
                Math.min(
                  1,
                  ((v[0] - r[0]) * A[0] + (v[1] - r[1]) * A[1] - p) / (y - p),
                ),
              );
        bA(i, l.ring, x, "#d8dfd7");
        for (let v of Vs(l.ring)) {
          let w = We(v, 0, 0, 0.04),
            b = We(v, v.length, 0, 0.04);
          i.quad(
            [w[0], x([w[0], w[2]]), w[2]],
            [b[0], x([b[0], b[2]]), b[2]],
            [b[0], x([b[0], b[2]]) - 0.18, b[2]],
            [w[0], x([w[0], w[2]]) - 0.18, w[2]],
            "#b9c6be",
          );
        }
      }
      Xp.has(h) && wA(i, l, s);
    }
    let a = Vs(e.ring)
      .filter((l) => l.length > 12 && l.length < 22 && l.nz > 0.7)
      .sort((l, h) => {
        let u = We(l, l.length / 2, 0),
          d = We(h, h.length / 2, 0);
        return (
          Math.hypot(u[0] + 165, u[2] + 42) - Math.hypot(d[0] + 165, d[2] + 42)
        );
      })[0];
    if (a && !window.WaterlooCentral) {
      let l = Math.min(a.length - 3, Math.max(3, a.length * 0.7));
      (Nn(i, a, l - 3.6, l + 3.6, s + 0.6, s + 5.2, "#69644e", 0.16),
        Gp(i, a, l, s + 0.65, 5),
        He(i, a, l, s + 1.85, 5, 0.25, 0.16, "#a03931", 0.29),
        He(i, a, l, s + 4, 7.4, 0.75, 2.1, "#7e7464", 1.02));
      for (let h = 0; h < 5; h++)
        He(
          i,
          a,
          l,
          s + 0.08 + h * 0.12,
          9,
          0.14,
          1.1,
          "#b8b9a8",
          5.6 - h * 0.9,
        );
      for (let h of [-1, 1]) {
        let u = We(a, l + h * 3.9, s + 1.05, 1.4),
          d = We(a, l + h * 3.9, s + 0.42, 5.8),
          f = new O(...d).sub(new O(...u)),
          g = new ie(0.035, 0.035, f.length(), 6);
        (g.applyQuaternion(
          new $t().setFromUnitVectors(new O(0, 1, 0), f.clone().normalize()),
        ),
          g.translate((u[0] + d[0]) / 2, (u[1] + d[1]) / 2, (u[2] + d[2]) / 2),
          i.add(g, "#9ba9a7"));
      }
    }
    let c = i.finish();
    return (
      (c.name = "Physical Activities Complex researched exterior"),
      (c.children[0].userData.landmark = "PAC"),
      (c.userData.source =
        "https://athletics.uwaterloo.ca/news/2017/4/24/PAC_Services_Changes.aspx"),
      c
    );
  }
  function Jp(n, t, e, i) {
    let s = i[0] - e[0],
      o = i[1] - e[1],
      r = St.clamp(
        ((n - e[0]) * s + (t - e[1]) * o) / (s * s + o * o || 1),
        0,
        1,
      );
    return Math.hypot(n - e[0] - r * s, t - e[1] - r * o);
  }
  function Zp() {
    let n = [],
      t = new Pt();
    function e(s, o) {
      let r = s.index ? s.toNonIndexed() : s;
      (r !== s && s.dispose(), t.set(o));
      let a = new Float32Array(r.attributes.position.count * 3);
      for (let c = 0; c < r.attributes.position.count; c++) t.toArray(a, c * 3);
      (r.setAttribute("color", new ne(a, 3)),
        r.attributes.uv ||
          r.setAttribute(
            "uv",
            new Bt(new Float32Array(r.attributes.position.count * 2), 2),
          ),
        n.push(r));
    }
    function i(s) {
      if (!n.length) return;
      let o = me(n, !1);
      n.forEach((a) => a.dispose());
      let r = new Nt(o, new zt({ vertexColors: !0 }));
      ((r.name = "SLC courtyard tables, seating and planters"),
        (r.castShadow = !0),
        (r.receiveShadow = !0),
        s.add(r));
    }
    return { add: e, finish: i };
  }
  function EA(n, t, e, i) {
    if (!n.buildings.find((m) => m.short === "QNC")) return;
    let o = [-72.47, 30.97],
      r = [-64.72, 46.35],
      a = Math.hypot(r[0] - o[0], r[1] - o[1]),
      c = (r[0] - o[0]) / a,
      l = (r[1] - o[1]) / a,
      h = -l,
      u = c,
      d = n.paths.filter((m) =>
        ["footway", "pedestrian", "path", "steps", "cycleway"].includes(m.type),
      ),
      f = new Ft();
    f.name = "QNC entrance bicycle parking";
    let g = Zp(),
      A = [];
    for (let m = 0; m < 8; m++) {
      let p = 3.6 + m * 1.5,
        y = o[0] + c * p + h * 0.65,
        x = o[1] + l * p + u * 0.65,
        v = 0.4;
      if (
        t.blocked(y, x, v + 0.04) ||
        d.some((M) =>
          M.points
            .slice(1)
            .some(
              (E, T) =>
                Jp(y, x, M.points[T], E) < (M.width || 2.4) / 2 + v + 0.08,
            ),
        )
      )
        continue;
      let b = t.groundHeight(y, x),
        S = [
          [-0.36, 0.025],
          [-0.36, 0.61],
          [-0.31, 0.75],
          [-0.2, 0.81],
          [0.2, 0.81],
          [0.31, 0.75],
          [0.36, 0.61],
          [0.36, 0.025],
        ],
        R = new Yi(S.map(([M, E]) => new O(y + c * M, b + E, x + l * M)));
      g.add(new _s(R, 22, 0.024, 6, !1), "#c6cece");
      for (let M of [-1, 1])
        g.add(
          new ie(0.055, 0.055, 0.025, 10).translate(
            y + c * 0.36 * M,
            b + 0.016,
            x + l * 0.36 * M,
          ),
          "#a8b6b3",
        );
      let _ = { x: y, z: x, radius: v };
      (A.push(_), i.push(_));
    }
    if (A.length) {
      let m = [],
        p = (v, w) => {
          let b = o[0] + c * v + h * w,
            S = o[1] + l * v + u * w;
          return [b, t.groundHeight(b, S) + 0.045, S];
        },
        y = 3.6 + (A.length - 1) * 1.5 + 0.8;
      for (let v = 2.8; v < y; v += 0.5) {
        let w = Math.min(v + 0.5, y),
          b = p(v, 0.08),
          S = p(w, 0.08),
          R = p(w, 1.22),
          _ = p(v, 1.22);
        m.push(...b, ...R, ...S, ...b, ..._, ...R);
      }
      let x = new qt();
      (x.setAttribute("position", new Bt(m, 3)),
        x.computeVertexNormals(),
        g.add(x, "#b8b9b0"));
    }
    (g.finish(f),
      f.children[0] &&
        (f.children[0].name = "Silver QNC bicycle racks and entrance paving"),
      (f.userData.racks = A),
      (f.userData.source =
        "https://kartaview.org/details/477479/346/track-info"),
      e.add(f));
  }
  function Kp(n, t) {
    let e = new Ft();
    if (
      ((e.name = "SLC outdoor courts"),
      !n.buildings.some((y) => y.short === "SLC"))
    )
      return { group: e, obstacles: [] };
    let i = Zp(),
      s = [],
      o = [],
      r = n.paths.filter((y) =>
        y.points.some(([x, v]) => x > -175 && x < -45 && v > -155 && v < 35),
      ),
      a = (y, x) => {
        let v = 1 / 0;
        for (let w of r)
          if (
            ["footway", "pedestrian", "path", "steps", "cycleway"].includes(
              w.type,
            )
          )
            for (let b = 1; b < w.points.length; b++)
              v = Math.min(
                v,
                Jp(y, x, w.points[b - 1], w.points[b]) - (w.width || 2.4) / 2,
              );
        return v;
      },
      c = (y, x, v, w, b) => [
        y + Math.cos(b) * v + Math.sin(b) * w,
        x - Math.sin(b) * v + Math.cos(b) * w,
      ];
    function l(y, x, v, w, b, S, R, _ = 0) {
      i.add(new Zt(w, b, S).rotateY(_).translate(y, x, v), R);
    }
    function h(y, x, v, w) {
      let b = new O(...y),
        S = new O(...x),
        R = S.clone().sub(b),
        _ = new ie(v, v, R.length(), 6);
      (_.applyQuaternion(
        new $t().setFromUnitVectors(new O(0, 1, 0), R.normalize()),
      ),
        _.translate(...b.add(S).multiplyScalar(0.5).toArray()),
        i.add(_, w));
    }
    function u(y, x, v, w, b) {
      let S = Math.hypot(v, w) / 2;
      if (
        a(y, x) < S + 0.35 ||
        o.some((R) => Math.hypot(y - R.x, x - R.z) < S + R.radius + 0.4)
      )
        return !1;
      for (let [R, _] of [
        [0, 0],
        [-v / 2, -w / 2],
        [-v / 2, w / 2],
        [v / 2, -w / 2],
        [v / 2, w / 2],
      ]) {
        let M = c(y, x, R, _, b);
        if (t.blocked(...M, 0.18)) return !1;
      }
      return !0;
    }
    function d(y, x, v, w) {
      if (!u(y, x, 2.25, 1.85, v)) return;
      let b = t.groundHeight(y, x);
      function S(_, M, E, T, C, P, I) {
        let D = c(y, x, _, E, v);
        l(D[0], b + M, D[1], T, C, P, I, v);
      }
      for (let _ = 0; _ < 6; _++)
        S(0, 0.76, -0.35 + _ * 0.14, 2.1, 0.055, 0.115, w);
      for (let _ of [-1, 1]) {
        for (let M = 0; M < 3; M++)
          S(0, 0.44, _ * (0.68 + M * 0.105), 2.16, 0.055, 0.085, w);
        for (let M of [-0.78, 0.78])
          (S(M, 0.38, _ * 0.47, 0.065, 0.72, 0.065, w),
            S(M, 0.08, _ * 0.59, 0.085, 0.07, 0.66, w),
            S(M, 0.41, _ * 0.6, 0.065, 0.06, 0.55, w));
        S(0, 0.29, _ * 0.72, 1.9, 0.055, 0.045, w);
      }
      let R = 1.15;
      (s.push({ x: y, z: x, radius: R }), o.push({ x: y, z: x, radius: R }));
    }
    function f(y, x, v) {
      if (!u(y, x, 2.15, 0.8, v)) return;
      let w = t.groundHeight(y, x),
        b = "#dfdfce",
        S = "#78827d";
      for (let _ = 0; _ < 6; _++) {
        let M = c(y, x, 0, -0.27 + _ * 0.1, v);
        l(M[0], w + 0.46, M[1], 2.1, 0.06, 0.075, b, v);
        let E = c(y, x, 0, 0.25 + _ * 0.015, v);
        l(E[0], w + 0.6 + _ * 0.065, E[1], 2.1, 0.055, 0.065, b, v);
      }
      for (let _ of [-1, 1]) {
        let M = c(y, x, _ * 0.78, 0, v),
          E = c(y, x, _ * 0.78, 0.29, v);
        (h([M[0], w + 0.02, M[1]], [M[0], w + 0.49, M[1]], 0.045, S),
          h([E[0], w + 0.1, E[1]], [E[0], w + 0.96, E[1]], 0.04, S));
        let T = c(y, x, _ * 1.03, -0.22, v),
          C = c(y, x, _ * 1.03, 0.25, v);
        h([T[0], w + 0.67, T[1]], [C[0], w + 0.67, C[1]], 0.025, S);
      }
      let R = 1.08;
      (s.push({ x: y, z: x, radius: R }), o.push({ x: y, z: x, radius: R }));
    }
    function g(y, x) {
      if (!u(y, x, 0.55, 0.55, 0)) return;
      let v = t.groundHeight(y, x);
      (i.add(new ie(0.25, 0.29, 0.78, 12).translate(y, v + 0.39, x), "#b3b5aa"),
        i.add(new ie(0.28, 0.28, 0.1, 12).translate(y, v + 0.81, x), "#454e4a"),
        l(y, v + 0.865, x, 0.22, 0.02, 0.16, "#263b32"),
        s.push({ x: y, z: x, radius: 0.3 }),
        o.push({ x: y, z: x, radius: 0.3 }));
    }
    function A(y, x = []) {
      let v = y.map(([P, I]) => new Ct(P, I)),
        w = x.map((P) => P.map(([I, D]) => new Ct(I, D))),
        b = [...v, ...w.flat()],
        S = Je.triangulateShape(v, w),
        R = [],
        _ = [];
      function M(P, I, D) {
        if (Math.max(P.distanceTo(I), I.distanceTo(D), D.distanceTo(P)) > 2.4) {
          let N = P.clone().add(I).multiplyScalar(0.5),
            Z = I.clone().add(D).multiplyScalar(0.5),
            Y = D.clone().add(P).multiplyScalar(0.5);
          (M(P, N, Y), M(N, I, Z), M(Y, Z, D), M(N, Z, Y));
          return;
        }
        let z = P.clone()
          .add(I)
          .add(D)
          .multiplyScalar(1 / 3);
        if (!t.blocked(z.x, z.y, 0.04))
          for (let N of [P, D, I])
            (R.push(N.x, t.groundHeight(N.x, N.y) + 0.055, N.y),
              _.push((N.x + 110) / 16, (N.y + 65) / 16));
      }
      for (let P of S) M(...P.map((I) => b[I]));
      let E = new qt();
      (E.setAttribute("position", new Bt(R, 3)),
        E.setAttribute("uv", new Bt(_, 2)),
        E.computeVertexNormals());
      let T = null;
      if (typeof document < "u") {
        let P = document.createElement("canvas");
        P.width = P.height = 512;
        let I = P.getContext("2d");
        ((I.fillStyle = "#ccc5b6"), I.fillRect(0, 0, 512, 512));
        let D = ["#c7c4b8", "#d0c9b9", "#c8c0b2", "#cbc8bc", "#c5bdb0"];
        for (let L = 0; L < 32; L++)
          for (let z = 0; z < 32; z++)
            ((I.fillStyle = D[(L * 17 + z * 13) % D.length]),
              I.fillRect(z * 16 + 0.6, L * 16 + 0.6, 14.8, 14.8));
        ((T = new ye(P)),
          (T.wrapS = T.wrapT = Xe),
          (T.colorSpace = ce),
          (T.anisotropy = 4));
      }
      let C = new Nt(
        E,
        new zt({ map: T, color: T ? "#ffffff" : "#cbc7b9", side: te }),
      );
      ((C.name = "SLC courtyard pavers"), (C.receiveShadow = !0), e.add(C));
    }
    A([
      [-136, -49],
      [-126, -83],
      [-118, -81],
      [-113, -76],
      [-120, -63],
      [-126, -45],
    ]);
    for (let [y, x] of [
      [-131, -63],
      [-130, -58],
      [-128, -53],
      [-126, -48],
      [-124, -70],
      [-121, -74],
    ])
      d(y, x, 0.29, "#313c3e");
    for (let [y, x] of [
      [-86, -106],
      [-91.5, -116],
      [-97, -127],
    ])
      f(y, x, 0.48);
    for (let [y, x] of [
      [-132, -50],
      [-121, -76],
      [-82.5, -92],
    ])
      g(y, x);
    let m = -92.35,
      p = -97.7;
    if (typeof document < "u" && u(m, p, 0.65, 0.65, 0)) {
      let b = function (_, M) {
          ((w.fillStyle = "#c2ab2a"),
            w.fillRect(12, _, 232, M),
            w.save(),
            w.beginPath(),
            w.rect(12, _, 232, M),
            w.clip(),
            (w.strokeStyle = "#303c2d"),
            (w.lineWidth = 2));
          for (let E = -M; E < 400; E += 22)
            for (let T of [-1, 1])
              (w.beginPath(),
                w.moveTo(E, _),
                w.lineTo(E + M * T, _ + M),
                w.stroke());
          w.restore();
        },
        y = t.groundHeight(m, p),
        x = 2.055;
      l(m, y + 1.16, p, 0.63, 2.32, 0.13, "#212b29", x);
      let v = document.createElement("canvas");
      ((v.width = 256), (v.height = 1024));
      let w = v.getContext("2d");
      ((w.fillStyle = "#202720"),
        w.fillRect(0, 0, 256, 1024),
        b(12, 138),
        b(726, 287),
        (w.textAlign = "center"),
        (w.fillStyle = "#ffdc00"),
        (w.font = "bold 72px Arial"),
        w.fillText("PAC", 128, 264),
        (w.fillStyle = "#f2efdc"),
        (w.font = "26px Arial"),
        ["Physical", "Activities", "Complex"].forEach((_, M) =>
          w.fillText(_, 128, 310 + M * 31),
        ),
        (w.fillStyle = "#ffdc00"),
        (w.font = "bold 72px Arial"),
        w.fillText("SLC", 128, 494),
        (w.fillStyle = "#f2efdc"),
        (w.font = "26px Arial"),
        ["Student Life", "Centre"].forEach((_, M) =>
          w.fillText(_, 128, 544 + M * 31),
        ));
      let S = new ye(v);
      S.colorSpace = ce;
      let R = new Nt(new Ie(0.56, 2.28), new zt({ map: S }));
      (R.position.set(
        m + Math.sin(x) * 0.069,
        y + 1.16,
        p + Math.cos(x) * 0.069,
      ),
        (R.rotation.y = x),
        (R.name = "PAC and SLC entrance wayfinding"),
        e.add(R),
        s.push({ x: m, z: p, radius: 0.37 }),
        o.push({ x: m, z: p, radius: 0.37 }));
    }
    return (
      i.finish(e),
      EA(n, t, e, s),
      (e.userData.furniture = o),
      (e.userData.source =
        "University of Waterloo SLC spaces and Science Bonds exterior photographs, regional 2024 aerial"),
      { group: e, obstacles: s }
    );
  }
  var wu = new Map();
  function _A(n) {
    let t = document.createElement("canvas");
    t.width = t.height = 256;
    let e = t.getContext("2d"),
      i = n
        ? [
            "#b6ada1",
            "#cdc1aa",
            "#c5ac91",
            "#d6c9b2",
            "#b89c84",
            "#aea99d",
            "#b1a293",
          ]
        : [
            "#baaea3",
            "#c0b5a9",
            "#b7aca2",
            "#c1b7aa",
            "#bdb1a6",
            "#b7a299",
            "#bbafa5",
          ];
    ((e.fillStyle = n ? "#a79988" : "#a5988f"), e.fillRect(0, 0, 256, 256));
    let s = n ? 4 : 12,
      o = 16,
      r = 256 / s,
      a = 256 / o;
    for (let c = 0; c < o; c++)
      for (let l = -1; l < s; l++) {
        let h = ((l + s) % s) * 5381 + c * 8269,
          u = Math.floor(Math.abs(Math.sin(h + 31)) * 7137) % i.length,
          d = l * r + (c % 2) * r * 0.5,
          f = c * a;
        ((e.fillStyle = i[u]), e.fillRect(d + 1, f + 1, r - 1.6, a - 1.5));
      }
    return t;
  }
  function jp(n, t, e, i, s) {
    if (t.name !== "Two Row Path" || t.surface !== "paving_stones") return;
    let o = t.points[0][1] > 145;
    if (((n.strokeStyle = o ? "#c3b59e" : "#beaea1"), n.stroke(), i < 5))
      return;
    wu.has(o) || wu.set(o, _A(o));
    let r = n.createPattern(wu.get(o), "repeat"),
      a = o ? 3.5 : 2.8,
      c = t.points,
      l = 0;
    for (let h = 1; h < c.length; h++) {
      let [u, d] = c[h - 1],
        [f, g] = c[h],
        A = Math.hypot(f - u, g - d);
      if (!A) continue;
      let m = (f - u) / A,
        p = (g - d) / A,
        y = a / 256,
        x = (u - e[0]) * i,
        v = (d - e[1]) * s;
      (r.setTransform(
        new DOMMatrix([
          m * y * i,
          p * y * s,
          -p * y * i,
          m * y * s,
          x - m * l * i,
          v - p * l * s,
        ]),
      ),
        (n.strokeStyle = r),
        n.beginPath(),
        n.moveTo(x, v),
        n.lineTo((f - e[0]) * i, (g - e[1]) * s),
        n.stroke(),
        (l += A));
    }
  }
  function SA(n) {
    let t = document.createElement("canvas");
    ((t.width = 256), (t.height = 768));
    let e = t.getContext("2d");
    ((e.fillStyle = "#202322"),
      e.fillRect(0, 0, 256, 768),
      (e.fillStyle = "#f1bf24"),
      e.fillRect(14, 15, 228, 137),
      e.save(),
      e.beginPath(),
      e.rect(14, 15, 228, 137),
      e.clip(),
      (e.strokeStyle = "#38332b"),
      (e.lineWidth = 4));
    for (let s = -150; s < 350; s += 35)
      for (let o of [-1, 1])
        (e.beginPath(), e.moveTo(s, 0), e.lineTo(s + o * 156, 156), e.stroke());
    (e.restore(),
      (e.textAlign = "left"),
      (e.fillStyle = "#f5c627"),
      n
        ? ((e.font = "bold 32px Arial"),
          e.fillText("\u25B2 North", 20, 219),
          (e.fillStyle = "#f7f6ef"),
          (e.font = "24px Arial"),
          ["Two Row Path", "Path 1", "Transit Hub", "North Campus"].forEach(
            (s, o) => e.fillText(s, 31, 264 + o * 34),
          ),
          (e.fillStyle = "#f5c627"),
          (e.font = "bold 32px Arial"),
          e.fillText("\u25C0 West", 20, 468),
          (e.fillStyle = "#f7f6ef"),
          (e.font = "24px Arial"),
          ["Path 1 W.", "Ring Rd."].forEach((s, o) =>
            e.fillText(s, 31, 509 + o * 34),
          ))
        : ((e.font = "bold 126px Arial"),
          e.fillText("TR", 25, 305),
          (e.fillStyle = "#f5f4ef"),
          (e.font = "bold 50px Arial"),
          ["Two", "Row", "Path"].forEach((s, o) =>
            e.fillText(s, 30, 410 + o * 59),
          )));
    let i = new ye(t);
    return ((i.colorSpace = ce), (i.anisotropy = 4), new zt({ map: i }));
  }
  function $p(n) {
    let t = new Ft();
    t.name = "Two Row Path wayfinding";
    let e = [],
      i = new zt({ color: "#252b2b" }),
      s = new zt({ color: "#404745" });
    for (let [o, r, a, c] of [
      [15.6, -2.1, 1.11, !1],
      [207.7, 200.4, 0.67, !0],
    ]) {
      if (n.blocked(o, r, 0.4)) continue;
      let l = new Nt(new Zt(0.72, 2.32, 0.17), [s, s, s, s, SA(c), i]);
      (l.position.set(o, n.groundHeight(o, r) + 1.16, r),
        (l.rotation.y = a),
        (l.castShadow = !0),
        (l.receiveShadow = !0),
        t.add(l),
        e.push({ x: o, z: r, radius: 0.37 }));
    }
    return { group: t, obstacles: e };
  }
  function vl(n) {
    return () => (
      (n = (Math.imul(n, 1664525) + 1013904223) >>> 0),
      n / 4294967296
    );
  }
  function t0(n) {
    if (typeof document > "u") return null;
    let t = document.createElement("canvas");
    t.width = t.height = 256;
    let e = t.getContext("2d"),
      i = vl(n ? 941 : 192),
      s = n
        ? ["#356a62", "#447966", "#52836b", "#709578", "#87a985"]
        : ["#54784a", "#65944e", "#78a654", "#90b962", "#a9c771"];
    for (let r = 0; r < 42; r++) {
      let a = i() * Math.PI * 2,
        c = Math.sqrt(i()),
        l = 128 + Math.cos(a) * c * 82,
        h = 133 + Math.sin(a) * c * 71,
        u = n ? 42 : 27;
      for (let d = 0; d < u; d++) {
        let f = i() * Math.PI * 2,
          g = Math.sqrt(i()),
          A = l + Math.cos(f) * g * 33,
          m = h + Math.sin(f) * g * 32,
          p = St.clamp((0.2 * A - 0.65 * m + 117) / 180 + i() * 0.44, 0, 0.999);
        ((e.fillStyle = s[Math.floor(p * s.length)]),
          e.beginPath(),
          e.ellipse(
            A,
            m,
            n ? 2 + i() * 2 : 3 + i() * 5,
            n ? 6 + i() * 6 : 2 + i() * 3.6,
            n ? 0.6 + Math.sin(f) * 0.75 : f,
            0,
            2 * Math.PI,
          ),
          e.fill());
      }
    }
    let o = new ye(t);
    return ((o.colorSpace = ce), o);
  }
  function e0(n, t, e, i) {
    let s = new O().subVectors(t, n),
      o = new ie(i, e, s.length(), 6, 1, !0);
    return (
      o.applyQuaternion(
        new $t().setFromUnitVectors(new O(0, 1, 0), s.normalize()),
      ),
      o.translate((n.x + t.x) / 2, (n.y + t.y) / 2, (n.z + t.z) / 2)
    );
  }
  function TA(n) {
    let t = vl(9891 + n * 749),
      e = [],
      i = [],
      s = [],
      o = [],
      r = n === 2,
      a = r ? 11.3 : n === 0 ? 10 : 8.8,
      c = [],
      l = [];
    e.push(e0(new O(0, 0, 0), new O(0.05, a - 0.4, 0), r ? 0.23 : 0.34, 0.045));
    function h(g, A, m, p, y, x, v) {
      l.push({ x: g, y: A, z: m, width: p, height: y, angle: x });
      let w = new O(Math.cos(x), 0, Math.sin(x)).multiplyScalar(p * 0.5),
        b = new O(-Math.sin(x) * v, y, Math.cos(x) * v).multiplyScalar(0.5),
        S = new O(g, A, m),
        R = [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ],
        _ = 0.8 + 0.22 * (A / a),
        M = new O(g * 0.18, 0.95, m * 0.18).normalize();
      for (let E of [0, 1, 2, 0, 2, 3, 2, 1, 0, 3, 2, 0]) {
        let [T, C] = R[E],
          P = S.clone().addScaledVector(w, T).addScaledVector(b, C);
        (i.push(P.x, P.y, P.z),
          s.push(M.x, M.y, M.z),
          o.push((T + 1) / 2, (C + 1) / 2),
          c.push(_, _, _));
      }
    }
    let u = r ? 5 : 3;
    for (let g = 0; g < u; g++) {
      let A = r ? 2.9 + g * 1.58 : 3.6 + g * 1.52,
        m = r ? 3.05 - g * 0.47 : (n === 0 ? 3.45 : 2.58) - g * 0.31,
        p = r ? 6 : 5;
      for (let y = 0; y < p; y++) {
        let x = (y * 2 * Math.PI) / p + g * 1.83 + t() * 0.43,
          v = m * (0.8 + 0.34 * t()),
          w = new O(
            Math.cos(x) * v,
            A + (r ? -0.27 : 1.7) + t() * 0.48,
            Math.sin(x) * v,
          );
        e.push(e0(new O(0.04, A - 0.55, 0), w, 0.1 + (u - g) * 0.017, 0.035));
        let b = r ? 3.7 - g * 0.42 : 3.7 - g * 0.28,
          S = r ? 1.8 : 3.24;
        (h(w.x * 0.83, w.y + 0.38, w.z * 0.83, b, S, x + 1.4, r ? 2.2 : 1.65),
          h(
            w.x * 0.79,
            w.y + 0.5,
            w.z * 0.79,
            b * 0.9,
            S * 0.9,
            x + 0.15,
            1.25,
          ));
      }
    }
    (h(0, a - 0.45, 0, r ? 1.8 : 3.7, r ? 2.6 : 2.9, 0.3, 1.5),
      h(0.12, a - 0.52, 0, r ? 1.9 : 3.3, r ? 2.7 : 3, 1.8, 0.64));
    let d = new qt();
    (d.setAttribute("position", new Bt(i, 3)),
      d.setAttribute("normal", new Bt(s, 3)),
      d.setAttribute("uv", new Bt(o, 2)),
      d.setAttribute("color", new Bt(c, 3)));
    let f = me(e);
    return (
      e.forEach((g) => g.dispose()),
      { trunk: f, leaves: d, sprites: l, top: a }
    );
  }
  function RA() {
    if (typeof document > "u") return null;
    let n = document.createElement("canvas");
    n.width = n.height = 96;
    let t = n.getContext("2d"),
      e = t.createRadialGradient(48, 48, 2, 48, 48, 46);
    return (
      e.addColorStop(0, "rgba(255,255,255,.88)"),
      e.addColorStop(0.55, "rgba(255,255,255,.54)"),
      e.addColorStop(1, "rgba(255,255,255,0)"),
      (t.fillStyle = e),
      t.fillRect(0, 0, 96, 96),
      new ye(n)
    );
  }
  function CA(n, t) {
    let s = typeof document > "u" ? null : document.createElement("canvas"),
      o = null;
    if (s) {
      ((s.width = 256), (s.height = 300));
      let l = s.getContext("2d"),
        h = s.width / 12;
      ((l.lineCap = "round"),
        (l.strokeStyle = "#796752"),
        (l.lineWidth = 7),
        l.beginPath(),
        l.moveTo(128, 300),
        l.lineTo(129, 300 - (n.top - 1) * h),
        l.stroke());
      let u = [...n.sprites].sort((d, f) => d.z - f.z);
      for (let d of u)
        ((l.lineWidth = 2.7),
          l.beginPath(),
          l.moveTo(128, 300 - (d.y - 1.8) * h),
          l.lineTo(128 + d.x * h, 300 - d.y * h),
          l.stroke());
      for (let d of u) {
        let f = d.width * h,
          g = d.height * h;
        l.drawImage(
          t.image,
          128 + d.x * h - f * 0.5,
          300 - d.y * h - g * 0.5,
          f,
          g,
        );
      }
      ((o = new ye(s)), (o.colorSpace = ce));
    }
    let r = [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5].map((l) =>
        new Ie(12, 14).translate(0, 14 * 0.5, 0).rotateY(l),
      ),
      a = me(r);
    r.forEach((l) => l.dispose());
    let c = a.attributes.normal;
    for (let l = 0; l < c.count; l++) c.setXYZ(l, 0, 1, 0);
    return { mesh: a, texture: o };
  }
  function n0(n, t, e, i) {
    let s = vl(727),
      o = new zt({ color: "#796752" }),
      r = new we(
        new Ie(1, 1).rotateX(-Math.PI / 2),
        new Ce({
          map: RA(),
          color: "#283c32",
          transparent: !0,
          opacity: 0.38,
          depthWrite: !1,
        }),
        n.length,
      ),
      a = [t0(!1), t0(!0)],
      c = new ze(),
      l = new Pt(),
      h = [[], [], []],
      u = [
        ["#d8eab6", "#e4eb98", "#b9dea3", "#c9e4a2"],
        ["#ebdca6", "#ead887", "#d9e8aa", "#c2ddbb"],
        ["#b9d1bd", "#bbd1bc", "#c0cbbc"],
      ];
    const shadeIndices=[];
    (n.forEach(([y, x, v, w, b, S], R) => {
      let _ = w ?? (s() < 0.16 ? 2 : s() < 0.35 ? 1 : 0),
        M = b ? b / (_ === 1 ? 3.5 : 4.2) : v,
        E = t(y, x),
        T = s() * Math.PI * 2,
        C = u[_][Math.floor(s() * u[_].length)];
      (h[_].push({
        x: y,
        y: E,
        z: x,
        size: v,
        breadth: M,
        rotation: T,
        tint: S || C,
      }),
        c.position.set(y, E + 0.14, x),
        c.rotation.set(0, T, 0),
        c.scale.set(7.7 * M, 1, 7.7 * M),
        c.updateMatrix(),
        r.setMatrixAt(R, c.matrix), shadeIndices.push(c.matrix.clone()));
    }),
      e.add(r));
    r.frustumCulled = false;
    r.instanceMatrix.setUsage(pn);
    let d = h.map((y, x) => {
        let v = TA(x),
          w = new we(v.trunk, o, y.length),
          b = new we(
            v.leaves,
            new zt({
              vertexColors: !0,
              map: a[x === 2 ? 1 : 0],
              alphaTest: 0.29,
              alphaToCoverage: !0,
            }),
            y.length,
          );
        ((b.name = [
          "Spreading broadleaf crowns",
          "Small deciduous crowns",
          "Eastern white pine crowns",
        ][x]),
          (w.name = "Tree trunks and boughs"),
          (b.receiveShadow = !0));
        let S = CA(v, a[x === 2 ? 1 : 0]),
          R = new we(
            S.mesh,
            new zt({ map: S.texture, alphaTest: 0.25, alphaToCoverage: !0 }),
            y.length,
          );
        R.name = "Distant tree silhouettes";
        for (let _ of y)
          (c.position.set(_.x, _.y, _.z),
            c.rotation.set(0, _.rotation, 0),
            c.scale.set(_.breadth, _.size, _.breadth),
            c.updateMatrix(),
            (_.matrix = c.matrix.clone()),
            (_.colour = l.clone().set(_.tint).multiplyScalar(x===2 ? .84 : .64)));
        for (let _ of [w, b, R])
          ((_.frustumCulled = !1), _.instanceMatrix.setUsage(pn));
        return (e.add(w, b, R), { wood: w, leaves: b, far: R, items: y });
      }),
      f = 1 / 0,
      g = 1 / 0,
      A = 100;
    function m(y, x) {
      if (!(Math.abs(y - f) < 22 && Math.abs(x - g) < 22)) {
        ((f = y), (g = x));
        let shadeCount=0;
        for(let j=0;j<n.length;j++)
          if ((y-n[j][0])**2+(x-n[j][1])**2 < 295*295) r.setMatrixAt(shadeCount++,shadeIndices[j]);
        r.count=shadeCount;
        r.instanceMatrix.clearUpdateRanges();r.instanceMatrix.addUpdateRange(0,shadeCount*16);
        r.instanceMatrix.needsUpdate=true;
        for (let { wood: v, leaves: w, far: b, items: S } of d) {
          let R = 0,
            _ = 0;
          for (let M of S) {
            let E = (y - M.x) ** 2 + (x - M.z) ** 2;
            E < A * A
              ? (v.setMatrixAt(R, M.matrix),
                w.setMatrixAt(R, M.matrix),
                w.setColorAt(R++, M.colour))
              : E < (A < 110 ? 950*950 : 1480*1480) &&
                (b.setMatrixAt(_, M.matrix), b.setColorAt(_++, M.colour));
          }
          ((v.count = w.count = R), (b.count = _));
          for (let M of [v, w, b])
            (M.instanceMatrix.clearUpdateRanges(),
              M.instanceMatrix.addUpdateRange(0, M.count * 16),
              (M.instanceMatrix.needsUpdate = !0),
              M.instanceColor && (M.instanceColor.needsUpdate = !0));
        }
      }
    }
    function p(y) {
      A = y === "low" ? 82 : 135;
      for (let x of d)
        ((x.wood.castShadow = y !== "low"),
          (x.leaves.castShadow = y === "high"));
      f = 1 / 0;
    }
    return (p(i), m(140, 196), { points: n, setQuality: p, update: m });
  }
  function i0() {
    let t = new Uint8Array(16384),
      e = vl(8265);
    for (let s = 0; s < t.length; s++) t[s] = Math.floor(e() * 256);
    let i = new pi(t, 128, 128, _o);
    return (
      (i.wrapS = i.wrapT = Xe),
      (i.magFilter = Ze),
      (i.minFilter = fn),
      (i.generateMipmaps = !0),
      (i.needsUpdate = !0),
      i
    );
  }
  var Eu = {
    source:
      "https://uwaterloo.ca/earth-sciences-museum/sites/default/files/uploads/documents/fp3654-peter-russel-rock-garden-map-final-final-ua.pdf",
    notes:
      "Approximate local coordinates digitized from the university visitor diagram and fitted to surrounding mapped building edges. The renderer moves specimens away from footways. Individual dimensions and surfaces are authored approximations.",
    rocks: [
      [1, 23.64, -1.15],
      [2, 24.49, 0.72],
      [3, 26, -0.8],
      [4, 30.1, -0.77],
      [5, 29.71, 5.43],
      [6, 28.45, 9.55],
      [7, 30.98, 15.49],
      [8, 32.86, 15.43],
      [9, 32.31, 10.46],
      [10, 32.64, 17.94],
      [11, 35.77, 19.87],
      [12, 35.21, 23.1],
      [13, 37.73, 27.63],
      [14, 38.52, 24.51],
      [15, 39.85, 24.39],
      [16, 42.76, 23.92],
      [17, 41.07, 23.34],
      [18, 39.14, 29.76],
      [19, 40.24, 32.16],
      [20, 42.26, 33.23],
      [21, 44.22, 33.67],
      [22, 46.23, 33.33],
      [23, 48.14, 31.94],
      [24, 49.75, 31.14],
      [25, 52.76, 32.47],
      [26, 54.37, 31.67],
      [27, 56.25, 30.73],
      [28, 51.7, 21.43],
      [29, 57.38, 29.84],
      [30, 57.81, 27.56],
      [31, 59.16, 29.06],
      [32, 56.45, 22.23],
      [33, 57.56, 24.62],
      [34, 59.93, 24.31],
      [35, 61.41, 29.03],
      [36, 63.86, 24.32],
      [37, 68.95, 24.41],
      [38, 68.08, 22.66],
      [39, 69.79, 21.91],
      [40, 71.5, 19.21],
      [41, 63.89, 14.26],
      [42, 59.27, 18.09],
      [43, 59.77, 14.03],
      [44, 56.18, 12.76],
      [45, 56.23, 16.88],
      [46, 55.7, 11.8],
      [47, 54.02, 10.01],
      [48, 52.01, 8.94],
      [49, 42.94, 7.35],
      [50, 41.57, 10.54],
      [51, 41.51, 5.88],
      [52, 36.29, 11.64],
      [53, 36.92, 7.84],
      [54, 36.24, 2.28],
      [55, 57.85, 0.57],
      [56, 48.22, -3.03],
      [57, 57.77, -3.97],
      [58, 59.29, -10.18],
      [59, 60.71, -16.24],
      [60, 44.54, -14.08],
      [61, 42.32, -16.79],
      [62, 44.14, -22.06],
      [63, 26.58, -17.46],
      [64, 30.81, -11.06],
      [65, 31.71, -8.56],
      [66, 33.92, -8.13],
      [67, 35.92, -7.27],
      [68, 39.83, -6.06],
      [69, 51.83, -24.81],
      [70, 65.36, -5.68],
      [71, 63.5, -5.41],
      [72, 37.71, -20.28],
      [73, 47.32, -26.16],
      [74, 32.77, -17.6],
      [75, 32.67, -19.73],
      [76, 49.53, -21.37],
      [77, 36.59, -22.35],
      [78, 34.59, -20.25],
      [79, 42.71, -11.64],
      [80, 42.97, -13.74],
      [81, 54.11, 15.43],
      [82, 49.45, 13.06],
      [83, 52.04, 17.22],
      [84, 33.89, 9.46],
      [85, 50.09, -1.56],
    ],
  };
  function IA(n, t, e) {
    let i = !1;
    for (let s = 0, o = e.length - 1; s < e.length; o = s++) {
      let r = e[s],
        a = e[o];
      r[1] > t != a[1] > t &&
        n < ((a[0] - r[0]) * (t - r[1])) / (a[1] - r[1]) + r[0] &&
        (i = !i);
    }
    return i;
  }
  function DA(n, t, e, i) {
    let s = i[0] - e[0],
      o = i[1] - e[1],
      r = St.clamp(
        ((n - e[0]) * s + (t - e[1]) * o) / (s * s + o * o || 1),
        0,
        1,
      );
    return Math.hypot(n - e[0] - s * r, t - e[1] - o * r);
  }
  function s0(n) {
    let t = n;
    return () => (
      (t = Math.imul(t, 1664525) + 1013904223),
      (t >>> 0) / 4294967296
    );
  }
  function BA() {
    if (typeof document > "u") return null;
    let n = document.createElement("canvas");
    ((n.width = 128), (n.height = 128));
    let t = n.getContext("2d"),
      e = s0(2409);
    ((t.fillStyle = "#bfc0bb"), t.fillRect(0, 0, 128, 128));
    for (let s = 0; s < 4200; s++)
      ((t.fillStyle = s % 3 ? "#a0a39d" : "#e9e7df"),
        (t.globalAlpha = 0.15 + e() * 0.2),
        t.fillRect(e() * 128, e() * 128, 0.5 + e() * 1.4, 0.5 + e() * 1.4));
    let i = new ye(n);
    return ((i.colorSpace = ce), (i.wrapS = i.wrapT = Xe), i);
  }
  function LA() {
    if (typeof document > "u") return null;
    let n = document.createElement("canvas");
    ((n.width = 1024), (n.height = 256));
    let t = n.getContext("2d");
    ((t.fillStyle = "#47352a"),
      t.fillRect(0, 0, 1024, 256),
      (t.strokeStyle = "#b5a17d"),
      (t.lineWidth = 5),
      t.strokeRect(12, 12, 1e3, 232),
      (t.textAlign = "center"),
      (t.textBaseline = "middle"),
      (t.fillStyle = "#f1e7ca"),
      (t.font = "600 68px 'Segoe UI',Arial,sans-serif"),
      t.fillText("PETER RUSSELL", 512, 87),
      (t.font = "600 60px 'Segoe UI',Arial,sans-serif"),
      t.fillText("ROCK GARDEN", 512, 172));
    let e = new ye(n);
    return ((e.colorSpace = ce), e);
  }
  function HA() {
    if (typeof document > "u") return null;
    let n = document.createElement("canvas");
    ((n.width = 1024), (n.height = 384));
    let t = n.getContext("2d");
    ((t.fillStyle = "#2f4648"),
      t.fillRect(0, 0, 1024, 384),
      (t.textAlign = "center"),
      (t.textBaseline = "middle"),
      (t.font = "600 29px 'Segoe UI',Arial,sans-serif"),
      (t.fillStyle = "#e4e8d9"));
    for (let i = 1; i <= 85; i++)
      t.fillText(
        String(i),
        ((i - 1) % 16) * 64 + 32,
        Math.floor((i - 1) / 16) * 64 + 32,
      );
    let e = new ye(n);
    return ((e.colorSpace = ce), e);
  }
  function Al(n, t) {
    let e = [],
      i = new Pt();
    function s(r, a) {
      let c = r.index ? r.toNonIndexed() : r;
      (c !== r && r.dispose(), i.set(a));
      let l = new Float32Array(c.attributes.position.count * 3);
      for (let h = 0; h < c.attributes.position.count; h++) i.toArray(l, h * 3);
      return (
        c.setAttribute("color", new ne(l, 3)),
        c.attributes.uv ||
          c.setAttribute(
            "uv",
            new Bt(new Float32Array(c.attributes.position.count * 2), 2),
          ),
        e.push(c),
        c
      );
    }
    function o(r) {
      if (!e.length) return;
      let a = me(e, !1);
      e.forEach((l) => l.dispose());
      let c = new Nt(a, n);
      ((c.name = t), (c.castShadow = !0), (c.receiveShadow = !0), r.add(c));
    }
    return { add: s, finish: o };
  }
  function o0(n, t) {
    let e = new Ft();
    e.name = "Peter Russell Rock Garden";
    let i = n.areas.find((P) => P.name === "Peter Russell Rock Garden");
    if (!i) return { group: e, obstacles: [], trees: [] };
    let s = n.paths.filter((P) =>
        P.points.some(([I, D]) => I > -5 && I < 100 && D > -55 && D < 70),
      ),
      o = (P, I) => {
        let D = 1 / 0;
        for (let L of s)
          for (let z = 1; z < L.points.length; z++)
            D = Math.min(
              D,
              DA(P, I, L.points[z - 1], L.points[z]) - (L.width || 2.4) / 2,
            );
        return D;
      },
      r = [],
      a = [],
      c = [],
      l = s0(1982),
      h = new zt({ vertexColors: !0, map: BA() }),
      u = new zt({ vertexColors: !0 }),
      d = Al(h, "Numbered geological specimens"),
      f = Al(u, "Timber pergola, specimen plaques and garden beds"),
      g = Al(u, "Climbing vines over the garden pergola"),
      A = Al(
        new zt({ map: HA(), vertexColors: !0, side: te }),
        "Specimen numbers from the garden map",
      ),
      m = (P, I, D, L, z, N, Z, Y = 0) =>
        f.add(new Zt(L, z, N).rotateY(Y).translate(P, I, D), Z),
      p = [
        "#696c67",
        "#8b8173",
        "#b7b2a1",
        "#bc8f7b",
        "#52686a",
        "#c9c1ad",
        "#77776d",
        "#a08f91",
      ],
      y = (P, I, D) =>
        IA(P, I, i.ring) &&
        !t.blocked(P, I, D + 0.25) &&
        o(P, I) > D + 0.65 &&
        !a.some((L) => Math.hypot(L.x - P, L.z - I) < L.radius + D + 0.25) &&
        !c.some((L) => Math.hypot(L[0] - P, L[1] - I) < D + 1.15);
    function x(P, I, D) {
      if (y(P, I, D)) return [P, I];
      for (let L = 0.65; L <= 3.9; L += 0.65)
        for (let z = 0; z < 12; z++) {
          let N = (z * Math.PI) / 6,
            Z = P + Math.sin(N) * L,
            Y = I + Math.cos(N) * L;
          if (y(Z, Y, D)) return [Z, Y];
        }
      return null;
    }
    for (let [P, I] of [
      [150, 364],
      [224, 434],
      [330, 310],
      [295, 241],
      [383, 254],
      [498, 258],
      [552, 319],
      [620, 363],
      [595, 430],
      [546, 402],
      [472, 439],
      [426, 459],
      [447, 504],
      [339, 458],
      [272, 479],
      [140, 499],
      [173, 764],
      [440, 784],
      [603, 653],
    ]) {
      let D = 17 + ((P - 80) * 53) / 680,
        L = -7 + ((I - 205) * 68) / 696,
        z = x(0.895 * D + 0.446 * L, -0.446 * D + 0.895 * L, 0.6);
      z &&
        !c.some((N) => Math.hypot(N[0] - z[0], N[1] - z[1]) < 3.4) &&
        c.push([z[0], z[1], 0.82, 0, 3.2]);
    }
    for (let [P, I, D] of Eu.rocks) {
      let L = [11, 41, 49, 55, 59, 71, 81].includes(P),
        z = L ? 1.4 + l() * 0.45 : 0.65 + l() * 0.55,
        N = z * (0.62 + l() * 0.4),
        Z = 0.45 + l() * 0.75;
      L && (Z = 1.2 + l() * 0.7);
      let Y = Math.max(z, N) * 0.62,
        nt = x(I, D, Y);
      if (!nt) continue;
      let [rt, st] = nt,
        lt = t.groundHeight(rt, st),
        K = l() * Math.PI * 2,
        G = [57, 58, 75].includes(P)
          ? "#596462"
          : P === 76
            ? "#9a7560"
            : P === 46
              ? "#d6b1b3"
              : P === 51
                ? "#89789e"
                : P === 65
                  ? "#56746b"
                  : p[P % p.length],
        q = [57, 58, 75, 76].includes(P)
          ? new ie(0.8, 0.9, 2, 6, 2)
          : new Ji(1, 2),
        J = q.attributes.position;
      for (let Rt = 0; Rt < J.count; Rt++) {
        let V = J.getX(Rt),
          U = J.getY(Rt),
          ft = J.getZ(Rt),
          bt = 1 + 0.11 * Math.sin(V * 8.9 + P) * Math.cos(ft * 10.7 + U * 4.3);
        J.setXYZ(Rt, V * bt, U * bt, ft * bt);
      }
      (q.scale(z * 0.6, Z * 0.67, N * 0.6).rotateY(K),
        q.computeBoundingBox(),
        q.translate(rt, lt - q.boundingBox.min.y - 0.1, st),
        q.computeVertexNormals());
      let B = d.add(q, G),
        k = B.attributes.color,
        X = new Pt(G);
      for (let Rt = 0; Rt < B.attributes.position.count; Rt++) {
        let V = B.attributes.position.getY(Rt),
          U = B.attributes.position.getX(Rt),
          ft = B.attributes.position.getZ(Rt),
          bt = Math.sin(V * 11 + U * 0.7 + ft * 0.4 + P) > 0.76,
          Dt = 0.84 + 0.2 * (0.5 + 0.5 * Math.sin(U * 29.7 + ft * 37 + V * 13)),
          Et = X.clone().multiplyScalar(Dt);
        (bt &&
          [10, 11, 20, 21, 28, 42, 44, 49, 50, 71, 81].includes(P) &&
          Et.lerp(new Pt("#e3ded0"), 0.36),
          Et.toArray(k.array, Rt * 3));
      }
      f.add(
        new ie(Y + 0.2, Y + 0.24, 0.035, 12).translate(rt, lt + 0.025, st),
        "#a7a38f",
      );
      let H = s
          .flatMap((Rt) => Rt.points)
          .sort(
            (Rt, V) =>
              Math.hypot(Rt[0] - rt, Rt[1] - st) -
              Math.hypot(V[0] - rt, V[1] - st),
          )[0],
        et = Math.atan2(H[0] - rt, H[1] - st),
        at = rt + Math.sin(et) * (Y + 0.12),
        dt = st + Math.cos(et) * (Y + 0.12);
      m(at, lt + 0.22, dt, 0.035, 0.38, 0.035, "#4f554e");
      let gt = new Zt(0.26, 0.02, 0.19)
        .rotateX(-0.42)
        .rotateY(et)
        .translate(at, lt + 0.42, dt);
      f.add(gt, "#324c4e");
      let wt = new Ie(0.22, 0.14),
        vt = wt.attributes.uv,
        ht = (P - 1) % 16,
        Gt = Math.floor((P - 1) / 16);
      for (let Rt = 0; Rt < vt.count; Rt++)
        vt.setXY(Rt, (ht + vt.getX(Rt)) / 16, 1 - (Gt + 1 - vt.getY(Rt)) / 6);
      (wt
        .rotateX(-Math.PI / 2 - 0.42)
        .rotateY(et)
        .translate(at, lt + 0.435, dt),
        A.add(wt, "#ffffff"),
        a.push({ id: P, x: rt, z: st, radius: Y }),
        r.push({ x: rt, z: st, radius: Y }));
    }
    for (let [P, I] of [
      [236, 574],
      [309, 267],
      [539, 331],
      [266, 879],
      [644, 510],
    ]) {
      let D = 17 + ((P - 80) * 53) / 680,
        L = -7 + ((I - 205) * 68) / 696,
        z = x(0.895 * D + 0.446 * L, -0.446 * D + 0.895 * L, 0.9);
      if (!z) continue;
      let [N, Z] = z,
        Y = t.groundHeight(N, Z),
        nt = -0.46;
      for (let rt = 0; rt < 4; rt++)
        m(
          N + Math.sin(nt) * (rt - 1.5) * 0.14,
          Y + 0.47,
          Z + Math.cos(nt) * (rt - 1.5) * 0.14,
          1.8,
          0.075,
          0.11,
          "#9c7952",
          nt,
        );
      for (let rt of [-1, 1])
        m(
          N + Math.cos(nt) * rt * 0.62,
          Y + 0.22,
          Z - Math.sin(nt) * rt * 0.62,
          0.09,
          0.45,
          0.46,
          "#48524a",
          nt,
        );
      r.push({ x: N, z: Z, radius: 1 });
    }
    let v = [42.24, 20.11],
      w = [47.02, -5.64],
      b = w[0] - v[0],
      S = w[1] - v[1],
      R = Math.hypot(b, S),
      _ = -S / R,
      M = b / R,
      E = -Math.atan2(S, b),
      T = Math.max(t.groundHeight(...v), t.groundHeight(...w)) + 3.05;
    for (let P of [-1, 1]) {
      let I = (v[0] + w[0]) / 2 + _ * P * 1.8,
        D = (v[1] + w[1]) / 2 + M * P * 1.8;
      m(I, T, D, R + 0.6, 0.22, 0.2, "#72563d", E);
      for (let L = 0; L < 6; L++) {
        let z = L / 5,
          N = v[0] + b * z + _ * P * 1.8,
          Z = v[1] + S * z + M * P * 1.8,
          Y = t.groundHeight(N, Z);
        if (o(N, Z) > 0.36 && !t.blocked(N, Z, 0.15)) {
          (m(N, (T + Y) / 2, Z, 0.19, T - Y, 0.19, "#826345"),
            r.push({ x: N, z: Z, radius: 0.18 }));
          for (let nt of [-1, 1]) {
            let rt = new Zt(0.12, 1.1, 0.12)
              .rotateZ(nt * 0.67)
              .rotateY(E + Math.PI / 2)
              .translate(
                N + (b / R) * nt * 0.27,
                T - 0.43,
                Z + (S / R) * nt * 0.27,
              );
            f.add(rt, "#8d6f4e");
          }
        }
      }
    }
    for (let P = 0; P < 31; P++) {
      let I = P / 30,
        D = v[0] + b * I,
        L = v[1] + S * I;
      if (
        (m(D, T + 0.17, L, 4.25, 0.14, 0.16, "#9a7952", E + Math.PI / 2),
        P % 2 === 0)
      )
        for (let z of [-1, 1]) {
          let N = D + _ * z * (1.1 + l() * 0.6),
            Z = L + M * z * (1.1 + l() * 0.6);
          (g.add(
            new Ji(0.55 + l() * 0.4, 1)
              .scale(1, 0.28, 0.75)
              .translate(N, T + 0.29, Z),
            P % 3 ? "#63824c" : "#7a9255",
          ),
            P % 4 === 0 &&
              g.add(
                new Er(0.1, 0.55 + l() * 0.23, 5).translate(N, T - 0.24, Z),
                "#ab9cb5",
              ));
        }
    }
    let C = LA();
    if (C) {
      let P = new Nt(new Ie(3.45, 0.86), new zt({ map: C, side: te }));
      (P.position.set(v[0] - 0.14, T + 0.05, v[1] + 0.19),
        (P.rotation.y = Math.atan2(-b, -S)),
        (P.name = "Peter Russell Rock Garden entrance sign"),
        e.add(P));
    }
    return (
      d.finish(e),
      f.finish(e),
      g.finish(e),
      A.finish(e),
      (e.userData.specimens = a),
      (e.userData.source = Eu.source),
      (e.userData.trees = c),
      { group: e, obstacles: r, trees: c }
    );
  }
  var UA = [
    ["DP", "Dana Porter Library"],
    ["MC", "Mathematics & Computer"],
    ["E7", "Engineering 7"],
    ["CMH", "Claudette Millar Hall"],
  ];
  function _u(n) {
    let t = n.ring;
    return [0, 1].map(
      (e) =>
        (Math.min(...t.map((i) => i[e])) + Math.max(...t.map((i) => i[e]))) / 2,
    );
  }
  function r0(n) {
    return UA.map(([t, e]) => {
      let i = n.buildings.find((r) => r.id === n.landmarks[t]),
        [s, o] = _u(i);
      return { code: t, name: e, x: s, z: o, building: i };
    });
  }
  function os(n, t, e) {
    let i = 1 / 0;
    for (let s = 0, o = e.length - 1; s < e.length; o = s++) {
      let r = e[o],
        a = e[s],
        c = a[0] - r[0],
        l = a[1] - r[1],
        h = Math.max(
          0,
          Math.min(1, ((n - r[0]) * c + (t - r[1]) * l) / (c * c + l * l || 1)),
        );
      i = Math.min(i, Math.hypot(n - r[0] - h * c, t - r[1] - h * l));
    }
    return i;
  }
  function zA(n, t, e, i, s) {
    let [o, r] = s,
      a = Math.hypot(o - n, r - t);
    for (let c = 2; c < a; c += 2) {
      let l = n + ((o - n) * c) / a,
        h = t + ((r - t) * c) / a;
      if (os(l, h, e.ring) < 3) return !0;
      if (i.blocked(l, h, 0.25)) return !1;
    }
    return !0;
  }
  function a0(n, t, e, i, s, o, r = _u(n)) {
    let [a, c] = r,
      l = null,
      h = 1 / 0;
    for (let u of e.paths) {
      if (
        ![
          "steps",
          "path",
          "pedestrian",
          "footway",
          "cycleway",
          "service",
        ].includes(u.type)
      )
        continue;
      let d = u.tags || {};
      if (!(d.foot === "no" || (d.access === "no" && d.foot !== "yes")))
        for (let f = 1; f < u.points.length; f++) {
          let g = u.points[f - 1],
            A = u.points[f];
          if (
            Math.min(g[0], A[0]) > a + 180 ||
            Math.max(g[0], A[0]) < a - 180 ||
            Math.min(g[1], A[1]) > c + 180 ||
            Math.max(g[1], A[1]) < c - 180
          )
            continue;
          let m = A[0] - g[0],
            p = A[1] - g[1],
            y = Math.max(
              0,
              Math.min(
                1,
                ((i[0] - g[0]) * m + (i[1] - g[1]) * p) / (m * m + p * p || 1),
              ),
            ),
            x = g[0] + m * y,
            v = g[1] + p * y,
            w = os(x, v, n.ring);
          if (w < 5 || w > o) continue;
          let b = Math.abs(w - s) * 0.7 + Math.hypot(x - i[0], v - i[1]);
          if (
            b >= h ||
            t.blocked(x, v, 0.8) ||
            (t.isWater(x, v) && !t.hasBridge?.(x, v)) ||
            !zA(x, v, n, t, r)
          )
            continue;
          let S = Math.atan2(a - x, c - v);
          t.blocked(x - Math.sin(S) * 6, v - Math.cos(S) * 6, 0.35) ||
            ((h = b), (l = [x, v]));
        }
    }
    return (
      l || (l = t.findOpenPoint(...i, 160)),
      { x: l[0], z: l[1], yaw: Math.atan2(a - l[0], c - l[1]) }
    );
  }
  function Hi(n, t, e) {
    if (n.short === "DC") return np();
    if (n.short === "NRB") return Mp;
    if (n.short === "SJ2") {
      let [c, l] = t.findOpenPoint(-180.6, 181.71, 10);
      return { x: c, z: l, yaw: Math.atan2(-152.75 - c, 184.43 - l) };
    }
    if (n.short === "M4") {
      let [c, , l] = Wn(82.5, -76.1),
        [h, , u] = Wn(99, -111),
        [d, f] = t.findOpenPoint(c, l, 12);
      return { x: d, z: f, yaw: Math.atan2(h - d, u - f) };
    }
    if (n.short === "RCH" || n.short === "SCH") {
      let c = t.stairs?.view(n.short);
      if (c) return c;
    }
    if (n.short === "SLC") {
      let [c, l] = t.findOpenPoint(-61.92, -29.62, 10);
      return { x: c, z: l, yaw: Math.atan2(-89 - c, -44 - l) };
    }
    let [i, s] = _u(n),
      o = {
        DP: { target: [194, 233], distance: 26, max: 65 },
        MC: { target: [40, 20], distance: 42, max: 80 },
        E7: { target: [328, -241], distance: 35, max: 70 },
        CMH: { target: [610, 195], distance: 44, max: 80 },
        DC: { target: [188, -55], focus: [189, -79], distance: 7, max: 38 },
      },
      r = Object.keys(e.landmarks).find((c) => e.landmarks[c] === n.id),
      a = o[r || n.short] || { target: [i, s + 30], distance: 20, max: 65 };
    return a0(n, t, e, a.target, a.distance, a.max, a.focus);
  }
  function c0(n, t, e) {
    let i =
      e.find((s) => s.code === "DP")?.building ||
      n.buildings.find((s) => s.id === n.landmarks.DP);
    return a0(i, t, n, [207, 251], 44, 85);
  }
  var l0 = 370204260,
    h0 = 43250628;
  function u0(n) {
    let e =
      n.reduce((i, s, o) => {
        let r = n[(o + 1) % n.length];
        return i + s[0] * r[1] - r[0] * s[1];
      }, 0) > 0
        ? 1
        : -1;
    return n
      .map((i, s) => {
        let o = n[(s + 1) % n.length],
          r = Math.hypot(o[0] - i[0], o[1] - i[1]),
          a = (o[0] - i[0]) / r,
          c = (o[1] - i[1]) / r,
          l = c * e,
          h = -a * e;
        return {
          a: i,
          b: o,
          length: r,
          nx: l,
          nz: h,
          point: (u, d, f = 0.2) => [
            i[0] + a * u + l * f,
            d,
            i[1] + c * u + h * f,
          ],
        };
      })
      .filter((i) => i.length > 1.8);
  }
  function NA(n, t, e) {
    if (typeof document > "u") return null;
    let i = document.createElement("canvas");
    ((i.width = 256), (i.height = 640));
    let s = i.getContext("2d");
    ((s.fillStyle = "#131b1b"),
      s.fillRect(0, 0, 256, 640),
      (s.fillStyle = "#ffd400"),
      s.fillRect(0, 0, 256, 126),
      (s.strokeStyle = "#131b1b"),
      (s.lineWidth = 3));
    for (let a = 0; a < 5; a++)
      for (let c = -1; c < 9; c++) {
        let l = c * 38 + (a % 2) * 19,
          h = a * 29;
        (s.beginPath(),
          s.moveTo(l, h),
          s.lineTo(l + 38, h),
          s.lineTo(l + 19, h + 29),
          s.closePath(),
          s.stroke());
      }
    ((s.textAlign = "center"),
      (s.fillStyle = "#ffd400"),
      (s.font = "700 94px Arial"),
      s.fillText("B2", 128, 283),
      (s.fillStyle = "#f1f2ea"),
      (s.font = "500 24px Arial"),
      s.fillText("Biology 2", 128, 350));
    let o = new ye(i);
    o.colorSpace = ce;
    let r = new Nt(new Ie(0.95, 2.38), new zt({ map: o, side: te }));
    return (
      r.position.fromArray(n.point(t, e + 2.1, 0.34)),
      (r.rotation.y = Math.atan2(n.nx, n.nz)),
      (r.name = "Biology 2 entrance identification"),
      r
    );
  }
  function d0(n) {
    let t = new Ft();
    t.name = "Science Quad building detail";
    let e = [],
      i = [],
      s = new Pt();
    function o(r, a, c, l, h, u, d = 0.2) {
      if (h <= l || c <= a) return;
      let f = r.point(a, l, d),
        g = r.point(c, l, d),
        A = r.point(c, h, d),
        m = r.point(a, h, d);
      (e.push(...f, ...g, ...A, ...f, ...A, ...m), s.set(u));
      for (let p = 0; p < 6; p++) i.push(s.r, s.g, s.b);
    }
    for (let r of n.buildings) {
      let a = r.styleParent || r;
      if (r.skipRendering || ![l0, h0].includes(a.id)) continue;
      let c = r.renderHeight ?? r.height,
        l = r.renderBottom ?? r.minHeight ?? 0;
      if (c <= l + 0.05) continue;
      let h = r.pad || 0;
      for (let u of u0(r.ring)) {
        let d = [(u.a[0] + u.b[0]) / 2, (u.a[1] + u.b[1]) / 2];
        if (!(r.voids || []).some((f) => os(...d, f) < 0.4))
          if (a.id === l0) {
            let f =
              r.id === 1027437252 && u.a[0] > 54 && u.a[1] > 120 && u.b[0] < 66;
            if (
              (o(u, 0, u.length, h + l, h + c, f ? "#b09674" : "#c4cecf"), f)
            ) {
              for (let m = Math.max(l, 0.35); m < c; m += 0.35)
                o(u, 0, u.length, h + m, h + m + 0.018, "#c8b99c", 0.215);
              continue;
            }
            let g = Math.max(1, Math.round(u.length / 1.18)),
              A = u.length / g;
            for (let m = 0; m < 5; m++) {
              let p = Math.max(l, m * 3.75 + 0.9),
                y = Math.min(c - 0.2, m * 3.75 + 2.6);
              if (!(y <= p)) {
                o(u, 0, u.length, h + p, h + y, "#376276", 0.24);
                for (let x = 0; x < g; x++) {
                  let v = x * A + 0.06,
                    w = (x + 1) * A - 0.06,
                    b = (x + m * 3) % 7 === 0 ? "#91b3c1" : "#6d98aa";
                  (o(u, v, w, h + p + 0.04, h + y - 0.06, b, 0.255),
                    (x + m) % 6 === 1 &&
                      o(u, v, w, h + y - 0.45, h + y - 0.06, "#c7d3cd", 0.26),
                    o(u, x * A, x * A + 0.035, h + l, h + c, "#e4e9e4", 0.28));
                }
                o(u, 0, u.length, h + p - 0.09, h + p, "#e1e6e2", 0.28);
              }
            }
            o(u, 0, u.length, h + c - 0.22, h + c, "#68777e", 0.29);
          } else {
            o(u, 0, u.length, h + l, h + c, "#ae9877");
            let f = Math.max(1, Math.round(u.length / 3));
            for (let g = 0; g < f; g++) {
              let A = ((g + 0.5) * u.length) / f;
              for (let m = 0; m < 3; m++) {
                let p = Math.max(l, m * 3.65 + 0.22),
                  y = Math.min(c - 0.15, m * 3.65 + 3.55);
                if (y <= p) continue;
                o(u, A - 0.73, A + 0.73, h + p, h + y, "#c8c4ae", 0.24);
                let x = Math.max(p + 0.13, m * 3.65 + 1.18),
                  v = y - 0.15;
                for (let w of [-1, 1]) {
                  let b = A + w * 0.34 - 0.24,
                    S = b + 0.48;
                  (o(u, b, S, h + x, h + v, "#6e929e", 0.27),
                    o(u, b, S, h + x + 0.65, h + x + 0.72, "#e5e4d5", 0.29));
                }
              }
            }
          }
      }
      if (a.id === h0 && !r.part) {
        let u = u0(r.ring).find((d) => d.length > 55 && d.nx < 0 && d.nz < 0);
        if (u) {
          let d = NA(u, u.length - 3.1, h);
          d && t.add(d);
        }
      }
    }
    if (e.length) {
      let r = new qt();
      (r.setAttribute("position", new Bt(e, 3)),
        r.setAttribute("color", new Bt(i, 3)),
        r.computeVertexNormals());
      let a = new Nt(r, new zt({ vertexColors: !0, side: te }));
      ((a.name = "STC silver glazing and Biology 2 precast bays"),
        (a.castShadow = !0),
        (a.receiveShadow = !0),
        t.add(a));
    }
    return t;
  }
  var FA = "r8765264-0",
    f0 = 182091547,
    p0 = 51125806,
    m0 = [0.895, -0.446],
    g0 = [0.446, 0.895];
  function x0(n, t, e) {
    return [n * m0[0] + t * g0[0], e, n * m0[1] + t * g0[1]];
  }
  var bl = [
    [104, -106.8],
    [166.6, -106.8],
    [166.6, -93.5],
    [104, -93.5],
  ].map(([n, t]) => {
    let [e, , i] = x0(n, t, 0);
    return [e, i];
  });
  function Su(n) {
    let t = [],
      e = new Pt();
    function i(a, c) {
      let l = a.index ? a.toNonIndexed() : a;
      (l !== a && a.dispose(), l.deleteAttribute("uv"));
      let h = l.getAttribute("position").count;
      e.set(c);
      let u = new Float32Array(h * 3);
      for (let d = 0; d < h; d++) e.toArray(u, d * 3);
      (l.setAttribute("color", new ne(u, 3)), t.push(l));
    }
    function s(a, c, l, h, u) {
      let d = new qt();
      (d.setAttribute(
        "position",
        new Bt([...a, ...c, ...l, ...a, ...l, ...h], 3),
      ),
        d.computeVertexNormals(),
        i(d, u));
    }
    function o(a, c, l, h) {
      let u = new O(...a),
        d = new O(...c),
        f = d.clone().sub(u),
        g = new ie(l, l, f.length(), 5);
      (g.applyQuaternion(
        new $t().setFromUnitVectors(new O(0, 1, 0), f.normalize()),
      ),
        g.translate(...u.add(d).multiplyScalar(0.5).toArray()),
        i(g, h));
    }
    function r() {
      let a = new Ft();
      if (((a.name = n), !t.length)) return a;
      let c = me(t, !1);
      t.forEach((h) => h.dispose());
      let l = new Nt(c, new zt({ vertexColors: !0, side: te }));
      return ((l.castShadow = !0), (l.receiveShadow = !0), a.add(l), a);
    }
    return { add: i, quad: s, bar: o, finish: r };
  }
  function OA(n, t) {
    let e = Su("Davis Centre curved glass atrium"),
      i = n.pad ?? t(150, -110),
      s = (f, g, A) => x0(f, g, i + A),
      o = ip(e, n);
    sp(e, n);
    let r = 104,
      a = 166.6,
      c = -93.5,
      l = -106.8,
      h = 4.5,
      u = 13.6;
    (e.quad(s(r, c, h), s(a, c, h), s(a, l, h), s(r, l, h), "#7b827e"),
      e.quad(s(r, l, u), s(a, l, u), s(a, c, u), s(r, c, u), "#7b817c"));
    for (let f of [c + 0.04, l - 0.04])
      for (let g = r + 3; g < a; g += 11.7)
        (e.bar(s(g, f, 0), s(g, f, u + 0.5), 0.27, "#bb353b"),
          e.bar(s(g, f, 0.06), s(g, f, 0.47), 0.42, "#999990"),
          f === c + 0.04 &&
            (e.quad(
              s(g - 0.17, l, 4.03),
              s(g - 0.17, c, 4.03),
              s(g - 0.17, c, 4.55),
              s(g - 0.17, l, 4.55),
              "#b93b42",
            ),
            e.quad(
              s(g + 0.17, c, 4.03),
              s(g + 0.17, l, 4.03),
              s(g + 0.17, l, 4.55),
              s(g + 0.17, c, 4.55),
              "#ad363d",
            ),
            e.quad(
              s(g - 0.17, l, 4.03),
              s(g + 0.17, l, 4.03),
              s(g + 0.17, c, 4.03),
              s(g - 0.17, c, 4.03),
              "#963236",
            )),
          e.bar(s(g, f, 4.5), s(g + 2.8, f, 7.1), 0.09, "#ba3f36"));
    let d = e.finish();
    return (d.add(o, jf(n,t)), d);
  }
  function Ml(n, t) {
    let e = n.ring,
      i = 0;
    for (let s = 0; s < e.length; s++) {
      let o = e[s],
        r = e[(s + 1) % e.length];
      i += o[0] * r[1] - r[0] * o[1];
    }
    for (let s = 0; s < e.length; s++) {
      let o = e[s],
        r = e[(s + 1) % e.length],
        a = Math.hypot(r[0] - o[0], r[1] - o[1]);
      if (a < 8) continue;
      let c = (r[0] - o[0]) / a,
        l = (r[1] - o[1]) / a,
        h = l * (i > 0 ? 1 : -1),
        u = -c * (i > 0 ? 1 : -1);
      t({
        length: a,
        a: o,
        b: r,
        normal: [h, u],
        point: (d, f, g = 0.14) => [
          o[0] + c * d + h * g,
          f,
          o[1] + l * d + u * g,
        ],
      });
    }
  }
  function kA(n, t) {
    let e = Su("Quantum-Nano silver hexagon screen"),
      i = n.pad ?? t(-20, 30);
    return (
      Ml(n, ({ length: s, point: o }) => {
        if (s < 24) return;
        let r = Math.max(2, Math.floor(s / 8.8)),
          a = s / r;
        for (let c = 0; c < 4; c++)
          for (let l = 0; l < r; l++) {
            let h = (l + 0.5) * a,
              u = i + 8 + c * 4.7,
              d = a * 0.47,
              f = [];
            for (let g = 0; g < 6; g++) {
              let A = (g * Math.PI) / 3;
              f.push(o(h + Math.cos(A) * d, u + Math.sin(A) * 2.65, 0.46));
            }
            for (let g = 0; g < 6; g++)
              e.bar(f[g], f[(g + 1) % 6], 0.11, "#e3e8e6");
            for (let g of f) {
              let A = new Qe(0.21, 5, 4);
              (A.translate(...g), e.add(A, "#f1ede3"));
            }
          }
      }),
      e.finish()
    );
  }
  function GA(n, t, e) {
    let i = Su("Engineering 5 west frit wall and student-design display"),
      s = n.pad ?? t(320, -150),
      o = n.height || 22.4,
      r = [];
    Ml(n, (w) => r.push(w));
    let a = 4.2,
      c = 10,
      l = (o - 0.22 - a) / c,
      h = [
        ["#98b2bf", "#bdd0d9", "#dce7eb", "#bacfd9"],
        ["#91adbc", "#b8cdd8", "#d8e5eb", "#b3cad6"],
        ["#91a9b9", "#b4c9d6", "#d7e4e9", "#aec6d4"],
        ["#99b1c0", "#bfd1dc", "#dce7eb", "#b9cfd9"],
      ];
    for (let w of r) {
      let { length: b, point: S } = w;
      if (b < 12) continue;
      let R = Math.max(2, Math.round(b / 6.8)),
        _ = b / R;
      for (let M = 0; M < c; M++) {
        let E = s + a + M * l,
          T = E + l - 0.025,
          C = E + l * 0.48,
          P = h[Math.floor(M / 3) % h.length];
        for (let I = 0; I < R; I++) {
          let D = I * _,
            L = (I + 1) * _,
            z = S(D, E, 0.25),
            N = S(L, E, 0.25),
            Z = S(L, T, 0.25),
            Y = S(D, T, 0.25),
            nt = S((D + L) / 2, C, 0.25);
          for (let [rt, st] of [
            [z, N, nt],
            [N, Z, nt],
            [Z, Y, nt],
            [Y, z, nt],
          ].entries()) {
            let lt = new qt();
            (lt.setAttribute("position", new Bt(st.flat(), 3)),
              lt.computeVertexNormals(),
              i.add(lt, P[rt]));
          }
        }
        i.bar(S(0, T, 0.29), S(b, T, 0.29), 0.027, "#c7d8de");
      }
      for (let M = 1; M < R * 2; M++)
        i.bar(
          S((M * _) / 2, s + a, 0.3),
          S((M * _) / 2, s + o, 0.3),
          0.022,
          "#a9c4ce",
        );
    }
    let u = r
        .filter((w) => w.normal[0] < -0.7 && w.length > 25)
        .sort((w, b) => b.a[1] - w.a[1]),
      d = u.reduce((w, b) => w + b.length, 0),
      f = (w, b, S = 0) => {
        let R = St.clamp(w, 0, d);
        for (let _ of u) {
          if (R <= _.length) return _.point(R, b, S);
          R -= _.length;
        }
        return u.at(-1).point(u.at(-1).length, b, S);
      };
    if (u.length) {
      let w = s + 6.35;
      i.quad(
        f(0, s + 0.25, 0.4),
        f(d, s + 0.25, 0.4),
        f(d, w, 0.4),
        f(0, w, 0.4),
        "#6e9da9",
      );
      for (let E = 0; E <= d; E += 1.7)
        i.bar(f(E, s + 0.25, 0.48), f(E, w, 0.48), 0.034, "#d1e0df");
      for (let E of [1.05, 3.2, 6.3])
        i.bar(f(0, s + E, 0.49), f(d, s + E, 0.49), 0.045, "#cbdad9");
      let b = d * 0.45,
        S = 10,
        R = s + 9.6,
        _ = s + 16.8;
      i.quad(
        f(b - S / 2, R, 0.58),
        f(b + S / 2, R, 0.58),
        f(b + S / 2, _, 0.58),
        f(b - S / 2, _, 0.58),
        "#294b57",
      );
      for (let E = 0; E <= 5; E++) {
        let T = b - S / 2 + (E * S) / 5;
        i.bar(f(T, R, 0.65), f(T, _, 0.65), E === 4 ? 0.12 : 0.045, "#b7ced3");
      }
      for (let E of [R, R + 3.6, _])
        i.bar(f(b - S / 2, E, 0.65), f(b + S / 2, E, 0.65), 0.055, "#d2dfdc");
      i.bar(
        f(b - 4.7, R + 0.15, 0.78),
        f(b + 4.7, R + 0.15, 0.78),
        0.11,
        "#d2c6a7",
      );
      let M = (E, T, C, P, I, D, L) => {
        let z = f(E, T, L),
          N = f(E - 0.1, T, 0),
          Z = f(E + 0.1, T, 0),
          Y = -Math.atan2(Z[2] - N[2], Z[0] - N[0]),
          nt = new Zt(C, P, I);
        (nt.rotateY(Y), nt.translate(...z), i.add(nt, D));
      };
      (M(b - 1.05, R + 0.83, 4.7, 0.55, 1.65, "#d5a339", 1.05),
        M(b - 0.8, R + 1.19, 1.65, 0.37, 1.1, "#5a6c6b", 1.06),
        M(b + 0.6, R + 0.93, 1.15, 0.15, 1.4, "#e8c365", 1.11));
      for (let E of [-1, 1])
        M(b - 1.05 + E * 1.8, R + 0.48, 0.61, 0.38, 1.72, "#34474c", 1.04);
    }
    let g = n.ring.reduce((w, b) => w + b[0], 0) / n.ring.length,
      A = n.ring.reduce((w, b) => w + b[1], 0) / n.ring.length,
      m = n.ring.map(([w, b]) => [g + (w - g) * 0.77, A + (b - A) * 0.77]),
      p = new Pe(m.map(([w, b]) => new Ct(w, -b))),
      y = new Ve(p, { depth: 4.5, bevelEnabled: !1, steps: 1 });
    (y.rotateX(-Math.PI / 2),
      y.translate(0, s + o + 0.28, 0),
      i.add(y, "#796966"),
      Ml({ ring: m }, ({ length: w, point: b }) => {
        let S = Math.max(1, Math.round(w / 4));
        for (let R = 1; R < S; R++)
          i.bar(
            b((R * w) / S, s + o + 0.35, 0.08),
            b((R * w) / S, s + o + 4.72, 0.08),
            0.045,
            "#a2958d",
          );
      }));
    let x = e.buildings.find((w) => w.id === 1029073380);
    if (x) {
      let w = x.pad + (x.minHeight || 7.2),
        b = x.pad + x.height;
      Ml(x, ({ length: S, point: R }) => {
        if (!(S < 15)) {
          i.quad(
            R(0, w + 0.35, 0.2),
            R(S, w + 0.35, 0.2),
            R(S, b - 0.3, 0.2),
            R(0, b - 0.3, 0.2),
            "#94bbc7",
          );
          for (let _ = 0; _ <= S; _ += 1.7)
            i.bar(R(_, w + 0.32, 0.26), R(_, b - 0.25, 0.26), 0.035, "#d7e2df");
          for (let _ of [w + 0.23, w + 2, b - 0.23])
            i.bar(R(0, _, 0.28), R(S, _, 0.28), 0.06, "#e0e5dc");
        }
      });
    }
    let v = i.finish();
    return (
      (v.userData.westFacade = {
        points: u.map((w) => w.a).concat(u.at(-1)?.b ? [u.at(-1).b] : []),
        normal: u[0]?.normal,
        displayDistance: d * 0.45,
      }),
      v
    );
  }
  function y0(n, t) {
    let e = new Ft();
    ((e.name = "Researched campus architecture"),
      e.add(d0(n), Vp(n, t), Yp(n, t)));
    for (let i of n.buildings)
      if (!i.part) {
        if ((i.id === FA && e.add(OA(i, t)), i.id === f0)) {
          let s =
            n.buildings
              .filter(
                (o) =>
                  o.styleParent?.id === f0 &&
                  o.height >= 24 &&
                  !o.skipRendering,
              )
              .sort((o, r) => r.height - o.height)[0] || i;
          if (!window.WaterlooMath) e.add(kA(s, t));
        }
        if (i.id === p0) {
          let s =
            n.buildings.find(
              (o) =>
                o.styleParent?.id === p0 && o.height >= 22 && !o.skipRendering,
            ) || i;
          if (!window.WaterlooEast) e.add(GA(s, t, n));
        }
      }
    return e;
  }
  var rs = {
    lawn: "#728c4e",
    grass: "#7a9855",
    park: "#6a8843",
    wood: "#6b9157",
    pitch: "#6d995a",
    parking: "#646868",
    plaza: "#b8b4a9",
    flowerbed: "#746044",
    water: "#486d6f",
  };
  function on(n, t, e) {
    let i = !1;
    for (let s = 0, o = e.length - 1; s < e.length; o = s++) {
      let r = e[s],
        a = e[o];
      r[1] > t != a[1] > t &&
        n < ((a[0] - r[0]) * (t - r[1])) / (a[1] - r[1]) + r[0] &&
        (i = !i);
    }
    return i;
  }
  function Ws(n, t, e, i) {
    let s = i[0] - e[0],
      o = i[1] - e[1],
      r = s * s + o * o,
      a = r
        ? Math.max(0, Math.min(1, ((n - e[0]) * s + (t - e[1]) * o) / r))
        : 0;
    return Math.hypot(n - e[0] - s * a, t - e[1] - o * a);
  }
  function Mn(n) {
    return n.reduce(
      (t, e) => [
        Math.min(t[0], e[0]),
        Math.min(t[1], e[1]),
        Math.max(t[2], e[0]),
        Math.max(t[3], e[1]),
      ],
      [1 / 0, 1 / 0, -1 / 0, -1 / 0],
    );
  }
  function Yn(n) {
    let t = 0;
    for (let e = 0; e < n.length; e++) {
      let i = n[e],
        s = n[(e + 1) % n.length];
      t += i[0] * s[1] - s[0] * i[1];
    }
    return t * 0.5;
  }
  function Oo(n, t, e, i = 0) {
    return (e || []).some(
      (s) =>
        on(n, t, s) ||
        (i > 0 && s.some((o, r) => Ws(n, t, o, s[(r + 1) % s.length]) < i)),
    );
  }
  function VA(n, t) {
    let e = n.index ? n.toNonIndexed() : n,
      i = e.getAttribute("position"),
      s = e.getAttribute("normal"),
      o = [],
      r = [],
      a = Yn(t) > 0 ? 1 : -1,
      c = (h, u, d, f) => {
        let g = [],
          A = Math.hypot(d[0] - u[0], d[1] - u[1]) || 1,
          m = (p) =>
            (((d[0] - u[0]) * (p[2] - u[1]) - (d[1] - u[1]) * (p[0] - u[0])) *
              a) /
            A;
        for (let p = 0; p < h.length; p++) {
          let y = h[p],
            x = h[(p + h.length - 1) % h.length],
            v = m(x),
            w = m(y),
            b = f ? v >= -1e-4 : v < -1e-4,
            S = f ? w >= -1e-4 : w < -1e-4;
          if (b !== S) {
            let R = v / (v - w);
            g.push(x.map((_, M) => St.lerp(_, y[M], R)));
          }
          S && g.push(y);
        }
        return g;
      };
    for (let h = 0; h < i.count; h += 3) {
      let u = [0, 1, 2].map((f) => [
          i.getX(h + f),
          i.getY(h + f),
          i.getZ(h + f),
        ]),
        d = [s.getX(h), s.getY(h), s.getZ(h)];
      for (let f = 0; f < t.length && u.length >= 3; f++) {
        let g = t[f],
          A = t[(f + 1) % t.length],
          m = c(u, g, A, !1);
        for (let p = 1; p < m.length - 1; p++)
          (o.push(...m[0], ...m[p], ...m[p + 1]), r.push(...d, ...d, ...d));
        u = c(u, g, A, !0);
      }
    }
    (e !== n && e.dispose(), n.dispose());
    let l = new qt();
    return (
      l.setAttribute("position", new Bt(o, 3)),
      l.setAttribute("normal", new Bt(r, 3)),
      l
    );
  }
  function v0(n, t, e = !1) {
    if (e && t?.length) return t.reduce((l, h) => VA(l, h), n);
    if (!t?.length) return n;
    let i = n.index ? n.toNonIndexed() : n,
      s = i.getAttribute("position"),
      o = i.getAttribute("normal"),
      r = [],
      a = [];
    for (let l = 0; l < s.count; l += 3) {
      let h = (s.getX(l) + s.getX(l + 1) + s.getX(l + 2)) / 3,
        u = (s.getZ(l) + s.getZ(l + 1) + s.getZ(l + 2)) / 3;
      if (!Oo(h, u, t, 0.35))
        for (let d = l; d < l + 3; d++)
          (r.push(s.getX(d), s.getY(d), s.getZ(d)),
            a.push(o.getX(d), o.getY(d), o.getZ(d)));
    }
    (i !== n && i.dispose(), n.dispose());
    let c = new qt();
    return (
      c.setAttribute("position", new Bt(r, 3)),
      c.setAttribute("normal", new Bt(a, 3)),
      c
    );
  }
  function wl(n = 6143) {
    let t = n >>> 0;
    return () => (
      (t = Math.imul(t ^ (t >>> 15), 1 | t)),
      (t ^= t + Math.imul(t ^ (t >>> 7), 61 | t)),
      ((t ^ (t >>> 14)) >>> 0) / 4294967296
    );
  }
  function Xs(material, name) {
    return WaterlooVisibility.batch(CampusThree,material,name);
  }
  function Fn(n, t = 60) {
    let e = new Map(),
      i = [];
    for (let s of n) {
      let o = s.bounds;
      for (let r = Math.floor(o[0] / t); r <= Math.floor(o[2] / t); r++)
        for (let a = Math.floor(o[1] / t); a <= Math.floor(o[3] / t); a++) {
          let c = `${r},${a}`;
          (e.has(c) || e.set(c, []), e.get(c).push(s));
        }
    }
    return (s, o) => e.get(`${Math.floor(s / t)},${Math.floor(o / t)}`) || i;
  }
  function WA(n) {
    if (!n?.heights?.length) return () => 0;
    // Preserve the low-resolution outskirts. The inner HRDEM grid fades to the
    // same datum around its border, so walking and flight use one surface.
    if (n.detail) {
      const {detail, ...outer} = n;
      const coarse = WA(outer);
      const {bounds, columns, rowDeltaCm} = detail;
      let value = 0;
      const heights = Float32Array.from(rowDeltaCm, (delta, i) => {
        value = i % columns === 0 ? delta : value + delta;
        return value / 100;
      });
      const fine = WA({...detail, heights});
      return (x,z) => x<bounds[0] || x>bounds[2] || z<bounds[1] || z>bounds[3]
        ? coarse(x,z) : fine(x,z);
    }
    let { bounds: t, columns: e, rows: i, heights: s } = n;
    return (o, r) => {
      let a = St.clamp(((o - t[0]) / (t[2] - t[0])) * (e - 1), 0, e - 1),
        c = St.clamp(((r - t[1]) / (t[3] - t[1])) * (i - 1), 0, i - 1),
        l = Math.min(Math.floor(a), e - 2),
        h = Math.min(Math.floor(c), i - 2),
        u = a - l,
        d = c - h,
        f = St.lerp(s[h * e + l], s[h * e + l + 1], u),
        g = St.lerp(s[(h + 1) * e + l], s[(h + 1) * e + l + 1], u);
      return St.lerp(f, g, d);
    };
  }
  function A0(n, t, e, i = 0, s = 0) {
    let o = n.map((d) => new Ct(d[0], d[1])),
      r = (t || []).map((d) => d.map((f) => new Ct(f[0], f[1]))),
      a = o.concat(...r),
      c = Je.triangulateShape(o, r),
      l = [],
      h = (d, f, g, A = 0) => {
        if (s && A < 13) {
          let m = d.distanceToSquared(f),
            p = f.distanceToSquared(g),
            y = g.distanceToSquared(d);
          if (Math.max(m, p, y) > s * s) {
            if (m >= p && m >= y) {
              let x = d.clone().add(f).multiplyScalar(0.5);
              (h(d, x, g, A + 1), h(x, f, g, A + 1));
            } else if (p >= y) {
              let x = f.clone().add(g).multiplyScalar(0.5);
              (h(d, f, x, A + 1), h(d, x, g, A + 1));
            } else {
              let x = g.clone().add(d).multiplyScalar(0.5);
              (h(d, f, x, A + 1), h(x, f, g, A + 1));
            }
            return;
          }
        }
        for (let m of [d, f, g]) l.push(m.x, e(m.x, m.y) + i, m.y);
      };
    for (let d of c) h(a[d[2]], a[d[1]], a[d[0]]);
    let u = new qt();
    return (
      u.setAttribute("position", new Bt(l, 3)),
      u.computeVertexNormals(),
      u
    );
  }
  function XA(n) {
    let t = `${n.name || ""} ${n.short || ""}`.toLowerCase(),
      i = (n.tags || {}).building || "",
      s =
        Number(
          String(n.id || 1)
            .replace(/\D/g, "")
            .slice(-5),
        ) || 1,
      o = {
        floor: 3.5,
        window: 1.5,
        wall: "#c4ad8b",
        roof: "#a59d8a",
        glass: "#6394a7",
        trim: "#e2d5bd",
        base: "#a38c72",
      };
    if (n.short === "DC" || /davis/.test(t))
      return {
        ...o,
        wall: "#968b76",
        roof: "#c6c2b4",
        glass: "#659aab",
        trim: "#c2baaa",
        base: "#867965",
        floor: 3.5,
        window: 1.7,
      };
    if (n.short === "QNC" || /quantum/.test(t))
      return {
        ...o,
        wall: "#40515d",
        roof: "#8a9ca5",
        glass: "#8bb5c9",
        trim: "#d8dfe0",
        base: "#52585e",
        floor: 4,
        window: 2.55,
        curtain: !0,
      };
    if (n.short === "E5")
      return {
        ...o,
        wall: "#7295a4",
        roof: "#c0ccd0",
        glass: "#94bed2",
        trim: "#dae2e1",
        base: "#c7c7b8",
        floor: 3.7,
        window: 2.5,
        curtain: !0,
      };
    if (n.short === "SLC" || /student life/.test(t))
      return {
        ...o,
        wall: "#9a7359",
        roof: "#536b6c",
        glass: "#7aa6ac",
        trim: "#d2c7ae",
        base: "#846d59",
        floor: 3.8,
        window: 2.1,
      };
    if (n.short === "EV3" || /environment 3/.test(t))
      return {
        ...o,
        wall: "#bf6738",
        roof: "#8b8b79",
        glass: "#6e9da9",
        trim: "#e1ccaa",
        floor: 3.7,
        window: 2.3,
      };
    if (n.short === "STC" || /science teaching/.test(t))
      return {
        ...o,
        wall: "#e5ddd0",
        roof: "#99a9a9",
        glass: "#8cbbc4",
        trim: "#f0e9dc",
        floor: 3.8,
        window: 2.5,
      };
    if (
      /house|detached|terrace/.test(i) ||
      (i === "yes" && Math.abs(Yn(n.ring)) < 210 && n.height < 10)
    ) {
      let r = [
        "#a65e41",
        "#c3b49b",
        "#b47751",
        "#d7ccb9",
        "#bba78e",
        "#8d6553",
      ];
      return {
        ...o,
        wall: r[s % r.length],
        roof: ["#5d656a", "#776253", "#60594e", "#746b60"][s % 4],
        glass: "#88aebd",
        trim: "#eee3ce",
        base: "#8f795f",
        floor: 3,
        window: 0.98,
        house: !0,
      };
    }
    return /residence|hall|village|college|renison|grebel|st\. paul|st\. jerome|united/.test(
      t,
    ) || /dormitory|residential|apartments/.test(i)
      ? {
          ...o,
          wall: ["#ad6949", "#b77d59", "#a4654b", "#bf936d"][s % 4],
          roof: "#7d7263",
          glass: "#7699a7",
          trim: "#e4d5bc",
          floor: 3.2,
          window: 1.35,
        }
      : /engineering|health|applied/.test(t)
        ? {
            ...o,
            wall: "#d0c8b8",
            roof: "#a6aaa0",
            glass: "#78a5b5",
            trim: "#e2dccc",
            floor: 3.7,
            window: 2.2,
          }
        : /biology|physics|chemistry|arts|tatham|needles/.test(t)
          ? {
              ...o,
              wall: "#bd9c75",
              roof: "#b9ae96",
              glass: "#6f9caa",
              trim: "#e4d6bc",
              floor: 3.6,
              window: 1.7,
            }
          : {
              ...o,
              wall: ["#c5b18c", "#af7857", "#d0b99b", "#b99975", "#bd8b64"][
                s % 5
              ],
              roof: ["#aaa48d", "#8d8b7d", "#a99e8a"][s % 3],
            };
  }
  function QA(n, t, e, i) {
    let s = t.ring;
    if (s.length > 9 || (t.holes || []).length) return;
    let o = 0,
      r;
    for (let w = 0; w < s.length; w++) {
      let b = s[w],
        S = s[(w + 1) % s.length],
        R = Math.hypot(S[0] - b[0], S[1] - b[1]);
      R > o && ((o = R), (r = [(S[0] - b[0]) / R, (S[1] - b[1]) / R]));
    }
    if (!r) return;
    let a = [-r[1], r[0]],
      c = s.map((w) => [w[0] * r[0] + w[1] * r[1], w[0] * a[0] + w[1] * a[1]]),
      l = [Math.min(...c.map((w) => w[0])), Math.min(...c.map((w) => w[1]))],
      h = [Math.max(...c.map((w) => w[0])), Math.max(...c.map((w) => w[1]))],
      u = h[1] - l[1];
    if (u > 23 || o > 38) return;
    let d = (l[1] + h[1]) / 2,
      f = Math.min(3.4, u * 0.32),
      g = (w, b, S) => [r[0] * w + a[0] * b, S, r[1] * w + a[1] * b],
      A = g(l[0] - 0.3, l[1] - 0.3, e),
      m = g(h[0] + 0.3, l[1] - 0.3, e),
      p = g(h[0] + 0.3, h[1] + 0.3, e),
      y = g(l[0] - 0.3, h[1] + 0.3, e),
      x = g(l[0] - 0.3, d, e + f),
      v = g(h[0] + 0.3, d, e + f);
    (n.quad(A, m, v, x, i.roof),
      n.quad(x, v, p, y, i.roof),
      n.quad(A, x, y, y, i.wall),
      n.quad(m, p, v, v, i.wall));
  }
  function qA(n, t, e, i) {
    let s = new Map(),
      o = (r,layer="") => {
        let a = (r.bounds[0] + r.bounds[2]) / 2,
          c = (r.bounds[1] + r.bounds[3]) / 2,
          l = layer + `${Math.floor(a / 250)},${Math.floor(c / 250)}`;
        return (s.has(l) || s.set(l, Xs(i, `buildings-${l}`)), s.get(l));
      };
    for (let r of n.buildings) {
      if (ml(r) || r.skipRendering || r.ring.length < 3) continue;
      let a = o(r),
        c = XA(r.styleParent || r),
        l = c;
      (yl(r) && (l = Fp(r, c)), bu(r) && (l = qp(r, c)));
      let h = r.renderBottom ?? r.minHeight ?? 0,
        u = r.short === "DC" ? 11.6 : (r.renderHeight ?? r.height ?? 12);
      if (u <= h + 0.05) continue;
      let d = u - h,
        f = r.pad + h,
        g = new Pe(r.ring.map((x) => new Ct(x[0], -x[1])));
      for (let x of r.holes || [])
        g.holes.push(new bs(x.map((v) => new Ct(v[0], -v[1]))));
      let A = new Ve(g, {
        depth: d,
        bevelEnabled: !1,
        steps: 1,
        curveSegments: 1,
      });
      if (
        (A.rotateX(-Math.PI / 2),
        A.translate(0, f, 0),
        a.add(
          v0(
            A,
            r.renderVoids || r.voids,
            r.short === "DC" || r.clipVoidsExactly,
          ),
          l.wall,
        ),
        a.add(
          v0(
            A0(r.ring, r.holes, () => f + d + 0.04),
            r.renderVoids || r.voids,
            r.short === "DC" || r.clipVoidsExactly,
          ),
          l.roof,
        ),
        l.house && QA(a, r, f + d + 0.08, l),
        yl(r) ||
          bu(r) ||
          r.short === "DC" ||
          Math.hypot(
            (r.bounds[0] + r.bounds[2]) / 2,
            (r.bounds[1] + r.bounds[3]) / 2,
          ) > 1150)
      )
        continue;
      a = o(r,"windows-");
      let m = Yn(r.ring) > 0 ? 1 : -1,
        p = Math.max(1, Math.round(d / l.floor)),
        y = d / p;
      for (let x = 0; x < r.ring.length; x++) {
        let v = r.ring[x],
          w = r.ring[(x + 1) % r.ring.length];
        if (Oo((v[0] + w[0]) / 2, (v[1] + w[1]) / 2, r.voids, 0.35)) continue;
        let b = Math.hypot(w[0] - v[0], w[1] - v[1]);
        if (b < 3) continue;
        let S = (w[0] - v[0]) / b,
          R = (w[1] - v[1]) / b,
          _ = R * m,
          M = -S * m,
          E = Math.max(
            1,
            Math.floor(b / (l.window + (l.curtain ? 0.14 : 1.25))),
          ),
          T = b / E,
          C = f + d - 0.28,
          P = (I, D, L = 0.05) => [
            v[0] + S * I + _ * L,
            D,
            v[1] + R * I + M * L,
          ];
        (a.quad(P(0, C), P(b, C), P(b, C + 0.3), P(0, C + 0.3), l.trim),
          a.quad(P(0, f), P(b, f), P(b, f + 0.6), P(0, f + 0.6), l.base));
        for (let I = 0; I < p; I++) {
          let D = f + I * y + (l.curtain ? 0.25 : 0.92),
            L = Math.min(f + d - 0.3, D + y * (l.curtain ? 0.91 : 0.53));
          if (!(L <= D))
            for (let z = 0; z < E; z++) {
              let N = T * (z + 0.5),
                Z = Math.min(l.window, T * (l.curtain ? 0.95 : 0.72)),
                Y = N - Z / 2,
                nt = N + Z / 2,
                rt = (z + I * 7) % 9 === 0 ? "#b7d2d5" : l.glass;
              (a.quad(P(Y, D), P(nt, D), P(nt, L), P(Y, L), rt),
                a.quad(
                  P(Y - 0.08, D - 0.12, 0.11),
                  P(nt + 0.08, D - 0.12, 0.11),
                  P(nt + 0.08, D, 0.11),
                  P(Y - 0.08, D, 0.11),
                  l.trim,
                ));
            }
        }
      }
    }
    for (let r of s.values()) r.finish(e);
  }
  function Tu(n, t, e, i = 0, s = null) {
    if (typeof document > "u") return null;
    let o = i || (e === "low" ? 2048 : 4096),
      r = s?.image || document.createElement("canvas");
    (r.width !== o && (r.width = o), r.height !== o && (r.height = o));
    let a = r.getContext("2d", { alpha: !1 }),
      c = o / (t[2] - t[0]),
      l = o / (t[3] - t[1]),
      h = (p) => {
        if (p.length) {
          a.moveTo((p[0][0] - t[0]) * c, (p[0][1] - t[1]) * l);
          for (let y of p.slice(1))
            a.lineTo((y[0] - t[0]) * c, (y[1] - t[1]) * l);
          a.closePath();
        }
      };
    ((a.fillStyle = rs.lawn), a.fillRect(0, 0, o, o));
    let u = wl(17);
    for (let p = 0; p < (i ? 900 : 16e3); p++) {
      a.fillStyle = p % 2 ? "rgba(191,204,134,0.10)" : "rgba(80,125,65,0.045)";
      let y = 2 + u() * 28;
      (a.beginPath(),
        a.ellipse(u() * o, u() * o, y, y * 0.6, u() * Math.PI, 0, Math.PI * 2),
        a.fill());
    }
    let d = [...(n.areas || [])].sort(
      (p, y) => Math.abs(Yn(y.ring)) - Math.abs(Yn(p.ring)),
    );
    for (let p of d) {
      let y = Mn(p.ring);
      if (!(y[2] < t[0] || y[0] > t[2] || y[3] < t[1] || y[1] > t[3])) {
        ((a.fillStyle = rs[p.type] || rs.grass), a.beginPath(), h(p.ring));
        for (let x of p.holes || []) h(x);
        if ((a.fill("evenodd"), p.type === "pitch")) {
          ((a.strokeStyle = "#c6d69f"), (a.lineWidth = 0.28 * c), a.stroke());
          let x = Mn(p.ring);
          (a.beginPath(),
            x[2] - x[0] > x[3] - x[1]
              ? (a.moveTo(((x[0] + x[2]) / 2 - t[0]) * c, (x[1] - t[1]) * l),
                a.lineTo(((x[0] + x[2]) / 2 - t[0]) * c, (x[3] - t[1]) * l))
              : (a.moveTo((x[0] - t[0]) * c, ((x[1] + x[3]) / 2 - t[1]) * l),
                a.lineTo((x[2] - t[0]) * c, ((x[1] + x[3]) / 2 - t[1]) * l)),
            a.stroke(),
            a.beginPath(),
            a.ellipse(
              ((x[0] + x[2]) / 2 - t[0]) * c,
              ((x[1] + x[3]) / 2 - t[1]) * l,
              9 * c,
              9 * l,
              0,
              0,
              Math.PI * 2,
            ),
            a.stroke());
        }
      }
    }
    ((a.lineJoin = "round"), (a.lineCap = "round"));
    let f = [
        "primary",
        "secondary",
        "tertiary",
        "residential",
        "service",
        "road",
        "unclassified",
      ],
      g = (p) => (p.type === "water" ? 0 : f.includes(p.type) ? 1 : 2),
      A = [...(n.paths || [])].sort((p, y) => g(p) - g(y));
    for (let p of A) {
      if (
        p.points.length < 2 ||
        p.indoor ||
        (p.type === "railway" && n.isTransitRail?.(p)) ||
        (p.type === "water" && p.tunnel && p.tunnel !== "no")
      )
        continue;
      let y = Mn(p.points),
        x = (p.width || 3) + 3;
      if (
        y[2] + x < t[0] ||
        y[0] - x > t[2] ||
        y[3] + x < t[1] ||
        y[1] - x > t[3]
      )
        continue;
      let v = f.includes(p.type),
        w = p.type === "railway",
        b = p.type === "water",
        S = w ? 3.4 : p.width || (v ? 6 : 2.4);
      (a.beginPath(),
        a.moveTo((p.points[0][0] - t[0]) * c, (p.points[0][1] - t[1]) * l));
      for (let R of p.points.slice(1))
        a.lineTo((R[0] - t[0]) * c, (R[1] - t[1]) * l);
      ((a.lineWidth = (S + (v ? 1.3 : 0.45)) * c),
        (a.strokeStyle = b
          ? "#8aab8a"
          : w
            ? "#a5a394"
            : v
              ? "#bcb8a5"
              : "#bcc29b"),
        a.stroke(),
        (a.lineWidth = S * c),
        (a.strokeStyle =
          p.tint ||
          (b
            ? rs.water
            : w
              ? "#767e77"
              : v
                ? "#55585b"
                : p.surface === "asphalt" || p.type === "cycleway"
                  ? "#959a9a"
                  : "#bdb8ad")),
        a.stroke(),
        jp(a, p, t, c, l),
        v &&
          S >= 7 &&
          p.type !== "service" &&
          ((a.lineWidth = 0.18 * c),
          (a.strokeStyle = "#d5c99b"),
          a.setLineDash([3 * c, 5 * c]),
          a.stroke(),
          a.setLineDash([])));
    }
    for (let p of n.areas.filter((y) => y.stairLanding || y.hardscape)) {
      if (
        ((a.fillStyle = p.tint || (p.hardscape ? "#a3a5a6" : "#c3bdae")),
        a.beginPath(),
        h(p.ring),
        a.fill(),
        !p.activeConstruction)
      )
        continue;
      let [y, x, v, w] = Mn(p.ring);
      if (v < t[0] || y > t[2] || w < t[1] || x > t[3]) continue;
      let b = wl(Math.round(y * 37 + x * 11));
      (a.save(), a.clip(), a.setTransform(c, 0, 0, l, -t[0] * c, -t[1] * l));
      let S = Math.ceil((v - y) * (w - x) * 0.12);
      for (let R = 0; R < S; R++) {
        let _ = y + b() * (v - y),
          M = x + b() * (w - x),
          E = 0.18 + b() * 1.25;
        ((a.fillStyle = R % 3 ? "rgba(235,219,192,.11)" : "rgba(91,77,62,.10)"),
          a.beginPath(),
          a.ellipse(_, M, E, E * 0.37, b() * Math.PI, 0, 2 * Math.PI),
          a.fill());
      }
      a.restore();
    }
    window.WaterlooGrounds.surface(a,n,t,c,l);
    let m = s || new ye(r);
    return ((m.colorSpace = ce), (m.anisotropy = 8), (m.needsUpdate = !0), m);
  }
  function YA(n, t, e, i, s, o) {
    let [r, a, c, l] = n.bounds,
      h = 180,
      u = c - r + h * 2,
      d = l - a + h * 2,
      f = Math.ceil(u / 14),
      g = Math.ceil(d / 14),
      A = Tu(n, [r - h, a - h, c + h, l + h], s),
      m = new qt();
    zp(m, o, u, d, f, g, (r + c) / 2, (a + l) / 2);
    let p = m.getAttribute("position"),
      y = [],
      x = new Pt(A ? "#ffffff" : rs.lawn);
    for (let _ = 0; _ < p.count; _++) {
      let M = p.getX(_),
        E = p.getZ(_);
      p.setY(_, t(M, E) - 0.04);
      let T =
        0.98 +
        0.025 * Math.sin(M * 0.025 + E * 0.009) +
        0.025 * Math.cos(E * 0.03 - M * 0.017);
      y.push(x.r * T, x.g * T, x.b * T);
    }
    (m.setAttribute("color", new Bt(y, 3)), m.computeVertexNormals());
    let v = A ? new CampusThree.MeshStandardMaterial({ map: A, vertexColors: true, roughness: .94 }) : i,
      w = () => {};
    if (A) {
      let _ = new Le(-64, -64, 64, 64),
        M = Tu(n, _.toArray(), s, 2048),
        E = {
          uGrain: { value: i0() },
          uNearMap: { value: M },
          uNearBounds: { value: _ },
        };
      ((v.onBeforeCompile = (P) => {
        (Object.assign(P.uniforms, E),
          (P.vertexShader = `varying vec2 vCampusXZ;
${P.vertexShader}`.replace(
            "#include <begin_vertex>",
            `#include <begin_vertex>
vCampusXZ = position.xz;`,
          )),
          (P.fragmentShader =
            `uniform sampler2D uGrain; uniform sampler2D uNearMap;
uniform vec4 uNearBounds;
varying vec2 vCampusXZ;
${P.fragmentShader}`.replace(
              "#include <map_fragment>",
              `
        #ifdef USE_MAP
          vec4 sampledDiffuseColor = texture2D(map, vMapUv);
          vec2 nearUv = (vCampusXZ - uNearBounds.xy) / (uNearBounds.zw - uNearBounds.xy);
          float border = min(min(nearUv.x, 1.0 - nearUv.x), min(nearUv.y, 1.0 - nearUv.y));
          if (border > 0.0) {
            vec4 nearColor = texture2D(uNearMap, vec2(nearUv.x, 1.0 - nearUv.y));
            sampledDiffuseColor = mix(sampledDiffuseColor, nearColor, smoothstep(0.0, 0.08, border));
          }
          vec2 dcUV=vec2(dot(vCampusXZ,vec2(.895,-.446)),dot(vCampusXZ,vec2(.446,.895)));
          bool dcPlaza=(dcUV.x>78.0 && dcUV.x<146.0 && dcUV.y>-121.0 && dcUV.y< -89.0 && abs(sampledDiffuseColor.b-sampledDiffuseColor.r)<.025)
            ||(dcUV.x>145.6 && dcUV.x<169.6 && dcUV.y> -68.85 && dcUV.y< -52.05)
            ||(dcUV.x>212.0 && dcUV.x<222.0 && dcUV.y> -64.3 && dcUV.y< -56.5);
          if(dcPlaza){
            vec2 paving=dcUV/vec2(.27,.145);
            paving.x+=mod(floor(paving.y),2.0)*.5;
            vec2 seam=min(fract(paving),1.0-fract(paving));
            float visible=1.0-smoothstep(.12,.75,max(fwidth(dcUV.x)/.27,fwidth(dcUV.y)/.145));
            float stone=fract(sin(dot(floor(paving),vec2(12.9898,78.233)))*43758.5453);
            sampledDiffuseColor.rgb*=1.0+visible*((stone-.5)*.085-.25*(1.0-smoothstep(.012,.094,min(seam.x,seam.y))));
            // Ambient shade under the gallery and beside the two entrance pavilions.
            vec2 galleryEdge=max(vec2(104.0,-106.8)-dcUV,dcUV-vec2(166.6,-93.5));
            vec2 pavilionEdge=max(vec2(146.9,-87.0)-dcUV,dcUV-vec2(169.4,-68.2));
            float shade=max(.35*(1.0-smoothstep(-1.0,4.8,max(galleryEdge.x,galleryEdge.y))),
              .24*(1.0-smoothstep(-.3,3.2,max(pavilionEdge.x,pavilionEdge.y))));
            sampledDiffuseColor.rgb*=1.0-shade;
          }
          float speck=texture2D(uGrain,vCampusXZ*0.34).r-.5;
          float macroVariation=texture2D(uGrain,vCampusXZ*.0014).r-.5;
          float lawn=smoothstep(.015,.07,sampledDiffuseColor.g-sampledDiffuseColor.r);
          float mow=sin(dot(vCampusXZ,vec2(.47,.29))+.35*macroVariation);
          sampledDiffuseColor.rgb*=1.0+speck*mix(.16,.28,lawn)+macroVariation*mix(.025,.16,lawn)+lawn*mow*.026;
          // Surface grain uses metres so it does not stretch when changing atlas.
          float road=1.-smoothstep(.105,.185,sampledDiffuseColor.r);
          float slab=smoothstep(.32,.47,sampledDiffuseColor.r)*(1.-lawn);
          vec2 paving=dcUV/1.68;
          vec2 lineWidth=max(fwidth(paving),vec2(.002));
          vec2 lines=1.-smoothstep(vec2(.002),lineWidth+.005,abs(fract(paving+.5)-.5));
          float seam=max(lines.x,lines.y)*(1.-smoothstep(.04,.2,max(lineWidth.x,lineWidth.y)));
          float grit=texture2D(uGrain,vCampusXZ*1.55).r-.5;
          float patches=texture2D(uGrain,vCampusXZ*.028).r-.5;
          float blades=texture2D(uGrain,vCampusXZ*vec2(.7,1.55)).r-.5;
          sampledDiffuseColor.rgb*=mix(vec3(1.),vec3(.86,.90,.94),lawn);
          sampledDiffuseColor.rgb*=1.+grit*(.15+.25*road)+patches*(.10+.26*lawn)
            +blades*lawn*.36-seam*.18*slab;
          diffuseColor *= sampledDiffuseColor;
        #endif`,
            )));
      }),
        (v.customProgramCacheKey = () => "campus-near-ground-v2"));
      let T = 0,
        C = 0;
      w = (P, I) => {
        Math.hypot(P - T, I - C) < 24 ||
          ((T = Math.round(P / 8) * 8),
          (C = Math.round(I / 8) * 8),
          _.set(T - 64, C - 64, T + 64, C + 64),
          Tu(n, _.toArray(), s, 2048, M));
      };
    }
    WaterlooVisibility.terrain(CampusThree,e,m,v);
    let S = Xs(i, "land-cover"),
      R = Xs(
        new zt({ vertexColors: !0, transparent: !0, opacity: 0.93, side: te }),
        "water",
      );
    for (let _ of n.areas || []) {
      if (_.ring.length < 3 || (A && _.type !== "water")) continue;
      let M = _.type === "water" ? R : S,
        E =
          _.type === "water"
            ? _.ring.map((C) => t(...C)).sort((C, P) => C - P)
            : null,
        T = E ? () => E[Math.floor(E.length / 2)] : t;
      M.add(
        A0(_.ring, _.holes, T, _.type === "water" ? 0.09 : 0.035, 22),
        rs[_.type] || rs.grass,
      );
    }
    WaterlooWater.streams(CampusThree,R,n,t);
    return (S.finish(e), R.finish(e), { texture: A, updateSurface: w });
  }
  function JA(n, t, e, i) {
    let s = Xs(i, "paths"),
      o = Xs(i, "road-and-field-markings"),
      r = (a, c, l, h, u = 0.075) => {
        let d = c[0] - a[0],
          f = c[1] - a[1],
          g = Math.hypot(d, f);
        if (g < 0.01) return;
        let A = ((f / g) * l) / 2,
          m = ((-d / g) * l) / 2,
          p = Math.max(1, Math.ceil(g / 9));
        for (let y = 0; y < p; y++) {
          let x = a[0] + (d * y) / p,
            v = a[1] + (f * y) / p,
            w = a[0] + (d * (y + 1)) / p,
            b = a[1] + (f * (y + 1)) / p,
            S = (_, M) => [_, t(_, M) + u, M];
          (u > 0.09 ? o : s).quad(
            S(x + A, v + m),
            S(w + A, b + m),
            S(w - A, b - m),
            S(x - A, v - m),
            h,
          );
        }
      };
    for (let a of n.paths || []) {
      if (
        a.type === "steps" ||
        a.indoor ||
        (a.type === "railway" && n.isTransitRail?.(a)) ||
        (a.type === "water" && a.tunnel && a.tunnel !== "no")
      )
        continue;
      let c = [
          "primary",
          "secondary",
          "tertiary",
          "residential",
          "service",
          "road",
          "unclassified",
        ].includes(a.type),
        l = a.width || (c ? 6 : 2.4);
      if (a.type === "railway") {
        for (let u = 1; u < a.points.length; u++) {
          let d = a.points[u - 1],
            f = a.points[u],
            g = Math.hypot(f[0] - d[0], f[1] - d[1]);
          if (g < 0.01) continue;
          let A = (f[1] - d[1]) / g,
            m = -(f[0] - d[0]) / g;
          r(d, f, 3.5, "#95958a", 0.08);
          for (let p of [-1, 1])
            r(
              [d[0] + A * 0.73 * p, d[1] + m * 0.73 * p],
              [f[0] + A * 0.73 * p, f[1] + m * 0.73 * p],
              0.1,
              "#5d696b",
              0.12,
            );
          for (let p = 0.5; p < g; p += 1.4) {
            let y = St.lerp(d[0], f[0], p / g),
              x = St.lerp(d[1], f[1], p / g);
            r(
              [y - A * 1.1, x - m * 1.1],
              [y + A * 1.1, x + m * 1.1],
              0.2,
              "#757569",
              0.105,
            );
          }
        }
        continue;
      }
      let h =
        a.type === "water"
          ? rs.water
          : c
            ? "#858a85"
            : a.type === "cycleway"
              ? "#aaad96"
              : "#d6ceb8";
      for (let u = 1; u < a.points.length; u++) {
        let d = a.points[u - 1],
          f = a.points[u];
        if (
          (r(d, f, l + (c ? 1.4 : 0.5), c ? "#bdbaa9" : "#b9bc99", 0.055),
          r(d, f, l, h, 0.08),
          c && l >= 7 && a.type !== "service")
        ) {
          let g = Math.hypot(f[0] - d[0], f[1] - d[1]);
          for (let A = 1; A < g - 2; A += 8) {
            let m = [St.lerp(d[0], f[0], A / g), St.lerp(d[1], f[1], A / g)],
              p = [
                St.lerp(d[0], f[0], Math.min(A + 3, g) / g),
                St.lerp(d[1], f[1], Math.min(A + 3, g) / g),
              ];
            r(m, p, 0.13, "#d6c99c", 0.105);
          }
        }
      }
    }
    for (let a of n.areas || []) {
      if (a.type !== "pitch") continue;
      let c = Mn(a.ring),
        l = 3,
        h = [
          [c[0] + l, c[1] + l],
          [c[2] - l, c[1] + l],
          [c[2] - l, c[3] - l],
          [c[0] + l, c[3] - l],
        ];
      for (let u = 0; u < 4; u++)
        r(h[u], h[(u + 1) % 4], 0.16, "#d6dfb7", 0.11);
      c[2] - c[0] > c[3] - c[1]
        ? r(
            [(c[0] + c[2]) / 2, c[1] + l],
            [(c[0] + c[2]) / 2, c[3] - l],
            0.16,
            "#d6dfb7",
            0.11,
          )
        : r(
            [c[0] + l, (c[1] + c[3]) / 2],
            [c[2] - l, (c[1] + c[3]) / 2],
            0.16,
            "#d6dfb7",
            0.11,
          );
    }
    (s.finish(e), o.finish(e));
  }
  function ZA(n, t, e, i, s, o, r = []) {
    let a = wl(8219),
      c = [],
      l = new Map(),
      h = (d, f, g = 1, A = !1, m = null, p = null, y = null) => {
        let x = Math.floor(d / 3),
          v = Math.floor(f / 3);
        if (!i(d, f, A)) return;
        for (let S = -1; S <= 1; S++)
          for (let R = -1; R <= 1; R++)
            if (
              l
                .get(`${x + S},${v + R}`)
                ?.some((_) => (_[0] - d) ** 2 + (_[1] - f) ** 2 < 9)
            )
              return;
        let w = `${x},${v}`,
          b = [d, f, g, m, p, y];
        (l.has(w) || l.set(w, []), l.get(w).push(b), c.push(b));
      };
    for (let [d, f, g, A, m, p] of r) h(d, f, g, !0, A, m, p);
    for (let [d, f, g, A, m] of n.streetTrees || [])
      h(d, f, A / (g === 2 ? 11.3 : g === 1 ? 8.8 : 10), !0, g, m);
    let u = c.length;
    for (let d of n.trees || []) h(d[0], d[1], 0.85 + a() * 0.8, !0);
    for (const [x,z,height] of n.canopyPeaks || [])
      h(x,z,Math.min(1.96,Math.max(.56,height/10.8)),false,height<8?1:0);
    u = c.length;
    // In the surveyed core favour inventory trees and filtered lidar peaks.
    for (let d of n.areas || []) {
      if (!["wood", "park", "grass"].includes(d.type)) continue;
      let f = Mn(d.ring),
        g = Math.abs(Yn(d.ring)),
        A = d.type === "wood" ? 70 : d.type === "park" ? 240 : 650,
        m = Math.min(d.type === "wood" ? 230 : 70, Math.floor(g / A));
      for (
        let p = 0;
        p < m * 9 && m > 0 && !(c.length - u > (o === "low" ? 1800 : 3200));
        p++
      ) {
        let y = f[0] + a() * (f[2] - f[0]),
          x = f[1] + a() * (f[3] - f[1]);
        if (
          ((y < -694 || y >= 905 || x < -650 || x >= 636) &&
            on(y, x, d.ring) && h(y, x, 0.7 + a() * 0.85),
          p % 9 === 8 && p / 9 >= m)
        )
          break;
      }
    }
    return n0(c, t, s, o);
  }
  function KA(n, t, e, i, s) {
    let o = wl(4521),
      r = Xs(s, "campus-props"),
      a = (l, h, u, d, f, g, A, m = 0) =>
        r.add(new Zt(d, f, g).rotateY(m).translate(l, h, u), A),
      c = 0;
    for (let l of n.paths || [])
      if (["footway", "pedestrian", "path"].includes(l.type))
        for (let h = 1; h < l.points.length && c < 180; h++) {
          let u = l.points[h - 1],
            d = l.points[h],
            f = Math.hypot(d[0] - u[0], d[1] - u[1]);
          if (f < 30 || o() > 0.3) continue;
          let g = (d[1] - u[1]) / f,
            A = -(d[0] - u[0]) / f,
            m = (l.width || 2.5) / 2 + 2,
            p = (u[0] + d[0]) / 2 + g * m,
            y = (u[1] + d[1]) / 2 + A * m;
          if (e(p, y, 1) || (p>-481 && p<804 && y>-495 && y<600)) continue;
          let x = t(p, y),
            v = Math.atan2(g, A);
          (a(p, x + 0.5, y, 2.15, 0.14, 0.52, "#9b7950", v),
            a(
              p + g * 0.2,
              x + 0.95,
              y + A * 0.2,
              2.15,
              0.58,
              0.12,
              "#a7875a",
              v,
            ));
          for (let w of [-1, 1])
            a(
              p + A * 0.75 * w,
              x + 0.23,
              y - g * 0.75 * w,
              0.11,
              0.46,
              0.42,
              "#56615b",
              v,
            );
          if (c % 3 === 0) {
            let w = p + A * 4,
              b = y - g * 4;
            if (!e(w, b, 0.5)) {
              let S = t(w, b);
              (r.add(
                new ie(0.065, 0.1, 4.7, 6).translate(w, S + 2.35, b),
                "#53615b",
              ),
                a(w, S + 4.7, b, 0.65, 0.16, 0.65, "#e4d5ac"));
            }
          }
          c++;
        }
    r.finish(i);
  }
  function jA(n, t, e) {
    let i = [],
      s = new Set([
        "footway",
        "pedestrian",
        "path",
        "steps",
        "cycleway",
        "service",
        "residential",
        "living_street",
        "unclassified",
        "secondary",
        "tertiary",
        "primary",
        "secondary_link",
        "tertiary_link",
      ]);
    for (let o of n.paths || [])
      if (!(
        !s.has(o.type) ||
        (o.tunnel && o.tunnel !== "no") ||
        (o.ford && o.ford !== "no")
      ))
        for (let r = 1; r < o.points.length; r++) {
          let a = o.points[r - 1],
            c = o.points[r],
            l = Math.hypot(c[0] - a[0], c[1] - a[1]);
          if (l < 0.1) continue;
          let h = Math.max(1, Math.ceil(l)),
            u = -1,
            d = null,
            f = !!(o.bridge && o.bridge !== "no");
          for (let g = 0; g <= h + 1; g++) {
            let A = Math.min(g / h, 1),
              m =
                g <= h
                  ? t(St.lerp(a[0], c[0], A), St.lerp(a[1], c[1], A))
                  : null;
            if (
              ((m || (f && g <= h)) && u < 0 && (u = g),
              m && (d = m),
              m || (f && g <= h) || u < 0)
            )
              continue;
            let p = Math.max(0, (u - 2) / h),
              y = Math.min(1, (g + 1) / h),
              x = [St.lerp(a[0], c[0], p), St.lerp(a[1], c[1], p)],
              v = [St.lerp(a[0], c[0], y), St.lerp(a[1], c[1], y)],
              w = Math.max(2, o.width || 2.6),
              b = d?.height ?? Math.min(e(...x), e(...v));
            (i.push({
              a: x,
              b: v,
              width: w,
              y1: Math.max(e(...x) + 0.14, b + 0.35),
              y2: Math.max(e(...v) + 0.14, b + 0.35),
              arch: WaterlooWater.campusBridges.has(o.id),
              name: o.name || d?.name || "Campus footbridge",
              bounds: [
                Math.min(x[0], v[0]) - w,
                Math.min(x[1], v[1]) - w,
                Math.max(x[0], v[0]) + w,
                Math.max(x[1], v[1]) + w,
              ],
            }),
              (u = -1),
              (d = null));
          }
        }
    return i;
  }
  function $A(n, t, e) {
    let i = Xs(e, "campus-bridges"),
      s = new O(0, 1, 0);
    for (let o of n) {
      if (o.arch) { WaterlooWater.bridge(CampusThree,i,o); continue; }
      let { a: r, b: a, width: c, y1: l, y2: h } = o,
        u = Math.hypot(a[0] - r[0], a[1] - r[1]);
      if (u < 0.1) continue;
      let d = (((a[1] - r[1]) / u) * c) / 2,
        f = ((-(a[0] - r[0]) / u) * c) / 2,
        g = (A, m, p = 0) => [
          A ? a[0] + d * m : r[0] + d * m,
          (A ? h : l) + p,
          A ? a[1] + f * m : r[1] + f * m,
        ];
      i.quad(g(0, 1), g(1, 1), g(1, -1), g(0, -1), "#b8b59f");
      for (let A of [-1, 1]) {
        i.quad(g(0, A, -0.22), g(1, A, -0.22), g(1, A), g(0, A), "#8d9584");
        let m = new O(...g(0, A, 0.9)),
          p = new O(...g(1, A, 0.9)),
          y = p.clone().sub(m),
          x = new ie(0.045, 0.045, y.length(), 6);
        (x.applyQuaternion(new $t().setFromUnitVectors(s, y.normalize())),
          x.translate(...m.clone().add(p).multiplyScalar(0.5).toArray()),
          i.add(x, "#657368"));
        let v = Math.ceil(u / 3);
        for (let w = 0; w <= v; w++) {
          let b = w / v;
          i.add(
            new Zt(0.09, 0.9, 0.09).translate(
              St.lerp(r[0], a[0], b) + d * A,
              St.lerp(l, h, b) + 0.45,
              St.lerp(r[1], a[1], b) + f * A,
            ),
            "#657368",
          );
        }
      }
    }
    i.finish(t);
  }
  function M0(
    n,
    { quality: t = "high", transit: e = null, historicalDavis: i = !1 } = {},
  ) {
    let s = new Ft();
    s.name = "waterloo-campus";
    let o = WaterlooION.grade(WA(n.terrain)),
      r = n.buildings.map((j) => {
        let $ = Mn(j.ring),
          xt = j.ring.map((mt) => o(...mt)).sort((mt, pt) => mt - pt);
        return { ...j, bounds: $, pad: xt[Math.floor(xt.length / 2)] || 0 };
      });
    (pp(r), Qp(r));
    let a = Fn(r.filter((j) => !j.part)),
      c = new Map(),
      l = new Map();
    for (let j of r.filter(($) => $.part)) {
      let $ = (j.bounds[0] + j.bounds[2]) / 2,
        xt = (j.bounds[1] + j.bounds[3]) / 2,
        mt = a($, xt).filter((It) => {
          let Xt = It.bounds;
          if (
            j.bounds[0] < Xt[0] - 0.3 ||
            j.bounds[1] < Xt[1] - 0.3 ||
            j.bounds[2] > Xt[2] + 0.3 ||
            j.bounds[3] > Xt[3] + 0.3
          )
            return !1;
          let Vt = 0;
          for (let Lt of j.ring) Oo(...Lt, [It.ring], 0.15) && Vt++;
          return Vt >= Math.ceil(j.ring.length / 2);
        }),
        pt = mt.sort(
          (It, Xt) => Math.abs(Yn(It.ring)) - Math.abs(Yn(Xt.ring)),
        )[0];
      if (pt) {
        if (ml(pt)) {
          j.skipRendering = !0;
          continue;
        }
        if (j.minHeight >= 2.4)
          for (let It of mt.filter((Xt) => !ml(Xt)))
            (l.has(It) || l.set(It, []),
              l.get(It).push(j),
              mt.length > 1 && (It.clipVoidsExactly = !0));
        (c.has(pt) || c.set(pt, []),
          c.get(pt).push(j),
          (j.styleParent = pt),
          (j.pad = pt.pad));
      }
    }
    for (let [j, $] of c) {
      let xt = $.reduce((pt, It) => pt + Math.abs(Yn(It.ring)), 0),
        mt = Math.min(
          ...$.filter((pt) => !pt.minHeight).map((pt) => pt.height),
        );
      ((j.renderHeight =
        xt > Math.abs(Yn(j.ring)) * 0.55 && Number.isFinite(mt)
          ? Math.min(j.height, mt)
          : j.height),
        j.short === "SLC" && (j.renderHeight = 4.4),
        j.short === "PAC" && (j.renderHeight = 8));
      for (let pt of $)
        pt.renderBottom =
          pt.minHeight >= 2.4
            ? pt.minHeight
            : Math.max(pt.minHeight || 0, j.renderHeight);
    }
    for (let [j, $] of l) j.voids = $.map((xt) => xt.ring);
    let h = r.find((j) => j.short === "DC");
    if (h) {
      ((h.voids = [...(h.voids || []), bl, sl, tp, ...Yr.map(($) => $.cut)]),
        (h.renderVoids = [...h.voids, ...ep]));
      let j = ($, xt, mt, pt) => ({
        id: $,
        name: "",
        short: "",
        part: !0,
        minHeight: mt,
        height: pt,
        skipRendering: !0,
        ring: xt,
        bounds: Mn(xt),
        pad: h.pad,
        holes: [],
        tags: { building: "bridge" },
      });
      if (i)
        for (let { id: $, ring: xt, low: mt, high: pt } of iu)
          r.push(j($, xt, mt, pt));
      else {
        let [$, ...xt] = ou;
        r.push({
          ...j("math-4-construction", $.ring, $.minHeight, $.height),
          name: "Mathematics 4 (under construction)",
          short: "M4",
          part: !1,
          tags: { building: "construction", construction: "university" },
        });
        for (let [mt, pt] of xt.entries())
          r.push(
            j(
              mt === 0 ? "math-4-upper-floors" : "math-4-site-" + mt,
              pt.ring,
              pt.minHeight,
              pt.height,
            ),
          );
      }
      for (let [$, xt] of Yr.entries()) {
        let mt = xt.ring.map(([pt, It]) => {
          let [Xt, , Vt] = Wn(pt, It);
          return [Xt, Vt];
        });
        r.push(j("dc-low-pavilion-" + $, mt, 0, xt.height));
      }
      (r.push(
        j("dc-spine-roof", Un(169.6, -106.48, 211.82, 13.9), 13.7, 16.05),
      ),
        r.push(j("dc-west-glazed-corner", tu, 0, 16)),
        r.push(j("dc-crosshall-ceiling", sl, 11.7, 16.1)),
        r.push(
          j(
            "dc-west-door-canopy",
            Un(166.96, -64.64, 169.72, -55.36),
            3.51,
            3.72,
          ),
        ),
        r.push(
          j(
            "dc-east-door-canopy",
            Un(211.68, -64.64, 214.44, -55.36),
            3.51,
            3.72,
          ),
        ),
        r.push({
          id: "dc-western-gallery",
          name: "",
          short: "",
          part: !0,
          minHeight: 4.5,
          height: 13.6,
          skipRendering: !0,
          ring: bl,
          bounds: Mn(bl),
          pad: h.pad,
          holes: [],
          tags: { building: "bridge" },
        }));
    }
    let u = !i && r.some((j) => j.short === "CMH"),
      d = uu - (n.terrain?.baseElevation ?? uu);
    if (u) {
      let j = {
        name: "New Residence Building (under construction)",
        short: "NRB",
        ref: "RES-NRB",
        aliases: ["NRB1", "CMH construction", "new residence near CMH"],
        skipRendering: !0,
        pad: d,
        holes: [],
        tags: { building: "construction", construction: "dormitory" },
      };
      for (let [$, xt] of fu.entries()) {
        let mt = $ ? { name: "", short: "", ref: "" } : {};
        r.push({ ...j, ...xt, ...mt, part: $ !== 0, bounds: Mn(xt.ring) });
      }
    }
    let f = [],
      g = [];
    for (let j of e?.lines || []) {
      for (let $ = 1; $ < j.points.length; $++) {
        let xt = j.points[$ - 1],
          mt = j.points[$];
        f.push({
          a: xt,
          b: mt,
          bounds: [
            Math.min(xt[0], mt[0]) - 5.5,
            Math.min(xt[1], mt[1]) - 5.5,
            Math.max(xt[0], mt[0]) + 5.5,
            Math.max(xt[1], mt[1]) + 5.5,
          ],
        });
      }
      for (let $ of j.stops || [])
        $.platformRing?.length > 2 &&
          g.push({ ring: $.platformRing, bounds: Mn($.platformRing) });
    }
    let A = Fn(f),
      m = Fn(g),
      p = (j, $) =>
        A(j, $).some((xt) => Ws(j, $, xt.a, xt.b) < 5.5) ||
        m(j, $).some((xt) => on(j, $, xt.ring)),
      x = {
        ...n,
        buildings: r,
        isTransitRail: (j) =>
          j.points.some(($, xt) => {
            let mt = j.points[xt + 1] || $;
            return p(($[0] + mt[0]) / 2, ($[1] + mt[1]) / 2);
          }),
      };

    // Prepare the same footprints used by the collision index, stairs, and render passes.
    const districts = [window.WaterlooMath, window.WaterlooCentral, window.WaterlooEast, window.WaterlooION, window.WaterlooGrounds, window.WaterlooWater, window.WaterlooPlaza].filter(Boolean);
    const district = {
      THREE: CampusThree, world: x, buildings: r, scene: s, ground: o,
      obstacles: [], quality: t, historicalDavis: i,
    };
    if (window.WaterlooMath) {
      const customized = new Set([1342934521,154056476,1029157887,182091547,1027581484,
        1027581485,1027581486,1027581487,1027581488,1027581489,1027581490,1027581491]);
      for (const building of r) if (customized.has(+building.id)) building.skipRendering = true;
    }
    for (const area of districts) area.prepare?.(district);
    for (const building of r) building.bounds = Mn(building.ring);
    let v = Fn(
        r.map((j) => ({
          ...j,
          bounds: [
            j.bounds[0] - 4,
            j.bounds[1] - 4,
            j.bounds[2] + 4,
            j.bounds[3] + 4,
          ],
        })),
      ),
      w = (j, $) =>
        v(j, $).find(
          (xt) =>
            !(xt.minHeight >= 2.4) &&
            on(j, $, xt.ring) &&
            !(xt.holes || []).some((mt) => on(j, $, mt)) &&
            !Oo(j, $, xt.voids, 0.35),
        ),
      b = (j, $) => {
        const building=w(j,$);
        // Avoid folding the terrain toward a single pad height under a long retail strip.
        let xt = building && !building.plazaShell ? building.pad : o(j, $);
        if (!h || j < 105 || j > 190 || $ < -158 || $ > -110) return xt;
        let [mt, pt] = $f(j, $),
          It = Math.max(0, 166.1 - mt, mt - 215.1, -66.8 - pt, pt + 53.6);
        return St.lerp(xt, h.pad + 0.045, St.clamp(1 - It / 4, 0, 1));
      },
      S = Hp(x, b, Fn, o);
    if (((x.areas = [...(x.areas || []), ...S.aprons]), h)) {
      let j = [
        [78.2, -120.5],
        [83.6, -120.5],
        [82.8, -109],
        [87, -105.4],
        [100.6, -105],
        [104, -106.8],
        [146, -106.8],
        [146, -93],
        [114.4, -93],
        [109.7, -89.1],
        [105, -90],
        [87.3, -94],
        [84, -90.1],
        [80.1, -90.7],
        [83, -96],
        [78.2, -95.5],
      ].map(([$, xt]) => {
        let [mt, , pt] = Wn($, xt);
        return [mt, pt];
      });
      for (let $ of [
        j,
        Un(145.6, -68.85, 169.6, -52.05),
        Un(212, -64.3, 222, -56.5),
      ])
        x.areas.push({ type: "plaza", name: "", hardscape: !0, ring: $ });
    }
    let R = [],
      _ = { name: "", type: "plaza", hardscape: !0, activeConstruction: !0 };
    (u && R.push({ ..._, id: "nrb-works", tint: "#aa9e8a", ring: Ap }),
      h &&
        !i &&
        su.forEach((j, $) =>
          R.push({ ..._, id: "m4-works-" + $, tint: "#b0a38c", ring: j }),
        ),
      x.areas.push(...R));
    let M = (j, $) => S.sample(j, $, b(j, $)),
      E = (j, $) => S.sample(j, $, b(j, $), !0),
      T = () => [],
      C = (j, $, xt = 0.5) => {
        if (
          T(j, $).some((mt) => Math.hypot(j - mt.x, $ - mt.z) < mt.radius + xt)
        )
          return !0;
        for (let mt of v(j, $))
          if (!(mt.minHeight >= 2.4) && !Oo(j, $, mt.voids, 0.35)) {
            if (
              on(j, $, mt.ring) &&
              !(mt.holes || []).some((pt) => on(j, $, pt))
            )
              return !0;
            if (!(xt <= 0))
              for (let pt = 0; pt < mt.ring.length; pt++) {
                let It = mt.ring[pt],
                  Xt = mt.ring[(pt + 1) % mt.ring.length];
                if (
                  !Oo(
                    (It[0] + Xt[0]) / 2,
                    (It[1] + Xt[1]) / 2,
                    mt.voids,
                    0.35,
                  ) &&
                  Ws(j, $, It, Xt) < xt
                )
                  return !0;
              }
          }
        return !1;
      },
      P = (j, $) => {
        let xt = 1 / 0;
        for (let mt of v(j, $))
          mt.minHeight >= 2.4 &&
            on(j, $, mt.ring) &&
            (xt = Math.min(xt, mt.pad + mt.minHeight));
        return xt;
      },
      I = [];
    for (let j of x.paths || [])
      for (let $ = 1; $ < j.points.length; $++) {
        let xt = j.points[$ - 1],
          mt = j.points[$],
          pt = (j.width || 3) / 2 + 2.5;
        I.push({
          a: xt,
          b: mt,
          width: pt,
          path: j,
          bounds: [
            Math.min(xt[0], mt[0]) - pt,
            Math.min(xt[1], mt[1]) - pt,
            Math.max(xt[0], mt[0]) + pt,
            Math.max(xt[1], mt[1]) + pt,
          ],
        });
      }
    let D = Fn(I),
      L = (x.areas || [])
        .filter((j) => j.type === "water")
        .map((j) => {
          let $ = j.ring.map((xt) => o(...xt)).sort((xt, mt) => xt - mt);
          return {
            ...j,
            height: $[Math.floor($.length / 2)] + 0.09,
            bounds: Mn(j.ring),
          };
        }),
      z = Fn(L),
      N = Fn(
        I.filter(
          (j) =>
            j.path.type === "water" &&
            (!j.path.tunnel || j.path.tunnel === "no"),
        ),
      ),
      Z = (j, $) => {
        let xt = z(j, $).find(
          (pt) =>
            on(j, $, pt.ring) && !(pt.holes || []).some((It) => on(j, $, It)),
        );
        if (xt) return xt;
        let mt = N(j, $).find(
          (pt) => Ws(j, $, pt.a, pt.b) < (pt.path.width || 6) / 2,
        );
        return mt ? { name: mt.path.name, height: o(j, $) + 0.09 } : null;
      },
      Y = (j, $) => !!Z(j, $),
      nt = jA(x, Z, M).filter(
        (j) => !C((j.a[0] + j.b[0]) / 2, (j.a[1] + j.b[1]) / 2, 0.3),
      ),
      rt = Fn(nt),
      st = (j, $) =>
        rt(j, $).find((xt) => Ws(j, $, xt.a, xt.b) <= xt.width / 2 + 0.15),
      lt = (j, $) => !!st(j, $),
      K = [],
      G = () => [],
      q = (j, $, xt = "") =>
        !j?.length || j.length < 3 || !Number.isFinite($)
          ? !1
          : (K.push({ ring: j, height: $, name: xt, bounds: Mn(j) }),
            (G = Fn(K)),
            !0),
      J = (j, $) => {
        let xt = -1 / 0;
        for (let Vt of G(j, $))
          on(j, $, Vt.ring) && (xt = Math.max(xt, Vt.height));
        if (Number.isFinite(xt)) return xt;
        let mt = st(j, $);
        if (!mt) return M(j, $);
        let pt = mt.b[0] - mt.a[0],
          It = mt.b[1] - mt.a[1],
          Xt = St.clamp(
            ((j - mt.a[0]) * pt + ($ - mt.a[1]) * It) / (pt * pt + It * It),
            0,
            1,
          );
        return St.lerp(mt.y1, mt.y2, Xt) + WaterlooWater.crown(mt,Xt);
      },
      B = o0(x, { groundHeight: J, blocked: C }),
      k =
        typeof document > "u"
          ? { group: new Ft(), obstacles: [] }
          : $p({ groundHeight: J, blocked: C }),
      X = Kp(x, { groundHeight: J, blocked: C }),
      H = xp(x, { groundHeight: J, blocked: C }),
      et = Pp(x, { groundHeight: J, blocked: C, stairs: S }),
      at = Tp(x, { groundHeight: J, blocked: C, stairs: S }),
      dt = h ? Sp(h) : new Ft();
    Object.assign(district, { ground: J, stairs: S, blocked: C, addFloor: q });
    for (const area of districts) area.build(district);
    (s.add(at.group, dt),
      h && (i || !window.WaterlooMath) && s.add(i ? lp(h) : dp(h)),
      s.add(B.group, k.group, X.group, H.group, et.group),
      (T = Fn(
        [
          ...district.obstacles,
          ...B.obstacles,
          ...k.obstacles,
          ...X.obstacles,
          ...H.obstacles,
          ...Mu(x),
          ...et.obstacles,
          ...(h ? eu : []),
          ...(h && !i && !window.WaterlooMath ? ru : []),
          ...(dt.userData.obstacles || []),
        ].map((j) => ({
          ...j,
          bounds: [
            j.x - j.radius - 4,
            j.z - j.radius - 4,
            j.x + j.radius + 4,
            j.z + j.radius + 4,
          ],
        })),
      )));
    let gt = (x.areas || [])
        .filter((j) => ["parking", "plaza", "pitch"].includes(j.type))
        .map((j) => ({ ...j, bounds: Mn(j.ring) })),
      wt = Fn(gt),
      vt = (j, $, xt = !1) =>
        Math.hypot(j - 319, $ - 271) > 4 &&
        !C(j, $, xt ? 0.8 : 4) &&
        !Y(j, $) &&
        !p(j, $) &&
        !wt(j, $).some(
          (mt) =>
            on(j, $, mt.ring) && !(mt.holes || []).some((pt) => on(j, $, pt)),
        ) &&
        !D(j, $).some((mt) => Ws(j, $, mt.a, mt.b) < mt.width - (xt ? 2.1 : 0)),
      ht = new zt({ vertexColors: !0, side: te }),
      Gt = YA(x, E, s, ht, t, S);
    (s.add(Up(S)), Gt.texture || JA(x, M, s, ht), qA(x, J, s, ht));
    let Rt = Lp(x, M);
    (Rt && s.add(Rt),
      s.add(y0(x, J)),
      s.add(gp(x, J)),
      u && s.add(bp({ base: d, groundHeight: J })),
      $A(nt, s, ht));
    let V = ZA(x, J, C, vt, s, t, [...B.trees, ...H.trees]);
    KA(x, J, (j, $, xt) => C(j, $, xt) || p(j, $), s, ht);
    let U = [
        ...r.filter((j) => j.name),
        ...(x.areas || [])
          .filter((j) => j.name)
          .map((j) => ({ ...j, bounds: Mn(j.ring) })),
      ],
      ft = Fn(U);
    return {
      group: s,
      stairs: S,
      plaza: district.plaza,
      constructionAprons: R,
      groundHeight: J,
      inTransitCorridor: p,
      blocked: C,
      ceilingHeight: P,
      location: (j, $) => {
        if (district.plaza && j>350 && j<795 && $>-210 && $<18) {
          let name="", distance=9;
          for(const shop of district.plaza.parts) {
            if(!shop.name)continue;
            const dx=j-shop.middle[0], dz=$-shop.middle[1];
            const offset=St.clamp(dx*shop.dx+dz*shop.dz, -shop.width/2, shop.width/2);
            // At a shared corner prefer the primary entrance over side windows.
            const d=Math.hypot(dx-offset*shop.dx,dz-offset*shop.dz)+(shop.secondary?1.3:0);
            if(d<distance){distance=d;name=shop.name;}
          }
          if(name)return name;
        }
        let xt = S.location(j, $);
        if (xt) return xt;
        if (h && on(j, $, sl)) return "Davis Centre atrium";
        let mt = G(j, $).find((Lt) => Lt.name && on(j, $, Lt.ring));
        if (mt) return mt.name;
        let pt = st(j, $);
        if (pt) return pt.name;
        let It = ft(j, $)
          .filter(
            (Lt) => on(j, $, Lt.ring) && !Lt.holes?.some((tt) => on(j, $, tt)),
          )
          .sort((Lt, tt) => Math.abs(Yn(Lt.ring)) - Math.abs(Yn(tt.ring)))[0];
        if (It) return It.name;
        let Xt = null,
          Vt = 75;
        for (let Lt of r) {
          if (!Lt.name || Lt.part) continue;
          let [tt, Q, ct, Tt] = Lt.bounds;
          if (!(j < tt - Vt || j > ct + Vt || $ < Q - Vt || $ > Tt + Vt))
            for (
              let _t = 0, yt = Lt.ring.length - 1;
              _t < Lt.ring.length;
              yt = _t++
            ) {
              let Mt = Ws(j, $, Lt.ring[yt], Lt.ring[_t]);
              Mt < Vt && ((Vt = Mt), (Xt = Lt));
            }
        }
        return Xt?.name || "University of Waterloo";
      },
      findOpenPoint: (j, $, xt = 25) => {
        if (!C(j, $, 1.1) && (!Y(j, $) || lt(j, $))) return [j, $];
        for (let mt = 2; mt <= xt; mt += 2)
          for (let pt = 0; pt < Math.PI * 2; pt += Math.PI / 12) {
            let It = j + Math.cos(pt) * mt,
              Xt = $ + Math.sin(pt) * mt;
            if (!C(It, Xt, 1.1) && (!Y(It, Xt) || lt(It, Xt))) return [It, Xt];
          }
        return [j, $];
      },
      isWater: Y,
      hasBridge: lt,
      waterHeight: (j, $) => Z(j, $)?.height ?? M(j, $),
      registerWalkSurface: q,
      buildings: r,
      trees: V.points,
      landmarks: Rt,
      bridges: nt,
      updateSurface(j, $) {
        (Gt.updateSurface(j, $), V.update(j, $));
      },
      setQuality: V.setQuality,
    };
  }
  function b0() {
    let n = new Ft();
    n.name = "Waterloo student";
    let t = new zt({ color: "#e5ad39" }),
      e = new zt({ color: "#f9e7b7" }),
      i = new zt({ color: "#304b54" }),
      s = new zt({ color: "#bd875e" }),
      o = new zt({ color: "#3e352e" }),
      r = new zt({ color: "#f3eddd" }),
      a = new zt({ color: "#2c4544" }),
      c = new zt({ color: "#25342f" }),
      l = [];
    function h(st, lt, K, G, q, J, B, k = n) {
      let X = new Nt(new Zt(st, lt, K), G);
      return (X.position.set(q, J, B), (X.castShadow = !0), k.add(X), X);
    }
    function u(st, lt, K, G, q, J = [1, 1, 1], B = n) {
      let k = new Nt(new Qe(st, 8, 6), lt);
      return (
        k.scale.set(...J),
        k.position.set(K, G, q),
        (k.castShadow = !0),
        B.add(k),
        k
      );
    }
    let d = new Ft();
    (n.add(d),
      h(0.48, 0.57, 0.28, t, 0, 1.13, 0, d),
      u(0.22, t, 0, 1.39, -0.025, [1.05, 0.58, 0.85], d),
      h(0.055, 0.39, 0.035, e, 0, 1.17, 0.16, d),
      h(0.29, 0.13, 0.025, e, 0, 0.98, 0.152, d),
      u(0.195, s, 0, 1.67, 0.01, [0.9, 1.1, 0.85], d),
      u(0.195, o, 0, 1.77, -0.025, [0.96, 0.65, 0.89], d),
      h(0.31, 0.12, 0.08, o, 0, 1.79, 0.12, d),
      u(0.031, s, -0.185, 1.65, 0.01, [1, 1.2, 0.8], d),
      u(0.031, s, 0.185, 1.65, 0.01, [1, 1.2, 0.8], d));
    for (let st of [-1, 1])
      (u(0.012, c, st * 0.065, 1.69, 0.163, [1, 1.4, 0.5], d),
        h(0.052, 0.43, 0.043, a, st * 0.14, 1.19, 0.165, d));
    (h(0.36, 0.42, 0.21, a, 0, 1.17, -0.24, d),
      h(0.29, 0.17, 0.035, t, 0, 1.09, -0.36, d),
      h(0.08, 0.035, 0.015, e, 0.06, 1.1, -0.383, d),
      h(0.1, 0.16, 0.065, e, -0.23, 1.13, -0.24, d));
    let f = [],
      g = [];
    for (let st of [-1, 1]) {
      let lt = new Ft();
      (lt.position.set(st * 0.3, 1.37, 0),
        d.add(lt),
        h(0.15, 0.39, 0.18, t, 0, -0.15, 0, lt),
        u(0.075, s, 0, -0.38, 0.015, [0.9, 1.1, 0.9], lt),
        f.push(lt));
      let K = new Ft();
      (K.position.set(st * 0.135, 0.88, 0),
        n.add(K),
        h(0.18, 0.67, 0.21, i, 0, -0.31, 0, K),
        h(0.2, 0.12, 0.34, r, 0, -0.77, 0.06, K),
        h(0.205, 0.035, 0.35, c, 0, -0.825, 0.06, K),
        g.push(K));
    }
    let A = new zt({ vertexColors: !0 });
    for (let st of [d, ...f, ...g]) {
      let lt = st.children.filter((B) => B.isMesh),
        K = lt.map((B) => {
          B.updateMatrix();
          let k = B.geometry.toNonIndexed();
          k.applyMatrix4(B.matrix);
          let X = B.material.color,
            H = new Float32Array(k.attributes.position.count * 3);
          for (let et = 0; et < H.length; et += 3)
            ((H[et] = X.r), (H[et + 1] = X.g), (H[et + 2] = X.b));
          return (
            k.setAttribute("color", new ne(H, 3)),
            (k.userData.isJacket = B.material === t),
            k
          );
        }),
        G = K.reduce((B, k) => B + k.attributes.position.count, 0),
        q = new qt();
      for (let B of ["position", "normal", "color"]) {
        let k = new Float32Array(G * 3),
          X = 0,
          H = [];
        for (let at of K)
          (k.set(at.attributes[B].array, X),
            B === "color" &&
              at.userData.isJacket &&
              H.push([X, X + at.attributes[B].array.length]),
            (X += at.attributes[B].array.length));
        let et = new ne(k, 3);
        (q.setAttribute(B, et),
          H.length && l.push({ attribute: et, ranges: H }));
      }
      for (let B of K) B.dispose();
      for (let B of lt) (st.remove(B), B.geometry.dispose());
      let J = new Nt(q, A);
      ((J.castShadow = !0), st.add(J));
    }
    let m = new Ft();
    ((m.name = "Seated cyclist limbs"), (m.visible = !1), n.add(m));
    let p = new O(0, 1, 0),
      y = new O();
    function x(st, lt) {
      let K = new Nt(new ie(lt, lt, 1, 7), st);
      return ((K.castShadow = !0), m.add(K), K);
    }
    function v(st, lt, K) {
      (st.position.copy(lt).add(K).multiplyScalar(0.5),
        (st.scale.y = lt.distanceTo(K)),
        st.quaternion.setFromUnitVectors(p, y.subVectors(K, lt).normalize()));
    }
    let w = [-1, 1].map((st) => ({
      side: st,
      thigh: x(i, 0.085),
      shin: x(i, 0.07),
      foot: h(0.18, 0.11, 0.29, r, 0, 0, 0, m),
    }));
    for (let st of [-1, 1])
      (v(
        x(t, 0.075),
        new O(st * 0.3, 1.29, -0.08),
        new O(st * 0.3, 1.09, 0.24),
      ),
        v(x(s, 0.053), new O(st * 0.3, 1.09, 0.24), new O(st * 0.3, 1.1, 0.63)),
        u(0.065, s, st * 0.3, 1.1, 0.63, [1, 1, 1], m));
    let b = !1;
    function S(st) {
      ((b = st), (m.visible = st));
      for (let lt of [...f, ...g]) lt.visible = !st;
    }
    function R(st) {
      for (let lt of w) {
        let K = new O(lt.side * 0.135, 0.99, -0.42),
          G = new O(
            lt.side * 0.19,
            0.43 + lt.side * 0.16 * Math.cos(st),
            -0.11 + lt.side * 0.16 * Math.sin(st),
          ),
          q = G.y - K.y,
          J = G.z - K.z,
          B = Math.max(0.001, Math.hypot(q, J)),
          k = Math.sqrt(Math.max(0, 0.43 * 0.43 - (B * B) / 4)),
          X = new O(
            lt.side * 0.18,
            (K.y + G.y) / 2 + (J / B) * k,
            (K.z + G.z) / 2 - (q / B) * k,
          );
        (v(lt.thigh, K, X), v(lt.shin, X, G), lt.foot.position.copy(G));
      }
    }
    let _ = new Ft();
    ((_.name = "Golden student glider"), (_.visible = !1), n.add(_));
    let M = [],
      E = new zt({ vertexColors: !0, side: te });
    for (let st of [-1, 1]) {
      let lt = new Ft();
      ((lt.name = st < 0 ? "Left fabric wing" : "Right fabric wing"),
        _.add(lt));
      let K = [
          [st * 0.12, 1.5, 0.25],
          [st * 0.66, 1.57, 0.13],
          [st * 1.25, 1.54, -0.08],
          [st * 1.75, 1.44, -0.47],
          [st * 1.52, 1.42, -0.79],
          [st * 0.86, 1.36, -1.1],
          [st * 0.12, 1.36, -0.55],
        ],
        G = [st * 0.26, 1.46, -0.34],
        q = [
          "#f9cf58",
          "#f5c447",
          "#e8ae32",
          "#d7a131",
          "#ecc14c",
          "#ffdc72",
          "#f4cc61",
        ],
        J = [],
        B = [];
      for (let H = 0; H < K.length; H++) {
        let et = new Pt(q[H]);
        for (let at of [G, K[H], K[(H + 1) % K.length]])
          (J.push(...at), B.push(et.r, et.g, et.b));
      }
      let k = new qt();
      (k.setAttribute("position", new Bt(J, 3)),
        k.setAttribute("color", new Bt(B, 3)),
        k.computeVertexNormals());
      let X = new Nt(k, E);
      ((X.castShadow = !0), lt.add(X), M.push(lt));
    }
    let T = [];
    function C(st, lt, K = 0.017) {
      let G = new O(...st),
        q = new O(...lt),
        J = q.clone().sub(G),
        B = new ie(K, K, J.length(), 6);
      (B.applyQuaternion(new $t().setFromUnitVectors(p, J.normalize())),
        B.translate(...G.add(q).multiplyScalar(0.5).toArray()),
        T.push(B));
    }
    for (let st of [-1, 1])
      (C([st * 0.13, 1.5, 0.24], [st * 1.75, 1.44, -0.47]),
        C([st * 0.14, 1.36, -0.55], [st * 1.52, 1.42, -0.79]),
        C([st * 0.22, 1.19, -0.24], [st * 0.7, 1.54, 0.09], 0.012));
    let P = me(T, !1);
    T.forEach((st) => st.dispose());
    let I = new Nt(P, e);
    ((I.name = "Glider ribs and backpack harness"),
      (I.castShadow = !0),
      _.add(I));
    let D = new Nt(
      new Rn(0.38, 14),
      new Ce({
        color: "#26392e",
        transparent: !0,
        opacity: 0.22,
        depthWrite: !1,
      }),
    );
    ((D.rotation.x = -Math.PI / 2), (D.position.y = 0.025), n.add(D));
    let L = 0,
      z = 0,
      N = 0,
      Z = !1;
    function Y(st) {
      let lt = !!st;
      if (Z !== lt) {
        ((Z = lt),
          lt && b && S(!1),
          (_.visible = lt),
          (D.visible = !lt),
          d.position.set(0, 0, 0),
          d.rotation.set(0, 0, 0));
        for (let K of [...f, ...g]) K.rotation.set(0, 0, 0);
      }
    }
    function nt(st, lt = 0, K = 0, G = null) {
      if (Z) {
        N += st;
        let B = Number.isFinite(G?.wingBeat) ? G.wingBeat : N * 4.2,
          k = St.clamp((G?.climb || 0) / 8, -1, 1),
          X = Math.sin(B) * 0.012;
        (d.position.set(0, -0.025 + Math.sin(N * 2.1) * 0.012, -0.08),
          d.rotation.set(0.3 - k * 0.07, 0, 0));
        for (let H = 0; H < f.length; H++) {
          let et = H === 0 ? -1 : 1;
          (f[H].rotation.set(-0.23, et * 0.09, et * (1.38 + X)),
            g[H].rotation.set(0.28 + k * 0.04, 0, et * 0.045),
            (M[H].rotation.z = et * (X + 0.012)));
        }
        _.position.y = Math.sin(N * 2.1) * 0.008;
        return;
      }
      if (b) {
        (d.position.set(0, -0.05, -0.39), d.rotation.set(0.23, 0, 0), R(K));
        return;
      }
      ((d.position.z = 0), (d.rotation.x = 0), (N += st));
      let q = typeof lt == "number" ? Math.abs(lt) : 0;
      ((z = St.damp(z, Math.min(1, q / 3.8), 12, st)), (L += q * st * 2.8));
      let J = Math.sin(L) * z;
      ((g[0].rotation.x = J * 0.65),
        (g[1].rotation.x = -J * 0.65),
        (f[0].rotation.x = -J * 0.52 - 0.06),
        (f[1].rotation.x = J * 0.52 - 0.06),
        (d.position.y =
          Math.abs(Math.sin(L)) * z * 0.055 +
          Math.sin(N * 2) * (1 - z) * 0.008),
        (d.rotation.z = Math.sin(L) * z * 0.025));
    }
    function rt(st) {
      let lt = new Pt(st);
      t.color.copy(lt);
      for (let K of l) {
        for (let [G, q] of K.ranges)
          for (let J = G; J < q; J += 3)
            ((K.attribute.array[J] = lt.r),
              (K.attribute.array[J + 1] = lt.g),
              (K.attribute.array[J + 2] = lt.b));
        K.attribute.needsUpdate = !0;
      }
    }
    return { group: n, update: nt, setJacket: rt, setCycling: S, setFlying: Y };
  }
  var tM = new O(0, 1, 0),
    eM = new O();
  function w0(n) {
    let t = new Ft();
    ((t.name = "Campus bicycle"), (t.rotation.order = "YXZ"), (t.visible = !1));
    let e = new zt({ vertexColors: !0 });
    function i(R) {
      let _ = [];
      function M(P, I) {
        let D = P.index ? P.toNonIndexed() : P;
        D !== P && P.dispose();
        let L = new Pt(I),
          z = new Float32Array(D.attributes.position.count * 3);
        for (let N = 0; N < z.length; N += 3) L.toArray(z, N);
        (D.setAttribute("color", new ne(z, 3)), _.push(D));
      }
      function E(P, I, D, L) {
        let z = new O(...P),
          N = new O(...I),
          Z = new ie(D, D, z.distanceTo(N), 8);
        (Z.applyQuaternion(
          new $t().setFromUnitVectors(tM, eM.subVectors(N, z).normalize()),
        ),
          Z.translate(...z.add(N).multiplyScalar(0.5).toArray()),
          M(Z, L));
      }
      function T(P, I, D) {
        let L = new Zt(...P);
        (L.translate(...I), M(L, D));
      }
      function C(P) {
        let I = me(_, !1);
        _.forEach((L) => L.dispose());
        let D = new Nt(I, e);
        return (
          (D.name = R),
          (D.castShadow = !0),
          (D.receiveShadow = !0),
          P.add(D),
          D
        );
      }
      return { add: M, tube: E, box: T, finish: C };
    }
    let s = i("Teal diamond bicycle frame"),
      o = [0, 0.37, -0.66],
      r = [0, 0.37, 0.66],
      a = [0, 0.38, -0.11],
      c = [0, 0.96, -0.39],
      l = [0, 0.97, 0.42],
      h = "#168d87",
      u = "#bdc7c3",
      d = "#23322f";
    for (let [R, _] of [
      [o, a],
      [o, c],
      [c, a],
      [c, l],
      [a, l],
    ])
      s.tube(R, _, 0.035, h);
    (s.tube(c, [0, 1.025, -0.42], 0.024, u),
      s.box([0.23, 0.065, 0.32], [0, 1.055, -0.44], d),
      s.tube([-0.09, 0.37, -0.66], [-0.09, 0.38, -0.11], 0.014, "#344640"),
      s.tube([-0.09, 0.41, -0.66], [-0.09, 0.43, -0.11], 0.012, "#344640"));
    for (let R of [-0.66, -0.11]) {
      let _ = new ie(
        R < -0.5 ? 0.065 : 0.12,
        R < -0.5 ? 0.065 : 0.12,
        0.025,
        16,
      );
      (_.rotateZ(Math.PI / 2),
        _.translate(-0.09, R < -0.5 ? 0.37 : 0.38, R),
        s.add(_, u));
    }
    (s.tube([-0.12, 0.7, -0.57], [-0.12, 0.7, -0.88], 0.014, u),
      s.tube([0.12, 0.7, -0.57], [0.12, 0.7, -0.88], 0.014, u),
      s.box([0.3, 0.025, 0.33], [0, 0.72, -0.74], "#435650"),
      s.box([0.105, 0.055, 0.035], [0, 0.74, -0.93], "#d85b43"),
      s.finish(t));
    function f(R, _, M) {
      let E = new Ft();
      (E.position.set(0, 0.37, _), R.add(E));
      let T = i(M);
      for (let [C, P, I] of [
        [0.342, 0.033, "#28312e"],
        [0.299, 0.014, u],
      ]) {
        let D = new Es(C, P, 6, 32);
        (D.rotateY(Math.PI / 2), T.add(D, I));
      }
      T.tube([-0.06, 0, 0], [0.06, 0, 0], 0.033, u);
      for (let C = 0; C < 18; C++) {
        let P = (C * Math.PI) / 9;
        T.tube(
          [0, 0, 0],
          [0, Math.sin(P) * 0.295, Math.cos(P) * 0.295],
          0.005,
          "#b5c0bb",
        );
      }
      return (
        T.box([0.025, 0.065, 0.025], [0, 0.22, 0], "#edbd50"),
        T.box([0.025, 0.065, 0.025], [0, -0.22, 0], "#edbd50"),
        T.finish(E),
        E
      );
    }
    let g = f(t, o[2], "Rear wheel, spokes and reflectors"),
      A = new Ft();
    (A.position.set(0, 0.37, 0.66), t.add(A));
    let m = f(A, 0, "Front wheel, spokes and reflectors");
    m.position.y = 0;
    let p = i("Fork, handlebar and brake levers");
    for (let R of [-1, 1])
      (p.tube([R * 0.055, 0, 0], [R * 0.055, 0.58, -0.24], 0.019, u),
        p.tube([R * 0.055, 0.58, -0.24], [0, 0.74, -0.19], 0.025, h),
        p.tube([0, 0.74, -0.19], [R * 0.3, 0.74, -0.03], 0.016, u),
        p.tube([R * 0.22, 0.74, -0.073], [R * 0.33, 0.74, -0.013], 0.023, d),
        p.tube([R * 0.23, 0.725, 0.005], [R * 0.3, 0.7, 0.005], 0.008, u));
    (p.box([0.085, 0.055, 0.05], [0, 0.72, 0.01], "#f9eed1"), p.finish(A));
    let y = new Ft();
    (y.position.set(...a), t.add(y));
    let x = i("Turning cranks and pedals");
    for (let R of [-1, 1])
      (x.tube([R * 0.12, 0, 0], [R * 0.12, R * 0.16, 0], 0.014, u),
        x.box([0.17, 0.025, 0.075], [R * 0.19, R * 0.16, 0], d));
    x.finish(y);
    let v = new Nt(
      new Ie(0.65, 1.85),
      new Ce({
        color: "#243f30",
        transparent: !0,
        opacity: 0.16,
        depthWrite: !1,
      }),
    );
    ((v.rotation.x = -Math.PI / 2), (v.position.y = 0.02), t.add(v));
    let w = 0,
      b = 0;
    function S(R, _, M, E, T = 0) {
      ((w += _ * R * 1.75),
        (b += (_ * R) / 0.37),
        (g.rotation.x = m.rotation.x = b),
        (A.rotation.y = T * 0.35),
        (y.rotation.x = w));
      let C = Math.sin(M) * 0.66,
        P = Math.cos(M) * 0.66,
        I = n.groundHeight(E.x + C, E.z + P),
        D = n.groundHeight(E.x - C, E.z - P),
        L = -Math.atan2(I - D, 1.32),
        z = -T * Math.min(Math.abs(_) / 12, 1) * 0.13;
      return (
        t.position.copy(E),
        t.rotation.set(L, M, z, "YXZ"),
        { phase: w, slope: L, lean: z }
      );
    }
    return { group: t, update: S };
  }
  var Qs = 1.8,
    nM = 2.4,
    ko = 64,
    Ru = 360;
  function E0(n, t, e) {
    let i = !1;
    for (let s = 0, o = e.length - 1; s < e.length; o = s++) {
      let r = e[s],
        a = e[o];
      r[1] > t != a[1] > t &&
        n < ((a[0] - r[0]) * (t - r[1])) / (a[1] - r[1]) + r[0] &&
        (i = !i);
    }
    return i;
  }
  function _0(n, t, e) {
    let i = 1 / 0;
    for (let s = 0, o = e.length - 1; s < e.length; o = s++) {
      let r = e[o],
        a = e[s],
        c = a[0] - r[0],
        l = a[1] - r[1],
        h = St.clamp(
          ((n - r[0]) * c + (t - r[1]) * l) / (c * c + l * l || 1),
          0,
          1,
        );
      i = Math.min(i, Math.hypot(n - r[0] - c * h, t - r[1] - l * h));
    }
    return i;
  }
  function S0(n, t) {
    let e = new O(),
      i = new Map(),
      [s, o, r, a] = n.bounds,
      c = t.buildings || n.buildings;
    for (let T of c) {
      if (
        !T.ring?.length ||
        (T.short === "CMH" && c.some((z) => Number(z.id) === 709818275))
      )
        continue;
      let C = T.ring.map((z) => z[0]),
        P = T.ring.map((z) => z[1]),
        I =
          T.pad ??
          t.groundHeight(
            (Math.min(...C) + Math.max(...C)) / 2,
            (Math.min(...P) + Math.max(...P)) / 2,
          ),
        D = T.short === "MC" ? 7 : T.short === "E7" ? 4 : 2,
        L = {
          ring: T.ring,
          holes: [...(T.holes || []), ...(T.voids || [])],
          bottom: I + (T.minHeight || 0),
          top: I + (T.renderHeight || T.height || 8) + D,
        };
      for (
        let z = Math.floor((Math.min(...C) - Qs) / ko);
        z <= Math.floor((Math.max(...C) + Qs) / ko);
        z++
      )
        for (
          let N = Math.floor((Math.min(...P) - Qs) / ko);
          N <= Math.floor((Math.max(...P) + Qs) / ko);
          N++
        ) {
          let Z = z + "," + N;
          (i.has(Z) || i.set(Z, []), i.get(Z).push(L));
        }
    }
    let l = (T, C) =>
      i.get(Math.floor(T / ko) + "," + Math.floor(C / ko)) || [];
    function h(T, C, P, I) {
      return T.holes.some((D) => E0(C, P, D) && _0(C, P, D) > I)
        ? !1
        : E0(C, P, T.ring) || _0(C, P, T.ring) < I;
    }
    function u(T, C, P, I = Qs, D = nM) {
      if (T < s + I + 2 || T > r - I - 2 || P < o + I + 2 || P > a - I - 2)
        return !1;
      let L = t.groundHeight(T, P);
      return C < L - 0.02 || (C < L + 2.6 && t.blocked(T, P, I))
        ? !1
        : !l(T, P).some((z) => C < z.top && C + D > z.bottom && h(z, T, P, I));
    }
    function d(T, C) {
      let P = t.groundHeight(T, C);
      return (
        !t.blocked(T, C, Qs + 0.25) &&
        (!t.isWater(T, C) || t.hasBridge(T, C)) &&
        !t.inTransitCorridor?.(T, C) &&
        u(T, P + 0.05, C)
      );
    }
    function f(T) {
      if (d(T.x, T.z)) return { x: T.x, y: t.groundHeight(T.x, T.z), z: T.z };
      let C = [];
      for (let I of n.paths)
        if (["footway", "path", "pedestrian", "cycleway"].includes(I.type))
          for (let D = 1; D < I.points.length; D++) {
            let L = I.points[D - 1],
              z = I.points[D],
              N = z[0] - L[0],
              Z = z[1] - L[1],
              Y = St.clamp(
                ((T.x - L[0]) * N + (T.z - L[1]) * Z) / (N * N + Z * Z || 1),
                0,
                1,
              ),
              nt = L[0] + N * Y,
              rt = L[1] + Z * Y,
              st = Math.hypot(nt - T.x, rt - T.z);
            st < 170 && C.push({ x: nt, z: rt, distance: st });
          }
      for (let I = 6; I <= 166; I += 8)
        for (let D = 0; D < Math.PI * 2; D += Math.PI / 10)
          C.push({
            x: T.x + Math.sin(D) * I,
            z: T.z + Math.cos(D) * I,
            distance: I + 3,
          });
      C.sort((I, D) => I.distance - D.distance);
      let P = C.find((I) => d(I.x, I.z));
      return P ? { x: P.x, y: t.groundHeight(P.x, P.z), z: P.z } : null;
    }
    let g = !1,
      A = null,
      m = 0,
      p = 0,
      y = 0,
      x = 0,
      v = 0,
      w = {
        airborne: !1,
        heading: 0,
        pitch: 0,
        bank: 0,
        climb: 0,
        speed: 0,
        wingBeat: 0,
        velocity: e,
        groundHeight: 0,
        landing: !1,
        altitude: 0,
      };
    function b() {
      ((g = !1),
        (A = null),
        (p = 0),
        (x = 0),
        e.set(0, 0, 0),
        (w.airborne = !1),
        (w.landing = !1),
        (w.altitude = 0),
        (w.speed = 0),
        (w.pitch = 0),
        (w.bank = 0),
        (w.climb = 0));
    }
    function S(T, C, P = 0) {
      let I = P ? t.groundHeight(T.x, T.z) + Math.min(P, Ru) : T.y + 0.15;
      return u(T.x, I, T.z)
        ? ((g = !0),
          (A = null),
          (p = P ? 0 : 0.8),
          (v = C),
          (y = 0),
          (x = 0),
          e.set(0, 0, 0),
          (T.y = I),
          M(T, C, 0),
          !0)
        : !1;
    }
    function R(T) {
      if (A) return ((A = null), !0);
      let C = f(T);
      if (!C) return !1;
      let P = Math.hypot(C.x - T.x, C.z - T.z),
        I = !0,
        D = T.y;
      for (let L = 0; L <= P; L += 1.5) {
        let z = P ? L / P : 0,
          N = St.lerp(T.x, C.x, z),
          Z = St.lerp(T.z, C.z, z);
        u(N, T.y, Z) || (I = !1);
        for (let Y of l(N, Z)) h(Y, N, Z, Qs) && (D = Math.max(D, Y.top + 0.6));
      }
      if (((m = I ? T.y : D), !I)) {
        for (let L = T.y; L <= m; L += 0.5) if (!u(T.x, L, T.z)) return !1;
      }
      return ((A = C), (p = 0), !0);
    }
    function _(T) {
      let C = f(T);
      return C ? (T.set(C.x, C.y, C.z), b(), !0) : !1;
    }
    function M(T, C, P) {
      let I = P ? Math.atan2(Math.sin(C - v), Math.cos(C - v)) / P : 0;
      return (
        (x = St.damp(x, St.clamp(-I * 0.22, -0.42, 0.42), 5, P)),
        (w.airborne = g),
        (w.heading = C),
        (w.speed = e.length()),
        (w.climb = e.y),
        (w.pitch = St.clamp(
          Math.atan2(e.y, Math.hypot(e.x, e.z) + 10),
          -0.34,
          0.34,
        )),
        (w.bank = x),
        (w.wingBeat = y * 2.8),
        (w.groundHeight = t.groundHeight(T.x, T.z)),
        (w.altitude = Math.max(0, T.y - w.groundHeight)),
        (w.landing = !!A),
        (v = C),
        w
      );
    }
    function E(T, C, P, I = {}) {
      if (!g) return M(C, P, T);
      y += T;
      let D = St.clamp(I.forward || 0, -1, 1),
        L = St.clamp(I.vertical || 0, -1, 1),
        z = Math.sin(P) * D * (I.fast ? 32 : 21),
        N = Math.cos(P) * D * (I.fast ? 32 : 21),
        Z = L * (I.fast ? 16 : 10);
      if ((p > 0 && ((p = Math.max(0, p - T)), (Z = Math.max(Z, 4))), A)) {
        let nt = A.x - C.x,
          rt = A.z - C.z,
          st = Math.hypot(nt, rt),
          K = C.y < m - 0.35 ? 0 : Math.min(12, st * 1.9);
        ((z = st ? (nt / st) * K : 0), (N = st ? (rt / st) * K : 0));
        let G = st < 1.2 ? A.y : m;
        Z = St.clamp((G - C.y) * 2.1, -8, 9);
      }
      ((e.x = St.damp(e.x, z, D || A ? 2.8 : 4.5, T)),
        (e.z = St.damp(e.z, N, D || A ? 2.8 : 4.5, T)),
        (e.y = St.damp(e.y, Z, 4.5, T)));
      let Y = Math.max(1, Math.ceil((e.length() * T) / 0.5));
      for (let nt = 0; nt < Y; nt++) {
        let rt = T / Y,
          st = St.clamp(C.x + e.x * rt, s + 4, r - 4),
          lt = St.clamp(C.z + e.z * rt, o + 4, a - 4),
          K = t.groundHeight(st, lt),
          G = t.isWater(st, lt) && !t.hasBridge(st, lt),
          q = G ? Math.max(K, t.waterHeight?.(st, lt) ?? K) + 2 : K,
          J = St.clamp(C.y + e.y * rt, q, K + Ru);
        if (
          (u(st, C.y, lt)
            ? ((C.x = st), (C.z = lt))
            : (u(st, C.y, C.z) ? (C.x = st) : (e.x = 0),
              u(C.x, C.y, lt) ? (C.z = lt) : (e.z = 0)),
          u(C.x, J, C.z) ? (C.y = J) : (e.y = 0),
          C.y <= q + 0.06 && !G && d(C.x, C.z) && e.y <= 0 && p <= 0)
        ) {
          ((C.y = t.groundHeight(C.x, C.z)), b());
          break;
        }
        (J >= K + Ru || (G && J <= q + 0.01)) && (e.y = 0);
      }
      return M(C, P, T);
    }
    return {
      velocity: e,
      clearAt: u,
      takeoff: S,
      requestLanding: R,
      landImmediately: _,
      reset: b,
      update: E,
      stopMotion() {
        e.set(0, 0, 0);
      },
      get active() {
        return g;
      },
      get landing() {
        return !!A;
      },
      get landingTarget() {
        return A;
      },
      status: () => ({
        ...w,
        landingTarget: A && { ...A },
        velocity: e.toArray(),
      }),
    };
  }
  /*! Short edited calls from "Canada Geese Honks" by Kinoton, Freesound 423346.
   * CC0 1.0 https://creativecommons.org/publicdomain/zero/1.0/
   * https://freesound.org/people/Kinoton/sounds/423346/
   * The recording was cropped, filtered, faded and resampled to 12 kHz mono PCM.
   */ var iM = [
    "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",
  ];
  function T0() {
    let n = null,
      t = null,
      e = null,
      i = !0,
      s = -1 / 0,
      o = 0,
      r = new Set();
    function a() {
      if (n) return;
      let u = globalThis.AudioContext || globalThis.webkitAudioContext;
      ((n = new u()),
        (t = n.createGain()),
        (t.gain.value = 0.8),
        t.connect(n.destination),
        (e = iM.map((d) => {
          let f = atob(d),
            g = n.createBuffer(1, f.length / 2, 12e3),
            A = g.getChannelData(0);
          for (let m = 0; m < A.length; m++) {
            let p = f.charCodeAt(m * 2) | (f.charCodeAt(m * 2 + 1) << 8);
            A[m] = (p > 32767 ? p - 65536 : p) / 32768;
          }
          return g;
        })));
    }
    function c(u, d, f, g, A) {
      if (r.size >= 6) return;
      let m = n.createBufferSource(),
        p = n.createGain(),
        y = n.createStereoPanner();
      ((m.buffer = e[u]),
        (m.playbackRate.value = g),
        (p.gain.value = f),
        (y.pan.value = A),
        m.connect(p).connect(y).connect(t),
        r.add(m),
        (m.onended = () => {
          (r.delete(m), m.disconnect(), p.disconnect(), y.disconnect());
        }),
        m.start(d));
    }
    function l(u) {
      if (((u = !!u), i === u || ((i = u), (s = -1 / 0), !n))) return;
      let d = n.currentTime;
      if (
        (t.gain.cancelScheduledValues(d),
        t.gain.setTargetAtTime(i ? 0.8 : 0, d, 0.012),
        !i)
      )
        for (let f of r) f.stop(d + 0.04);
    }
    function h(u = {}) {
      if ((u.enabled !== void 0 && l(u.enabled), !i)) return !1;
      let d = performance.now() / 1e3;
      if (d - s < 0.9) return !1;
      try {
        (a(), n.state !== "running" && n.resume().catch(() => {}));
        let f = n.currentTime + 0.012;
        (c(o, f, 0.36, 0.93 + Math.random() * 0.1, 0),
          (o = (o + 1) % 2),
          (s = d));
        let g = Math.max(0, u.flock || u.joined || 0),
          A = u.riding ? 0 : Math.min(3, Math.ceil(g / 12));
        for (let m = 0; m < A; m++) {
          let p = f + 0.55 + m * 0.31 + Math.random() * 0.15;
          c(
            1 + (m % 2),
            p,
            0.09 + Math.random() * 0.045,
            0.9 + Math.random() * 0.2,
            (Math.random() - 0.5) * 1.3,
          );
        }
        return !0;
      } catch {
        return !1;
      }
    }
    return { honk: h, setEnabled: l };
  }
  var sM = new O(0, 1, 0),
    R0 = new O(0, 0, 1);
  function P0(n, t) {
    let e = n.index ? n.toNonIndexed() : n;
    e !== n && n.dispose();
    let i = new Float32Array(e.attributes.position.count * 3),
      s = new Pt(t);
    for (let o = 0; o < e.attributes.position.count; o++) s.toArray(i, o * 3);
    return (e.setAttribute("color", new ne(i, 3)), e.deleteAttribute("uv"), e);
  }
  function Pn(n, t, e, i = 12) {
    let s = new Qe(1, i, 7);
    return (s.scale(...t), s.translate(...n), P0(s, e));
  }
  function oM(n) {
    let t = me(n, !1);
    return (n.forEach((e) => e.dispose()), t);
  }
  function rM() {
    let n = [
      Pn([0, 0, -0.065], [0.235, 0.185, 0.43], "#827d6d"),
      Pn([0, -0.075, 0.015], [0.208, 0.115, 0.37], "#dfddcb"),
      Pn([0, 0.105, -0.12], [0.185, 0.095, 0.36], "#727768"),
      Pn([0, -0.025, -0.445], [0.19, 0.1, 0.21], "#eeeada"),
      Pn([0, 0, 0.37], [0.09, 0.091, 0.22], "#222c29"),
      Pn([0, 0.045, 0.64], [0.059, 0.065, 0.3], "#222c29"),
      gooseHead().scale(1.42,1.42,1.42).translate(0,.053,.94),
    ];
    for (let t = -2; t <= 2; t++) {
      let e = new Qe(1, 7, 4);
      (e.scale(0.042, 0.021, 0.165),
        e.rotateY(-t * 0.065),
        e.translate(t * 0.048, -0.015, -0.595 + Math.abs(t) * 0.012),
        n.push(P0(e, t % 2 ? "#343c34" : "#41483d")));
    }
    for (let t of [-1, 1])
      n.push(
        Pn([t * 0.065, -0.145, -0.38], [0.028, 0.028, 0.115], "#28322b", 7),
      );
    return oM(n);
  }
  function C0(n, t) {
    let e = t
        ? [
            [0, 0.16],
            [0.22, 0.135],
            [0.51, -0.025],
            [0.73, -0.27],
            [0.71, -0.35],
            [0.57, -0.28],
            [0.69, -0.44],
            [0.63, -0.5],
            [0.47, -0.36],
            [0.55, -0.59],
            [0.47, -0.63],
            [0.32, -0.43],
            [0.34, -0.64],
            [0.25, -0.67],
            [0.15, -0.43],
            [0, -0.29],
          ]
        : [
            [0, 0.2],
            [0.29, 0.205],
            [0.56, 0.15],
            [0.59, -0.23],
            [0.5, -0.34],
            [0.43, -0.37],
            [0.35, -0.32],
            [0.27, -0.36],
            [0.18, -0.29],
            [0.1, -0.32],
            [0, -0.16],
          ],
      i = new Pe(e.map((u) => new Ct(...u))),
      s = new Ve(i, { depth: 0.028, bevelEnabled: !1 });
    (s.rotateX(Math.PI / 2), s.scale(n, 1, 1));
    let o = s.index ? s.toNonIndexed() : s;
    o !== s && s.dispose();
    let r = o.attributes.position,
      a = new Float32Array(r.count * 3),
      c = new Pt(t ? "#62695d" : "#868575"),
      l = new Pt("#a4a18c"),
      h = new Pt("#26332c");
    for (let u = 0; u < r.count; u++) {
      let d = Math.abs(r.getX(u)),
        f = r.getZ(u);
      (t && (d > 0.25 || f < -0.3) ? h : f > 0.06 ? l : c).toArray(a, u * 3);
    }
    if ((o.setAttribute("color", new ne(a, 3)), o.deleteAttribute("uv"), n < 0))
      for (let u = 0; u < r.count; u += 3)
        for (let d of Object.values(o.attributes))
          for (let f = 0; f < d.itemSize; f++) {
            let g = (u + 1) * d.itemSize + f,
              A = (u + 2) * d.itemSize + f,
              m = d.array[g];
            ((d.array[g] = d.array[A]), (d.array[A] = m));
          }
    return (o.computeVertexNormals(), o);
  }
  function aM(n, t, e, i) {
    return (
      n + Math.atan2(Math.sin(t - n), Math.cos(t - n)) * (1 - Math.exp(-e * i))
    );
  }
  function cM(n) {
    let t = new Map(),
      e = 60;
    for (let s of n.buildings || []) {
      let o = s.ring;
      if (!o?.length) continue;
      let r = o.map((l) => l[0]),
        a = o.map((l) => l[1]),
        c = s.bounds || [
          Math.min(...r),
          Math.min(...a),
          Math.max(...r),
          Math.max(...a),
        ];
      for (let l = Math.floor(c[0] / e); l <= Math.floor(c[2] / e); l++)
        for (let h = Math.floor(c[1] / e); h <= Math.floor(c[3] / e); h++) {
          let u = l + "," + h;
          (t.has(u) || t.set(u, []), t.get(u).push(s));
        }
    }
    function i(s, o, r) {
      let a = !1;
      for (let c = 0, l = r.length - 1; c < r.length; l = c++) {
        let h = r[c],
          u = r[l];
        h[1] > o != u[1] > o &&
          s < ((u[0] - h[0]) * (o - h[1])) / (u[1] - h[1]) + h[0] &&
          (a = !a);
      }
      return a;
    }
    return (s, o) => {
      let r = -1 / 0;
      for (let a of t.get(Math.floor(s / e) + "," + Math.floor(o / e)) || []) {
        if (
          !i(s, o, a.ring) ||
          a.holes?.some((l) => i(s, o, l)) ||
          a.voids?.some((l) => i(s, o, l))
        )
          continue;
        let c = a.pad ?? n.groundHeight(s, o);
        r = Math.max(r, c + (a.renderHeight ?? a.height ?? 12));
      }
      return r;
    };
  }
  function I0(n, t, e, i = [-1 / 0, -1 / 0, 1 / 0, 1 / 0]) {
    let s = new Ft();
    s.name = "Following airborne Canada geese";
    let o = t.length,
      r = new zt({ vertexColors: !0, side: te }),
      a = new we(rM(), r, o);
    a.name = "Long-necked flight bodies and white cheek patches";
    let c = [-1, 1].map((q) => new we(C0(q, !1), r, o)),
      l = [-1, 1].map((q) => new we(C0(q, !0), r, o)),
      h = [a, ...c, ...l];
    (c.forEach(
      (q, J) =>
        (q.name = `${J ? "Right" : "Left"} articulated inner flight wings`),
    ),
      l.forEach(
        (q, J) => (q.name = `${J ? "Right" : "Left"} dark primary feathers`),
      ));
    for (let q of h)
      ((q.count = 0),
        (q.frustumCulled = !1),
        (q.castShadow = !0),
        q.instanceMatrix.setUsage(pn),
        s.add(q));
    let u = cM(n),
      d = [],
      f = new O(),
      g = new O(),
      A = new O(),
      m = new O(),
      p = new O(),
      y = new O(),
      x = new O(),
      v = new O(),
      w = new O(),
      b = new O(),
      S = new pe(),
      R = new $t(),
      _ = new $t(),
      M = new $t(),
      E = new $t(),
      T = new $t(),
      C = new dn(0, 0, 0, "YXZ"),
      P = !1,
      I = 0,
      D = 0,
      L = 0,
      z = 0,
      N = 0;
    function Z(q) {
      if (!q) return { back: 3.8, side: 0, row: 0 };
      let J = Math.ceil(q / 2),
        B = q % 2 ? -1 : 1;
      return { back: 3.2 + J * 3.4, side: B * (0.5 + J * 2.25), row: J };
    }
    function Y(q) {
      let J = q;
      for (let k = d.length - 1; k > 0; k--) {
        let X = d[k],
          H = d[k - 1],
          et = Math.hypot(X.x - H.x, X.y - H.y, X.z - H.z);
        if (!(et < 0.001)) {
          if (J <= et) {
            let at = J / et;
            (g.set(
              X.x + (H.x - X.x) * at,
              X.y + (H.y - X.y) * at,
              X.z + (H.z - X.z) * at,
            ),
              A.set(X.x - H.x, X.y - H.y, X.z - H.z).normalize(),
              (N = X.heading));
            return;
          }
          J -= et;
        }
      }
      let B = d[0];
      ((N = B.heading),
        A.set(
          Math.sin(B.heading),
          B.pitch || 0,
          Math.cos(B.heading),
        ).normalize(),
        g.set(B.x, B.y, B.z).addScaledVector(A, -J));
    }
    function nt(q) {
      let J = Z(q.slot);
      Y(J.back);
      let k = Math.hypot(A.x, A.z) > 0.02 ? Math.atan2(A.x, A.z) : N,
        X = A.y * A.y;
      return (
        m.copy(g),
        (m.x += Math.cos(k) * J.side - Math.sin(k) * J.back * X),
        (m.z -= Math.sin(k) * J.side + Math.cos(k) * J.back * X),
        (m.y = Math.max(
          m.y + 1 + Math.sin(I * 0.47 + q.phase) * 0.08,
          u(m.x, m.z) + 2,
        )),
        J
      );
    }
    function rt(q, J = 0) {
      if (P) return;
      (t.some((X) => X.following) || e(q, 7),
        (P = !0),
        (D = J),
        f.copy(q),
        (d.length = 0),
        d.push({ x: q.x, y: q.y, z: q.z, heading: J, pitch: 0 }));
      let k = q.y - n.groundHeight(q.x, q.z) > 20;
      for (let X of t) {
        if (!X.following) continue;
        let H = n.groundHeight(X.x, X.z) + 0.58;
        ((X.air = {
          y: H,
          velocity: new O(),
          pitch: 0.1,
          bank: 0,
          progress: 0,
          landing: !1,
          launchGlide: 0,
          beat: I * 7.3 + X.slot * 0.36 + X.stubborn * 0.3,
        }),
          k &&
            (nt(X),
            (X.x = m.x),
            (X.z = m.z),
            (X.air.y = m.y),
            (X.air.launchGlide = 2.8),
            (X.yaw = J),
            (X.air.progress = 1)));
      }
    }
    function st(q, J) {
      let B = n.findOpenPoint(q, J, 90);
      if (!Number.isFinite(u(...B))) return B;
      for (let k = 3; k <= 90; k += 3)
        for (let X = 0; X < Math.PI * 2; X += Math.PI / 6) {
          let H = St.clamp(B[0] + Math.sin(X) * k, i[0] + 3, i[2] - 3),
            et = St.clamp(B[1] + Math.cos(X) * k, i[1] + 3, i[3] - 3);
          if (!(
            n.blocked(H, et, 0.5) ||
            n.isWater?.(H, et) ||
            Number.isFinite(u(H, et))
          ))
            return [H, et];
        }
      return B;
    }
    function lt(q) {
      P = !1;
      for (let J of t) {
        if (!J.air) continue;
        let B = Z(J.slot),
          k = St.clamp(B.side, -30, 30),
          X = q.x - Math.sin(D) * Math.min(B.back, 38) + Math.cos(D) * k,
          H = q.z - Math.cos(D) * Math.min(B.back, 38) - Math.sin(D) * k,
          et = St.clamp(X, i[0] + 3, i[2] - 3),
          at = St.clamp(H, i[1] + 3, i[3] - 3),
          dt = st(et, at);
        ((J.air.landing = !0),
          (J.air.landingX = dt[0]),
          (J.air.landingZ = dt[1]),
          J.air.velocity.multiplyScalar(0.25));
      }
    }
    function K(q, J, B = {}) {
      if (((q = Math.min(0.075, Math.max(0, q))), !!q)) {
        if (
          ((I += q),
          B.airborne && !P && rt(J, B.heading || D),
          !B.airborne && P && lt(J),
          P)
        ) {
          ((D = B.heading ?? D),
            y.copy(J).sub(f),
            y.length() > 100 &&
              ((d.length = 0),
              d.push({
                x: J.x,
                y: J.y,
                z: J.z,
                heading: D,
                pitch: B.pitch || 0,
              })));
          let k = y.length() / q;
          L = St.damp(L, B.speed ?? k, 5, q);
          let X = d[d.length - 1];
          (Math.hypot(J.x - X.x, J.y - X.y, J.z - X.z) >= 0.3
            ? (d.push({
                x: J.x,
                y: J.y,
                z: J.z,
                heading: D,
                pitch: B.pitch || 0,
              }),
              d.length > 2400 && d.shift())
            : d.length === 1 && ((X.heading = D), (X.pitch = B.pitch || 0)),
            f.copy(J));
        }
        for (let k of t) {
          P &&
            k.following &&
            !k.air &&
            (k.air = {
              y: n.groundHeight(k.x, k.z) + 0.58,
              velocity: new O(),
              pitch: 0.1,
              bank: 0,
              progress: 0,
              landing: !1,
              launchGlide: 0,
              beat: I * 7.3 + k.slot * 0.36 + k.stubborn * 0.3,
            });
          let X = k.air;
          if (!X) continue;
          ((k.voice = Math.max(0, k.voice - q * 1.6)),
            (X.progress = Math.min(1, X.progress + q * 0.42)),
            (X.launchGlide = Math.max(0, X.launchGlide - q)));
          let H = 1 - St.smoothstep(X.progress, 0, 0.7);
          X.beat += q * (7.3 + H * 1.5);
          let et = k.yaw;
          if (P) {
            nt(k);
            let vt = m.y - X.y;
            (p.copy(A).multiplyScalar(Math.max(0, L)),
              y.set(m.x - k.x, vt, m.z - k.z),
              p.addScaledVector(y, 2.7));
            let ht = Math.max(14, L + 15);
            p.length() > ht && p.setLength(ht);
            let Gt = St.smoothstep(X.y - n.groundHeight(k.x, k.z), 0.45, 3);
            ((p.x *= 0.28 + Gt * 0.72),
              (p.z *= 0.28 + Gt * 0.72),
              (p.y = St.clamp(p.y, -8, 12)),
              X.velocity.lerp(p, 1 - Math.exp(-q * 5.2)));
            let Rt = k.x + X.velocity.x * q,
              V = k.z + X.velocity.z * q,
              U = u(Rt, V) + 1.4;
            (X.y < U
              ? ((X.velocity.x *= 0.7),
                (X.velocity.z *= 0.7),
                (X.velocity.y = Math.max(
                  X.velocity.y,
                  Math.min(10, (U - X.y) * 2),
                )))
              : ((k.x = Rt), (k.z = V)),
              (X.y += X.velocity.y * q),
              (et =
                L > 2 && Math.hypot(X.velocity.x, X.velocity.z) > 0.3
                  ? Math.atan2(X.velocity.x, X.velocity.z)
                  : D));
          } else {
            let vt = n.groundHeight(X.landingX, X.landingZ) + 0.58,
              ht = Math.max(0, X.y - vt),
              Gt = 1 - Math.exp(-q * (ht > 2 ? 1.5 : 3.5)),
              Rt = (X.landingX - k.x) * Gt,
              V = (X.landingZ - k.z) * Gt,
              U = u(k.x + Rt, k.z + V) + 1.4;
            X.y >= U && ((k.x += Rt), (k.z += V));
            let ft = Math.max(vt, u(k.x, k.z) + 1.4);
            if (
              (X.y < U
                ? (X.y += q * Math.min(8, U - X.y))
                : (X.y = Math.max(
                    ft,
                    X.y - q * Math.min(9, Math.max(0.45, ht * 1.6)),
                  )),
              X.velocity.set(Rt / q, -Math.min(9, ht * 1.6), V / q),
              Math.hypot(Rt, V) > 0.01 && (et = Math.atan2(Rt, V)),
              X.y <= vt + 0.045 &&
                Math.hypot(k.x - X.landingX, k.z - X.landingZ) < 0.32)
            ) {
              ((k.x = X.landingX),
                (k.z = X.landingZ),
                (k.air = null),
                (k.speed = 0),
                (k.targetX = k.x),
                (k.targetZ = k.z));
              continue;
            }
          }
          let at = Math.atan2(Math.sin(et - k.yaw), Math.cos(et - k.yaw)),
            dt = St.clamp(
              -at * 0.75 + (P ? (B.bank || 0) * 0.32 : 0),
              -0.65,
              0.65,
            );
          X.bank = St.damp(X.bank, dt, 5, q);
          let gt = Math.hypot(X.velocity.x, X.velocity.z),
            wt = St.clamp(
              -Math.atan2(X.velocity.y, Math.max(5, gt)),
              -0.35,
              0.35,
            );
          ((X.pitch = St.damp(X.pitch, wt, 4, q)),
            (k.yaw = aM(k.yaw, et, 5, q)),
            (k.speed = gt));
        }
      }
    }
    function G(q) {
      z = 0;
      for (let J of t) {
        let B = J.air;
        if (!B || Math.hypot(J.x - q.x, B.y - (q.y || 0), J.z - q.z) > 240)
          continue;
        let k = z++;
        (x.set(J.x, B.y + Math.sin(I * 2.2 + J.phase) * 0.025, J.z),
          C.set(B.pitch, J.yaw, B.bank, "YXZ"),
          R.setFromEuler(C),
          b.setScalar(J.size),
          S.compose(x, R, b),
          a.setMatrixAt(k, S));
        let X = 1 - St.smoothstep(B.progress, 0, 0.7),
          H = B.beat,
          et = (I + J.slot * 0.31) % 9.8,
          at = P
            ? St.smoothstep(et, 5.7, 6.5) * (1 - St.smoothstep(et, 8.8, 9.6))
            : 0,
          dt = Math.max(at, St.smoothstep(B.launchGlide, 0, 0.5)),
          gt = Math.sin(H) * (0.58 + X * 0.17) * (1 - dt * 0.92) + 0.055,
          wt = Math.sin(H - 0.55) * 0.19 * (1 - dt * 0.9) - Math.sin(H) * 0.08;
        for (let vt = 0; vt < 2; vt++) {
          let ht = vt ? 1 : -1;
          (v
            .set(ht * 0.18, 0.025, 0.075)
            .multiplyScalar(J.size)
            .applyQuaternion(R)
            .add(x),
            T.setFromAxisAngle(R0, ht * gt),
            _.copy(R).multiply(T),
            S.compose(v, _, b),
            c[vt].setMatrixAt(k, S),
            w
              .set(ht * 0.55 * J.size, 0, 0)
              .applyQuaternion(_)
              .add(v),
            E.setFromAxisAngle(R0, ht * wt),
            M.copy(_).multiply(E),
            T.setFromAxisAngle(sM, ht * (0.04 + Math.max(0, gt) * 0.1)),
            M.multiply(T),
            S.compose(w, M, b),
            l[vt].setMatrixAt(k, S));
        }
      }
      for (let J of h)
        ((J.count = z),
          J.instanceMatrix.clearUpdateRanges(),
          z && J.instanceMatrix.addUpdateRange(0, z * 16),
          (J.instanceMatrix.needsUpdate = !0));
    }
    return {
      group: s,
      beginFlight: rt,
      update: K,
      refreshVisible: G,
      get active() {
        return P;
      },
      get visibleCount() {
        return z;
      },
      snapshot: () =>
        t
          .filter((q) => q.air)
          .map((q) => ({
            slot: q.slot,
            x: q.x,
            y: q.air.y,
            z: q.z,
            yaw: q.yaw,
            bank: q.air.bank,
            landing: q.air.landing,
          })),
    };
  }
  function El(n, t) {
    let e = new Pt(t),
      i = new Float32Array(n.attributes.position.count * 3);
    for (let s = 0; s < i.length; s += 3)
      ((i[s] = e.r), (i[s + 1] = e.g), (i[s + 2] = e.b));
    return (n.setAttribute("color", new ne(i, 3)), n);
  }
  function Cu(n) {
    let t = n.map((s) => (s.index ? s.toNonIndexed() : s)),
      e = t.reduce((s, o) => s + o.attributes.position.count, 0),
      i = new qt();
    for (let s of ["position", "normal", "color"]) {
      let o = new Float32Array(e * 3),
        r = 0;
      for (let a of t)
        (o.set(a.attributes[s].array, r), (r += a.attributes[s].array.length));
      i.setAttribute(s, new ne(o, 3));
    }
    for (let s of n) s.dispose();
    for (let s = 0; s < t.length; s++) t[s] !== n[s] && t[s].dispose();
    return (i.computeBoundingSphere(), i);
  }
  function Ne(n, t, e, i = 10) {
    let s = new Qe(1, i, 6);
    return (s.scale(...t), s.translate(...n), El(s, e));
  }
  // Branta canadensis, local +Z forward, +Y upright. The rings follow the
  // silhouette of a standing adult. All birds share the same mesh buffers.
  // Plumage reference: https://www.allaboutbirds.org/guide/Canada_Goose/id
  function goosePatch(rows, cols, sample, reverse = false, closed = false) {
    const positions = [], colours = [], faces = [];
    const stride = closed ? cols : cols + 1;
    const colour = new Pt();
    for (let row = 0; row <= rows; row++) {
      for (let col = 0; col < stride; col++) {
        const [x, y, z, tint] = sample(row / rows, col / cols, row);
        positions.push(x, y, z);
        colours.push(...colour.set(tint).toArray());
        if (!row || col >= cols) continue;
        const a = row * stride + col;
        const b = row * stride + (col + 1) % stride;
        if (reverse) faces.push(a - stride, b, a, a - stride, b - stride, b);
        else faces.push(a - stride, a, b, a - stride, b, b - stride);
      }
    }
    const mesh = new qt();
    mesh.setAttribute("position", new ne(new Float32Array(positions), 3));
    mesh.setAttribute("color", new ne(new Float32Array(colours), 3));
    mesh.setIndex(faces);
    mesh.computeVertexNormals();
    return mesh;
  }
  function gooseProfile(rings, segments, paint, upright = false) {
    return goosePatch(rings.length - 1, segments, (u, v, row) => {
      const [distance, centre, width, depth] = rings[row];
      const a = v * Math.PI * 2;
      const x = Math.sin(a) * width, d = Math.cos(a) * depth;
      const tint = paint(distance, Math.cos(a));
      return upright ? [x, distance, centre - d, tint] : [x, centre + d, distance, tint];
    }, false, true);
  }
  function gooseHead() {
    // High rounded crown, broad flat bill and continuous cream chinstrap.
    const skull = [
      [-.098,-.006,0,0],[-.084,.003,.043,.042],[-.055,.004,.061,.058],
      [-.014,.003,.068,.064],[.026,.004,.066,.061],[.061,.001,.055,.05],
      [.082,-.009,.042,.033],[.094,-.017,.028,.018],
    ];
    const parts = [
      gooseProfile(skull, 12, (z, c) => c > .47 ? "#222224" : "#17191c"),
      gooseProfile([
        [.066,-.009,.036,.032],[.086,-.018,.042,.027],
        [.126,-.029,.038,.017],[.152,-.032,.029,.013],[.162,-.035,.014,.008],
        [.163,-.036,0,0],
      ], 10, (z,c) => c < -.68 ? "#373438" : c < -.1 ? "#15151a" : "#24262c"),
    ];
    for (const side of [-1,1]) {
      parts.push(goosePatch(6, 5, (u,v) => {
        const theta = 1.045 + 1.99 * u;
        const rear = -.065 + .023 * u;
        const front = -.034 + .097 * Math.sin(1.66*u);
        const z = rear + v * (front - rear);
        const j = skull.findIndex(p => p[0] > z);
        const a = skull[j-1], b = skull[j];
        const t = (z-a[0])/(b[0]-a[0]);
        const q = i => a[i] + (b[i] - a[i]) * t;
        return [side*(q(2)+.0038)*Math.sin(theta),q(1)+(q(3)+.0038)*Math.cos(theta),z,u>.86?"#ded7c8":"#f4efe4"];
      }, side>0));
      parts.push(
        Ne([side*.061,.025,.021],[.008,.013,.012],"#574333",6),
        Ne([side*.065,.026,.021],[.007,.009,.009],"#0a0b0b",6),
        Ne([side*.0718,.029,.023],[.0017,.002,.002],"#e1dfce",4),
        Ne([side*.036,-.014,.104],[.0025,.0031,.008],"#101014",5),
      );
    }
    return Cu(parts);
  }
  function gooseNeck() {
    const head = gooseHead().translate(0,.367,.08);
    const neck = gooseProfile([
      [-.055,-.021,.077,.078],[-.004,-.005,.069,.063],[.052,-.008,.056,.054],
      [.117,-.029,.045,.046],[.181,-.041,.043,.04],[.238,-.038,.042,.039],
      [.294,-.021,.045,.043],[.338,.004,.048,.049],[.367,.036,.047,.045],
    ], 10, (d,c) => c>.68 ? "#222325" : c<-.72 ? "#2c2a2b" : "#181a1c", true);
    return Cu([neck,head]);
  }
  function lM() {
    const body = [
      [-.508,.293,0,0],[-.438,.313,.091,.053],[-.312,.342,.145,.093],
      [-.208,.37,.18,.139],[-.072,.399,.201,.186],[.059,.416,.198,.203],
      [.181,.441,.175,.167],[.296,.48,.142,.12],[.371,.498,.099,.093],
      [.422,.503,.058,.061],[.435,.511,0,0],
    ];
    const parts = [gooseProfile(body,16,(z,c)=>{
      if (z<-.175 && c<-.21) return "#faf4e7";
      if (c<-.69) return z<.04 ? "#e4d9c8" : "#ebddc8";
      if (z>.29) return c>0 ? "#d4c3a8" : "#e0d4bc";
      if (c<-.04) return z>.16 ? "#bca990" : "#998471";
      return z>.175 ? "#a8957e" : "#786555";
    })];
    for (const side of [-1,1]) {
      parts.push(gooseProfile([
        [.182,.004,.012,.016],[.201,.015,.028,.032],
        [.224,.023,.041,.054],[.282,.052,.063,.078],
      ],8,y=>y>.22?"#b5a084":"#84745e",true).translate(side*.088,0,0));
      // Scalloped rows of overlapping coverts curve around the flanks.
      // Darker primaries extend over the white rump, just above the tail.
      for(let layer=0;layer<4;layer++) {
        const count = 5 + layer;
        for(let j=0;j<count;j++) {
          parts.push(goosePatch(3, 3, (u,v,row) => {
            const t = (j+v)/count;
            const theta = .046 + t*(1.83-.14*layer) + u*.092;
            const rear = [-.47,-.276,-.146,-.042][layer];
            const leading = [-.218,-.079,.027,.163][layer];
            const z = rear + (leading-rear)*u + .087*Math.pow(t,2) +
              .033*Math.pow(2*v-1,2)*(1-u);
            const i = body.findIndex(b=>b[0]>z), a = body[i-1], b = body[i];
            const q = k => a[k]+(b[k]-a[k])*(z-a[0])/(b[0]-a[0]);
            const lift = .008+layer*.0026 + .006*Math.sin(v*Math.PI);
            const colour = layer===0 ? (row===0?"#504b44":"#403b38") :
              row===0 ? "#b39b80" : ["#866d58","#715947","#705c4f","#917862"][(j+layer)%4];
            return [side*(q(2)+lift)*Math.sin(theta),q(1)+(q(3)+lift)*Math.cos(theta),z,colour];
          },side<0));
        }
      }
    }
    for(let j=-2;j<=2;j++){
      const feather = new Qe(1,6,3);
      feather.scale(.043,.012,.125);
      feather.rotateX(-.167);
      feather.rotateY(-j*.065);
      feather.translate(.045*j,.299,-.429+Math.abs(j)*.014);
      parts.push(El(feather,j%2?"#262627":"#343234"));
    }
    return Cu(parts);
  }
  function hM() {
    // The ankle stays independent of the three-toed webbed foot.
    const foot = [Ne([0,.02,0],[.025,.018,.031],"#353339",6)];
    const toes = [[-.059,.106],[0,.145],[.059,.11]];
    for(let i=0;i<3;i++){
      const [x,z]=toes[i];
      const toe=new ie(.006,.011,Math.hypot(x,z),5);
      toe.rotateX(Math.PI/2);
      toe.rotateY(Math.atan2(x,z));
      toe.translate(x/2,.012,z/2);
      foot.push(El(toe,"#302f32"));
      if(!i)continue;
      const [x0,z0]=toes[i-1];
      foot.push(goosePatch(1,2,(u,v)=>[
        u*(x0+(x-x0)*v),.015-.004*u,u*(z0+(z-z0)*v-.057*v*(1-v)),"#444046"
      ]));
    }
    return Cu(foot);
  }
  function gooseShank() {
    const shin = new ie(.015,.018,1,7);
    shin.translate(0,.5,0);
    return Cu([
      El(shin,"#3a3635"),
      Ne([0,.81,0],[.021,.089,.021],"#494240",5),
      Ne([0,.057,0],[.02,.083,.02],"#373337",5),
    ]);
  }
  function distantGoose() {
    // At more than 42 m a foot is only a few screen pixels wide. Retain the
    // adult silhouette and chinstrap in one draw without separate toe motion.
    const parts = [
      gooseProfile([
        [-.54,.274,.024,.014],[-.26,.357,.152,.104],[.012,.401,.203,.212],
        [.27,.459,.15,.143],[.43,.509,.023,.022],
      ],8,(z,c)=>c<-.4?"#e7d8c3":z>.26?"#d0baa0":"#705948"),
      gooseProfile([
        [.515,.317,.076,.074],[.714,.295,.046,.044],
        [.836,.31,.039,.043],[.899,.361,.051,.057],
        [.93,.406,.067,.085],[.99,.394,.009,.012],
      ],7,(y,c)=>y>.89&&y<.94&&Math.abs(c)<.8?"#e8e5d9":"#1c1d1e",true),
      gooseProfile([[.443,.91,.042,.024],[.568,.892,.019,.007]],6,()=>"#151519"),
    ];
    for(const side of [-1,1]){
      const leg=new ie(.015,.016,.23,4,1,true);
      leg.translate(side*.083,.115,0);
      parts.push(El(leg,"#393535"));
    }
    return Cu(parts);
  }
  function uM(n) {
    let t = n >>> 0;
    return () => (
      (t = (Math.imul(1664525, t) + 1013904223) >>> 0),
      t / 4294967296
    );
  }
  function dM(n, t, e) {
    let i = Math.atan2(Math.sin(t - n), Math.cos(t - n));
    return n + i * Math.min(1, e);
  }
  function D0(n, t, e = { x: 0, z: 0 }) {
    let i = new Ft();
    i.name = "Waterloo Canada geese";
    let s = uM(1957),
      o = n.bounds || [-700, -700, 700, 700],
      r = 300,
      a = new zt({ vertexColors: !0 }),
      c = new we(lM(), a, r),
      l = new we(hM(), a, r * 2),
      necks = new we(gooseNeck(), a, r),
      shins = new we(gooseShank(), a, r * 2),
      distant = new we(distantGoose(), a, r),
      h = new Rn(0.349, 16);
    h.rotateX(-Math.PI / 2);
    const shadow = document.createElement("canvas");
    shadow.height = shadow.width = 64;
    const paint = shadow.getContext("2d");
    const gradient = paint.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.57, "rgba(255,255,255,.62)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    paint.fillStyle = gradient;
    paint.fillRect(0, 0, 64, 64);
    let u = new we(
      h,
      new Ce({
        color: "#24382b",
        map: new CampusThree.CanvasTexture(shadow),
        opacity: 0.29,
        transparent: !0,
        depthWrite: !1,
      }),
      r,
    );
    (c.instanceMatrix.setUsage(pn),
      l.instanceMatrix.setUsage(pn),
      u.instanceMatrix.setUsage(pn),
      (c.frustumCulled = !1),
      (l.frustumCulled = !1),
      (u.frustumCulled = !1),
      i.add(c, l, u));
    c.name = "Canada geese • mantle, folded wings and tail";
    necks.name = "Canada geese • head and neck";
    shins.name = "Canada geese • legs";
    l.name = "Canada geese • webbed feet";
    distant.name = "Remote Canada geese";
    for(const part of [necks,shins,distant]){
      part.frustumCulled=false;
      part.instanceMatrix.setUsage(pn);
      i.add(part);
    }
    let d = (B, k) =>
        t.blocked(B, k) ||
        (t.isWater?.(B, k) && !t.hasBridge?.(B, k)) ||
        B < o[0] + 2 ||
        k < o[1] + 2 ||
        B > o[2] - 2 ||
        k > o[3] - 2,
      f = (B, k) => t.groundHeight(B, k),
      g = [],
      A = [{ x: e.x, z: e.z }];
    for (let B of n.buildings || []) {
      if (!B.name || !B.ring?.length) continue;
      let k = B.ring.reduce((X, H) => ({ x: X.x + H[0], z: X.z + H[1] }), {
        x: 0,
        z: 0,
      });
      A.push({ x: k.x / B.ring.length, z: k.z / B.ring.length });
    }
    let m = (n.paths || []).filter(
        (B) =>
          B.points?.length &&
          !["motorway", "trunk", "primary", "secondary", "water"].includes(
            B.type,
          ),
      ),
      p = [{ x: e.x, z: e.z, count: 10, radius: 37 }];
    for (let [B, k] of [
      ["MC", 12],
      ["E7", 12],
      ["CMH", 14],
    ]) {
      let X = n.buildings?.find((et) => et.id === n.landmarks?.[B]);
      if (!X) continue;
      let H = Hi(X, t, n);
      p.push({ ...H, count: k, radius: 31 });
    }
    let y = n.buildings?.find((B) => /Student Life Centre/i.test(B.name || ""));
    if (y) {
      let B = Hi(y, t, n);
      p.push({ ...B, count: 11, radius: 40 });
    }
    let x = null,
      v = 1 / 0;
    for (let B of m)
      if (/Laurel Trail/i.test(B.name || ""))
        for (let k of B.points) {
          let X = (k[0] - 200) ** 2 + (k[1] + 150) ** 2;
          X >= v || d(...k) || ((v = X), (x = k));
        }
    (x && p.push({ x: x[0], z: x[1], count: 13, radius: 54 }),
      n.areas?.some((B) => B.id === "sju-courtyard") &&
        p.push({ x: -146, z: 231, count: 9, radius: 9 }),
      n.buildings?.some((B) => B.short === "NRB") &&
        p.push({ x: 554, z: 255, count: 7, radius: 7 }));
    let w = p.flatMap((B) => Array(B.count).fill(B));
    for (let B = 0; B < r; B++) {
      let k = w[B],
        X = e.x,
        H = e.z;
      for (let et = 0; et < 80; et++) {
        if (k) {
          let at = s() * Math.PI * 2,
            dt = 4 + Math.sqrt(s()) * k.radius;
          ((X = k.x + Math.sin(at) * dt), (H = k.z + Math.cos(at) * dt));
        } else if (m.length && s() < 0.76) {
          let at = m[Math.floor(s() * m.length)],
            dt = at.points[Math.floor(s() * at.points.length)];
          ((X = dt[0] + (s() - 0.5) * 20), (H = dt[1] + (s() - 0.5) * 20));
        } else {
          let at = A[Math.floor(s() * A.length)];
          ((X = at.x + (s() - 0.5) * 100), (H = at.z + (s() - 0.5) * 100));
        }
        if (!d(X, H)) break;
      }
      if (d(X, H)) {
        let et = g[g.length - 1];
        ((X = k?.x ?? et?.x ?? e.x), (H = k?.z ?? et?.z ?? e.z));
      }
      g.push({
        x: X,
        z: H,
        homeX: X,
        homeZ: H,
        targetX: X,
        targetZ: H,
        yaw: s() * Math.PI * 2,
        phase: s() * Math.PI * 2,
        size: 0.84 + s() * 0.25,
        timer: s() * 6,
        following: !1,
        slot: -1,
        speed: 0,
        voice: 0,
        stubborn: s(),
        idleElapsed: s() * 0.35,
        shadowX: 1 / 0,
        shadowZ: 1 / 0,
        shadowRotation: new $t(),
      });
    }
    let b = [{ x: e.x, z: e.z }],
      S = 0;
    function R(B, k) {
      let X = g
        .filter((H) => !H.following)
        .sort(
          (H, et) =>
            (H.x - B.x) ** 2 +
            (H.z - B.z) ** 2 -
            ((et.x - B.x) ** 2 + (et.z - B.z) ** 2),
        )
        .slice(0, k);
      for (let H of X) ((H.following = !0), (H.slot = S++), (H.voice = 1));
      return X.length;
    }
    let _ = I0(t, g, R, o);
    i.add(_.group);
    let M = !1,
      E = e.x,
      T = e.z,
      C = 0,
      P = new pe(),
      I = new $t(),
      D = new O(),
      L = new O(),
      z = new O(0, 1, 0),
      N = new $t(),
      Z = new O(1, 0, 0),
      Y = new O(),
      nt = { x: 0, z: 0 },
      rt = 28900,
      st = 0;
    const localRoll = new $t(), localPitch = new $t(), gaze = new $t();
    const ankle = new O(), shank = new O(), hip = new O();
    let strideTime = 0;
    function lt(B, k) {
      const X = f(B.x, B.z), size = B.size;
      const gait = St.smoothstep(B.speed,.02,.51);
      const sin = Math.sin(B.phase), pulse = Math.sin(B.voice*Math.PI);
      const sway = -.012*gait*sin;
      const bob = .018*gait*sin*sin;
      const twist = .044*gait*sin;
      I.setFromAxisAngle(z,B.yaw);
      localRoll.setFromAxisAngle(R0,twist);
      N.copy(I).multiply(localRoll);
      D.set(sway+twist*.39,bob,0).multiplyScalar(size).applyQuaternion(I);
      D.x += B.x;
      D.y += X;
      D.z += B.z;
      L.setScalar(size);
      P.compose(D,N,L);
      c.setMatrixAt(k,P);

      // Swivelling and reaching from the base of the neck gives the call a
      // distinct pose without stretching the torso, feet or white facial patch.
      const nod = Math.cos(B.phase*2)*.085*gait +
        Math.sin(strideTime*1.61+B.phase)*.043*(1-gait) - pulse*.164;
      const scan = Math.sin(strideTime*.93+B.phase*.61)*(.26-.16*gait)*(1-pulse);
      Y.set(0,.56,.329).multiplyScalar(size).applyQuaternion(N).add(D);
      gaze.setFromAxisAngle(z,scan);
      localPitch.setFromAxisAngle(Z,nod);
      N.multiply(gaze).multiply(localPitch);
      P.compose(Y,N,L);
      necks.setMatrixAt(k,P);

      // Alternating stance and swing. During stance the planted foot moves
      // back locally at walking speed. The ankle lifts during the return.
      for(let side=-1;side<=1;side+=2){
        const leg = 2*k+(side===1?1:0);
        const phase = (B.phase/(2*Math.PI)+(side===1?.5:0))%1;
        const swing = Math.max(0,phase-.5)*Math.PI*2;
        const reach = gait*(phase<.5?.124-.496*phase:-.124*Math.cos(swing));
        const lift = gait*.074*Math.sin(swing);
        const x = side*.089;
        ankle.set(x,.021+lift,reach-.017).multiplyScalar(size).applyQuaternion(I);
        ankle.x+=B.x;
        const footHeight = f(ankle.x,ankle.z);
        ankle.y+=X + St.clamp(footHeight-X,-.061,.061);
        ankle.z+=B.z;
        localPitch.setFromAxisAngle(Z,gait*.32*Math.sin(swing*2));
        N.copy(I).multiply(localPitch);
        L.setScalar(size);
        P.compose(ankle,N,L);
        l.setMatrixAt(leg,P);
        hip.set(x+sway,.215+bob,-.006-.031*Math.sin(swing)).multiplyScalar(size).applyQuaternion(I);
        hip.x+=B.x;
        hip.y+=X;
        hip.z+=B.z;
        ankle.y+=.021*size;
        shank.copy(hip).sub(ankle);
        L.set(size,shank.length(),size);
        N.setFromUnitVectors(z,shank.normalize());
        P.compose(ankle,N,L);
        shins.setMatrixAt(leg,P);
      }
      if (
        (D.set(B.x, X + 0.027, B.z),
        (B.x - B.shadowX) ** 2 + (B.z - B.shadowZ) ** 2 > 0.25)
      ) {
        let wt = St.clamp(
            (f(B.x - 0.4, B.z) - f(B.x + 0.4, B.z)) / 0.8,
            -0.5,
            0.5,
          ),
          vt = St.clamp(
            (f(B.x, B.z - 0.4) - f(B.x, B.z + 0.4)) / 0.8,
            -0.5,
            0.5,
          );
        (Y.set(wt, 1, vt).normalize(),
          B.shadowRotation.setFromUnitVectors(z, Y),
          (B.shadowX = B.x),
          (B.shadowZ = B.z));
      }
      (I.setFromAxisAngle(z, B.yaw).premultiply(B.shadowRotation),
        L.set(B.size*.85, 1, B.size * 1.827),
        P.compose(D, I, L),
        u.setMatrixAt(k, P));
    }
    function K(B) {
      let X = 3 + Math.floor(B / 3) * 1.55,
        H = Math.max(0, b.length - 1 - Math.round(X / 0.7)),
        et = b[H],
        at = b[Math.min(b.length - 1, H + 2)],
        dt = at.x - et.x,
        gt = at.z - et.z,
        wt = dt * dt + gt * gt > 0.01 ? Math.atan2(dt, gt) : C,
        vt = ((B % 3) - 1) * 1.2,
        ht = Math.max(0, X - (b.length - 1) * 0.7),
        Gt = et.x + Math.cos(wt) * vt - Math.sin(wt) * ht,
        Rt = et.z - Math.sin(wt) * vt - Math.cos(wt) * ht,
        V = d(Gt, Rt);
      return ((nt.x = V ? et.x : Gt), (nt.z = V ? et.z : Rt), nt);
    }
    function G(B) {
      let nearCount = 0, farCount = 0;
      for(const bird of g){
        if(bird.air)continue;
        const r2=(bird.x-B.x)**2+(bird.z-B.z)**2;
        if(r2>rt)continue;
        if(r2<42*42){
          lt(bird,nearCount++);
        }else{
          D.set(bird.x,f(bird.x,bird.z),bird.z);
          I.setFromAxisAngle(z,bird.yaw);
          L.setScalar(bird.size);
          P.compose(D,I,L);
          distant.setMatrixAt(farCount++,P);
        }
      }
      _.refreshVisible(B);
      st=nearCount+farCount;
      c.count=necks.count=u.count=nearCount;
      l.count=shins.count=2*nearCount;
      distant.count=farCount;
      for (let k of [c, l, u, necks, shins, distant])
        (k.instanceMatrix.clearUpdateRanges(),
          k.count && k.instanceMatrix.addUpdateRange(0, k.count * 16),
          (k.instanceMatrix.needsUpdate = !0));
    }
    function q(B, k, X = {}) {
      ((B = Math.min(Math.max(B, 1e-4), 0.05)),
        M && !X.airborne && ((b.length = 0), b.push({ x: k.x, z: k.z })),
        (M = !!X.airborne));
      strideTime += B;
      let H = k.x - E,
        et = k.z - T,
        at = Math.hypot(H, et);
      at > 0.03 && (C = Math.atan2(H, et));
      let dt = b[b.length - 1],
        gt = Math.hypot(k.x - dt.x, k.z - dt.z);
      (at > 45
        ? ((b.length = 0),
          b.push({ x: k.x, z: k.z }),
          g.forEach((vt) => {
            if (!vt.following || X.airborne) return;
            vt.air && (vt.air = null);
            let ht = vt.slot * 2.4,
              Gt = 4 + Math.sqrt(vt.slot) * 1.2,
              Rt = k.x + Math.sin(ht) * Gt,
              V = k.z + Math.cos(ht) * Gt;
            ((vt.x = d(Rt, V) ? k.x : Rt), (vt.z = d(Rt, V) ? k.z : V));
          }))
        : gt >= 0.7 &&
          (b.push({ x: k.x, z: k.z }), b.length > 1024 && b.shift()),
        (E = k.x),
        (T = k.z));
      let wt = Math.min(14, at / Math.max(B, 0.001));
      _.update(B, k, X);
      for (let vt = 0; vt < g.length; vt++) {
        let ht = g[vt];
        if (ht.air) {
          ht.idleElapsed = 0;
          continue;
        }
        if (
          ((ht.idleElapsed += B),
          (ht.x - k.x) ** 2 + (ht.z - k.z) ** 2 > rt &&
            !ht.following &&
            ht.idleElapsed < 0.35)
        )
          continue;
        let Rt = ht.idleElapsed;
        ((ht.idleElapsed = 0),
          (ht.timer -= Rt),
          (ht.voice = Math.max(0, ht.voice - Rt * 1.6)));
        let V = ht.targetX,
          U = ht.targetZ,
          ft = 0.55 + ht.stubborn * 0.3;
        if (ht.following) {
          let $ = K(ht.slot);
          ((V = $.x), (U = $.z), (ft = Math.max(2.5, wt * 1.08)));
        } else if (ht.timer <= 0) {
          ht.timer = 3 + s() * 7;
          let $ = s() * Math.PI * 2,
            xt = s() * 8,
            mt = ht.homeX + Math.sin($) * xt,
            pt = ht.homeZ + Math.cos($) * xt;
          d(mt, pt) || ((ht.targetX = V = mt), (ht.targetZ = U = pt));
        }
        let bt = V - ht.x,
          Dt = U - ht.z,
          Et = Math.hypot(bt, Dt),
          j = Et > 0.5 ? Math.min(ft, Et * 1.8) : 0;
        if (j > 0) {
          let $ = Math.atan2(bt, Dt);
          ht.yaw = dM(ht.yaw, $, Rt * 6);
          let xt = Math.min(Et, j * Rt),
            mt = ht.x + Math.sin(ht.yaw) * xt,
            pt = ht.z + Math.cos(ht.yaw) * xt;
          d(mt, pt) &&
            (d(mt, ht.z)
              ? d(ht.x, pt)
                ? ((ht.yaw += Rt * (ht.stubborn > 0.5 ? 2.4 : -2.4)),
                  (mt = ht.x),
                  (pt = ht.z))
                : (mt = ht.x)
              : (pt = ht.z));
          let It = Math.hypot(mt - ht.x, pt - ht.z);
          ((ht.x = mt),
            (ht.z = pt),
            (ht.speed = It / Rt),
            (ht.phase += Math.min(It*Math.PI/(.248*ht.size),Rt*27)));
        } else ht.speed *= Math.exp(-Rt * 9);
      }
      G(k);
    }
    function J(B) {
      let k = 0;
      for (let X of g) {
        let H = _.active ? (X.air?.y ?? f(X.x, X.z) + 0.58) - B.y : 0;
        Math.hypot(X.x - B.x, H, X.z - B.z) > 32 ||
          ((X.voice = 1),
          !X.following && ((X.following = !0), (X.slot = S++), k++));
      }
      return k;
    }
    return (
      G(e),
      {
        group: i,
        update: q,
        refreshVisible: G,
        honk: J,
        count: r,
        beginFlight(B, k) {
          return (_.beginFlight(B, k), G(B), S);
        },
        flightSnapshot: _.snapshot,
        get airborneCount() {
          return _.snapshot().length;
        },
        get following() {
          return S;
        },
        get visibleCount() {
          return st;
        },
      }
    );
  }
  function fM() {
    return Cu([
      Ne([0, 0, -0.08], [0.23, 0.19, 0.5], "#a39477"),
      Ne([0, -0.085, 0], [0.2, 0.11, 0.44], "#e9dfc9"),
      Ne([0, 0, -0.57], [0.19, 0.07, 0.24], "#303a32"),
      Ne([0, 0.035, 0.52], [0.074, 0.082, 0.43], "#26302b"),
      gooseHead().scale(1.44,1.44,1.44).translate(0,.035,.96),
    ]);
  }
  function pM(n) {
    let t = new Pe();
    (t.moveTo(0, 0.18),
      t.lineTo(0.6, 0.14),
      t.lineTo(1.2, -0.05),
      t.lineTo(1.59, -0.43),
      t.lineTo(1.51, -0.53),
      t.lineTo(1.24, -0.35),
      t.lineTo(1.43, -0.63),
      t.lineTo(1.32, -0.67),
      t.lineTo(1.02, -0.41),
      t.lineTo(1.21, -0.73),
      t.lineTo(1.1, -0.74),
      t.lineTo(0.81, -0.44),
      t.lineTo(0.92, -0.73),
      t.lineTo(0.8, -0.73),
      t.lineTo(0.59, -0.45),
      t.lineTo(0.53, -0.65),
      t.lineTo(0.15, -0.46),
      t.lineTo(0, -0.27),
      t.closePath());
    let e = new Ve(t, { depth: 0.045, bevelEnabled: !1 });
    (e.rotateX(Math.PI / 2), e.scale(n, 1, 1));
    let i = e.attributes.position,
      s = new Float32Array(i.count * 3),
      o = new Pt("#817963"),
      r = new Pt("#343e34"),
      a = new Pt("#a99a7a");
    for (let c = 0; c < i.count; c++) {
      let l = Math.abs(i.getX(c)),
        h = i.getZ(c),
        u = l > 1.03 || h < -0.4 ? r : h > -0.03 ? a : o;
      ((s[c * 3] = u.r), (s[c * 3 + 1] = u.g), (s[c * 3 + 2] = u.b));
    }
    if ((e.setAttribute("color", new ne(s, 3)), n < 0)) {
      let c = ["position", "normal", "uv", "color"];
      for (let l = 0; l < i.count; l += 3)
        for (let h of c) {
          let u = e.attributes[h],
            d = (l + 1) * u.itemSize,
            f = (l + 2) * u.itemSize;
          for (let g = 0; g < u.itemSize; g++) {
            let A = u.array[d + g];
            ((u.array[d + g] = u.array[f + g]), (u.array[f + g] = A));
          }
        }
    }
    return (e.computeVertexNormals(), e);
  }
  function B0() {
    let n = new Ft();
    n.name = "Flying Canada goose V";
    let t = 17,
      e = new zt({ vertexColors: !0 }),
      i = new we(fM(), e, t),
      s = [-1, 1].map((f) => new we(pM(f), e, t));
    for (let f of [i, ...s])
      ((f.frustumCulled = !1), f.instanceMatrix.setUsage(pn), n.add(f));
    let o = [{ x: 0, z: 0, phase: 0 }];
    for (let f = 1; f <= 8; f++)
      (o.push({ x: -f * 1.7, z: -f * 2.4, phase: f * 0.53 }),
        o.push({ x: f * 1.7, z: -f * 2.4, phase: f * 0.53 + 0.4 }));
    let r = new O(),
      a = new $t(),
      c = new O(1, 1, 1),
      l = new pe(),
      h = new O(0, 0, 1),
      u = 0;
    function d(f) {
      u += Math.min(Math.max(f, 0), 0.1);
      for (let g = 0; g < o.length; g++) {
        let A = o[g],
          m = u * 4.2 + A.phase,
          p = Math.sin(m - 0.4) * 0.1 + Math.sin(u * 0.42 + A.phase) * 0.13;
        (r.set(A.x, p, A.z),
          a.identity(),
          l.compose(r, a, c),
          i.setMatrixAt(g, l));
        for (let y = 0; y < 2; y++) {
          let x = y === 0 ? -1 : 1;
          (r.set(A.x + x * 0.15, p + 0.015, A.z),
            a.setFromAxisAngle(h, x * (Math.sin(m) * 0.55 + 0.06)),
            l.compose(r, a, c),
            s[y].setMatrixAt(g, l));
        }
      }
      for (let g of [i, ...s]) g.instanceMatrix.needsUpdate = !0;
    }
    return (d(0), { group: n, update: d });
  }
  var L0 = {
    provider: "Google Maps Street View",
    maps_url_documentation:
      "https://developers.google.com/maps/documentation/urls/get-started#street-view-action",
    method:
      "Opened in normal graphical Chromium through Google Maps. Records marked visually_verified were seen on screen. Alternate angles of one panorama are grouped in one record. Image tiles and panorama photographs are excluded from this reference file.",
    walks: [
      {
        id: "google-dc-northwest-link",
        label: "Davis Centre rounded glass corner and elevated gallery",
        building_codes: ["DC"],
        requested_viewpoint: {
          lat: 43.4726803,
          lon: -80.5435577,
          heading: 82.20481329609164,
          pitch: 15.039296087185946,
          fov: 75,
        },
        viewer_url:
          "https://www.google.com/maps/@?api=1&map_action=pano&pano=XJL04a9baQg93klHBLoVxA&heading=82.20481329609164&pitch=15.039296087185946&fov=75",
        pano_id: "XJL04a9baQg93klHBLoVxA",
        capture_date_text: "Sep 2014",
        observed_at: "2026-12-02T17:43:38.206337+00:00",
        status: "visually_verified",
        observations: [
          "Rounded blue-glass corner with a fine rectangular glazing grid and visible floor lines.",
          "Pale horizontally ribbed cladding and long horizontal strip windows above the glass.",
          "Glazed elevated gallery supported by substantial scarlet posts and horizontal beams, with a flat pale soffit.",
          "The route beneath the elevated gallery is open, with grey interlocking paving.",
          "Bicycles are parked beside the glass wall and bridge supports.",
        ],
        corroborating_sources: [
          {
            url: "https://www.ikoy.com/project/william-davis/",
            title: "IKOY William Davis project gallery",
          },
        ],
        angles: [
          {
            heading: 82.20481329609164,
            pitch: 15.039296087185946,
            fov: 75,
            verified: !0,
          },
        ],
      },
      {
        id: "google-dc-west-atrium",
        label: "Davis Centre west atrium entrance court",
        building_codes: ["DC"],
        requested_viewpoint: {
          lat: 43.472595,
          lon: -80.5426423,
          heading: 63.5,
          pitch: 5,
          fov: 85,
        },
        resolved_viewpoint: { lat: 43.4725643, lon: -80.5427029 },
        viewer_url:
          "https://www.google.com/maps/@?api=1&map_action=pano&pano=7IG23yS36loA3SrYmF7_vw&heading=63.5&pitch=5&fov=85",
        pano_id: "7IG23yS36loA3SrYmF7_vw",
        capture_date_text: "Sep 2014",
        observed_at: "2026-12-02T17:44:49.492694+00:00",
        status: "visually_verified",
        observations: [
          "Tall barrel-glazed blue atrium and its curved roof are visible across the court.",
          "Large pale grey/green hooked ducts bend over the curved glazing.",
          "Substantial round red columns and horizontal members frame the approach.",
          "Dark triangular entrance canopy uses red members above glazed doors.",
          "Grey interlocking paving covers the approach, with bicycle parking along both wings.",
          "Temporary white construction hoarding is present on the left in this 2014 image.",
          "The additional southeast angle shows the low ribbed wing, a landscaped route and another red-supported elevated gallery.",
        ],
        corroborating_sources: [
          {
            url: "https://www.ikoy.com/project/william-davis/",
            title: "IKOY William Davis project gallery",
          },
        ],
        angles: [
          { heading: 63.5, pitch: 5, fov: 85, verified: !0 },
          {
            heading: 142.2945,
            pitch: 5.58109,
            fov: 85,
            verified: !0,
            note: "Rotated the same panorama in the normal Maps UI. This is not a new position or an interior view.",
          },
        ],
      },
      {
        id: "google-dc-east-gallery",
        label: "Davis Centre east passage beneath the glazed gallery",
        building_codes: ["DC"],
        requested_viewpoint: {
          lat: 43.4720659,
          lon: -80.541512,
          heading: 243.5,
          pitch: 5,
          fov: 85,
        },
        resolved_viewpoint: { lat: 43.4721227, lon: -80.5414854 },
        viewer_url:
          "https://www.google.com/maps/@?api=1&map_action=pano&pano=aEEJxfzQglv9MQj711LOig&heading=243.5&pitch=5&fov=85",
        pano_id: "aEEJxfzQglv9MQj711LOig",
        capture_date_text: "May 2025",
        source_label: "Google Street View",
        observed_at: "2026-12-02T17:46:11.941Z",
        status: "visually_verified",
        observations: [
          "A glazed elevated gallery crosses the drive, with a dark flat soffit and red diagonal tension members.",
          "Large round red columns stand on square concrete plinths at both sides, with red horizontal beams meeting the gallery.",
          "Pale horizontally ribbed cladding and long strips of windows extend along both wings.",
          "The clear through route has an asphalt centre and a grey paver sidewalk at the right.",
          "Low grey block retaining edges hold planted grass banks beside the approach.",
        ],
        angles: [{ heading: 243.5, pitch: 5, fov: 85, verified: !0 }],
      },
      {
        id: "google-dc-north-ring-road",
        label: "Davis Centre north approach from Ring Road",
        building_codes: ["DC"],
        requested_viewpoint: {
          lat: 43.4732517,
          lon: -80.5411654,
          heading: 265,
          pitch: 5,
          fov: 85,
        },
        resolved_viewpoint: { lat: 43.4731742, lon: -80.5413622 },
        viewer_url:
          "https://www.google.com/maps/@?api=1&map_action=pano&pano=CIABIhD4dN7xPzIxjvS7UGKJjFW1&heading=265&pitch=5&fov=85",
        pano_id: "CIABIhD4dN7xPzIxjvS7UGKJjFW1",
        capture_date_text: "Oct 2026",
        source_label: "Google Maps contributor DK",
        observed_at: "2026-12-02T17:46:18.923Z",
        status: "visually_verified",
        observations: [
          "Contributor photo sphere DK faces Davis Centre across Ring Road, rather than showing the ION platform.",
          "Long curved glazed atrium roof with prominent pale hooked ducts and red framing is visible across the road.",
          "Black metal roadside railing uses repeated diagonal bars, with a paved walk, trees and flower planters alongside.",
          "Google shows the photo and its date but also an unavailable Street View warning, so continuous Street View navigation is not confirmed.",
        ],
        angles: [{ heading: 265, pitch: 5, fov: 85, verified: !0 }],
      },
      {
        id: "google-mc-south-sunken-entry",
        label: "Mathematics and Computer south recessed entrance",
        building_codes: ["MC"],
        requested_viewpoint: {
          lat: 43.4715719,
          lon: -80.5437524,
          heading: 335,
          pitch: 5,
          fov: 85,
        },
        resolved_viewpoint: { lat: 43.4715831, lon: -80.5437693 },
        viewer_url:
          "https://www.google.com/maps/@?api=1&map_action=pano&pano=MngQ2TRrsALCgP59rAAeKw&heading=335&pitch=5&fov=85",
        pano_id: "MngQ2TRrsALCgP59rAAeKw",
        capture_date_text: "Sep 2014",
        source_label: "Google Street View",
        observed_at: "2026-12-02T17:46:26.030Z",
        status: "visually_verified",
        observations: [
          "A deep recessed doorway is reached by descending steps between concrete side walls.",
          "Silver vertical-bar railings line both sides of the entrance descent.",
          "A heavy pale concrete overhang covers the approach, with a brown brick wall beside the doorway.",
          "Bicycle racks run along the brick wall and the left side of the entrance.",
          "An elevated glazed walkway enters the concrete building on the left.",
        ],
        angles: [{ heading: 335, pitch: 5, fov: 85, verified: !0 }],
      },
      {
        id: "google-slc-pre-expansion",
        label:
          "Student Life Centre from the Village Green before the expansion",
        building_codes: ["SLC", "PAC"],
        requested_viewpoint: {
          lat: 43.4725061,
          lon: -80.5450645,
          heading: 190,
          pitch: 5,
          fov: 85,
        },
        resolved_viewpoint: { lat: 43.4724281, lon: -80.5452565 },
        viewer_url:
          "https://www.google.com/maps/@?api=1&map_action=pano&pano=wBgmXcSK6GNfDDBF__YLJg&heading=190&pitch=5&fov=85",
        pano_id: "wBgmXcSK6GNfDDBF__YLJg",
        capture_date_text: "Sep 2014",
        source_label: "Google Street View",
        observed_at: "2026-12-02T17:47:54.719Z",
        status: "visually_verified",
        observations: [
          "Historical 2014 view predates the 2021 SLC/PAC expansion and cannot establish the current glazed addition.",
          "The original warm brown brick SLC block has a tall dark-glazed corner bay and a higher brick mass behind.",
          "Interlocking grey paver paths curve and branch around the lawn, with large mature trees and black disk-headed lamps.",
          "Bicycles stand against the brick building, beside the entrance path.",
        ],
        angles: [{ heading: 190, pitch: 5, fov: 85, verified: !0 }],
      },
      {
        id: "google-rch-north-approach",
        label: "RCH north brick facade and entrance level changes",
        building_codes: ["RCH"],
        requested_viewpoint: {
          lat: 43.4705523,
          lon: -80.54091,
          heading: 154,
          pitch: 5,
          fov: 85,
        },
        resolved_viewpoint: { lat: 43.4705319, lon: -80.5409425 },
        viewer_url:
          "https://www.google.com/maps/@?api=1&map_action=pano&pano=zN7Zf8nccQzRFiF1PheuOg&heading=154&pitch=5&fov=85",
        pano_id: "zN7Zf8nccQzRFiF1PheuOg",
        capture_date_text: "Sep 2014",
        source_label: "Google Street View",
        observed_at: "2026-12-02T17:48:01.786Z",
        status: "visually_verified",
        observations: [
          "A low red-brown brick facade has tall narrow windows separated by projecting brick piers.",
          "An upper doorway at right is reached by a short concrete stair flight with black handrails.",
          "A separate descent on the left heads toward the lower glazed entrance, with a black railing.",
          "The ground changes level along the broad paved approach. A bench sits against the central brick wall.",
        ],
        angles: [{ heading: 154, pitch: 5, fov: 85, verified: !0 }],
      },
      {
        id: "google-dp-southeast-landscaped-approach",
        label: "Dana Porter southeast landscaped approach",
        building_codes: ["DP"],
        requested_viewpoint: {
          lat: 43.4694069,
          lon: -80.5415986,
          heading: 305,
          pitch: 5,
          fov: 85,
        },
        resolved_viewpoint: { lat: 43.4693452, lon: -80.5415509 },
        viewer_url:
          "https://www.google.com/maps/@?api=1&map_action=pano&pano=XWu9Ek910KF5TDNBMU26yg&heading=305&pitch=5&fov=85",
        pano_id: "XWu9Ek910KF5TDNBMU26yg",
        capture_date_text: "Sep 2014",
        source_label: "Google Street View",
        observed_at: "2026-12-02T17:48:09.010Z",
        status: "visually_verified",
        observations: [
          "The upper pale vertical fins of Dana Porter are visible above dense mature trees.",
          "The foreground path divides around a low planted bed with rocks, groundcover and a bench.",
          "The grass embankment slopes upward to the right, with a black disk-headed lamp beside the path.",
          "Trees obscure the lower library facade and entrance in this angle. It does not verify the entrance stairs.",
        ],
        angles: [{ heading: 305, pitch: 5, fov: 85, verified: !0 }],
      },
      {
        id: "google-sch-southeast-steps",
        label: "South Campus Hall exterior steps",
        building_codes: ["SCH"],
        requested_viewpoint: {
          lat: 43.469,
          lon: -80.54008,
          heading: 330,
          pitch: 5,
          fov: 85,
        },
        resolved_viewpoint: { lat: 43.4690217, lon: -80.5400634 },
        viewer_url:
          "https://www.google.com/maps/@?api=1&map_action=pano&pano=sDiVqmakey28ymqtNI71lA&heading=330&pitch=5&fov=85",
        pano_id: "sDiVqmakey28ymqtNI71lA",
        capture_date_text: "Sep 2014",
        source_label: "Google Street View",
        observed_at: "2026-12-02T17:48:52.874Z",
        status: "visually_verified",
        observations: [
          "Broad straight concrete steps ascend toward the building between pale concrete walls.",
          "Silver tubular handrails line both outer edges and divide the broad ascent into walking lanes.",
          "The right retaining side is a tapered concrete wall, adjoining horizontal brown slats and climbing plants.",
          "Brown brick walls and pale white concrete bands and parapet fins frame the upper glazed landing.",
          "Grey rectangular pavers cover the lower forecourt, with benches at the right edge.",
        ],
        angles: [{ heading: 330, pitch: 5, fov: 85, verified: !0 }],
      },
      {
        id: "google-e7-north-glass-screen",
        label: "Engineering 7 north glass screen",
        building_codes: ["E7"],
        requested_viewpoint: {
          lat: 43.4736649,
          lon: -80.5399399,
          heading: 150,
          pitch: 5,
          fov: 85,
        },
        resolved_viewpoint: { lat: 43.4736982, lon: -80.5395553 },
        viewer_url:
          "https://www.google.com/maps/@?api=1&map_action=pano&pano=2e1IEObzzVWUKtwjNGRpvA&heading=150&pitch=5&fov=85",
        pano_id: "2e1IEObzzVWUKtwjNGRpvA",
        capture_date_text: "Jul 2019",
        source_label: "Google Street View",
        observed_at: "2026-12-02T17:49:00.370Z",
        status: "visually_verified",
        observations: [
          "The large full-height glazed screen has repeated pale triangular and diamond patterns across the glass.",
          "Dark double-height ground-level glazing forms a continuous base below the patterned screen.",
          "A glazed elevated connector crosses behind the building toward the left.",
          "Cranes, trucks and yellow temporary barriers belong to this dated 2019 scene and should not be treated as permanent campus furniture.",
        ],
        angles: [{ heading: 150, pitch: 5, fov: 85, verified: !0 }],
      },
      {
        id: "google-rch-south-stairs",
        label: "RCH south concrete steps and lower entrance",
        building_codes: ["RCH"],
        requested_viewpoint: {
          lat: 43.4699944,
          lon: -80.5404603,
          heading: 312,
          pitch: 5,
          fov: 85,
        },
        resolved_viewpoint: { lat: 43.470121, lon: -80.5404637 },
        viewer_url:
          "https://www.google.com/maps/@?api=1&map_action=pano&pano=65BwDMgz6jN3cOim-4NUaw&heading=312&pitch=5&fov=85",
        pano_id: "65BwDMgz6jN3cOim-4NUaw",
        capture_date_text: "Sep 2014",
        source_label: "Google Street View",
        observed_at: "2026-12-02T17:50:51.528Z",
        status: "visually_verified",
        observations: [
          "Wide straight concrete steps rise at the left toward a glazed upper entrance.",
          "Dark brown/black tubular handrails edge the stair and tiered pale stone retaining beds sit beside it.",
          "The red-brown brick wall has tall narrow window bays and opaque dark upper panels.",
          "At right a broad pale-panel upper box projects above white-framed lower glazed doors.",
        ],
        angles: [{ heading: 312, pitch: 5, fov: 85, verified: !0 }],
      },
      {
        id: "google-dp-front-access",
        label: "Dana Porter southeast entrance terrace and ramp",
        building_codes: ["DP"],
        requested_viewpoint: {
          lat: 43.469539,
          lon: -80.541895,
          heading: 304,
          pitch: 5,
          fov: 85,
        },
        resolved_viewpoint: { lat: 43.4695101, lon: -80.5418803 },
        viewer_url:
          "https://www.google.com/maps/@?api=1&map_action=pano&pano=0p7aLi6wKbGH-VhEhHXE_w&heading=304&pitch=5&fov=85",
        pano_id: "0p7aLi6wKbGH-VhEhHXE_w",
        capture_date_text: "Sep 2014",
        source_label: "Google Street View",
        observed_at: "2026-12-02T17:50:59.100Z",
        status: "visually_verified",
        observations: [
          "Pale concrete arches and recessed ground-floor glass are visible through mature trees.",
          "An extensive silver-railed accessible ramp climbs to the entrance terrace, turning along the front.",
          "A short broad concrete stair reaches the terrace at the left side of this view.",
          "Benches, bicycle parking and planted tree beds occupy the lower approach. Trees obscure much of the upper facade.",
        ],
        angles: [{ heading: 304, pitch: 5, fov: 85, verified: !0 }],
      },
      {
        id: "google-ion-construction-2016",
        label: "University of Waterloo ION alignment during construction",
        building_codes: ["ION"],
        requested_viewpoint: {
          lat: 43.473725,
          lon: -80.54149,
          heading: 150,
          pitch: 5,
          fov: 85,
        },
        resolved_viewpoint: { lat: 43.4737473, lon: -80.541626 },
        viewer_url:
          "https://www.google.com/maps/@?api=1&map_action=pano&pano=CIHM0ogKEICAgIDqhc-UowE&heading=150&pitch=5&fov=85",
        pano_id: "CIHM0ogKEICAgIDqhc-UowE",
        capture_date_text: "May 2016",
        source_label: "Google Maps contributor Ev Delen",
        observed_at: "2026-12-02T17:51:07.524Z",
        status: "visually_verified",
        observations: [
          "Historical construction photo sphere shows the railway alignment toward the southeast before ION opened.",
          "Parallel steel tracks on grey ballast and overhead contact wires frame the future centre platform area.",
          "DC curved glass roof is on the right and a patterned engineering glass facade is on the left.",
          "Unfinished platform slabs, construction barrels and fences are period-specific details. This does not verify the operating station or present crossings.",
          "Google shows the contributor photo and date but also an unavailable Street View warning. Continuous Street View navigation is not confirmed.",
        ],
        angles: [{ heading: 150, pitch: 5, fov: 85, verified: !0 }],
      },
      {
        id: "google-cmh-east-through-uwp",
        label: "Claudette Millar Hall seen behind the east UWP courts",
        building_codes: ["CMH"],
        requested_viewpoint: {
          lat: 43.470377,
          lon: -80.534895,
          heading: 266,
          pitch: 5,
          fov: 85,
        },
        resolved_viewpoint: { lat: 43.470346, lon: -80.5344993 },
        viewer_url:
          "https://www.google.com/maps/@?api=1&map_action=pano&pano=HH0N88qq3tKUQGG3USmFHA&heading=266&pitch=5&fov=85",
        pano_id: "HH0N88qq3tKUQGG3USmFHA",
        capture_date_text: "Oct 2020",
        source_label: "Google Street View",
        observed_at: "2026-12-02T17:52:07.689Z",
        status: "visually_verified",
        observations: [
          "Claudette Millar Hall is the taller brown-brick block behind the lower pale UWP residences at the left of this view.",
          "Its facade has repeated rectangular room windows and a taller central blue-glazed strip.",
          "A separate pale-framed tower stands at the right and should not be confused with CMH.",
          "Foreground residence blocks and trees obscure the lower CMH entrance. This angle verifies the tower silhouette, not its entrance approach.",
        ],
        angles: [{ heading: 266, pitch: 5, fov: 85, verified: !0 }],
      },
      {
        id: "google-ion-station-shared-path",
        label: "University of Waterloo ION station from the shared path",
        building_codes: ["ION", "DC"],
        requested_viewpoint: {
          lat: 43.473043,
          lon: -80.540918,
          heading: 320,
          pitch: 5,
          fov: 85,
        },
        resolved_viewpoint: { lat: 43.4729644, lon: -80.5411257 },
        viewer_url:
          "https://www.google.com/maps/@?api=1&map_action=pano&pano=CIABIhAZPciKvlqWR8IPOUlj03uW&heading=320&pitch=5&fov=85",
        pano_id: "CIABIhAZPciKvlqWR8IPOUlj03uW",
        capture_date_text: "Oct 2026",
        source_label: "Google Maps contributor DK",
        observed_at: "2026-12-02T17:52:16.131Z",
        status: "visually_verified",
        observations: [
          "The operating station approach is seen from the shared path running beside the railway and Ring Road.",
          "The paved shared path has a painted yellow centreline. A black metal palisade fence separates it from the tracks.",
          "A grey flat-roof station canopy, pale-framed glass shelter and teal/blue bench are visible across the tracks.",
          "A yellow platform/tactile edge and overhead contact wires run along the station.",
          "Black diagonal-bar railings line Ring Road on the left. Trees and grass separate the road and path.",
          "This angle does not show the flashing crossing lights. Google shows the contributor photo and its date but also an unavailable Street View warning, so continuous Street View navigation is not confirmed.",
        ],
        angles: [{ heading: 320, pitch: 5, fov: 85, verified: !0 }],
      },
    ],
    suggested_walks: [],
    supplied_url_note:
      "The original long University of Waterloo place URL first opened a university photo gallery in this browser, showing a Sunny Leung (Meow) photograph labelled Oct 2021. Opening its explicit panorama ID with the documented Maps pano action successfully showed the intended DC Street View, labelled Sep 2014.",
    survey_completed_at: "2026-12-02T17:53:14.035727+00:00",
    survey_summary: {
      unique_verified_panoramas: 15,
      google_street_view_panoramas: 12,
      contributor_photo_spheres: 3,
      alternate_angles_grouped: 1,
      notes: [
        "The dated 2014 pedestrian panoramas are historical. SLC expansion and later landscape changes require current independent photographs.",
        "The 2016 railway photo sphere is explicitly a construction scene, not a present station reference.",
        "The same panorama is never counted twice for a rotated angle.",
        "No Street View interior of Davis Centre was opened. Exterior portals do not prove interior geometry.",
        "A first west-of-UWP camera request showed another residence tower and was excluded from the CMH references.",
        "Google photographs and panorama tiles were inspected on screen only and are not supplied as simulator textures or library downloads.",
      ],
    },
    routes: [
      {
        id: "davis-and-ion",
        label: "Davis Centre and ION approaches",
        walk_ids: [
          "google-dc-northwest-link",
          "google-dc-west-atrium",
          "google-dc-east-gallery",
          "google-dc-north-ring-road",
          "google-ion-station-shared-path",
        ],
        note: "A set of linked reference viewpoints. A continuous walk between these positions was not verified.",
      },
      {
        id: "campus-pedestrian-details",
        label: "Campus buildings, steps and pedestrian details",
        walk_ids: [
          "google-mc-south-sunken-entry",
          "google-slc-pre-expansion",
          "google-rch-north-approach",
          "google-rch-south-stairs",
          "google-sch-southeast-steps",
          "google-dp-front-access",
          "google-dp-southeast-landscaped-approach",
          "google-e7-north-glass-screen",
          "google-cmh-east-through-uwp",
        ],
        note: "Historical capture dates are preserved per view. Link order is for reference browsing, not turn-by-turn navigation.",
      },
    ],
  };
  var H0 = {
      M3: "https://uwaterloo.ca/math/sites/default/files/uploads/images/dsc_3311_m3_all_dressed_up_.jpg",
      TC: "https://uwaterloo.ca/daily-bulletin/2021-07-23",
      UWP: "https://uwaterloo.ca/campus-housing/residences/uwp",
      RCH: "https://uwaterloo.ca/accessibility/catalogs/building-accessibility/rch-jr-coutts-engineering-lecture-hall",
      NRB: "https://uwaterloo.ca/news/three-new-spaces-shaping-future-waterloo",
      M4: "https://uwaterloo.ca/math-alumni-newsletter/news/m4-update-fall-2026",
      DP: "https://uwaterloo.ca/campus-plan/sites/default/files/uploads/documents/2026-03-06-uw-campus-plan-final-aoda_compressed_revised.pdf#page=8",
      MC: "https://uwaterloo.ca/math50/other-notable-anniversaries/mathematics-and-computer-turns-50",
      E7: "https://perkinswill.com/project/engineering-5-and-7/",
      E5: "https://perkinswill.com/project/engineering-5-and-7/",
      CMH: "https://masrioarchitects.ca/portfolio-item/university-of-waterloo-new-residence/",
      DC: "https://www.ikoy.com/project/william-davis/",
      QNC: "https://www.kpmb.com/project/mike-ophelia-lazaridis-quantum-nano-centre-university-of-waterloo/",
      SLC: "https://uwaterloo.ca/student-life-centre/inside-student-life-centre/slc-spaces",
      PAC: "https://athletics.uwaterloo.ca/news/2021/9/7/general-slc-pac-expansion-opens-to-students.aspx",
    },
    U0 = {
      NRB: "https://share.vidyard.com/watch/eBzTNJQn7BY4tpXXtLEWsH",
      M4: "https://www.youtube.com/watch?v=LYgn4ss_a7Y&t=32s",
      SLC: "https://www.youtube.com/watch?v=yhhuSXlzi_c&t=204s",
      PAC: "https://www.youtube.com/watch?v=yhhuSXlzi_c&t=204s",
      DP: "https://www.youtube.com/watch?v=yhhuSXlzi_c&t=73s",
      DC: "https://www.youtube.com/watch?v=yhhuSXlzi_c&t=114s",
      QNC: "https://www.youtube.com/watch?v=yhhuSXlzi_c&t=218s",
      E5: "https://www.youtube.com/watch?v=aZplMJMOfNg&t=288s",
      E7: "https://www.youtube.com/watch?v=yhhuSXlzi_c&t=254s",
      CMH: "https://www.youtube.com/watch?v=X5s_M_UekFQ&t=51s",
    },
    Te = {
      paper: "#eee8d5",
      ink: "#263c30",
      muted: "#81927b",
      gold: "#efba3c",
      lawn: "#d8dfbd",
      grass: "#cedbb3",
      park: "#c7d5ac",
      wood: "#a9c39e",
      pitch: "#abc29a",
      parking: "#d3cfbf",
      plaza: "#e4dcc8",
      water: "#9fc9c5",
      building: "#b7b7a1",
      edge: "#8c9782",
      road: "#dbd5c4",
      walk: "#f9f3df",
      ion: "#217ba5",
      route: "#ad6538",
    };
  function Vo(n) {
    let t = n.ring.reduce(
      (e, i) => [
        Math.min(e[0], i[0]),
        Math.min(e[1], i[1]),
        Math.max(e[2], i[0]),
        Math.max(e[3], i[1]),
      ],
      [1 / 0, 1 / 0, -1 / 0, -1 / 0],
    );
    return { x: (t[0] + t[2]) / 2, z: (t[1] + t[3]) / 2, bounds: t };
  }
  function qs(n, t, e) {
    let i = !1;
    for (let s = 0, o = e.length - 1; s < e.length; o = s++) {
      let r = e[s],
        a = e[o];
      r[1] > t != a[1] > t &&
        n < ((a[0] - r[0]) * (t - r[1])) / (a[1] - r[1]) + r[0] &&
        (i = !i);
    }
    return i;
  }
  var z0 = {
      DP: { x: 194, z: 251 },
      MC: { x: 40, z: 20 },
      E7: { x: 328, z: -241 },
      CMH: { x: 610, z: 195 },
      SLC: { x: -61.92, z: -29.62, focus: [-89, -44] },
      PAC: { x: -235, z: -70 },
      DC: { x: 35, z: -130 },
      QNC: { x: 61, z: 17 },
      RCH: { x: 284, z: 153, focus: [270.47, 159.44] },
      SCH: { x: 320, z: 284, focus: [311.11, 266.87] },
    },
    gM = (n) => ({ LIB: "DP", PSE: "E7" })[n] || n,
    N0 = (n) =>
      gM(
        String(n || "")
          .toUpperCase()
          .replace(/[^A-Z0-9]/g, ""),
      );
  function xM(n, t, e = null, i = L0.walks || []) {
    let s = new Set([t.short, t.ref].filter(Boolean).map(N0));
    t.stationKey &&
      /university of waterloo/i.test(t.name) &&
      s.add("ION-STATION");
    let o = {
        RCH: "google-rch-south-stairs",
        DP: "google-dp-front-access",
        "ION-STATION": "google-ion-station-shared-path",
      },
      r = [...s].map((y) => o[y]).find(Boolean),
      c = (
        r ? [...i.filter((y) => y.id === r), ...i.filter((y) => y.id !== r)] : i
      ).find(
        (y) =>
          y.status === "visually_verified" &&
          y.pano_id &&
          ((s.has("ION-STATION") &&
            y.id === "google-ion-station-shared-path") ||
            (y.building_codes || []).some((x) => s.has(N0(x)))),
      );
    if (c) {
      let y = new URL(c.viewer_url),
        x = c.resolved_viewpoint || c.requested_viewpoint;
      x &&
        Number.isFinite(x.lat) &&
        Number.isFinite(x.lon) &&
        y.searchParams.set("viewpoint", `${x.lat},${x.lon}`);
      let v = c.source_label || "Google Street View",
        w = v.includes("contributor")
          ? "Photo sphere; adjoining navigation unconfirmed"
          : "";
      return {
        url: y.href,
        verified: !0,
        label: c.label,
        captureDate: c.capture_date_text,
        source: v,
        viewpoint: x,
        panoId: c.pano_id,
        note: [
          c.label,
          v,
          c.capture_date_text && `Capture date shown ${c.capture_date_text}`,
          w,
        ]
          .filter(Boolean)
          .join(" \xB7 "),
      };
    }
    let l = t.ring?.length ? Vo(t) : { x: t.x, z: t.z };
    if (!Number.isFinite(l.x) || !Number.isFinite(l.z)) return null;
    let h = [...s].find((y) => z0[y]),
      u = h ? z0[h] : null;
    if (
      (!u && e && t.ring && (u = e(t)),
      !u &&
        Number.isFinite(t.x) &&
        Number.isFinite(t.z) &&
        (u = { x: t.x + 10, z: t.z + 7 }),
      !u && l.bounds && (u = { x: l.bounds[2] + 12, z: l.bounds[3] + 12 }),
      !u || !Number.isFinite(u.x) || !Number.isFinite(u.z))
    )
      return null;
    let d = u.focus || [l.x, l.z],
      f = n.origin.lat - u.z / 110574,
      g =
        n.origin.lon +
        u.x / (111320 * Math.cos((n.origin.lat * Math.PI) / 180)),
      A = ((Math.atan2(d[0] - u.x, u.z - d[1]) * 180) / Math.PI + 360) % 360,
      m = new URL("https://www.google.com/maps/@");
    m.search = new URLSearchParams({
      api: "1",
      map_action: "pano",
      viewpoint: `${f.toFixed(7)},${g.toFixed(7)}`,
      heading: A.toFixed(1),
      pitch: t.stationKey ? "0" : "8",
      fov: "85",
    }).toString();
    let p = t.name || t.short || t.ref || "Campus approach";
    return {
      url: m.href,
      verified: !1,
      label: p,
      source: "Coordinate approach search",
      viewpoint: { lat: f, lon: g, heading: A },
      note: `${p} \xB7 Outdoor approach coordinates \xB7 Google selects a nearby camera; this view has not been verified`,
    };
  }
  function yM(n, t, e) {
    for (let i = 0, s = t.length - 1; i < t.length; s = i++) {
      let o = t[s],
        r = t[i],
        a = r[0] - o[0],
        c = r[1] - o[1],
        l = a * a + c * c,
        h = l
          ? Math.max(
              0,
              Math.min(1, ((n[0] - o[0]) * a + (n[1] - o[1]) * c) / l),
            )
          : 0;
      if (Math.hypot(n[0] - o[0] - h * a, n[1] - o[1] - h * c) <= e) return !0;
    }
    return !1;
  }
  function Go(n, t) {
    if (t.length) {
      n.moveTo(t[0][0], t[0][1]);
      for (let e = 1; e < t.length; e++) n.lineTo(t[e][0], t[e][1]);
      n.closePath();
    }
  }
  function F0(n, t, e, i, s = 1) {
    (n.save(),
      n.translate(t, e),
      n.rotate(-i),
      n.scale(s, s),
      n.beginPath(),
      n.moveTo(0, 11),
      n.lineTo(-7, -7),
      n.lineTo(0, -3),
      n.lineTo(7, -7),
      n.closePath(),
      (n.fillStyle = Te.ink),
      (n.strokeStyle = "#fff8e7"),
      (n.lineWidth = 3),
      (n.lineJoin = "round"),
      n.stroke(),
      n.fill(),
      n.restore());
  }
  function _l(n) {
    return [
      {
        placeId: "sju-courtyard",
        x: -138,
        z: 236.8,
        yaw: -2.6,
        aliases: [
          "sju",
          "st jeromes",
          "saint jeromes",
          "st jeromes courtyard",
          "sweeney courtyard",
        ],
        photo:
          "https://uwaterloo.ca/childrens-communication-lab/sites/default/files/uploads/documents/group4playfullearninguw.pdf#page=10",
      },
      {
        placeId: "sju-choate",
        x: -119.3,
        z: 280.4,
        yaw: 1.09,
        aliases: ["choate common", "funcken statue", "st jeromes", "sju"],
        photo:
          "https://uwaterloo.ca/st-jeromes/sites/default/files/uploads/documents/sju-strategic_plan-2022_2027_access.pdf#page=11",
      },
      {
        placeId: 182460938,
        x: 142.08,
        z: 87.3,
        yaw: -0.8,
        aliases: ["science quad", "science quadrangle", "quad"],
      },
      {
        placeId: 182091543,
        x: 53.764,
        z: 10.848,
        yaw: -2.61,
        aliases: [
          "peter russell rock garden",
          "peter russel rock garden",
          "rock garden",
          "prrg",
        ],
        photo:
          "https://uwaterloo.ca/earth-sciences-museum/peter-russell-rock-garden",
      },
    ].flatMap((e) => {
      let i = n.areas.find((s) => s.id === e.placeId);
      return i ? [{ ...i, ...e, id: `place-${e.placeId}` }] : [];
    });
  }
  function G0(n, t, e, i = null, s = null) {
    let o = document.querySelector("#map-dialog"),
      r = document.querySelector("#atlas"),
      a = document.querySelector("#mini"),
      c = r.getContext("2d"),
      l = a.getContext("2d"),
      h = r.parentElement,
      u = document.querySelector("#search-field"),
      d = document.querySelector("#results"),
      f = document.querySelector("#chosen"),
      g = document.querySelector("#chosen-name"),
      A = document.querySelector("#stops"),
      m = document.querySelector("#tour-count"),
      p = n.bounds,
      y = p[2] - p[0],
      x = p[3] - p[1],
      v = document.createElement("canvas"),
      w = 2560 / Math.max(y, x);
    ((v.width = Math.ceil(y * w)), (v.height = Math.ceil(x * w)));
    let b = v.getContext("2d"),
      S = new Set(t.map((tt) => tt.building.id)),
      R = [...(n.plaza?.locations || []), ...n.buildings.filter(tt=>!tt.plazaShell && (!tt.part || tt.mapPlace))]
        .map((tt) => ({ building: tt, ...Vo(tt) })),
      _ = R.filter(
        (tt) => tt.building.name || tt.building.short || tt.building.ref,
      ),
      M = [..._l(n), ...(n.plaza?.places || [])],
      E = new Map(),
      T = (i?.lines || []).filter((tt) => tt.points?.length > 1),
      C = T.flatMap((tt) =>
        (tt.stops || []).map((Q) => ({
          ...Q,
          direction: tt.direction,
          stationId: Q.id,
          stationKey: `${Q.id}-${tt.direction}`,
        })),
      ),
      P = new Set(),
      I = C.filter((tt) => {
        let Q = tt.name
          .replace(/\s*[–-]?\s*(northbound|southbound)\s*$/i, "")
          .trim();
        return P.has(Q) ? !1 : (P.add(Q), !0);
      }),
      D = document.querySelector("#map-trip");
    D && (D.hidden = !T.length);
    let L = [],
      z = null,
      N = { x: 0, z: 0 },
      Z = 0,
      Y = new Set(),
      nt = { x: 160, z: 30 },
      rt = 0.7,
      st = 600,
      lt = 500,
      K = null,
      G = !1,
      q = !1,
      J = { x: 0, y: 0 },
      B = new Map(),
      k = 0;
    ((b.fillStyle = Te.paper),
      b.fillRect(0, 0, v.width, v.height),
      b.scale(w, w),
      b.translate(-p[0], -p[1]),
      (b.fillStyle = Te.lawn),
      b.fillRect(p[0], p[1], y, x),
      (b.lineJoin = "round"));
    let X = ["grass", "park", "wood", "parking", "plaza", "pitch", "water"];
    for (let tt of X) {
      b.fillStyle = Te[tt];
      for (let Q of n.areas.filter((ct) => ct.type === tt)) {
        (b.beginPath(), Go(b, Q.ring));
        for (let ct of Q.holes || []) Go(b, ct);
        (b.fill("evenodd"),
          tt === "pitch" &&
            ((b.strokeStyle = "#dce6c9"), (b.lineWidth = 1.2), b.stroke()));
      }
    }
    b.lineCap = "round";
    for (let tt of n.paths) {
      let Q = ["footway", "path", "pedestrian", "steps", "cycleway"].includes(
        tt.type,
      );
      (b.beginPath(),
        tt.points.forEach((ct, Tt) =>
          Tt ? b.lineTo(ct[0], ct[1]) : b.moveTo(ct[0], ct[1]),
        ),
        (b.strokeStyle =
          tt.type === "water" ? Te.water : Q ? Te.walk : Te.road),
        (b.lineWidth = tt.type === "railway" ? 3 : tt.width + (Q ? 0.8 : 1.2)),
        tt.type === "railway" &&
          ((b.strokeStyle = "#849386"), b.setLineDash([3, 4])),
        b.stroke(),
        b.setLineDash([]));
    }
    b.fillStyle = "#a6bd92";
    for (let tt of n.trees)
      (b.beginPath(), b.arc(tt[0], tt[1], 2.4, 0, Math.PI * 2), b.fill());
    // The map base includes the complete shells even where two tenants
    // share a building. The smaller polygons remain independently selectable.
    for (const Q of n.buildings.filter(item=>item.plazaShell)) {
      b.beginPath();Go(b,Q.ring);b.fillStyle=Te.building;b.fill();
    }
    for (let tt of R) {
      let Q = tt.building;
      (b.beginPath(), Go(b, Q.ring));
      for (let ct of Q.holes || []) Go(b, ct);
      ((b.fillStyle = S.has(Q.id) ? "#e5b85b" : Te.building),
        (b.strokeStyle = S.has(Q.id) ? "#a17c38" : Te.edge),
        (b.lineWidth = 0.7),
        b.fill("evenodd"),
        b.stroke());
    }
    function H(tt, Q) {
      return { x: (tt - nt.x) * rt + st / 2, y: (Q - nt.z) * rt + lt / 2 };
    }
    function et(tt, Q) {
      return { x: (tt - st / 2) / rt + nt.x, z: (Q - lt / 2) / rt + nt.z };
    }
    function at(tt, Q, ct, Tt, _t) {
      ((tt.fillStyle = Te.paper), tt.fillRect(0, 0, Tt, _t));
      let yt = (p[0] - Q.x) * ct + Tt / 2,
        Mt = (p[1] - Q.z) * ct + _t / 2;
      tt.drawImage(v, yt, Mt, y * ct, x * ct);
    }
    function dt(tt, Q, ct, Tt, _t, yt = !1) {
      let Mt = (Kt) => (Kt - Q.x) * ct + Tt / 2,
        Ut = (Kt) => (Kt - Q.z) * ct + _t / 2;
      (tt.save(), (tt.lineJoin = "round"), (tt.lineCap = "round"));
      for (let Kt of T)
        (tt.beginPath(),
          Kt.points.forEach((Wt, le) =>
            le
              ? tt.lineTo(Mt(Wt[0]), Ut(Wt[1]))
              : tt.moveTo(Mt(Wt[0]), Ut(Wt[1])),
          ),
          (tt.strokeStyle = "#fff9e8"),
          (tt.lineWidth = yt ? 4.3 : 6.3),
          tt.stroke(),
          (tt.strokeStyle = Te.ion),
          (tt.lineWidth = yt ? 2.1 : 3.5),
          tt.stroke());
      for (let Kt of C) {
        let Wt = Mt(Kt.x),
          le = Ut(Kt.z);
        Wt < -15 ||
          le < -15 ||
          Wt > Tt + 15 ||
          le > _t + 15 ||
          (tt.beginPath(),
          tt.arc(
            Wt,
            le,
            yt ? 3.4 : K?.stationKey === Kt.stationKey ? 7 : 5,
            0,
            Math.PI * 2,
          ),
          (tt.fillStyle = K?.stationKey === Kt.stationKey ? Te.ion : "#fff9e8"),
          (tt.strokeStyle = Te.ion),
          (tt.lineWidth = yt ? 1.7 : 2),
          tt.fill(),
          tt.stroke());
      }
      let Jt = [];
      if (!yt) {
        ((tt.textAlign = "left"),
          (tt.textBaseline = "middle"),
          (tt.font = "600 11px Inter, 'Segoe UI', Arial, sans-serif"));
        for (let Kt of I) {
          let Wt = Mt(Kt.x),
            le = Ut(Kt.z),
            Fe = Kt.name
              .replace(/\s*[–-]?\s*(northbound|southbound)\s*$/i, "")
              .trim();
          if (Wt < -5 || le < 10 || Wt > Tt - 30 || le > _t - 10) continue;
          let In = "ION \xB7 " + Fe,
            wn = tt.measureText(In).width,
            vi = Math.min(Wt + 10, Tt - wn - 8);
          ((tt.lineWidth = 4),
            (tt.strokeStyle = "#f6f0df"),
            tt.strokeText(In, vi, le + 13),
            (tt.fillStyle = Te.ion),
            tt.fillText(In, vi, le + 13),
            Jt.push({ x: vi + wn / 2, y: le + 13, w: wn + 8 }));
        }
      }
      return (tt.restore(), Jt);
    }
    function gt(tt, Q, ct, Tt, _t) {
      if (!L.length && !z) return;
      let yt = (Ut) => (Ut[0] - Q.x) * ct + Tt / 2,
        Mt = (Ut) => (Ut[1] - Q.z) * ct + _t / 2;
      if (
        (tt.save(),
        (tt.lineJoin = "round"),
        (tt.lineCap = "round"),
        L.length > 1 &&
          (tt.beginPath(),
          L.forEach((Ut, Jt) =>
            Jt ? tt.lineTo(yt(Ut), Mt(Ut)) : tt.moveTo(yt(Ut), Mt(Ut)),
          ),
          (tt.strokeStyle = "#fff8e5"),
          (tt.lineWidth = 5),
          tt.stroke(),
          (tt.strokeStyle = Te.route),
          (tt.lineWidth = 2.6),
          tt.setLineDash([5, 4]),
          tt.stroke(),
          tt.setLineDash([])),
        z)
      ) {
        let Ut = [z.x, z.z];
        (tt.beginPath(),
          tt.arc(yt(Ut), Mt(Ut), 6, 0, Math.PI * 2),
          (tt.fillStyle = Te.route),
          (tt.strokeStyle = "#fff8e5"),
          (tt.lineWidth = 2),
          tt.fill(),
          tt.stroke());
      }
      tt.restore();
    }
    function wt() {
      if (!o.open) return;
      let tt = Math.min(window.devicePixelRatio || 1, 2);
      (c.setTransform(tt, 0, 0, tt, 0, 0),
        at(c, nt, rt, st, lt),
        (c.strokeStyle = "#73836619"),
        (c.lineWidth = 1),
        c.beginPath());
      let Q = rt > 1 ? 100 : 250,
        ct = nt.x - st / (2 * rt),
        Tt = nt.z - lt / (2 * rt);
      for (let Kt = Math.ceil(ct / Q) * Q; Kt < ct + st / rt; Kt += Q) {
        let Wt = H(Kt, 0);
        (c.moveTo(Wt.x, 0), c.lineTo(Wt.x, lt));
      }
      for (let Kt = Math.ceil(Tt / Q) * Q; Kt < Tt + lt / rt; Kt += Q) {
        let Wt = H(0, Kt);
        (c.moveTo(0, Wt.y), c.lineTo(st, Wt.y));
      }
      c.stroke();
      let _t = dt(c, nt, rt, st, lt);
      if (rt >= 0.55) {
        ((c.textAlign = "center"),
          (c.textBaseline = "middle"),
          (c.font = "600 11px Inter, 'Segoe UI', Arial, sans-serif"));
        for (let Kt of M) {
          let Wt = H(Kt.x, Kt.z),
            le = Kt.name,
            Fe = c.measureText(le).width + 12;
          Wt.x < Fe / 2 ||
            Wt.x > st - Fe / 2 ||
            Wt.y < 15 ||
            Wt.y > lt - 15 ||
            ((c.strokeStyle = Te.paper),
            (c.lineWidth = 3.5),
            c.strokeText(le, Wt.x, Wt.y),
            (c.fillStyle = Te.ink),
            c.fillText(le, Wt.x, Wt.y),
            _t.push({ ...Wt, w: Fe }));
        }
      }
      if ((gt(c, nt, rt, st, lt), K?.ring)) {
        (c.save(),
          c.translate(st / 2 - nt.x * rt, lt / 2 - nt.z * rt),
          c.scale(rt, rt),
          c.beginPath(),
          Go(c, K.ring));
        for (let Kt of K.holes || []) Go(c, Kt);
        ((c.fillStyle = "#efba3c99"),
          (c.strokeStyle = Te.ink),
          (c.lineWidth = 2.5 / rt),
          c.fill("evenodd"),
          c.stroke(),
          c.restore());
      }
      ((c.textAlign = "center"),
        (c.textBaseline = "middle"),
        (c.font = "600 12px Inter, 'Segoe UI', Arial, sans-serif"));
      for (let Kt of _) {
        if (S.has(Kt.building.id)) continue;
        let Wt = Kt.building.short || Kt.building.ref;
        if (!Wt || Wt.length > 10 || rt < 0.28) continue;
        let le = H(Kt.x, Kt.z);
        if (le.x < 20 || le.y < 15 || le.x > st - 20 || le.y > lt - 15)
          continue;
        let Fe = c.measureText(Wt).width + 9;
        _t.some(
          (In) =>
            Math.abs(le.x - In.x) < (Fe + In.w) / 2 &&
            Math.abs(le.y - In.y) < 16,
        ) ||
          (_t.push({ ...le, w: Fe }),
          (c.lineWidth = 3.5),
          (c.strokeStyle = Te.paper),
          c.strokeText(Wt, le.x, le.y),
          (c.fillStyle = Te.ink),
          c.fillText(Wt, le.x, le.y));
      }
      for (let Kt of t) {
        let Wt = H(Kt.x, Kt.z);
        Wt.x < -25 ||
          Wt.y < -25 ||
          Wt.x > st + 25 ||
          Wt.y > lt + 25 ||
          (c.beginPath(),
          c.arc(Wt.x, Wt.y, 17, 0, Math.PI * 2),
          (c.fillStyle = Y.has(Kt.code) ? Te.ink : Te.gold),
          c.fill(),
          (c.lineWidth = 2.5),
          (c.strokeStyle = Te.paper),
          c.stroke(),
          (c.fillStyle = Y.has(Kt.code) ? "#fff4d7" : Te.ink),
          (c.font = "700 12px Inter, 'Segoe UI', Arial, sans-serif"),
          c.fillText(Kt.code, Wt.x, Wt.y + 0.5));
      }
      if(n.plaza && rt>=1.55){
        // Draw directly on the canvas to keep close-up shop divisions sharp.
        c.save();
        c.lineWidth=.9;c.strokeStyle="#453d2f99";c.fillStyle="#304438";
        for(const place of n.plaza.locations){
          const p=H(place.x,place.z);
          if(p.x<-38||p.y<-38||p.x>st+38||p.y>lt+38)continue;
          c.beginPath();
          place.ring.forEach(([x,z],i)=>{
            const pt=H(x,z);
            i?c.lineTo(pt.x,pt.y):c.moveTo(pt.x,pt.y);
          });
          c.closePath();c.stroke();
          c.beginPath();c.arc(p.x,p.y,1.55,0,Math.PI*2);c.fill();
        }
        if(K?.shop){
          const p=H(K.x,K.z);
          c.font="700 13px Inter, Segoe UI, Arial, sans-serif";
          c.strokeStyle=Te.paper;c.lineWidth=4;c.lineJoin="round";
          c.strokeText(K.name,p.x,p.y+16);c.fillText(K.name,p.x,p.y+16);
          c.beginPath();c.arc(p.x,p.y,4,0,Math.PI*2);
          c.lineWidth=2;c.fillStyle="#ad512e";c.fill();c.stroke();
        }
        c.restore();
      }
      let yt = H(N.x, N.z);
      (c.beginPath(),
        c.arc(yt.x, yt.y, 20, 0, Math.PI * 2),
        (c.fillStyle = "#fff8e7aa"),
        c.fill(),
        F0(c, yt.x, yt.y, Z));
      let Mt = rt > 1 ? 50 : rt > 0.45 ? 100 : 250,
        Ut = Mt * rt;
      ((c.strokeStyle = Te.ink), (c.lineWidth = 2), c.beginPath());
      let Jt = st - Ut - 20;
      (c.moveTo(Jt, lt - 29),
        c.lineTo(Jt, lt - 23),
        c.lineTo(Jt + Ut, lt - 23),
        c.lineTo(Jt + Ut, lt - 29),
        c.stroke(),
        (c.font = "600 11px Inter, 'Segoe UI', Arial, sans-serif"),
        (c.textAlign = "left"),
        (c.fillStyle = Te.ink),
        c.fillText(`${Mt} m`, Jt, lt - 37));
    }
    function vt() {
      if (!o.open) return;
      let tt = h.getBoundingClientRect();
      ((st = Math.max(1, tt.width)), (lt = Math.max(1, tt.height)));
      let Q = Math.min(window.devicePixelRatio || 1, 2);
      ((r.width = Math.round(st * Q)),
        (r.height = Math.round(lt * Q)),
        (r.style.touchAction = "none"),
        wt());
    }
    function ht(tt, Q = st / 2, ct = lt / 2) {
      let Tt = et(Q, ct);
      ((rt = Math.max(0.12, Math.min(3.2, tt))),
        (nt.x = Tt.x - (Q - st / 2) / rt),
        (nt.z = Tt.z - (ct - lt / 2) / rt),
        wt());
    }
    let Gt = document.getElementById("reference-photo"),
      Rt = document.getElementById("reference-tour"),
      V = document.getElementById("reference-street"),
      U = document.createElement("button");
    ((U.id = "walk-route"),
      (U.className = "secondary"),
      (U.textContent = "Show walking route"),
      (U.hidden = !0),
      f.after(U));
    function ft(tt, Q) {
      tt && ((tt.hidden = !Q), Q ? (tt.href = Q) : tt.removeAttribute("href"));
    }
    function bt(tt) {
      document.getElementById("historical-bridge").hidden = tt?.short !== "DC";
      let Q = xM(n, tt, s);
      (ft(V, Q?.url),
        V &&
          ((V.title = Q?.note || ""),
          V.setAttribute(
            "aria-label",
            Q ? `Street View. ${Q.note}` : "Street View",
          ),
          (V.dataset.verified = String(Q?.verified || !1))));
    }
    function Dt(tt, Q = !0) {
      (ft(Gt, tt.photo || H0[tt.short] || H0[tt.ref]),
        ft(Rt, U0[tt.short] || U0[tt.ref]),
        bt(tt),
        (K = tt),
        (U.hidden = !1),
        (U.textContent = "Show walking route"),
        (f.hidden = !1),
        (g.textContent = tt.name || tt.short || "Campus building"),
        tt.short &&
          !g.textContent.includes(tt.short) &&
          (g.textContent += ` (${tt.short})`));
      for (let ct of t)
        E.get(ct.code).button.setAttribute(
          "aria-pressed",
          String(ct.building.id === tt.id),
        );
      for (let ct of d.querySelectorAll("button"))
        ct.setAttribute(
          "aria-pressed",
          String(ct.dataset.building === String(tt.id)),
        );
      if (Q) {
        let ct = Vo(tt);
        ((nt = { x: ct.x, z: ct.z }), (rt = Math.max(rt, tt.shop ? 3.2 : 0.9)));
      }
      wt();
    }
    function Et(tt, Q = !0) {
      (ft(Gt),
        ft(Rt),
        bt(tt),
        (K = tt),
        (U.hidden = !0),
        (f.hidden = !1),
        (g.textContent = `ION \xB7 ${tt.name} (${tt.direction})`));
      for (let ct of E.values())
        ct.button.setAttribute("aria-pressed", "false");
      for (let ct of d.querySelectorAll("button"))
        ct.setAttribute(
          "aria-pressed",
          String(ct.dataset.station === tt.stationKey),
        );
      (Q && ((nt = { x: tt.x, z: tt.z }), (rt = Math.max(rt, 0.9))), wt());
    }
    function j(tt) {
      let Q = document.createElement("button");
      return (
        (Q.className = "map-result"),
        (Q.dataset.station = tt.stationKey),
        (Q.textContent = `ION \xB7 ${tt.name} \xB7 ${tt.direction}`),
        Q.addEventListener("click", () => Et(tt)),
        Q
      );
    }
    function $(tt) {
      let Q = document.createElement("button");
      ((Q.className = "map-result"),
        (Q.dataset.building = String(tt.building.id)));
      let ct = tt.building.short || tt.building.ref;
      return (
        (Q.textContent = tt.building.shop ? tt.building.name : ct
          ? `${ct} \xB7 ${tt.building.name || "Campus building"}`
          : tt.building.name),
        tt.building.shop && Q.append(Object.assign(document.createElement("small"),{textContent:ct})),
        Q.addEventListener("click", () => Dt(tt.building)),
        Q
      );
    }
    function xt() {
      let tt = (_t) =>
          String(_t || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f.'’]/g, "")
            .trim()
            .toLocaleLowerCase(),
        Q = tt(u.value);
      d.parentElement.classList.toggle("searching",!!Q);
      if ((d.replaceChildren(), !Q)) return;
      for (let _t of M)
        [_t.name, ..._t.aliases].some((yt) => tt(yt).includes(Q)) &&
          d.append($({ building: _t }));
      for (let _t of C)
        ["ion", "station", "train", _t.name, _t.direction].some((yt) =>
          tt(yt).includes(Q),
        ) && d.append(j(_t));
      let ct = _.filter(({ building: _t }) =>
        [
          _t.name,
          _t.short,
          _t.ref,
          _t.tags?.old_name,
          _t.tags?.old_ref,
          ...(_t.aliases || []),
        ].some((yt) => tt(yt).includes(Q)),
      );
      ct.sort(
        (_t, yt) =>
          +((yt.building.short || "").toLocaleLowerCase() === Q) -
          +((_t.building.short || "").toLocaleLowerCase() === Q),
      );
      const limit=ct.length>14 && ct.every(t=>t.building.shop) ? ct.length : 14;
      let Tt = new Set();
      for (let _t of ct) {
        let yt = _t.building.name || _t.building.short;
        if (Tt.has(yt)) continue;
        Tt.add(yt);
        let Mt = $(_t);
        if (
          ([_t.building.short, _t.building.ref].some(
            (Jt) => Jt?.toLocaleLowerCase() === Q,
          )
            ? d.prepend(Mt)
            : d.append(Mt),
          Tt.size >= limit)
        )
          break;
      }
      if (!d.children.length) {
        let _t = document.createElement("p");
        ((_t.className = "map-empty"),
          (_t.textContent =
            "No matching buildings, shops, outdoor places or stations."),
          d.append(_t));
      }
    }
    for (let tt of t) {
      let Q = document.createElement("button");
      Q.className = "map-stop";
      let ct = document.createElement("b");
      ((ct.className = "stop-code"), (ct.textContent = tt.code));
      let Tt = document.createElement("span");
      ((Tt.className = "stop-name"), (Tt.textContent = tt.name));
      let _t = document.createElement("span");
      ((_t.className = "stop-check"),
        Q.append(ct, Tt, _t),
        Q.addEventListener("click", () => Dt(tt.building)),
        A.append(Q),
        E.set(tt.code, { button: Q, check: _t }));
    }
    (u.addEventListener("input", xt),
      u.addEventListener("keydown", (tt) => {
        tt.key === "Enter" && d.querySelector("button")?.click();
      }),
      document
        .querySelector("#travel")
        .addEventListener("click", () => K && e(K)),
      document
        .querySelector("#zoom-in")
        .addEventListener("click", () => ht(rt * 1.4)),
      document
        .querySelector("#zoom-out")
        .addEventListener("click", () => ht(rt / 1.4)),
      document.querySelector("#center-map").addEventListener("click", () => {
        ((nt = { x: N.x, z: N.z }), wt());
      }),
      r.addEventListener(
        "wheel",
        (tt) => {
          tt.preventDefault();
          let Q = r.getBoundingClientRect();
          ht(
            rt * Math.exp(-tt.deltaY * 0.0014),
            tt.clientX - Q.left,
            tt.clientY - Q.top,
          );
        },
        { passive: !1 },
      ),
      r.addEventListener("pointerdown", (tt) => {
        if (
          (r.setPointerCapture(tt.pointerId),
          B.set(tt.pointerId, { x: tt.clientX, y: tt.clientY }),
          (G = !0),
          B.size === 1 && ((q = !1), (J = { x: tt.clientX, y: tt.clientY })),
          B.size === 2)
        ) {
          let Q = [...B.values()];
          ((k = Math.hypot(Q[0].x - Q[1].x, Q[0].y - Q[1].y)), (q = !0));
        }
      }),
      r.addEventListener("pointermove", (tt) => {
        let Q = B.get(tt.pointerId);
        if (!Q || !G) return;
        let ct = { x: tt.clientX, y: tt.clientY };
        if ((B.set(tt.pointerId, ct), B.size === 2)) {
          let yt = [...B.values()],
            Mt = Math.hypot(yt[0].x - yt[1].x, yt[0].y - yt[1].y),
            Ut = r.getBoundingClientRect();
          (k > 0 &&
            ht(
              (rt * Mt) / k,
              (yt[0].x + yt[1].x) / 2 - Ut.left,
              (yt[0].y + yt[1].y) / 2 - Ut.top,
            ),
            (k = Mt));
          return;
        }
        let Tt = ct.x - Q.x,
          _t = ct.y - Q.y;
        (Math.hypot(ct.x - J.x, ct.y - J.y) > 4 && (q = !0),
          (nt.x -= Tt / rt),
          (nt.z -= _t / rt),
          wt());
      }));
    function mt(tt) {
      if (B.has(tt.pointerId)) {
        if (
          (B.delete(tt.pointerId), !B.size && !q && tt.type === "pointerup")
        ) {
          let Q = r.getBoundingClientRect(),
            ct = et(tt.clientX - Q.left, tt.clientY - Q.top),
            Tt = C.filter(
              (yt) => Math.hypot(yt.x - ct.x, yt.z - ct.z) * rt < 13,
            ).sort(
              (yt, Mt) =>
                Math.hypot(yt.x - ct.x, yt.z - ct.z) -
                Math.hypot(Mt.x - ct.x, Mt.z - ct.z),
            )[0],
            _t = R.find(
              (yt) =>
                ct.x >= yt.bounds[0] &&
                ct.x <= yt.bounds[2] &&
                ct.z >= yt.bounds[1] &&
                ct.z <= yt.bounds[3] &&
                qs(ct.x, ct.z, yt.building.ring) &&
                !(yt.building.holes || []).some((Mt) => qs(ct.x, ct.z, Mt)),
            );
          if (Tt) Et(Tt, !1);
          else if (_t) Dt(_t.building, !1);
          else if(n.plaza && ct.x>350 && ct.x<795 && ct.z>-210 && ct.z<18) {
            // A split frontage leaves a shared rear of house. Pick the nearest tenant.
            const ids=new Set(n.buildings.filter(p=>p.plazaShell&&qs(ct.x,ct.z,p.ring)).map(p=>p.id));
            const dist=p=>Math.hypot(p.x-ct.x,p.z-ct.z);
            const place=n.plaza.locations.filter(p=>ids.has(p.way)).sort((a,b)=>dist(a)-dist(b))[0] ||
              n.plaza.places.find(p=>qs(ct.x,ct.z,p.ring));
            if(place)Dt(place,false);
          }
          else {
            let yt = M.find((Mt) => qs(ct.x, ct.z, Mt.ring));
            yt && Dt(yt, !1);
          }
        }
        ((G = B.size > 0), G || (k = 0));
      }
    }
    (r.addEventListener("pointerup", mt),
      r.addEventListener("pointercancel", mt),
      new ResizeObserver(vt).observe(h));
    function pt(tt, Q) {
      ((N = tt), (Z = Q));
      let ct = a.width,
        Tt = ct / 440;
      (l.save(),
        l.clearRect(0, 0, ct, ct),
        l.beginPath(),
        l.arc(ct / 2, ct / 2, ct / 2, 0, Math.PI * 2),
        l.clip(),
        at(l, tt, Tt, ct, ct),
        dt(l, tt, Tt, ct, ct, !0),
        gt(l, tt, Tt, ct, ct));
      for (let _t of t) {
        let yt = (_t.x - tt.x) * Tt + ct / 2,
          Mt = (_t.z - tt.z) * Tt + ct / 2;
        Math.hypot(yt - ct / 2, Mt - ct / 2) > ct / 2 - 10 ||
          ((l.fillStyle = Te.ink),
          l.beginPath(),
          l.arc(yt, Mt, 8, 0, Math.PI * 2),
          l.fill(),
          (l.fillStyle = "#fff2cc"),
          (l.textAlign = "center"),
          (l.textBaseline = "middle"),
          (l.font = "700 8px Inter, 'Segoe UI', Arial, sans-serif"),
          l.fillText(_t.code, yt, Mt));
      }
      (F0(l, ct / 2, ct / 2, Q, 0.95),
        (l.fillStyle = Te.ink),
        (l.textAlign = "center"),
        (l.font = "700 12px Inter, 'Segoe UI', Arial, sans-serif"),
        l.fillText("N", ct / 2, 16),
        l.restore());
    }
    function It(tt, Q, ct = Y) {
      ((N = tt), (Z = Q), (Y = ct));
      let Tt = t.filter((_t) => Y.has(_t.code)).length;
      m.textContent = `${Tt} / ${t.length}`;
      for (let _t of t) {
        let yt = E.get(_t.code),
          Mt = Y.has(_t.code);
        (yt.button.classList.toggle("visited", Mt),
          (yt.check.textContent = Mt ? "\u2713" : "\u2197"),
          yt.button.setAttribute(
            "aria-label",
            `${_t.code}, ${_t.name}${Mt ? ", visited" : ""}`,
          ));
      }
      (wt(), pt(N, Z));
    }
    function Xt(tt, Q, ct) {
      ((N = tt),
        (nt = { x: tt.x, z: tt.z }),
        o.open || o.showModal(),
        vt(),
        It(tt, Q, ct));
    }
    function Vt(tt, Q) {
      let ct = s?.(Q) || (Q.placeId != null ? Q : Vo(Q)),
        Tt = Iu(n, tt, ct);
      return Tt.length < 2 ? [] : (Lt(Tt, ct), Tt);
    }
    U.addEventListener("click", () => {
      if (!K || K.stationId != null) return;
      let tt = Vt(N, K);
      if (!tt.length) {
        U.textContent = "No walking route found";
        return;
      }
      let Q = 0;
      for (let Jt = 1; Jt < tt.length; Jt++)
        Q += Math.hypot(tt[Jt][0] - tt[Jt - 1][0], tt[Jt][1] - tt[Jt - 1][1]);
      U.textContent = `Route shown \xB7 ${Math.round(Q)} m`;
      let ct = tt.map((Jt) => Jt[0]),
        Tt = tt.map((Jt) => Jt[1]),
        _t = Math.min(...ct),
        yt = Math.max(...ct),
        Mt = Math.min(...Tt),
        Ut = Math.max(...Tt);
      ((nt = { x: (_t + yt) / 2, z: (Mt + Ut) / 2 }),
        (rt = Math.min(
          2.5,
          Math.max(0.12, (st - 90) / Math.max(1, yt - _t)),
          Math.max(0.12, (lt - 70) / Math.max(1, Ut - Mt)),
        )),
        wt());
    });
    function Lt(tt = [], Q = null) {
      ((U.textContent = "Show walking route"),
        (L = (tt || [])
          .filter(
            (ct) =>
              Array.isArray(ct) && ct.length >= 2 && ct.every(Number.isFinite),
          )
          .map((ct) => [ct[0], ct[1]])),
        (z =
          Q && Number.isFinite(Q.x) && Number.isFinite(Q.z)
            ? { x: Q.x, z: Q.z }
            : null),
        wt(),
        pt(N, Z));
    }
    return (
      It(N, Z, Y),
      {
        open: Xt,
        drawMini: pt,
        refresh: It,
        setRoute: Lt,
        showWalkingRoute: Vt,
      }
    );
  }
  var Pu = new WeakMap(),
    vM = new Set([
      "footway",
      "path",
      "pedestrian",
      "steps",
      "cycleway",
      "service",
      "residential",
      "living_street",
      "track",
    ]);
  function AM(n) {
    let t = [],
      e = new Map(),
      i = [],
      s = new Set(),
      o = (p, y) => {
        let x = `${Math.round(p * 10)},${Math.round(y * 10)}`;
        if (e.has(x)) return e.get(x);
        let v = t.length;
        return (e.set(x, v), t.push({ x: p, z: y, neighbours: new Map() }), v);
      };
    for (let p of n.paths || []) {
      let y = p.tags || {};
      if (
        !vM.has(p.type) ||
        p.points.length < 2 ||
        y.foot === "no" ||
        (y.access === "no" && y.foot !== "yes") ||
        (p.id != null && s.has(p.id))
      )
        continue;
      s.add(p.id);
      let x =
          p.type === "steps"
            ? 1.13
            : ["service", "residential", "living_street"].includes(p.type)
              ? 1.12
              : 1,
        v = Number(
          p.layer ??
            y.layer ??
            (p.bridge || y.bridge === "yes"
              ? 1
              : p.tunnel || y.tunnel === "yes"
                ? -1
                : 0),
        );
      for (let w = 1; w < p.points.length; w++) {
        let b = p.points[w - 1],
          S = p.points[w],
          R = o(...b),
          _ = o(...S);
        R !== _ &&
          i.push({
            a: R,
            b: _,
            layer: v,
            weight: x,
            cuts: [
              { t: 0, node: R },
              { t: 1, node: _ },
            ],
          });
      }
    }
    let r = new Map(),
      a = 35;
    for (let p = 0; p < i.length; p++) {
      let y = i[p],
        x = t[y.a],
        v = t[y.b];
      y.cells = [];
      for (
        let w = Math.floor(Math.min(x.x, v.x) / a);
        w <= Math.floor(Math.max(x.x, v.x) / a);
        w++
      )
        for (
          let b = Math.floor(Math.min(x.z, v.z) / a);
          b <= Math.floor(Math.max(x.z, v.z) / a);
          b++
        ) {
          let S = `${w},${b}`;
          (r.has(S) || r.set(S, []), r.get(S).push(p), y.cells.push(S));
        }
    }
    function c(p, y) {
      let x = t[p],
        v = t[y.a],
        w = t[y.b],
        b = w.x - v.x,
        S = w.z - v.z,
        R = ((x.x - v.x) * b + (x.z - v.z) * S) / (b * b + S * S);
      R <= 1e-5 ||
        R >= 0.99999 ||
        ((x.x - v.x - b * R) ** 2 + (x.z - v.z - S * R) ** 2 < 0.2 &&
          y.cuts.push({ t: R, node: p }));
    }
    let l = new Int32Array(i.length);
    for (let p = 0; p < i.length; p++) {
      let y = i[p],
        x = t[y.a],
        v = t[y.b],
        w = v.x - x.x,
        b = v.z - x.z;
      for (let S of y.cells)
        for (let R of r.get(S)) {
          if (R <= p || l[R] === p + 1) continue;
          l[R] = p + 1;
          let _ = i[R];
          if (y.layer !== _.layer) continue;
          let M = t[_.a],
            E = t[_.b],
            T = E.x - M.x,
            C = E.z - M.z,
            P = w * C - b * T;
          if (Math.abs(P) > 1e-6) {
            let I = ((M.x - x.x) * C - (M.z - x.z) * T) / P,
              D = ((M.x - x.x) * b - (M.z - x.z) * w) / P;
            if (I >= 0 && I <= 1 && D >= 0 && D <= 1) {
              let L = o(x.x + w * I, x.z + b * I);
              (y.cuts.push({ t: I, node: L }), _.cuts.push({ t: D, node: L }));
            }
          }
          (c(y.a, _), c(y.b, _), c(_.a, y), c(_.b, y));
        }
    }
    let h = [],
      u = new Map();
    for (let p of i) {
      p.cuts.sort((y, x) => y.t - x.t);
      for (let y = 1; y < p.cuts.length; y++) {
        let x = p.cuts[y - 1].node,
          v = p.cuts[y].node;
        if (x === v) continue;
        let b = Math.hypot(t[x].x - t[v].x, t[x].z - t[v].z) * p.weight;
        if (b >= (t[x].neighbours.get(v) ?? 1 / 0)) continue;
        (t[x].neighbours.set(v, b), t[v].neighbours.set(x, b));
        let S = x < v ? `${x},${v}` : `${v},${x}`;
        if (u.has(S)) {
          u.get(S).weight = Math.min(u.get(S).weight, p.weight);
          continue;
        }
        let R = { a: x, b: v, weight: p.weight };
        (u.set(S, R), h.push(R));
      }
    }
    let d = new Map(),
      f = 45,
      g = new Set(Object.values(n.landmarks || {})),
      A = (n.buildings || [])
        .filter((p) => p.part && p.minHeight >= 2.4)
        .map((p) => ({ ...p, bounds: Vo(p).bounds }));
    for (let p of n.buildings || []) {
      if (p.part || p.minHeight >= 2.4 || !p.ring?.length) continue;
      let y = Vo(p).bounds,
        x = g.has(p.id)
          ? []
          : A.filter((w) => {
              if (
                w.bounds[0] < y[0] - 0.3 ||
                w.bounds[1] < y[1] - 0.3 ||
                w.bounds[2] > y[2] + 0.3 ||
                w.bounds[3] > y[3] + 0.3
              )
                return !1;
              let b = 0;
              for (let S of w.ring)
                (qs(...S, p.ring) || yM(S, p.ring, 0.15)) && b++;
              return b >= Math.ceil(w.ring.length / 2);
            }).map((w) => w.ring),
        v = { ...p, passages: x };
      for (let w = Math.floor(y[0] / f); w <= Math.floor(y[2] / f); w++)
        for (let b = Math.floor(y[1] / f); b <= Math.floor(y[3] / f); b++) {
          let S = `${w},${b}`;
          (d.has(S) || d.set(S, []), d.get(S).push(v));
        }
    }
    function m(p, y) {
      let x = Math.max(1, Math.ceil(Math.hypot(y[0] - p[0], y[1] - p[1])));
      for (let v = 0; v <= x; v++) {
        let w = p[0] + ((y[0] - p[0]) * v) / x,
          b = p[1] + ((y[1] - p[1]) * v) / x;
        for (let S of d.get(`${Math.floor(w / f)},${Math.floor(b / f)}`) || [])
          if (
            qs(w, b, S.ring) &&
            !(S.holes || []).some((R) => qs(w, b, R)) &&
            !S.passages.some((R) => qs(w, b, R))
          )
            return !1;
      }
      return !0;
    }
    return { nodes: t, edges: h, clearLink: m };
  }
  function O0(n, t) {
    let e = [];
    for (let r of n.edges) {
      let a = n.nodes[r.a],
        c = n.nodes[r.b],
        l = c.x - a.x,
        h = c.z - a.z,
        u = Math.max(
          0,
          Math.min(1, ((t[0] - a.x) * l + (t[1] - a.z) * h) / (l * l + h * h)),
        ),
        d = [a.x + l * u, a.z + h * u],
        f = Math.hypot(t[0] - d[0], t[1] - d[1]);
      f > 85 ||
        (e.length >= 24 && f >= e[e.length - 1].distance) ||
        (n.clearLink(t, d) &&
          (e.push({ edge: r, point: d, distance: f }),
          e.sort((g, A) => g.distance - A.distance),
          e.length > 24 && e.pop()));
    }
    let i = e[0]?.distance ?? 0,
      s = Math.min(85, i + 10),
      o = i < 0.2 ? 5 : 1.25;
    return e
      .filter((r) => r.distance <= s)
      .map((r) => ({ ...r, accessCost: r.distance * o }));
  }
  function k0(n, t) {
    n.push(t);
    let e = n.length - 1;
    for (; e > 0;) {
      let i = (e - 1) >> 1;
      if (n[i].score <= t.score) break;
      ((n[e] = n[i]), (e = i));
    }
    n[e] = t;
  }
  function MM(n) {
    let t = n[0],
      e = n.pop();
    if (!n.length) return t;
    let i = 0;
    for (; i * 2 + 1 < n.length;) {
      let s = i * 2 + 1;
      if (
        (s + 1 < n.length && n[s + 1].score < n[s].score && s++,
        n[s].score >= e.score)
      )
        break;
      ((n[i] = n[s]), (i = s));
    }
    return ((n[i] = e), t);
  }
  function Iu(n, t, e) {
    if (!t || !e) return [];
    let i = Array.isArray(t) ? t : [t.x, t.z],
      s = Array.isArray(e) ? e : [e.x, e.z];
    if (![i[0], i[1], s[0], s[1]].every(Number.isFinite)) return [];
    if (Math.hypot(i[0] - s[0], i[1] - s[1]) < 0.25) return [[...i]];
    Pu.has(n) || Pu.set(n, AM(n));
    let o = Pu.get(n),
      r = O0(o, i),
      a = O0(o, s);
    if (!r.length || !a.length) return [];
    let c = 1 / 0,
      l = null;
    for (let y of r)
      for (let x of a) {
        if (y.edge !== x.edge) continue;
        let v =
          y.accessCost +
          x.accessCost +
          Math.hypot(y.point[0] - x.point[0], y.point[1] - x.point[1]) *
            y.edge.weight;
        v >= c || ((c = v), (l = [i, y.point, x.point, s]));
      }
    let h = new Map();
    for (let y of a)
      for (let x of [y.edge.a, y.edge.b]) {
        let v = o.nodes[x],
          w =
            y.accessCost +
            Math.hypot(v.x - y.point[0], v.z - y.point[1]) * y.edge.weight;
        w < (h.get(x)?.cost ?? 1 / 0) && h.set(x, { cost: w, point: y.point });
      }
    let u = new Float64Array(o.nodes.length).fill(1 / 0),
      d = new Int32Array(o.nodes.length).fill(-1),
      f = new Array(o.nodes.length),
      g = [];
    for (let y of r)
      for (let x of [y.edge.a, y.edge.b]) {
        let v = o.nodes[x],
          w =
            y.accessCost +
            Math.hypot(v.x - y.point[0], v.z - y.point[1]) * y.edge.weight;
        w >= u[x] ||
          ((u[x] = w),
          (f[x] = y.point),
          k0(g, {
            node: x,
            cost: w,
            score: w + Math.hypot(v.x - s[0], v.z - s[1]),
          }));
      }
    let A = -1,
      m = null;
    for (; g.length;) {
      let y = MM(g);
      if (y.cost !== u[y.node]) continue;
      if (y.score >= c) break;
      let x = h.get(y.node);
      x &&
        y.cost + x.cost < c &&
        ((c = y.cost + x.cost), (A = y.node), (m = x.point));
      for (let [v, w] of o.nodes[y.node].neighbours) {
        let b = y.cost + w;
        if (b >= u[v]) continue;
        ((u[v] = b), (d[v] = y.node));
        let S = o.nodes[v];
        k0(g, {
          node: v,
          cost: b,
          score: b + Math.hypot(S.x - s[0], S.z - s[1]),
        });
      }
    }
    let p = l;
    if (A >= 0) {
      let y = [];
      for (let x = A; x >= 0; x = d[x]) y.push(x);
      (y.reverse(),
        (p = [
          i,
          f[y[0]],
          ...y.map((x) => [o.nodes[x].x, o.nodes[x].z]),
          m,
          s,
        ]));
    }
    return p
      ? p
          .filter(
            (y, x) =>
              !x || Math.hypot(y[0] - p[x - 1][0], y[1] - p[x - 1][1]) > 0.05,
          )
          .map((y) => [...y])
      : [];
  }
  var as = (n) => document.getElementById(n);
  function V0(n) {
    return String(n || "")
      .toLowerCase()
      .replace(/[^a-z]/g, "");
  }
  var W0 = (n) => (n?.name || "").replace(/ Station$/i, "");
  function X0({
    world: n,
    transit: t,
    map: e,
    terrain: i,
    landmarks: s,
    player: o,
    relocate: r,
    begin: a,
    notify: c,
  }) {
    let l = t.stations.find((Y) => V0(Y.name).includes("laurierwaterloopark")),
      h = t.stations.find((Y) => V0(Y.name).includes("universityofwaterloo")),
      u = n.buildings.find(
        (Y) =>
          !Y.part &&
          (Y.short === "DC" ||
            Y.ref === "DC" ||
            /davis.*(computer|centre)/i.test(Y.name)),
      );
    if (!l || !h || !u)
      throw new Error("Campus ION stops or Davis Centre could not be found.");
    let d = Hi(u, i, n),
      f = s.find((Y) => Y.code === "CMH"),
      g =
        l.platforms.find((Y) => Y.direction === "northbound") || l.platforms[0],
      A =
        h.platforms.find((Y) => Y.direction === "northbound") || h.platforms[0],
      m = as("trip-hud"),
      p = as("trip-action"),
      y = as("platform-action"),
      x = "",
      v = [],
      w = "",
      b = null,
      S = null;
    function R(Y) {
      ((v = Iu(n, o, Y)), e.setRoute(v, Y));
    }
    function _() {
      ((x = ""),
        (b = null),
        (v = []),
        (S = null),
        e.setRoute([], null),
        (m.hidden = !0),
        (y.hidden = !0),
        (w = ""));
    }
    function M(Y) {
      let nt = { x: Y.x, z: Y.z };
      (Y.trackPoint &&
        (nt.yaw = Math.atan2(Y.trackPoint[0] - nt.x, Y.trackPoint[1] - nt.z)),
        r(nt));
    }
    function E(Y) {
      let nt = t.stations.flatMap((rt) =>
        rt.platforms.map((st) => ({ station: rt, platform: st })),
      );
      return (
        nt.find(
          (rt) =>
            String(rt.platform.id) === String(Y.stationId) &&
            (!Y.direction || rt.platform.direction === Y.direction),
        ) ||
        nt.find(
          (rt) =>
            rt.station.id === Y.stationId &&
            (!Y.direction || rt.platform.direction === Y.direction),
        )
      );
    }
    function T() {
      (t.riding && C(),
        _(),
        a(),
        r(Hi(f.building, i, n)),
        (x = "walk"),
        (m.hidden = !1),
        R(g),
        c("From CMH, follow the dashed route to the northbound platform.", 4),
        Z());
    }
    function C() {
      if (!t.riding) return;
      let Y = t.exit(o);
      (Y || (t.arriveNext(), (Y = t.exit(o))), Y && r(Y));
    }
    function P(Y) {
      let nt = E(Y);
      return nt
        ? (C(),
          _(),
          a(),
          M(nt.platform),
          (S = nt.platform.direction),
          t.callAt(nt.station.id, nt.platform.direction),
          c(nt.station.name + " \xB7 " + nt.platform.direction),
          Z(),
          !0)
        : !1;
    }
    function I(Y) {
      let nt = t.nearby(o, Y);
      if (
        !nt ||
        (nt.canBoard || t.callAt(nt.station.id, nt.direction),
        !t.board(o, Y || nt.direction))
      )
        return !1;
      let rt = t.ridePose();
      return (
        r(rt),
        (b = null),
        c("On board the " + (rt.direction || nt.direction) + " ION.", 3),
        !0
      );
    }
    function D() {
      let Y = t.exit(o);
      return Y ? (r(Y), !0) : (c("The doors open at the next station."), !1);
    }
    function L() {
      D() &&
        ((x = "dc"),
        R(d),
        c(
          "University of Waterloo station. Follow the path to Davis Centre.",
          4,
        ));
    }
    function z() {
      (x === "walk"
        ? b?.station?.id === l.id && b.distance <= 7
          ? I("northbound")
            ? ((x = "rail"), e.setRoute([], A))
            : c("Move closer to the northbound platform.")
          : (M(g), t.callAt(l.id, "northbound"), R(g))
        : x === "rail"
          ? t.ridePose()?.station?.id === h.id
            ? L()
            : (t.arriveNext(), t.ridePose()?.station?.id === h.id && L())
          : x === "dc"
            ? (r(d), N())
            : x === "done"
              ? _()
              : t.riding
                ? t.ridePose()?.canExit
                  ? D()
                  : (t.arriveNext(), c("The doors are open."))
                : b &&
                  (b.distance > 7 && M(b.platform),
                  I(b.direction) ||
                    c("Move closer to the doors on the platform.")),
        Z());
    }
    function N() {
      ((x = "done"),
        e.setRoute([], null),
        c("CMH to DC by ION. You made it!", 4));
    }
    function Z() {
      let Y = t.ridePose();
      (x === "rail" && Y?.canExit && Y.station?.id === h.id && L(),
        x === "dc" &&
          (os(o.x, o.z, u.ring) < 8 || Math.hypot(o.x - d.x, o.z - d.z) < 7) &&
          N(),
        (b = t.riding ? null : t.nearby(o, x === "walk" ? "northbound" : S)),
        !b && !t.riding && !x && (S = null));
      let nt =
          x === "walk"
            ? "Walk to Laurier\u2013Waterloo Park"
            : x === "rail"
              ? "Ride to University of Waterloo"
              : x === "dc"
                ? "Walk to Davis Centre"
                : "Arrived at Davis Centre",
        rt = x === "dc" ? d.x : g.x,
        st = x === "dc" ? d.z : g.z,
        lt = Math.round(Math.hypot(o.x - rt, o.z - st)),
        K = x === "walk" && b?.station?.id === l.id && b.distance <= 7,
        G =
          x === "walk"
            ? K
              ? "Northbound platform \xB7 Conestoga"
              : lt + " m to the northbound platform"
            : x === "rail"
              ? "Northbound \xB7 Exit for Davis Centre"
              : x === "dc"
                ? lt + " m to DC"
                : "CMH \u2192 Laurier\u2013Waterloo Park \u2192 UW station \u2192 DC",
        q =
          x === "walk"
            ? K
              ? "Board northbound ION"
              : "Go to departure platform"
            : x === "rail"
              ? "Skip to arrival"
              : x === "dc"
                ? "Go to Davis Centre"
                : "Finish route",
        J = Y
          ? Y.canExit
            ? "Get off at " + W0(Y.station)
            : "Ride to " + W0(Y.nextStation || Y.nextStop)
          : b
            ? "Board ION \xB7 " + b.direction
            : "",
        B = [x, nt, G, q, J].join("|");
      return (
        B !== w &&
          ((w = B),
          (m.hidden = !x),
          (y.hidden = !!x || !J),
          (as("trip-goal").textContent = nt),
          (as("trip-detail").textContent = G),
          (p.textContent = q),
          (y.textContent = J)),
        Y
      );
    }
    return (
      (p.onclick = y.onclick = z),
      (as("trip-end").onclick = () => {
        (_(), Z());
      }),
      (as("title-ion").onclick = as("map-trip").onclick = T),
      {
        start: T,
        reset: _,
        refresh: Z,
        interact: z,
        selectStation: P,
        disembarkAnywhere: C,
        get stage() {
          return x;
        },
      }
    );
  }
  function nn(n, t) {
    let e = n.index ? n.toNonIndexed() : n;
    e !== n && n.dispose();
    let i = new Pt(t),
      s = new Float32Array(e.attributes.position.count * 3);
    for (let o = 0; o < s.length; o += 3)
      ((s[o] = i.r), (s[o + 1] = i.g), (s[o + 2] = i.b));
    return (e.setAttribute("color", new ne(s, 3)), e.deleteAttribute("uv"), e);
  }
  function de(n, t, e, i, s, o, r, a) {
    let c = new Zt(s, o, r);
    (c.translate(t, e, i), n.push(nn(c, a)));
  }
  function bn(n, t, e, i, s, o) {
    let r = new qt();
    (r.setAttribute(
      "position",
      new Bt([...t, ...e, ...i, ...t, ...i, ...s], 3),
    ),
      r.computeVertexNormals(),
      n.push(nn(r, o)));
  }
  function Jn(n, t, e, i, s) {
    let o = new O(...t),
      r = new O(...e),
      a = r.clone().sub(o),
      c = new ie(i, i, a.length(), 6);
    (c.applyQuaternion(
      new $t().setFromUnitVectors(new O(0, 1, 0), a.normalize()),
    ),
      c.translate(...o.add(r).multiplyScalar(0.5).toArray()),
      n.push(nn(c, s)));
  }
  function rn(n) {
    let t = me(n, !1);
    for (let e of n) e.dispose();
    return t;
  }
  var _e = {
      silver: "#f0f0ed",
      blue: "#156aca",
      dark: "#243941",
      glass: "#1b2530",
      roof: "#a1aaa6",
      rubber: "#343f3f",
      metal: "#6a7b7b",
    },
    Q0 = new CampusThree.MeshStandardMaterial({ vertexColors:true,roughness:.36,metalness:.16 }),
    bM = new Ce({ color: "#f8e7b5" }),
    q0 = [6.8, 3.9, 7.2, 3.9, 6.8],
    Lu = 30.2;
  function wM(n, t, e) {
    let i = e ? t / 2 - 1.6 : t / 2,
      s = i + t / 2,
      o = (i - t / 2) / 2;
    (de(n, 0, 0.83, o, 2.58, 0.86, s, _e.silver),
      de(n, 0, 2.18, o, 2.58, 1.85, s, _e.silver),
      de(n, 0, 3.18, o, 2.55, 0.29, s, _e.blue),
      de(n, 0, 3.35, o, 2.27, 0.18, s, _e.blue),
      de(n, 0, 0.4, o, 2.36, 0.17, s, _e.dark));
    de(n,0,.306,o,2.22,.14,s-.04,"#303539");
    let r = Math.max(2, Math.round(s / 1.5));
    for (let a of [-1, 1]) {
      let c = a * 1.303;
      for (let h = 0; h < r; h++) {
        let u = -t / 2 + ((h + 0.5) * s) / r;
        de(n, c, 2.02, u, 0.045, 1.55, s / r - 0.008, _e.glass);
        de(n,c+a*.03,2.018,u-s/r*.5,.018,1.541,.044,"#0d1620");
        de(n, c+a*.024, 2.52, u, .009, .33, s/r-.052, "#394c56");
        de(n, c+a*.024, 2.33, u, .009, .04, s/r-.046, "#151e26");
      }
      // Four paired doorways per side. Keep the centre bogie section glazed.
      de(n, a*1.315, 1.26, o, .04, .068, s, _e.dark);
      de(n, a*1.31, .76, o, .038, .025, s-.025, "#aaaead");
      // Shallow body reveals and a dark upper gasket behind the roof trim.
      de(n,a*1.301,.47,o,.029,.041,s-.018,"#707774");
      de(n,a*1.305,2.799,o,.03,.03,s-.013,"#171d23");
      for(let panel=0;panel<=2;panel++){
        const z=o+(.33*panel-.33)*s;
        de(n,a*1.33,.62,z,.009,.25,.013,"#626966");
      }
      if (t > 7) continue;
      let l = e ? .43 : o;
      (de(n, a * 1.335, 1.62, l, 0.04, 2.36, 1.3, _e.dark),
        de(n, a * 1.364, 1.79, l, 0.025, 1.91, 1.1, _e.glass),
        de(n, a * 1.383, 1.62, l, 0.024, 2.35, 0.034, _e.silver),
        de(n, a * 1.37, 0.48, l, 0.08, 0.06, 1.25, "#edca36"),
        de(n, a * 1.39, 1.4, l + 0.42, 0.025, 0.065, 0.065, "#f1ca38"));
      for(const side of [-1,1]){
        de(n,a*1.384,1.38,l+.553*side,.02,1.94,.046,"#0d1820");
        de(n,a*1.385,1.27,l+.295*side,.02,.027,.53,"#d1d7cb");
        for(let stripe=0;stripe<3;stripe++)
          de(n,a*1.39,1.34,l+(.10+.165*stripe)*side,.019,.036,.036,"#edeee8");
      }
    }
    if (e) {
      let a = t / 2,
        c = [a - .136, a + .015, a - .014, a - .40, a - .96, a - 1.36],
        l = [0.34, 0.65, 1.105, 2.35, 3.1, 3.39],
        h = [1.12, 1.23, 1.24, 1.235, 1.19, 1.095];
      for (let u = 0; u < l.length - 1; u++)
        for (let d = 0; d < 6; d++) {
          let f = -1 + d / 3,
            g = -1 + (d + 1) / 3,
            A = (v) => 0.16 * (1 - v * v),
            m = [f * h[u], l[u], c[u] + A(f)],
            p = [g * h[u], l[u], c[u] + A(g)],
            y = [g * h[u + 1], l[u + 1], c[u + 1] + A(g)],
            x = [f * h[u + 1], l[u + 1], c[u + 1] + A(f)];
          bn(n, m, p, y, x, u < 2 ? _e.silver : u===2 && d>0 && d<5 ? "#374656" : "#17202b");
        }
      for (let u of [-1, 1]) {
        for (let d = 0; d < l.length - 1; d++) {
          let f = [u * 1.29, l[d], i],
            g = [u * h[d], l[d], c[d]],
            A = [u * h[d + 1], l[d + 1], c[d + 1]],
            m = [u * 1.29, l[d + 1], i],
            p = d < 2 ? _e.silver : _e.glass;
          if ((u > 0 ? bn(n, m, A, g, f, p) : bn(n, f, g, A, m, p), d > 0)) {
            let y = [u * (h[d] + 0.025), l[d], c[d] + 0.01],
              x = [u * (h[d] + 0.025), l[d], c[d] - 0.2],
              v = [u * (h[d + 1] + 0.025), l[d + 1], c[d + 1] - 0.2],
              w = [u * (h[d + 1] + 0.025), l[d + 1], c[d + 1] + 0.01];
            u > 0 ? bn(n, y, x, v, w, _e.blue) : bn(n, w, v, x, y, _e.blue);
          }
        }
        // Small mirror housing and low vent at the cab end.
        de(n,u*1.32,2.74,i-.04,.185,.136,.275,_e.silver);
        de(n,u*1.414,2.72,i-.045,.018,.085,.21,_e.dark);
        de(n,u*1.30,1.07,i-.244,.035,.083,.11,"#c88026");
      }
      // Follow the curved windscreen at each blade. Keep everything part
      // of the section's single rigid, batched mesh.
      for (const edge of [-1,1]){
        Jn(n,[edge*.844,1.16,a+.095],[edge*.81,2.34,a-.274],.022,"#0c141e");
        Jn(n,[edge*.81,2.34,a-.274],[edge*.77,2.83,a-.656],.023,"#111923");
        Jn(n,[edge*.69,1.16,a+.112],[edge*.25,1.82,a-.024],.015,"#10131c");
        Jn(n,[edge*.44,1.52,a+.034],[edge*.04,2.09,a-.14],.023,"#111722");
      }
      for (let j=-6;j<6;j++) {
        const line=(i,h,depth=0)=>[i*1.229/6,h,a+.168-.16*(i/6)**2+depth];
        bn(n,line(j,.865),line(j+1,.865),line(j+1,1.128),line(j,1.128),"#141e2b");
        bn(n,line(j,.596),line(j+1,.596),line(j+1,.618),line(j,.618),"#626967");
      }
      de(n,0,2.65,a-.457,1.49,.034,.08,"#171f27");
      for(const side of [-1,1])for(const off of [.616,.82,1.02]){
        const socket=new ie(.083,.083,.044,12);
        socket.rotateX(Math.PI*.5);socket.translate(off*side,.986,a+.18-.104*off*off);
        n.push(nn(socket,"#090d13"));
      }
    }
  }
  function EM(n, t) {
    de(n, 0, 0.29, t, 1.83, 0.42, 1.91, _e.dark);
    for (let e of [-0.7175, 0.7175])
      for (let i of [-0.6, 0.6]) {
        let s = new ie(0.29, 0.29, 0.16, 10);
        (s.rotateZ(Math.PI / 2),
          s.translate(e, 0.29, t + i),
          n.push(nn(s, _e.metal)));
      }
  }
  function _M(n) {
    de(n, 0, 3.53, 0, 1.6, 0.19, 2.2, _e.roof);
    for (let t of [-0.34, 0.34])
      (Jn(n, [t, 3.64, -0.75], [t, 4.66, 0.43], 0.045, _e.metal),
        Jn(n, [t, 3.64, 0.75], [t, 4.66, -0.43], 0.045, _e.metal),
        Jn(n, [t, 4.66, 0.43], [t, 5.6, -0.38], 0.045, _e.metal),
        Jn(n, [t, 4.66, -0.43], [t, 5.6, 0.38], 0.045, _e.metal));
    Jn(n, [-0.82, 5.6, 0], [0.82, 5.6, 0], 0.055, _e.dark);
  }
  function Du(n, t = "#246fad", e = "#e1e5df", i = 512, s = 128) {
    let o = document.createElement("canvas");
    ((o.width = i), (o.height = s));
    let r = o.getContext("2d");
    ((r.fillStyle = e),
      r.fillRect(0, 0, i, s),
      (r.fillStyle = t),
      (r.font = `700 ${Math.floor(s * 0.64)}px Inter, "DejaVu Sans", Arial`),
      (r.textBaseline = "middle"),
      (r.textAlign = "center"),
      r.fillText(n, i / 2, s * 0.54, i * 0.94));
    let a = new ye(o);
    return ((a.colorSpace = ce), { texture: a, canvas: o, ctx: r });
  }
  function Bu(n, t, e) {
    return new Nt(new Ie(t, e), new Ce({ map: n, side: te }));
  }
  function Y0(n = 504) {
    let t = new Ft();
    t.name = `ION ${n}`;
    let e = [],
      i = -Lu / 2;
    for (let s = 0; s < q0.length; s++) {
      let o = q0[s],
        r = s === 0 || s === 4,
        a = [];
      if (
        (wM(a, o, r),
        (s === 0 || s === 2 || s === 4) && EM(a, r ? -1.3 : 0),
        s !== 2 && de(a, 0, 3.52, 0, 1.85, 0.25, Math.min(o - 1, 3), _e.roof),
        s > 0)
      ) {
        let d = -o / 2 - 0.22;
        de(a, 0, 1.92, d, 2.47, 2.72, 0.43, _e.rubber);
        for (let f = 0; f < 5; f++)
          de(a, 0, 1.92, d - 0.17 + f * 0.085, 2.53, 2.75, 0.025, _e.metal);
      }
      let c = new Ft();
      c.name = `ION section ${s + 1}`;
      let l = new Nt(rn(a), Q0);
      if (((l.castShadow = !0), (l.receiveShadow = !0), c.add(l), s === 2)) {
        let d = [];
        _M(d);
        let f = rn(d);
        f.translate(0, -3.5, 0);
        let g = new Nt(f, Q0);
        ((g.position.y = 3.5),
          (g.name = "ION pantograph"),
          c.add(g),
          (c.userData.pantograph = g));
      }
      let h = Du("ION","#155fa0","#edede8",256,144);
      const number=r?Du(String(n)+(s===4?"A":"B"),"#eff2f3","#131e24"):null;
      for (let d of [-1, 1]) {
        let f = Bu(h.texture,.448,.312);
        ((f.rotation.y = (d * Math.PI) / 2),
          f.position.set(d * 1.344, 1.002, r ? -1.1 : 1.29),
          c.add(f));
        if(number){
          const code=Bu(number.texture,.352,.132);
          code.rotation.y=d*Math.PI/2;
          code.position.set(d*1.346,2.586,1.54);
          c.add(code);
        }
      }
      if (r) {
        let d = Du("Conestoga", "#f7bf57", "#243941"),
          f = Bu(d.texture, 1.75, 0.24);
        (f.position.set(0, 2.835, o / 2 - .569),
          (f.rotation.x = -.637),
          c.add(f));
        let A = Bu(number.texture,.438,.16);
        (A.position.set(0, .99, o / 2 + .176), c.add(A));
        const rear=s===0;
        let m = new we(new Rn(.054, 10), rear?new Ce({color:"#d92829"}):bM, rear?2:4),
          p = new pe();
        for (let y = 0; y < m.count; y++){
          const offset=(rear?[-.82,.82]:[-.82,-.616,.616,.82])[y];
          p.makeTranslation(offset,.986,o/2+.205-.104*offset*offset);
          m.setMatrixAt(y,p);
        }
        (c.add(m), (c.userData.destination = d));
      }
      let u = i + o / 2;
      (e.push({ group: c, offset: u, reverse: s === 0, length: o }),
        t.add(c),
        (i += o + 0.4));
    }
    return {
      group: t,
      modules: e,
      setContactHeight(s) {
        let o = e[2].group.userData.pantograph;
        o.scale.y = St.clamp((s - 3.5) / 2.1, 0.45, 1.05);
      },
      setDestination(s) {
        for (let o of e) {
          let r = o.group.userData.destination;
          r &&
            ((r.ctx.fillStyle = "#243941"),
            r.ctx.fillRect(0, 0, 512, 128),
            (r.ctx.fillStyle = "#f7bf57"),
            (r.ctx.font = '700 70px Inter, "DejaVu Sans", Arial'),
            (r.ctx.textBaseline = "middle"),
            (r.ctx.textAlign = "center"),
            r.ctx.fillText(s, 256, 69, 490),
            (r.texture.needsUpdate = !0));
        }
      },
    };
  }
  var Sl = new zt({ vertexColors: !0 }),
    SM = new zt({ color: "#68645c" }),
    TM = new zt({
      color: "#add1d3",
      transparent: !0,
      opacity: 0.4,
      depthWrite: !1,
    }),
    RM = new O(0, 1, 0);
  function Ui(n) {
    return n.map((t) => t.toFixed(2)).join(",");
  }
  function CM(n) {
    if (n.length === 1) return n[0];
    let t = new Map();
    for (let s of n)
      for (let o = 0; o < s.length; o++) {
        let r = s[o],
          a = s[(o + 1) % s.length],
          c = [Ui(r), Ui(a)].sort().join("|");
        t.has(c) ? t.delete(c) : t.set(c, [r, a]);
      }
    let e = [...t.values()];
    if (!e.length) return n[0];
    let i = e.shift().slice();
    for (; e.length;) {
      let s = Ui(i.at(-1)),
        o = e.findIndex(([c, l]) => Ui(c) === s || Ui(l) === s);
      if (o < 0) break;
      let [r, a] = e.splice(o, 1)[0];
      i.push(Ui(r) === s ? a : r);
    }
    return (Ui(i[0]) === Ui(i.at(-1)) && i.pop(), i.length >= 3 ? i : n[0]);
  }
  function PM(n, t) {
    let e = t / 2,
      i = (s) =>
        n.map((o, r) => {
          let a = n[Math.max(r - 1, 0)],
            c = n[Math.min(r + 1, n.length - 1)],
            l = c[0] - a[0],
            h = c[1] - a[1],
            u = Math.hypot(l, h) || 1;
          return [o[0] - (h / u) * e * s, o[1] + (l / u) * e * s];
        });
    return [...i(1), ...i(-1).reverse()];
  }
  function IM(n, t, e, i, s) {
    let o = new Pe(t.map(([a, c]) => new Ct(a, -c))),
      r = new Ve(o, { depth: i, bevelEnabled: !1, steps: 1 });
    (r.rotateX(-Math.PI / 2), r.translate(0, e, 0), n.push(nn(r, s)));
  }
  function Ys(n, t, e, i, s, o, r, a, c) {
    let l = new Zt(s, o, r);
    (l.rotateY(a), l.translate(t, e, i), n.push(nn(l, c)));
  }
  function Hu(n, t, e, i, s, o) {
    let r = new O(...t),
      a = new O(...e),
      c = a.clone().sub(r),
      l = new Zt(i, s, c.length());
    (l.applyQuaternion(
      new $t().setFromUnitVectors(new O(0, 0, 1), c.normalize()),
    ),
      l.translate(...r.add(a).multiplyScalar(0.5).toArray()),
      n.push(nn(l, o)));
  }
  function DM(n, t, e) {
    let i = e[0] - t[0],
      s = e[1] - t[1],
      o = i * i + s * s,
      r = o ? St.clamp(((n[0] - t[0]) * i + (n[1] - t[1]) * s) / o, 0, 1) : 0;
    return Math.hypot(n[0] - t[0] - i * r, n[1] - t[1] - s * r);
  }
  function BM(n) {
    let t = document.createElement("canvas");
    ((t.width = 1024), (t.height = 192));
    let e = t.getContext("2d");
    ((e.fillStyle = "#eef0e7"),
      e.fillRect(0, 0, 1024, 192),
      (e.fillStyle = "#1675ba"),
      (e.font = '700 74px Inter, "DejaVu Sans", Arial'),
      (e.textAlign = "left"),
      (e.textBaseline = "middle"),
      e.fillText("ION", 28, 99, 160),
      (e.fillStyle = "#263d43"),
      (e.font = '600 48px Inter, "DejaVu Sans", Arial'),
      e.fillText(n, 210, 99, 785));
    let i = new ye(t);
    return ((i.colorSpace = ce), i);
  }
  function LM(n, t, e, i, s, o, r) {
    let a = r.yaw,
      c = Math.sin(a),
      l = Math.cos(a),
      h = l,
      u = -c,
      d = i.x,
      f = i.z,
      g = i.id === "waterloo",
      A = g ? "#666d6c" : "#9baea8",
      m = g ? "#b4bcba" : "#cadcd4",
      p = g ? "#87928e" : "#687d7c",
      y = g ? "#2c879b" : "#72877c",
      x = g ? "#4d656b" : "#596d69";
    IM(n, s, o - .76, .76, "#bdbeb7");
    let v = 0;
    for (let E = 0; E < s.length; E++) {
      let T = s[E],
        C = s[(E + 1) % s.length];
      v += T[0] * C[1] - T[1] * C[0];
    }
    let w = new Set();
    for (let E of i.platforms) {
      let T;
      for (let z = 0; z < s.length; z++) {
        let N = s[z],
          Z = s[(z + 1) % s.length],
          Y = Math.hypot(Z[0] - N[0], Z[1] - N[1]);
        if (Y < 12) continue;
        let nt = DM(E.trackPoint, N, Z);
        (!T || nt < T.distance) &&
          (T = { i: z, a: N, b: Z, length: Y, distance: nt });
      }
      if (!T || w.has(T.i)) continue;
      w.add(T.i);
      let C = (T.b[0] - T.a[0]) / T.length,
        P = (T.b[1] - T.a[1]) / T.length,
        I = v > 0 ? 1 : -1,
        D = [T.a[0] - P * 0.23 * I, o + 0.016, T.a[1] + C * 0.23 * I],
        L = [T.b[0] - P * 0.23 * I, o + 0.016, T.b[1] + C * 0.23 * I];
      Hu(n, D, L, 0.43, 0.026, "#eccc38");
      const along=Math.atan2(C,P);
      for(let q=.6;q<T.length-.2;q+=1.21)
        Ys(n,D[0]+q*C,o+.03,D[2]+q*P,.427,.006,.013,along,"#a98920");
    }
    if(g) {
      WaterlooION.station(CampusThree,e,n,t,o,a,Ys,Jn);
      return;
    }
    (Ys(n, d, o + 3.05, f, 3.25, 0.18, 20, a, A),
      Ys(n, d, o + 3.18, f, 3.04, 0.08, 20.2, a, m));
    for (let E of [-8, -3, 3, 8])
      Jn(
        n,
        [d + c * E, o, f + l * E],
        [d + c * E, o + 3.05, f + l * E],
        0.09,
        p,
      );
    for (let E of [-5, 0, 5]) {
      let T = new Zt(0.045, 2.25, 4.3);
      (T.rotateY(a), T.translate(d + c * E, o + 1.68, f + l * E), t.push(T));
    }
    for (let E of [-1, 1]) {
      let T = d + h * 0.62 * E - c * 4.5,
        C = f + u * 0.62 * E - l * 4.5;
      Ys(n, T, o + 0.48, C, 0.48, 0.15, 3.4, a, y);
      for (let P of [-1.25, 1.25])
        Ys(n, T + c * P, o + 0.22, C + l * P, 0.15, 0.44, 0.2, a, x);
    }
    let b = d + c * 14,
      S = f + l * 14;
    (Jn(n, [b, o, S], [b, o + 4.8, S], 0.11, "#6b7e7b"),
      Ys(n, b, o + 4.22, S, 3.9, 1.05, 0.13, a + Math.PI / 2, "#e5e9df"));
    let R = new Nt(new Ie(3.7, 0.84), new Ce({ map: BM(i.name), side: te }));
    (R.position.set(b + h * 0.083, o + 4.22, S + u * 0.083),
      (R.rotation.y = a + Math.PI / 2),
      e.add(R));
    let _ = d - c * 13,
      M = f - l * 13;
    (Ys(n, _, o + 0.92, M, 0.75, 1.84, 0.45, a, "#566e72"),
      Ys(
        n,
        _ + h * 0.24,
        o + 1.13,
        M + u * 0.24,
        0.025,
        0.45,
        0.48,
        a,
        "#aac7c6",
      ));
  }
  function J0(n, t, e) {
    let i = typeof t == "function" ? t : t.groundHeight,
      s = t.ceilingHeight || (() => 1 / 0),
      o = (_, M) => Math.min(i(_, M) + 5.8, s(_, M) - 0.35),
      r = (_, M) => Math.min(o(_, M) + 0.5, s(_, M) - 0.2),
      a = new Ft();
    a.name = "ION rail corridor";
    const sections = WaterlooVisibility.railSegments(CampusThree,a);
    let h = [],
      u = [],
      d = [],
      f = [],
      g = 0;
    for (let _ of e) g += Math.floor(_.length / 0.72) + 1;
    let A = new we(new Zt(2.46, 0.12, 0.22), SM, g);
    ((A.name = "ION sleepers"), (A.receiveShadow = !0));
    let m = new pe(),
      p = new $t(),
      y = new O(1, 1, 1),
      x = new O(),
      v = 0;
    for (let _ of e) {
      for (let M = 0; M < _.length; M += 0.72) {
        let E = _.sample(M);
        (x.set(E.x, i(E.x, E.z) + 0.025, E.z),
          p.setFromAxisAngle(RM, E.yaw),
          m.compose(x, p, y),
          A.setMatrixAt(v++, m));
      }
      for (let M = 0; M < _.length; M += 5) {
        let E = _.sample(M),
          T = _.sample(Math.min(M + 5, _.length)),
          C = i(E.x, E.z),
          P = i(T.x, T.z);
        sections.box(
          true,
          [E.x, C - 0.005, E.z],
          [T.x, P - 0.005, T.z],
          3.3,
          0.1,
          "#7d7b74",
        );
        for (let I of [-1, 1]) {
          let D = E.x + Math.cos(E.yaw) * 0.7175 * I,
            L = E.z - Math.sin(E.yaw) * 0.7175 * I,
            z = T.x + Math.cos(T.yaw) * 0.7175 * I,
            N = T.z - Math.sin(T.yaw) * 0.7175 * I;
          sections.box(false, [D, C + 0.123, L], [z, P + 0.123, N], 0.074, 0.105, "#5d514c");
          sections.box(false, [D, C + 0.178, L], [z, P + 0.178, N], 0.083, 0.022, "#bfc3c4");
        }
        (f.push(E.x, o(E.x, E.z), E.z, T.x, o(T.x, T.z), T.z),
          f.push(E.x, r(E.x, E.z), E.z, T.x, r(T.x, T.z), T.z));
      }
    }
    sections.finish();
    A.count = v;
    WaterlooVisibility.splitSleepers(CampusThree,a,A);
    let w = e[0],
      b = e[1];
    for (let _ = 15; _ < w.length; _ += 38) {
      let M = w.sample(_),
        E = b ? b.sample(b.length - _) : null,
        T = Math.cos(M.yaw),
        C = -Math.sin(M.yaw);
      E && (E.x - M.x) * T + (E.z - M.z) * C > 0 && ((T = -T), (C = -C));
      let P = M.x + T * 2.35,
        I = M.z + C * 2.35,
        D = i(P, I),
        L = E || M,
        z = Math.min(
          r(M.x, M.z) + 0.12,
          r(L.x, L.z) + 0.12,
          s(M.x, M.z) - 0.3,
          s(L.x, L.z) - 0.3,
          s(P, I) - 0.3,
        );
      (Jn(h, [P, D-.33, I], [P, z + 0.12, I], 0.095, "#657c7b"),
        Jn(h, [P, z, I], [L.x - T * 0.7, z, L.z - C * 0.7], 0.055, "#657c7b"),
        Jn(h, [M.x, o(M.x, M.z), M.z], [M.x, z, M.z], 0.025, "#657c7b"));
    }
    let S = [];
    WaterlooION.signalBoxes(u,t.buildings,Ys);
    for (let _ of n.stations || []) {
      let M = Object.entries(_.platforms).map(([z, N]) => ({
          ...N,
          direction: z,
          lineIndex: n.lines.findIndex((Z) => Z.direction === z),
        })),
        E = M.find((z) => z.direction === "northbound") || M[0],
        T = { id: _.id, name: _.name, x: E.x, z: E.z, platforms: M },
        C = M.map((z) => z.platformRing || PM(z.platformLine, z.width || 3.6)),
        P = [];
      for (let z of C) {
        let N = z.map(Ui).join("|");
        P.some((Z) => Z.key === N) || P.push({ key: N, ring: z });
      }
      let I = CM(P.map((z) => z.ring)),
        D = M.reduce((z, N) => z + i(...N.trackPoint), 0) / M.length + 0.54;
      for (let z of M) ((z.ring = I), (z.deck = D));
      ((T.ring = I), (T.y = D));
      let L = e[E.lineIndex].sample(E.distance);
      (LM(u, d, a, { ...T, x: _.x, z: _.z }, I, D, L),
        t.registerWalkSurface?.(I, D, T.name),
        S.push(T));
    }
    for (let [_, M, E] of [

      [h, "ION catenary poles", Sl],
      [u, "ION platforms and shelters", Sl],
    ]) {
      if (!_.length) continue;
      let T = new Nt(rn(_), E);
      ((T.name = M), (T.receiveShadow = !0), (T.castShadow = M==="ION platforms and shelters"), a.add(T));
    }
    if (d.length) {
      let _ = HM(d),
        M = new Nt(_, TM);
      ((M.name = "ION shelter glazing"), a.add(M));
    }
    let R = new Ms(
      new qt().setAttribute("position", new Bt(f, 3)),
      new qi({ color: "#607779" }),
    );
    return (
      (R.name = "ION overhead wires"),
      a.add(R),
      { group: a, stations: S }
    );
  }
  function HM(n) {
    let t = n.map((e) => nn(e, "#ffffff"));
    return rn(t);
  }
  function UM(n, t) {
    let e = [0];
    for (let s = 1; s < n.length; s++)
      e.push(
        e.at(-1) + Math.hypot(n[s][0] - n[s - 1][0], n[s][1] - n[s - 1][1]),
      );
    let i = e.at(-1);
    return {
      length: i,
      sample(s) {
        let o = St.clamp(s, 0, i),
          r = 0,
          a = n.length - 1;
        for (; r + 1 < a;) {
          let g = (r + a) >> 1;
          e[g] <= o ? (r = g) : (a = g);
        }
        let c = n[r],
          l = n[Math.min(r + 1, n.length - 1)],
          h = e[Math.min(r + 1, e.length - 1)] - e[r],
          u = h ? (o - e[r]) / h : 0,
          d = St.lerp(c[0], l[0], u),
          f = St.lerp(c[1], l[1], u);
        return {
          x: d,
          z: f,
          y: t(d, f),
          yaw: Math.atan2(l[0] - c[0], l[1] - c[1]),
        };
      },
    };
  }
  function Z0(n, t, e) {
    let i = !1;
    for (let s = 0, o = e.length - 1; s < e.length; o = s++) {
      let r = e[s],
        a = e[o];
      r[1] > t != a[1] > t &&
        n < ((a[0] - r[0]) * (t - r[1])) / (a[1] - r[1]) + r[0] &&
        (i = !i);
    }
    return i;
  }
  function zM(n, t) {
    if (Z0(n.x, n.z, t)) return 0;
    let e = 1 / 0;
    for (let i = 0; i < t.length; i++) {
      let s = t[i],
        o = t[(i + 1) % t.length],
        r = o[0] - s[0],
        a = o[1] - s[1],
        c = r * r + a * a,
        l = c ? St.clamp(((n.x - s[0]) * r + (n.z - s[1]) * a) / c, 0, 1) : 0;
      e = Math.min(e, Math.hypot(n.x - s[0] - r * l, n.z - s[1] - a * l));
    }
    return e;
  }
  function K0(n, t) {
    // Offset the centre of the articulated vehicle into the sheltered
    // northern half of the island. Preserve the original platform extents.
    n = {...n, lines:n.lines.map(line=>({...line,stops:line.stops.map(stop=>
      stop.id!=="waterloo" ? stop : {...stop,distance:stop.distance+
        (line.direction==="northbound" ? 12.8 : -12.8)})}))};
    let e = typeof t == "function" ? t : t.groundHeight,
      i = n.lines.map((E) => UM(E.points, e)),
      s = J0(n, t, i),
      o = s.group;
    o.name = "301 ION campus service";
    const trainShade=contactShadows("ION underbody shade",n.lines.length*5,.75);
    const underframe=new ze();
    o.add(trainShade);
    let r = s.stations,
      a = new Map(r.map((E) => [E.id, E])),
      c = n.lines.map((E, T) => {
        let C = Y0(T === 0 ? 504 : 508);
        o.add(C.group);
        let P = E.stops[0];
        return {
          id: `ion-${T}`,
          lineIndex: T,
          vehicle: C,
          s: P.distance,
          speed: 0,
          dwell: 18,
          stop: P,
          destination: E.destination,
        };
      }),
      l = null,
      h = null,
      u = Lu / 2 + 1;
    function d(E) {
      return n.lines[E.lineIndex].direction;
    }
    function f(E) {
      let C = n.lines[E.lineIndex].stops.find((P) => P.distance - E.s > 0.001);
      return C
        ? { distance: C.distance, stop: C }
        : { distance: i[E.lineIndex].length - u, stop: null };
    }
    function g(E) {
      return d(E) === "northbound" ? "Conestoga" : "Fairway";
    }
    function A(E) {
      let T = i[E.lineIndex];
      let slot=5*E.lineIndex;
      for (let D of E.vehicle.modules) {
        let L = T.sample(E.s + D.offset);
        (D.group.position.set(L.x, L.y + 0.19, L.z),
          (D.group.rotation.y = L.yaw + (D.reverse ? Math.PI : 0)));
        let z = T.sample(E.s + D.offset - D.length * 0.35),
          N = T.sample(E.s + D.offset + D.length * 0.35),
          Z = Math.atan2(N.y - z.y, D.length * 0.7);
        D.group.rotation.x = D.reverse ? Z : -Z;
        underframe.position.set(L.x,L.y+.104,L.z);
        underframe.rotation.set(-Z,L.yaw,0,"YXZ");
        underframe.scale.set(3.45,1,D.length+2.86);
        underframe.updateMatrix();
        trainShade.setMatrixAt(slot++,underframe.matrix);
      }
      let C = T.sample(E.s),
        P = Math.min(C.y + 5.8, (t.ceilingHeight?.(C.x, C.z) ?? 1 / 0) - 0.35);
      E.vehicle.setContactHeight(P - C.y - 0.19);
      trainShade.instanceMatrix.needsUpdate=true;
      trainShade.count=Math.max(trainShade.count,slot);
      let I = g(E);
      E.destination !== I && ((E.destination = I), E.vehicle.setDestination(I));
    }
    function m(E, T, C = 14) {
      ((E.s = T.distance), (E.speed = 0), (E.dwell = C), (E.stop = T), A(E));
    }
    function p() {
      let E = l,
        T = E?.stop?.id;
      if (!T) return !1;
      let C = c.find((I) => I.lineIndex !== E.lineIndex),
        P = n.lines[C.lineIndex].stops.find((I) => I.id === T);
      return P
        ? (m(C, P, 2), (l = C), (h = { stationId: P.id, direction: d(C) }), !0)
        : !1;
    }
    function y(E, T) {
      if (E.dwell > 0) {
        ((E.dwell = Math.max(0, E.dwell - T)), (E.speed = 0));
        return;
      }
      (l === E && E.stop && !f(E).stop && p(), (E.stop = null));
      let C = f(E),
        P = Math.max(0, C.distance - E.s),
        I = Math.min(12.5, Math.sqrt(2 * 1.45 * P));
      E.speed = St.clamp(I, E.speed - 1.45 * T, E.speed + 1.1 * T);
      let D = Math.min(P, E.speed * T);
      ((E.s += D),
        P - D < 0.075 &&
          (C.stop ? m(E, C.stop) : ((E.s = u), (E.speed = 0), (E.dwell = 1))));
    }
    function x(E) {
      let T = Math.min(Math.max(E, 0), 2);
      for (; T > 0;) {
        let C = Math.min(T, 0.1);
        for (let P of c) y(P, C);
        T -= C;
      }
      for (let C of c) A(C);
    }
    function v(E, T) {
      let C;
      for (let P of r)
        for (let I of P.platforms) {
          let D = T || (h?.stationId === P.id ? h.direction : null);
          if (D && I.direction !== D) continue;
          let L = zM(E, I.platformRing || I.ring);
          if (!C || L < C.distance) {
            let z = c.find((Z) => Z.lineIndex === I.lineIndex),
              N = z.stop?.id === P.id && z.dwell > 0 && d(z) === I.direction;
            C = {
              station: P,
              platform: I,
              distance: L,
              canBoard: N && L <= 7,
              trainId: z.id,
              direction: I.direction,
              dwell: N ? z.dwell : 0,
              nextStop: a.get(f(z).stop?.id) || null,
            };
          }
        }
      return C && C.distance <= 35 ? C : null;
    }
    function w(E, T) {
      if (l) return !1;
      let C = v(E, T);
      return C?.canBoard
        ? ((l = c.find((P) => P.id === C.trainId)), (l.dwell = 2), !0)
        : !1;
    }
    function b() {
      if (!l?.stop || l.dwell <= 0) return null;
      let E = a.get(l.stop.id),
        T =
          E.platforms.find((L) => L.lineIndex === l.lineIndex) ||
          E.platforms[0],
        C = i[l.lineIndex],
        P = T.x,
        I = T.z;
      for (let L of [22, -22, 18, -18]) {
        let z = C.sample(T.distance + L),
          N = z.x + T.x - T.trackPoint[0],
          Z = z.z + T.z - T.trackPoint[1];
        if (Z0(N, Z, T.ring)) {
          ((P = N), (I = Z));
          break;
        }
      }
      let D = {
        x: P,
        y: T.deck,
        z: I,
        yaw: Math.atan2(T.x - T.trackPoint[0], T.z - T.trackPoint[1]),
        station: E,
      };
      return ((h = { stationId: E.id, direction: T.direction }), (l = null), D);
    }
    function S() {
      if (!l) return null;
      let E = i[l.lineIndex].sample(l.s),
        T = l.stop && l.dwell > 0 ? a.get(l.stop.id) : null,
        C = f(l).stop;
      return {
        x: E.x,
        y: E.y + 0.54,
        z: E.z,
        yaw: E.yaw,
        speed: l.speed,
        station: T,
        nextStation: C ? a.get(C.id) : null,
        nextStop: C ? a.get(C.id) : null,
        dwelling: l.dwell,
        dwell: l.dwell,
        canExit: !!T,
        direction: d(l),
        trainId: l.id,
      };
    }
    function R(E, T = "northbound") {
      let C = a.get(E) || r.find((L) => L.name === E);
      if (!C) return !1;
      let P = C.platforms.find((L) => L.direction === T) || C.platforms[0],
        I = c.find((L) => L.lineIndex === P.lineIndex);
      if (l === I) return !1;
      h = { stationId: C.id, direction: P.direction };
      let D = n.lines[P.lineIndex].stops.find((L) => L.id === C.id);
      return (m(I, D, 24), I.id);
    }
    function _() {
      if (!l) return null;
      let E = f(l);
      if (!E.stop) {
        if (!p()) return null;
        E = f(l);
      }
      return E.stop ? (m(l, E.stop, 24), a.get(E.stop.id)) : null;
    }
    function M(E, T, C) {
      for (let P of c)
        for (let I of P.vehicle.modules) {
          let D = I.group.position;
          if (T < D.y + 0.2 || T > D.y + 3.55) continue;
          let L = E - D.x,
            z = C - D.z,
            N = Math.cos(I.group.rotation.y),
            Z = Math.sin(I.group.rotation.y),
            Y = N * L - Z * z,
            nt = Z * L + N * z;
          if (Math.abs(Y) < 1.52 && Math.abs(nt) < I.length / 2 + 0.25)
            return !0;
        }
      return !1;
    }
    for (let E of c) (E.vehicle.setDestination(g(E)), A(E));
    return {
      group: o,
      stations: r,
      update: x,
      nearby: v,
      board: w,
      exit: b,
      ridePose: S,
      callAt: R,
      arriveNext: _,
      cameraBlocked: M,
      get riding() {
        return !!l;
      },
      debug: { trains: c, paths: i },
    };
  }
  var Uu = {
    fences: [
      {
        id: 182030788,
        points: [
          [512.17, 52.22],
          [505.48, 64.67],
          [738.39, 247.51],
        ],
        height: 1.35,
      },
    ],
    crossings: [
      {
        id: "seagram",
        name: "Seagram Drive",
        x: 737.76,
        z: 262.4,
        roadDir: [0.795864, -0.605476],
        roadWidth: 11,
        type: "road",
        gates: !0,
        cantilever: !0,
        osmNodes: [1012697051, 4211146896],
        roadId: 182463031,
        mappedTags: [
          {
            "crossing:barrier": "half",
            "crossing:bell": "yes",
            "crossing:light": "yes",
            maxheight: "default",
            railway: "level_crossing",
          },
          {
            "crossing:barrier": "half",
            "crossing:bell": "yes",
            "crossing:light": "yes",
            "maxheight:signed": "no",
            railway: "level_crossing",
          },
        ],
      },
      {
        id: "university",
        name: "University Avenue West",
        x: 491.37,
        z: 65.7,
        roadDir: [-0.47472, 0.880137],
        roadWidth: 24,
        type: "road",
        gates: !1,
        cantilever: !1,
        osmNodes: [114158644, 480168567, 4211146899],
        roadId: 40046731,
        mappedTags: [
          {
            "crossing:barrier": "no",
            "crossing:light": "yes",
            "maxheight:signed": "no",
            railway: "level_crossing",
          },
          {
            "crossing:barrier": "no",
            "crossing:light": "yes",
            "maxheight:signed": "no",
            railway: "level_crossing",
          },
          {
            "crossing:barrier": "full",
            "maxheight:signed": "no",
            railway: "level_crossing",
          },
        ],
      },
      {
        id: "transit-plaza",
        name: "Transit Plaza Road",
        x: 194.28,
        z: -241.92,
        roadDir: [0.883713, -0.468028],
        roadWidth: 7,
        type: "road",
        gates: !0,
        cantilever: !1,
        osmNodes: [1715025806, 4211142321],
        roadId: 137281106,
        mappedTags: [
          {
            "crossing:barrier": "yes",
            "crossing:bell": "yes",
            "crossing:light": "yes",
            "maxheight:signed": "no",
            railway: "level_crossing",
          },
          {
            "crossing:barrier": "yes",
            "crossing:bell": "yes",
            "crossing:light": "yes",
            "maxheight:signed": "no",
            railway: "level_crossing",
          },
        ],
      },
      {
        id: "columbia",
        name: "Columbia Street West",
        x: 85.49,
        z: -489.37,
        roadDir: [-0.909044, 0.4167],
        roadWidth: 23,
        type: "road",
        gates: !0,
        cantilever: !0,
        osmNodes: [1715000199, 1715000213, 4211142328, 4211142329],
        roadId: 35529041,
        mappedTags: [
          {
            "crossing:barrier": "full",
            "crossing:light": "yes",
            "maxheight:signed": "no",
            railway: "level_crossing",
          },
          {
            "crossing:barrier": "full",
            "crossing:light": "yes",
            "maxheight:signed": "no",
            railway: "level_crossing",
          },
          {
            "crossing:barrier": "full",
            "crossing:light": "yes",
            "maxheight:signed": "no",
            railway: "level_crossing",
          },
          {
            "crossing:barrier": "full",
            "crossing:light": "yes",
            "maxheight:signed": "no",
            railway: "level_crossing",
          },
        ],
      },
      {
        id: "university-east-sidewalk",
        name: "University Avenue east sidewalk",
        x: 496.94,
        z: 71.2,
        roadDir: [0.353798, -0.935322],
        roadWidth: 3.2,
        type: "pedestrian",
        gates: !0,
        cantilever: !1,
        osmNodes: [6913629040, 6913629041],
        roadId: 738334664,
        mappedTags: [
          {
            "crossing:barrier": "full",
            "crossing:bell": "yes",
            "crossing:light": "yes",
            railway: "crossing",
          },
          {
            "crossing:barrier": "full",
            "crossing:bell": "yes",
            "crossing:light": "yes",
            railway: "crossing",
          },
        ],
      },
      {
        id: "university-west-sidewalk",
        name: "University Avenue west sidewalk",
        x: 480.67,
        z: 58.33,
        roadDir: [0.285789, 0.958292],
        roadWidth: 3.2,
        type: "pedestrian",
        gates: !0,
        cantilever: !1,
        osmNodes: [6913629049, 4211142314],
        roadId: 170999867,
        mappedTags: [
          {
            "crossing:barrier": "full",
            "crossing:bell": "yes",
            "crossing:light": "yes",
            railway: "crossing",
          },
          { "crossing:barrier": "full", railway: "crossing" },
        ],
      },
      {
        id: "engineer",
        name: "Engineer Crossing",
        x: 326.39,
        z: -67.35,
        roadDir: [-0.860523, 0.509412],
        roadWidth: 3.1,
        type: "pedestrian",
        gates: !0,
        cantilever: !1,
        osmNodes: [1613270575, 4211142317],
        roadId: 532113397,
        mappedTags: [
          {
            "crossing:barrier": "yes",
            "crossing:bell": "yes",
            "crossing:light": "yes",
            name: "Engineer Crossing",
            railway: "crossing",
          },
          {
            "crossing:barrier": "yes",
            "crossing:bell": "yes",
            "crossing:light": "yes",
            name: "Engineer Crossing",
            railway: "crossing",
          },
        ],
      },
      {
        id: "waterloo-south",
        name: "University station south crossing",
        x: 280.46,
        z: -119.95,
        roadDir: [0.88838, -0.459109],
        roadWidth: 3,
        type: "pedestrian",
        gates: !0,
        cantilever: !1,
        osmNodes: [1923753509, 4211142318],
        roadId: 265309878,
        mappedTags: [
          {
            "crossing:barrier": "yes",
            "crossing:bell": "yes",
            "crossing:light": "yes",
            railway: "crossing",
          },
          {
            "crossing:barrier": "yes",
            "crossing:bell": "yes",
            "crossing:light": "yes",
            railway: "crossing",
          },
        ],
      },
      {
        id: "laurier-south",
        name: "Laurier station south crossing",
        x: 808.01,
        z: 318.4,
        roadDir: [-0.612123, 0.790763],
        roadWidth: 3.4,
        type: "pedestrian",
        gates: !0,
        cantilever: !1,
        osmNodes: [5785552948, 5785552949],
        roadId: 617913211,
        mappedTags: [
          { "crossing:barrier": "full", railway: "crossing" },
          {
            "crossing:barrier": "full",
            "crossing:bell": "yes",
            "crossing:light": "yes",
            railway: "crossing",
          },
        ],
      },
      {
        id: "research",
        name: "Research station crossing",
        x: -95.18,
        z: -1079,
        roadDir: [0.999913, 0.01316],
        roadWidth: 3,
        type: "pedestrian",
        gates: !0,
        cantilever: !1,
        osmNodes: [6470775622, 12408809420],
        roadId: 689734712,
        mappedTags: [
          {
            crossing: "traffic_signals",
            "crossing:barrier": "full",
            "crossing:bell": "yes",
            "crossing:light": "yes",
            railway: "crossing",
          },
          { "crossing:barrier": "no", railway: "crossing" },
        ],
      },
    ],
    sources: [
      {
        name: "OpenStreetMap level-crossing nodes and connected highways",
        url: "https://www.openstreetmap.org/copyright",
        license: "ODbL-1.0",
      },
      {
        name: "GRT Seagram Drive crossing photograph",
        url: "https://www.grt.ca/media/o1tojleb/grt_8222-seagram-drive-crossing.jpg",
        use: "Visual reference only",
      },
      {
        name: "MiRide University Avenue West level-crossing film",
        url: "https://www.youtube.com/watch?v=fzBAE1i9FgY",
        use: "YouTube storyboard frame references at approximately 0\u20138, 9\u201317 and 36\u201351 seconds; no video frames distributed",
      },
    ],
    notes: [
      "Crossing positions and road bearings are mapped. Road widths, signal setback and hardware dimensions are stylized estimates. University Avenue and Columbia Street crossing tags represent separate divided carriageways, modeled with signals guarding the whole road corridor.",
    ],
  };
  var FM = new O(0, 1, 0),
    OM = new Pt("#ff2520"),
    j0 = new Pt("#2a0806");
  function zu(n, t, e) {
    let i = n.index ? n.toNonIndexed() : n;
    (e && i.applyMatrix4(e), i.deleteAttribute("uv"));
    let s = new Pt(t),
      o = new Float32Array(i.attributes.position.count * 3);
    for (let r = 0; r < o.length; r += 3)
      ((o[r] = s.r), (o[r + 1] = s.g), (o[r + 2] = s.b));
    return (i.setAttribute("color", new ne(o, 3)), i);
  }
  function kM(n, t, e) {
    let i = 0,
      s = { distance: 0, separation: 1 / 0 };
    for (let o = 1; o < n.length; o++) {
      let r = n[o - 1],
        a = n[o],
        c = a[0] - r[0],
        l = a[1] - r[1],
        h = Math.hypot(c, l),
        u = h ? St.clamp(((t - r[0]) * c + (e - r[1]) * l) / (h * h), 0, 1) : 0,
        d = Math.hypot(t - r[0] - u * c, e - r[1] - u * l);
      (d < s.separation && (s = { distance: i + u * h, separation: d }),
        (i += h));
    }
    return s;
  }
  function $0(n, t, e) {
    let i = new Ft();
    i.name = "ION active railway crossings";
    let s = [],
      o = [],
      r = [],
      a = [],
      c = [],
      l = [],
      h = [],
      u = new pe(),
      d = new O(0, 0, 0),
      f = new ze(),
      g = t.groundHeight,
      A = Uu.crossings.map((N) => ({
        ...N,
        active: !1,
        gateDown: 0,
        warning: !1,
        release: 0,
        projections: n.lines.map((Z) => kM(Z.points, N.x, N.z)),
      })),
      m = new Rn(0.205, 16),
      p = new Rn(0.36, 16);
    function y(N, Z, Y) {
      (Y.updateMatrixWorld(!0), s.push(zu(N, Z, Y.matrixWorld)));
    }
    function x(N, Z, Y, nt, rt, st, lt, K, G = 0) {
      (f.position.set(Z, Y, nt),
        f.rotation.set(0, 0, G),
        f.scale.set(1, 1, 1),
        f.updateMatrix());
      let q = new Zt(rt, st, lt);
      (q.applyMatrix4(f.matrix), y(q, K, N));
    }
    function v(N, Z, Y, nt, rt, st, lt, K = 0) {
      (f.position.set(Z, Y, nt),
        f.rotation.set(K, 0, 0),
        f.scale.set(1, 1, 1),
        f.updateMatrix());
      let G = new ie(rt, rt, st, 12);
      (G.applyMatrix4(f.matrix), y(G, lt, N));
    }
    function w(N, Z, Y, nt, rt) {
      let st = new O(...Z),
        lt = new O(...Y),
        K = lt.clone().sub(st),
        G = new ze();
      (G.position.copy(st.add(lt).multiplyScalar(0.5)),
        G.quaternion.setFromUnitVectors(FM, K.normalize()),
        G.updateMatrix());
      let q = new Zt(
        nt,
        K.length ? new O(...Z).distanceTo(new O(...Y)) : 0,
        nt,
      );
      (q.applyMatrix4(G.matrix), y(q, rt, N));
    }
    function b(N, Z, Y, nt, rt = 1) {
      for (let st of [-Math.PI / 4, Math.PI / 4])
        (x(N, Z, Y, nt, 1.7 * rt, 0.27 * rt, 0.07, "#d7312c", st),
          x(N, Z, Y, nt + 0.041, 1.57 * rt, 0.16 * rt, 0.018, "#fffdf3", st),
          x(N, Z, Y, nt - 0.041, 1.57 * rt, 0.16 * rt, 0.018, "#fffdf3", st));
    }
    function S(N, Z, Y, nt, rt) {
      for (let st of [-1, 1]) {
        let lt = Z + st * 0.36;
        (v(N, lt, Y, nt, 0.32, 0.13, "#15201e", Math.PI / 2),
          x(N, lt, Y + 0.25, nt + 0.14, 0.54, 0.1, 0.47, "#1e2927"));
        for (let K of [-1, 1]) {
          let G = new ze();
          (G.position.set(lt, Y, nt + K * 0.09),
            (G.rotation.y = K < 0 ? Math.PI : 0),
            N.add(G),
            G.updateMatrixWorld(!0),
            r.push({
              matrix: G.matrixWorld.clone(),
              crossing: rt,
              phase: st < 0 ? 0 : 1,
            }),
            N.remove(G));
        }
      }
    }
    function R(N, Z, Y) {
      x(N, 0, 1.05, 0, 0.48, 0.65, 0.53, "#889997");
      let nt = new Ft();
      (nt.position.set(0, 1.08, 0), N.add(nt));
      let rt = [];
      for (let G = 0; G < Y; G += 0.5) {
        let q = Math.min(0.5, Y - G),
          J = new Zt(q, 0.16, 0.13).translate(-G - q / 2, 0, 0);
        rt.push(zu(J, Math.floor(G / 0.5) % 2 ? "#db332f" : "#fff8e7"));
      }
      let st = new Nt(me(rt), new zt({ vertexColors: !0 }));
      ((st.castShadow = !0), nt.add(st));
      let lt = [];
      for (let G of [0.9, Y * 0.54, Y - 0.2])
        lt.push(new Qe(0.08, 8, 6).translate(-G, 0.11, 0.02));
      let K = new Nt(me(lt), new Ce({ color: "#ff221c", toneMapped: !1 }));
      (nt.add(K),
        a.push({ lamp: K, crossing: Z }),
        o.push({ hinge: nt, crossing: Z }));
    }
    function _(N, Z, Y, nt, rt, st, lt = 0.036) {
      N.updateMatrixWorld(!0);
      let K = [],
        G = Math.max(1, Math.ceil(nt / 2)),
        q = Math.max(1, Math.ceil(rt / 2));
      function J(k, X) {
        let H = new O(
          Z - nt / 2 + (k * nt) / G,
          0,
          Y - rt / 2 + (X * rt) / q,
        ).applyMatrix4(N.matrixWorld);
        return ((H.y = g(H.x, H.z) + lt), H);
      }
      for (let k = 0; k < q; k++)
        for (let X = 0; X < G; X++) {
          let H = J(X, k),
            et = J(X + 1, k),
            at = J(X, k + 1),
            dt = J(X + 1, k + 1);
          for (let gt of [H, at, et, et, at, dt]) K.push(gt.x, gt.y, gt.z);
        }
      let B = new qt();
      (B.setAttribute("position", new Bt(K, 3)),
        B.computeVertexNormals(),
        s.push(zu(B, st)));
    }
    function M(N, Z, Y) {
      let nt = new Ft();
      (nt.position.set(0, 0, Z * (Y + 5)),
        (nt.rotation.y = Z > 0 ? 0 : Math.PI),
        N.add(nt));
      let rt = new O();
      (nt.getWorldPosition(rt),
        (nt.position.y = g(rt.x, rt.z) - N.position.y),
        x(nt, 0, 0.13, 0, 1.35, 0.26, 3.1, "#d5d4c1"),
        v(nt, 0, 0.13, -1.55, 0.675, 0.26, "#d5d4c1"),
        v(nt, 0, 0.13, 1.55, 0.675, 0.26, "#d5d4c1"),
        v(nt, 0, 0.87, -0.65, 0.045, 1.5, "#b4bfba"),
        x(nt, 0, 1.15, -0.65, 0.43, 0.92, 0.07, "#edc338"));
      for (let st of [0.85, 1.12, 1.39])
        x(nt, 0, st, -0.604, 0.43, 0.13, 0.014, "#24362e", -0.38);
      (x(nt, 0, 1.96, -0.65, 0.63, 0.78, 0.08, "#f9f7e8"),
        x(nt, -0.11, 1.98, -0.599, 0.075, 0.37, 0.02, "#213a32", -0.14),
        x(nt, 0.01, 1.85, -0.599, 0.29, 0.075, 0.02, "#213a32", 0.65),
        x(nt, 0.13, 1.93, -0.599, 0.075, 0.21, 0.02, "#213a32"));
    }
    let E = new Ft();
    i.add(E);
    for (let N of Uu.fences || [])
      for (let Z = 1; Z < N.points.length; Z++) {
        let Y = new Ct(...N.points[Z - 1]),
          nt = new Ct(...N.points[Z]),
          rt = Y.distanceTo(nt),
          st = Math.ceil(rt / 2.7),
          lt = null;
        for (let K = 0; K <= st; K++) {
          let G = Y.clone().lerp(nt, K / st),
            q = g(G.x, G.y);
          if (
            (v(E, G.x, q + N.height / 2, G.y, 0.035, N.height, "#314b3c"), lt)
          ) {
            w(
              E,
              [lt.x, lt.y + N.height, lt.z],
              [G.x, q + N.height, G.y],
              0.038,
              "#314b3c",
            );
            let J = Math.ceil(Math.hypot(G.x - lt.x, G.y - lt.z) / 0.32);
            for (let B = 0; B < J; B++) {
              let k = B / J,
                X = St.lerp(lt.x, G.x, k),
                H = St.lerp(lt.z, G.y, k),
                et = St.lerp(lt.y, q, k);
              c.push(X, et + 0.08, H, X, et + N.height, H);
            }
            c.push(lt.x, lt.y + 0.28, lt.z, G.x, q + 0.28, G.y);
            for (let B = 0; B < 3; B++) {
              let k = (B + 0.5) / 3,
                X = St.lerp(lt.x, G.x, k),
                H = St.lerp(lt.z, G.y, k);
              if (
                A.some((at) => Math.hypot(at.x - X, at.z - H) < 15) ||
                t.blocked?.(X, H, 0.2)
              )
                continue;
              let et = g(X, H) + 0.025;
              for (let at = 0; at < 4; at++) {
                let dt = at * 1.91 + B * 0.8,
                  gt = 0.12 + 0.06 * at,
                  wt = 0.35 + 0.1 * ((B + at) % 4),
                  vt = X + Math.cos(dt) * 0.37,
                  ht = H + Math.sin(dt) * 0.37;
                l.push(
                  vt - gt,
                  et,
                  ht,
                  vt,
                  et + wt,
                  ht + 0.11,
                  vt + gt,
                  et,
                  ht,
                );
                let Gt = new Pt(at % 2 ? "#819a46" : "#a0ad56");
                for (let Rt = 0; Rt < 3; Rt++) h.push(Gt.r, Gt.g, Gt.b);
              }
            }
          }
          lt = { x: G.x, y: q, z: G.y };
        }
      }
    for (let N of A) {
      let Z = Math.atan2(N.roadDir[0], N.roadDir[1]),
        Y = new Ft();
      (Y.position.set(N.x, g(N.x, N.z), N.z), (Y.rotation.y = Z), i.add(Y));
      let rt = N.projections
          .map((K, G) => e.debug.paths[G].sample(K.distance))
          .map((K) => (K.x - N.x) * N.roadDir[0] + (K.z - N.z) * N.roadDir[1]),
        st = Math.max(6, ...rt.map(Math.abs)) + 3.7;
      if (((N.setback = st), N.type === "road")) {
        _(Y, 0, 0, N.roadWidth + 1.2, 15.5, "#aeb2a6", 0.115);
        for (let K of [-1, 1])
          _(Y, 0, K * (st + 1.6), N.roadWidth * 0.44, 0.35, "#f1eee0", 0.044);
      }
      if (N.id === "seagram")
        for (let K of [-1, 1])
          for (let G of [-1, 1])
            (_(Y, K * 4.5, G * 27, 1.6, 27, "#51975d", 0.042),
              _(Y, K * 3.61, G * 27, 0.13, 27, "#f4eee0", 0.046));
      if (N.id === "university") {
        (M(Y, 1, st), M(Y, -1, st));
        let K = new Ft();
        (K.position.set(N.roadWidth / 2 + 3, 0, -st - 2), Y.add(K));
        let G = new O();
        (K.getWorldPosition(G),
          (K.position.y = g(G.x, G.z) - Y.position.y),
          x(K, 0, 0.1, 0, 1.65, 0.2, 1.05, "#babfb1"),
          x(K, 0, 0.88, 0, 1.22, 1.4, 0.63, "#a7b8b2"),
          x(K, 0.01, 0.87, 0.33, 0.035, 1.15, 0.02, "#6d817a"),
          x(K, 0.17, 0.86, 0.35, 0.04, 0.18, 0.03, "#e4ece0"));
      }
      let lt = N.roadWidth / 2 + 0.8;
      for (let K of [-1, 1]) {
        let G = new Ft();
        (G.position.set(K * lt, 0, -K * st),
          (G.rotation.y = K === 1 ? 0 : Math.PI),
          Y.add(G));
        let q = new O();
        (G.getWorldPosition(q), (G.position.y = g(q.x, q.z) - Y.position.y));
        let J = N.type === "road" ? 4.9 : 3.5;
        if (
          (v(G, 0, 0.1, 0, 0.37, 0.2, "#a7afa6"),
          v(G, 0, J / 2, 0, 0.095, J, "#b9c6c2"),
          N.type === "road"
            ? (b(G, 0, 4.15, 0.18, 1),
              S(G, 0, 3.12, 0.02, N),
              x(G, 0, 2.02, 0.04, 0.76, 0.37, 0.08, "#f5edce"),
              x(G, 0, 2.02, 0.091, 0.53, 0.07, 0.01, "#25302d"))
            : (b(G, 0, 3.1, 0.18, 0.7), S(G, 0, 2.25, 0.02, N)),
          N.gates &&
            R(
              G,
              N,
              N.type === "road" ? Math.min(lt + 0.1, 12) : N.roadWidth + 0.45,
            ),
          N.cantilever)
        ) {
          let B = Math.min(lt + 2, 11),
            k = 6.9;
          v(G, 0, k / 2, 0, 0.16, k, "#bdcbc6");
          for (let X of [k - 0.44, k + 0.44])
            for (let H of [-0.32, 0.32])
              w(G, [0, X, H], [-B, X, H], 0.085, "#c4d0ca");
          for (let X = 0; X >= -B; X -= 1.35)
            for (let H of [-0.32, 0.32])
              w(G, [X, k - 0.44, H], [X, k + 0.44, H], 0.06, "#cad5ce");
          for (let X = 0; X > -B; X -= 2.7)
            w(
              G,
              [X, k - 0.44, -0.32],
              [Math.max(-B, X - 2.7), k + 0.44, -0.32],
              0.06,
              "#cad5ce",
            );
          (S(G, -B + 1.05, k - 0.2, 0.15, N),
            b(G, -B + 2.25, k + 0.1, 0.47, 0.9));
        }
      }
      Y.updateMatrixWorld(!0);
    }
    let T = new zt({ vertexColors: !0 }),
      C = new Nt(me(s), T);
    ((C.name = "Crossing masts, Canadian crossbucks and cantilevers"),
      (C.castShadow = !0),
      (C.receiveShadow = !0),
      i.add(C));
    let P = new we(m, new Ce({ toneMapped: !1, side: te }), r.length);
    ((P.name = "Alternating red railway signals"),
      P.instanceMatrix.setUsage(cr),
      (P.frustumCulled = !1));
    let I = new we(
      p,
      new Ce({
        color: "#ff160a",
        transparent: !0,
        opacity: 0.23,
        blending: Rs,
        depthWrite: !1,
        toneMapped: !1,
        side: te,
      }),
      r.length,
    );
    I.frustumCulled = !1;
    for (let N = 0; N < r.length; N++)
      (P.setMatrixAt(N, r[N].matrix),
        P.setColorAt(N, j0),
        I.setMatrixAt(N, r[N].matrix));
    if ((i.add(P, I), c.length)) {
      let N = new qt();
      N.setAttribute("position", new Bt(c, 3));
      let Z = new Ms(
        N,
        new qi({ color: "#294234", transparent: !0, opacity: 0.83 }),
      );
      ((Z.name = "Mapped University\u2013Seagram railway fence"), i.add(Z));
    }
    if (l.length) {
      let N = new qt();
      (N.setAttribute("position", new Bt(l, 3)),
        N.setAttribute("color", new Bt(h, 3)),
        N.computeVertexNormals());
      let Z = new Nt(N, new zt({ vertexColors: !0, side: te }));
      ((Z.name = "Railway embankment summer grass"), i.add(Z));
    }
    let D = 0;
    function L(N) {
      D += Math.max(0, N);
      for (let Y of A) {
        let nt = !1;
        for (let lt of e.debug.trains) {
          let K = Y.projections[lt.lineIndex],
            G = K.distance - lt.s,
            q = Math.abs(G) < 24,
            J =
              G >= 0 &&
              G < Math.max(90, lt.speed * 10 + 35) &&
              !(lt.dwell > 3 && G > 45);
          if (q || J) {
            nt = !0;
            break;
          }
        }
        ((Y.warning = nt),
          nt ? (Y.release = 2.4) : (Y.release = Math.max(0, Y.release - N)));
        let rt = nt || Y.release > 0,
          st = rt ? 1 : 0;
        (st > Y.gateDown
          ? (Y.gateDown = Math.min(st, Y.gateDown + N / 2.8))
          : st < Y.gateDown &&
            (Y.gateDown = Math.max(st, Y.gateDown - N / 3.2)),
          (Y.active = rt || Y.gateDown > 0.015));
      }
      for (let { hinge: Y, crossing: nt } of o)
        Y.rotation.z = -(1 - nt.gateDown) * Math.PI * 0.47;
      let Z = Math.floor(D * 2.6) % 2;
      for (let Y = 0; Y < r.length; Y++) {
        let { crossing: nt, phase: rt, matrix: st } = r[Y],
          lt = nt.active && rt === Z;
        (P.setColorAt(Y, lt ? OM : j0),
          u.copy(st),
          lt || u.scale(d),
          I.setMatrixAt(Y, u));
      }
      ((P.instanceColor.needsUpdate = !0), (I.instanceMatrix.needsUpdate = !0));
      for (let { lamp: Y, crossing: nt } of a) Y.visible = nt.active;
    }
    function z(N, Z) {
      return A.some(
        (Y) =>
          Y.type === "road" &&
          Y.active &&
          Math.hypot(N - Y.x, Z - Y.z) < Y.roadWidth / 2 + 14,
      );
    }
    return (L(0), { group: i, update: L, crossings: A, isRoadBlocked: z });
  }
  var tm = {
    23200736: { lanes: "2", maxspeed: "30" },
    23200738: { lanes: "3", maxspeed: "40" },
    23200739: { lanes: "4", maxspeed: "50" },
    23250092: { lanes: "2", maxspeed: "30" },
    23250093: { lanes: "2", maxspeed: "30" },
    23250094: { lanes: "2", maxspeed: "30" },
    23250095: { lanes: "2", maxspeed: "30" },
    23250096: { lanes: "2", maxspeed: "30" },
    23250097: { lanes: "2" },
    23391383: { lanes: "2", maxspeed: "30" },
    24636861: { oneway: "no", lanes: "2", maxspeed: "40" },
    24636864: { oneway: "yes", lanes: "2" },
    25601353: { oneway: "yes", lanes: "1", maxspeed: "50" },
    25601357: { lanes: "2" },
    25619526: { oneway: "no", lanes: "2", maxspeed: "50", access: "yes" },
    "25619526-1": {},
    25619527: { oneway: "no", lanes: "2", maxspeed: "50", access: "yes" },
    25619541: { oneway: "no", lanes: "2", maxspeed: "50", access: "yes" },
    25619544: { lanes: "2" },
    25619545: { oneway: "no", lanes: "2", maxspeed: "50", access: "yes" },
    25619546: { oneway: "no", maxspeed: "50", access: "yes" },
    25619549: { oneway: "no", lanes: "2", maxspeed: "50", access: "yes" },
    25634438: { oneway: "yes", lanes: "3", maxspeed: "50" },
    25634461: { lanes: "2" },
    25634462: { lanes: "1", maxspeed: "50", junction: "roundabout" },
    25634464: { oneway: "yes", lanes: "2" },
    25634465: { lanes: "2" },
    25634467: { oneway: "yes", lanes: "2" },
    25634469: { oneway: "yes" },
    25634472: { oneway: "yes", lanes: "1" },
    25734676: { oneway: "yes", maxspeed: "50", access: "yes" },
    25734678: { oneway: "yes", lanes: "1" },
    25735171: { lanes: "2", maxspeed: "50" },
    25735173: { oneway: "no", lanes: "2", maxspeed: "50" },
    25841272: { oneway: "no", lanes: "2", maxspeed: "50", access: "yes" },
    25841335: { maxspeed: "50" },
    25841337: { lanes: "2", maxspeed: "50" },
    25926424: { lanes: "2" },
    25926427: {},
    25926428: {},
    25975416: { lanes: "3", maxspeed: "50" },
    26240659: { lanes: "2", maxspeed: "30" },
    26241050: { lanes: "2", maxspeed: "30" },
    26241052: { oneway: "yes", maxspeed: "30" },
    26513152: { oneway: "no", lanes: "3", maxspeed: "50", access: "yes" },
    26716771: { maxspeed: "40" },
    26737003: { lanes: "1" },
    26741426: { lanes: "2", maxspeed: "50" },
    26741427: { lanes: "2", maxspeed: "50" },
    26826205: { lanes: "2" },
    26826209: { lanes: "2" },
    26826210: { lanes: "2" },
    26826211: { lanes: "2" },
    26826212: { lanes: "1" },
    26826439: { lanes: "2" },
    "26826439-1": {},
    26826443: { lanes: "2" },
    26826444: { lanes: "2" },
    26826445: { lanes: "2" },
    26826450: { lanes: "2" },
    26826451: { lanes: "2" },
    26826452: { lanes: "1" },
    26826454: { lanes: "2" },
    26826455: { lanes: "2" },
    26826456: { lanes: "2" },
    26869275: { oneway: "no", maxspeed: "50" },
    26869293: { lanes: "2", maxspeed: "50" },
    26869309: { maxspeed: "50" },
    26869320: { lanes: "2", maxspeed: "30" },
    26869326: { lanes: "2", maxspeed: "40" },
    26935128: { lanes: "2", maxspeed: "30" },
    26937523: { lanes: "2" },
    26937524: { lanes: "2" },
    26937525: { lanes: "2" },
    26937526: { lanes: "2" },
    26937527: { lanes: "2" },
    27007104: { lanes: "2" },
    27020523: { lanes: "2" },
    27020525: { lanes: "2" },
    27020526: { lanes: "2" },
    27029216: { lanes: "2" },
    27029217: { lanes: "2" },
    27029218: { lanes: "2" },
    27029220: { lanes: "2" },
    27029222: { lanes: "2" },
    27029223: { lanes: "2" },
    27127251: { lanes: "2", maxspeed: "40" },
    27142342: { oneway: "no", lanes: "2", maxspeed: "40" },
    27142348: { oneway: "no", lanes: "2", maxspeed: "50" },
    27142349: { lanes: "2", maxspeed: "40" },
    27142352: { lanes: "2" },
    27142353: { oneway: "no", lanes: "2", maxspeed: "50" },
    27142354: { oneway: "no", lanes: "2", maxspeed: "50" },
    27142355: { lanes: "2" },
    27142368: { lanes: "2", maxspeed: "40" },
    27163535: { lanes: "2" },
    27163538: { lanes: "2" },
    27163539: { lanes: "2" },
    27255022: { lanes: "2", maxspeed: "50" },
    27259014: { lanes: "2" },
    27259015: { lanes: "2" },
    27259016: { lanes: "2" },
    27259017: { lanes: "2" },
    27259018: { lanes: "2" },
    "27259018-1": {},
    27259019: { lanes: "2" },
    27259020: { lanes: "2" },
    27259021: { lanes: "1" },
    28294528: { lanes: "3", maxspeed: "50" },
    29997298: { lanes: "1", maxspeed: "40" },
    29997303: { lanes: "1", maxspeed: "50" },
    29997304: { lanes: "1" },
    29997305: { lanes: "1" },
    30142028: { maxspeed: "50" },
    30142029: { lanes: "2" },
    30142030: { lanes: "1", maxspeed: "50", access: "yes" },
    30142031: { maxspeed: "50", access: "yes" },
    30142032: { lanes: "1", maxspeed: "50", access: "yes" },
    30142047: { lanes: "1" },
    30142048: { lanes: "1" },
    30142049: { lanes: "1" },
    30142050: { lanes: "1" },
    30142051: { lanes: "1" },
    30142052: { lanes: "2" },
    30679513: { lanes: "2", maxspeed: "30" },
    30750865: { lanes: "6", maxspeed: "50" },
    30750868: { oneway: "yes", lanes: "4", maxspeed: "60" },
    35193459: { oneway: "yes", lanes: "1" },
    35502494: { lanes: "1" },
    35502655: { lanes: "1" },
    35502789: { lanes: "1" },
    35503944: { lanes: "2" },
    35504478: { lanes: "2" },
    35505596: { lanes: "2" },
    35506668: { lanes: "2" },
    35512487: { lanes: "2" },
    35515079: { lanes: "2" },
    35515169: { lanes: "2" },
    35519718: { oneway: "yes", lanes: "2", maxspeed: "60" },
    35520811: { lanes: "2" },
    35521948: { oneway: "yes", lanes: "2" },
    35525131: { lanes: "2" },
    35527781: { lanes: "2" },
    35529041: { oneway: "yes", lanes: "2", maxspeed: "60" },
    35530079: { lanes: "2" },
    35534073: { lanes: "2" },
    38896608: { oneway: "yes", lanes: "2", maxspeed: "60" },
    38896609: { oneway: "yes", lanes: "2", maxspeed: "60" },
    40046731: { oneway: "yes", lanes: "2", maxspeed: "50" },
    40046735: { oneway: "yes", lanes: "2" },
    40046736: { lanes: "5", maxspeed: "60" },
    41169447: { oneway: "yes", lanes: "2", maxspeed: "50" },
    41169448: { oneway: "yes", lanes: "2", maxspeed: "50" },
    41169450: { lanes: "2", maxspeed: "40" },
    42684286: { oneway: "yes", lanes: "2", maxspeed: "60" },
    42684290: { oneway: "yes", lanes: "2" },
    42684300: { oneway: "yes", lanes: "2" },
    42685767: { lanes: "2", maxspeed: "40" },
    42685769: { oneway: "yes", lanes: "1", maxspeed: "40" },
    42685770: { oneway: "yes", lanes: "1", maxspeed: "40" },
    42685771: { oneway: "yes", lanes: "3" },
    42685772: { oneway: "yes", lanes: "2" },
    43325869: { lanes: "2", maxspeed: "50" },
    50876968: { oneway: "yes", lanes: "2" },
    50876969: { oneway: "yes", lanes: "2" },
    62299816: { oneway: "yes" },
    62299828: { oneway: "yes", lanes: "2", maxspeed: "60" },
    62299876: { oneway: "yes", lanes: "2", maxspeed: "60" },
    130351081: { lanes: "3", maxspeed: "40" },
    141722398: { oneway: "no", lanes: "2" },
    141722404: { oneway: "yes", lanes: "1" },
    143144329: { oneway: "no", lanes: "2", maxspeed: "50", access: "yes" },
    143144331: { oneway: "no", lanes: "2", maxspeed: "50" },
    143174182: { oneway: "no", lanes: "2", maxspeed: "50", access: "yes" },
    143176248: { oneway: "no", lanes: "2", maxspeed: "50", access: "yes" },
    143668952: { lanes: "3", maxspeed: "40" },
    143668953: { oneway: "yes", lanes: "1", maxspeed: "40" },
    143668954: { oneway: "yes", lanes: "1", maxspeed: "40" },
    143668956: { oneway: "yes", lanes: "1", maxspeed: "40" },
    143668957: { oneway: "yes", lanes: "1", maxspeed: "40" },
    143668958: { oneway: "yes", lanes: "1" },
    143668960: { oneway: "yes", lanes: "1" },
    143668963: { oneway: "yes", lanes: "1" },
    144850507: { oneway: "yes", lanes: "1" },
    144850509: { oneway: "yes", lanes: "1" },
    144850510: { oneway: "yes", lanes: "1" },
    144850511: { oneway: "yes", lanes: "1" },
    144850512: { oneway: "yes", lanes: "1" },
    144850513: { oneway: "yes", lanes: "1" },
    147349540: { lanes: "2" },
    147498101: { lanes: "2" },
    154388529: { lanes: "2" },
    "154388529-1": {},
    176087115: { lanes: "5", maxspeed: "60" },
    176087116: { oneway: "no", lanes: "3", maxspeed: "50" },
    176087117: { oneway: "no", lanes: "4", maxspeed: "60" },
    182463031: { lanes: "2", maxspeed: "40" },
    182704476: { oneway: "yes", maxspeed: "60" },
    182704478: { oneway: "yes", lanes: "2", maxspeed: "50" },
    182704479: { lanes: "2", maxspeed: "40" },
    182751281: { oneway: "no", lanes: "2", maxspeed: "40" },
    182752070: { oneway: "yes", lanes: "2", maxspeed: "50" },
    182752073: { lanes: "2", maxspeed: "40" },
    184788096: { lanes: "2", maxspeed: "40" },
    184789522: { oneway: "yes", lanes: "2", maxspeed: "60" },
    184789525: { oneway: "yes", lanes: "3" },
    187977744: { oneway: "yes", lanes: "2", maxspeed: "60" },
    187977745: { oneway: "yes", lanes: "2", maxspeed: "50" },
    189273916: { lanes: "2", maxspeed: "30" },
    191862431: { maxspeed: "50" },
    192796147: { oneway: "yes", lanes: "2", maxspeed: "60" },
    192796148: { oneway: "yes", lanes: "2", maxspeed: "60" },
    193611890: { lanes: "2" },
    193611892: { lanes: "3", maxspeed: "60" },
    193611899: { oneway: "yes", lanes: "1", maxspeed: "50" },
    193611901: { oneway: "yes", lanes: "1", maxspeed: "50", access: "yes" },
    193611904: { lanes: "5", maxspeed: "50" },
    193611905: { oneway: "no", lanes: "2", maxspeed: "40" },
    193611906: { oneway: "yes", lanes: "1", maxspeed: "50", access: "yes" },
    193611907: { oneway: "no", lanes: "2", maxspeed: "40" },
    193616866: { lanes: "1", maxspeed: "50", junction: "roundabout" },
    193616867: { lanes: "1", maxspeed: "50", junction: "roundabout" },
    193616868: { lanes: "1", maxspeed: "50", junction: "roundabout" },
    193616871: { lanes: "1", maxspeed: "50", junction: "roundabout" },
    193816335: { lanes: "2", maxspeed: "30" },
    193816336: { oneway: "no", lanes: "2", maxspeed: "50" },
    196460005: { lanes: "5", maxspeed: "50" },
    196460008: { lanes: "3", maxspeed: "50" },
    196461233: { oneway: "yes", lanes: "2", maxspeed: "60" },
    196464736: { oneway: "yes", lanes: "3", maxspeed: "60" },
    239995958: { lanes: "2", maxspeed: "50" },
    249208053: { maxspeed: "50" },
    252551396: { oneway: "yes", lanes: "3", maxspeed: "60" },
    252551492: { oneway: "yes", lanes: "2", maxspeed: "60" },
    255726856: { lanes: "3", maxspeed: "40" },
    255726857: { lanes: "3", maxspeed: "40" },
    255726858: { lanes: "4", maxspeed: "50" },
    255726859: { lanes: "4", maxspeed: "50" },
    255730886: { oneway: "yes" },
    255730887: { oneway: "yes", lanes: "2", maxspeed: "40" },
    260974198: { oneway: "no", lanes: "4", maxspeed: "50", access: "yes" },
    260974199: { oneway: "no", lanes: "2", maxspeed: "50", access: "yes" },
    284110120: { oneway: "yes", lanes: "1" },
    309238761: { lanes: "3", maxspeed: "40" },
    309843462: { lanes: "2", maxspeed: "60" },
    309843464: { lanes: "3", maxspeed: "60" },
    309843467: { oneway: "no", lanes: "2", maxspeed: "50", access: "yes" },
    309843470: { oneway: "no", lanes: "3", maxspeed: "50", access: "yes" },
    309843473: { lanes: "3", maxspeed: "30" },
    309843475: { lanes: "2", maxspeed: "50" },
    309843477: { lanes: "3", maxspeed: "50" },
    309843479: { lanes: "2", maxspeed: "50" },
    309843485: { oneway: "no", lanes: "2", maxspeed: "50", access: "yes" },
    309843488: { oneway: "no", lanes: "4", maxspeed: "50", access: "yes" },
    309843493: { lanes: "4", maxspeed: "50" },
    310711663: { lanes: "2", maxspeed: "40" },
    310711665: { lanes: "2", maxspeed: "30" },
    310711666: { lanes: "2", maxspeed: "30" },
    310711667: { lanes: "2", maxspeed: "30" },
    310711669: { lanes: "2", maxspeed: "30" },
    310821552: { oneway: "no", lanes: "2", maxspeed: "50", access: "yes" },
    310821562: { oneway: "no", maxspeed: "50" },
    311052074: { lanes: "4", maxspeed: "50" },
    311052078: { lanes: "5", maxspeed: "50" },
    311052083: { lanes: "2" },
    362662959: { oneway: "yes", lanes: "2" },
    363819359: { lanes: "2", maxspeed: "50" },
    384921496: { oneway: "yes", lanes: "2", maxspeed: "60" },
    384921497: { oneway: "yes", lanes: "2", maxspeed: "60" },
    384921499: { lanes: "2", junction: "roundabout" },
    406327107: { lanes: "3", maxspeed: "40" },
    428784457: { oneway: "no", lanes: "2", maxspeed: "50", access: "yes" },
    446932866: { lanes: "2" },
    446933088: { oneway: "yes", lanes: "3", maxspeed: "60" },
    446933089: { oneway: "yes", lanes: "3", maxspeed: "60" },
    446933090: { oneway: "yes", lanes: "2", maxspeed: "60" },
    446933091: { oneway: "yes", lanes: "2", maxspeed: "60" },
    446998575: { oneway: "yes", lanes: "2", maxspeed: "60" },
    449457764: { oneway: "yes", lanes: "2" },
    466414089: { oneway: "yes", lanes: "3" },
    466414379: { oneway: "yes", lanes: "3", maxspeed: "60" },
    466414380: { oneway: "yes", lanes: "3" },
    466414682: { lanes: "5" },
    466414683: { lanes: "5", maxspeed: "60" },
    467027539: { lanes: "2", maxspeed: "40" },
    472634456: { lanes: "2" },
    473268677: { oneway: "yes", maxspeed: "60" },
    473268680: { oneway: "yes", maxspeed: "60" },
    473268684: { oneway: "yes", lanes: "2", maxspeed: "50" },
    473268687: { oneway: "yes", lanes: "3", maxspeed: "60" },
    473268690: { oneway: "yes", lanes: "2", maxspeed: "60" },
    473268693: { oneway: "yes", maxspeed: "60" },
    473268695: { oneway: "yes", lanes: "2", maxspeed: "60" },
    473268697: { oneway: "yes", lanes: "3", maxspeed: "60" },
    477897391: { oneway: "yes", lanes: "1", maxspeed: "50", access: "yes" },
    500119953: { lanes: "2" },
    503446167: { oneway: "yes", lanes: "2", maxspeed: "60" },
    588185158: { lanes: "2" },
    588185159: { lanes: "2", maxspeed: "40" },
    588185160: { lanes: "2" },
    588185161: { lanes: "3", maxspeed: "50" },
    607979204: { lanes: "2", maxspeed: "30" },
    607979205: { lanes: "2", maxspeed: "30" },
    607979206: { lanes: "2", maxspeed: "30" },
    607979207: { oneway: "yes", lanes: "2", maxspeed: "30" },
    648054406: { oneway: "no" },
    653293172: { maxspeed: "10" },
    695978241: { oneway: "yes", lanes: "2", maxspeed: "60" },
    695978242: { oneway: "yes", lanes: "2", maxspeed: "60" },
    733411317: { lanes: "4", maxspeed: "60" },
    737670546: { lanes: "2", maxspeed: "50" },
    737674941: { lanes: "5", maxspeed: "50" },
    737674942: { lanes: "5", maxspeed: "50" },
    738334662: { oneway: "yes", lanes: "2", maxspeed: "50" },
    738334663: { oneway: "yes", lanes: "2", maxspeed: "50" },
    740014898: {},
    751074984: { oneway: "yes", maxspeed: "50" },
    751074985: { oneway: "yes", lanes: "2", maxspeed: "60" },
    751074987: { lanes: "3", maxspeed: "50" },
    751074988: { lanes: "4", maxspeed: "50" },
    760444736: { oneway: "yes", maxspeed: "50", access: "yes" },
    804527386: { oneway: "yes", lanes: "2", maxspeed: "60" },
    804527387: { oneway: "yes", lanes: "3" },
    848258732: { lanes: "2", maxspeed: "50" },
    850655107: { oneway: "yes", lanes: "2", maxspeed: "60" },
    850655108: { oneway: "yes", lanes: "2", maxspeed: "60" },
    850655112: { oneway: "yes", lanes: "2", maxspeed: "60" },
    850655113: { oneway: "yes", lanes: "2", maxspeed: "60" },
    850655120: { oneway: "yes", lanes: "1" },
    861242285: { lanes: "5", maxspeed: "50" },
    861242286: { lanes: "2", maxspeed: "30" },
    864898127: { oneway: "no", lanes: "3" },
    871538111: { oneway: "yes", lanes: "2" },
    871538112: { oneway: "yes", lanes: "2", maxspeed: "60" },
    871538242: { lanes: "2" },
    871538243: { lanes: "2" },
    878420647: { lanes: "2", maxspeed: "40" },
    881218493: { lanes: "5", maxspeed: "50" },
    1021015928: { lanes: "2", maxspeed: "40" },
    1023987966: { oneway: "yes", lanes: "2", maxspeed: "40" },
    1027218341: { oneway: "no", lanes: "3", maxspeed: "50" },
    1046609785: { lanes: "5", maxspeed: "60" },
    1090387669: { lanes: "2" },
    1090387670: { lanes: "2" },
    1090387673: { lanes: "2" },
    1091685154: { oneway: "no", lanes: "2", maxspeed: "50", access: "yes" },
    1159086379: { lanes: "2", maxspeed: "40" },
    1159086381: { lanes: "2" },
    1166299231: { lanes: "3", maxspeed: "60" },
    1166299233: { lanes: "3", maxspeed: "60" },
    1166299234: { lanes: "3", maxspeed: "60" },
    1166299235: { lanes: "2", maxspeed: "60" },
    1166299236: { lanes: "4", maxspeed: "60" },
    1166299237: { lanes: "3", maxspeed: "60" },
    1166299238: { lanes: "2", maxspeed: "60" },
    1166299241: { lanes: "3", maxspeed: "60" },
    1184558152: { lanes: "2" },
    1264991141: {},
    1264991142: {},
    1282344410: { oneway: "no", lanes: "2", maxspeed: "50", access: "yes" },
    1282344411: { oneway: "no", lanes: "2", maxspeed: "50", access: "yes" },
    1282344412: { oneway: "no", lanes: "2", maxspeed: "50", access: "yes" },
    1284270962: { lanes: "2", maxspeed: "30" },
    1291118645: { oneway: "yes", lanes: "2", maxspeed: "60" },
    1291118646: { lanes: "3", maxspeed: "50" },
    1291118649: { oneway: "yes", lanes: "3", maxspeed: "60" },
    1291118650: { oneway: "yes", lanes: "4", maxspeed: "60" },
    1291118651: { oneway: "yes", lanes: "4", maxspeed: "60" },
    1291118652: { oneway: "yes", lanes: "3", maxspeed: "50" },
    1319483411: { oneway: "yes", lanes: "2", maxspeed: "60" },
    1332930339: { lanes: "2", maxspeed: "50" },
    1343335885: { oneway: "no", lanes: "2", maxspeed: "30" },
    1359965487: { lanes: "2", maxspeed: "30" },
    1380614380: { oneway: "no", lanes: "5", maxspeed: "60" },
    1381035169: { lanes: "4", maxspeed: "50" },
    1381035170: { lanes: "5", maxspeed: "50" },
    1381035171: { lanes: "5", maxspeed: "50" },
    1382744704: { lanes: "6", maxspeed: "60" },
    1391741045: { lanes: "4", maxspeed: "50" },
    1409422492: { lanes: "5", maxspeed: "60" },
    1411375957: { oneway: "yes", lanes: "4", maxspeed: "60" },
    1411375958: { oneway: "yes", lanes: "3", maxspeed: "60" },
    1415827215: { oneway: "yes", lanes: "2", maxspeed: "60" },
    1415827216: { oneway: "yes", lanes: "3", maxspeed: "60" },
    1427142111: { lanes: "4", maxspeed: "50" },
    1427142112: { lanes: "5", maxspeed: "50" },
    1441662515: { oneway: "no", lanes: "3", maxspeed: "50" },
    1442311830: { lanes: "3", maxspeed: "50" },
    1442311831: { lanes: "2", maxspeed: "50" },
    1442622798: { lanes: "2", maxspeed: "30" },
    1447142335: { lanes: "2", maxspeed: "60" },
    1451000358: { oneway: "yes", lanes: "2", maxspeed: "60" },
    1451000359: { oneway: "yes", lanes: "3", maxspeed: "60" },
    1451375463: { oneway: "no", lanes: "2", maxspeed: "50" },
    1451375464: { oneway: "no", lanes: "3", maxspeed: "50" },
    1451375465: { oneway: "no", lanes: "2", maxspeed: "50" },
    1451375466: { oneway: "no", lanes: "3", maxspeed: "50" },
    1453492655: { lanes: "2", maxspeed: "40" },
    1453492656: { lanes: "3", maxspeed: "40" },
    1453492657: { lanes: "2", maxspeed: "40" },
    1455699342: { oneway: "no", lanes: "3", maxspeed: "50" },
    1462746094: { oneway: "no", lanes: "3", maxspeed: "50", access: "yes" },
    1472123455: { lanes: "3", maxspeed: "50" },
    1473772485: { oneway: "no", lanes: "2", maxspeed: "50", access: "yes" },
    1473772486: { oneway: "no", lanes: "3", maxspeed: "50", access: "yes" },
    1499171519: { maxspeed: "10" },
    1499171524: {},
    1499171529: { maxspeed: "10" },
    1506932194: { oneway: "yes", lanes: "2", maxspeed: "60" },
    1506932195: { oneway: "yes", lanes: "3", maxspeed: "60" },
    1534120354: { lanes: "4", maxspeed: "60" },
  };
  const GM = new CampusThree.MeshStandardMaterial({
      vertexColors: true, roughness: .32, metalness: .17,
    }),
    em = new Ss({ vertexColors: true, shininess: 33, specular: "#474b4e" }),
    Wo = "#242c31",
    nm = "#aab9b6",
    VM = "#fff4d3";

  // Body sections are clockwise as seen from below. Front is +Z. Keep the
  // outward winding on both sides so back-face culling never opens the car.
  function carSection(width, front, rear, y, radius) {
    const x = width / 2;
    return [
      [-x+radius,y,front],[x-radius,y,front],[x,y,front-radius],
      [x,y,rear+radius],[x-radius,y,rear],[-x+radius,y,rear],
      [-x,y,rear+radius],[-x,y,front-radius],
    ];
  }
  function carBand(parts, lower, upper, paint) {
    for (let i = 0; i < lower.length; i++) {
      const j = (i + 1) % lower.length;
      bn(parts,lower[i],lower[j],upper[j],upper[i],paint);
    }
  }
  function carTop(parts, ring, paint) {
    bn(parts,ring[7],ring[2],ring[3],ring[6],paint);
    bn(parts,ring[0],ring[1],ring[2],ring[7],paint);
    bn(parts,ring[6],ring[3],ring[4],ring[5],paint);
  }
  function carPanel(parts,x,y,z,width,height,color,side=false) {
    const right=side?0:Math.sign(z)*width/2;
    const forward=side?-Math.sign(x)*width/2:0;
    const hi=y+height/2, lo=y-height/2;
    bn(parts,[x-right,lo,z-forward],[x+right,lo,z+forward],
      [x+right,hi,z+forward],[x-right,hi,z-forward],color);
  }
  function WM(parts, halfWidth, front, rear, belt) {
    const width = halfWidth * 2;
    const lower = carSection(width*.93, front-.072, rear+.072, .26, .214);
    const bumper = carSection(width, front, rear, .397, .184);
    const shoulder = carSection(width, front-.042, rear+.02, belt-.114, .195);
    const hood = carSection(width*.958, front-.206, rear+.105, belt, .202);
    carBand(parts,lower,bumper,"#bfc3c6");
    carBand(parts,bumper,shoulder,"#efefee");
    carBand(parts,shoulder,hood,"#ffffff");
    carTop(parts,hood,"#fafafa");
  }
  function XM(body, trim, cabin) {
    const {width,rear,front,roofRear,roofFront,belt,roof} = cabin;
    const bottom = carSection(width,front,rear,belt-.004,.111);
    const top = carSection(width*.834,roofFront,roofRear,roof-.054,.099);
    const crown = carSection(width*.772,roofFront-.083,roofRear+.087,roof,.103);
    for(let i=0;i<8;i++){
      const j=(i+1)%8;
      if(i%2===1){
        bn(body,bottom[i],bottom[j],top[j],top[i],"#fefefe");
        continue;
      }
      // Shade from the darker sill to the brighter sky at the roofline.
      bn(trim,bottom[i],bottom[j],top[j],top[i],i===0?"#24383f":"#1a282f");
      const sky = new Pt(i===0?"#658092":"#425b6a");
      const colors = trim.at(-1).attributes.color;
      for(const k of [2,4,5])colors.setXYZ(k,sky.r,sky.g,sky.b);
    }
    carBand(body,top,crown,"#ffffff");
    carTop(body,crown,"#ffffff");
    for(const side of [-1,1]){
      const pillarZ = (front+rear)/2+.045;
      const lo = side*(width/2+.008), hi=side*(width*.417+.008);
      const corners=[[lo,belt,pillarZ+.045],[lo,belt,pillarZ-.045],
        [hi,roof-.05,pillarZ-.045],[hi,roof-.05,pillarZ+.045]];
      if(side<0)corners.reverse();
      bn(trim,...corners,"#18232b");
      carPanel(trim,lo,belt+.013,pillarZ-.045,front-rear-.27,.041,"#8c969a",true);
      de(trim,lo+side*.074,belt+.122,front-.15,.166,.047,.079,Wo);
      de(trim,lo+side*.154,belt+.168,front-.14,.167,.102,.134,Wo);
      carPanel(trim,lo+side*.154,belt+.168,front-.212,.139,.075,"#81a0b1");
    }
  }
  var Xo = [
    { name: "sedan", length: 4.55, width: 1.82, roof: 1.48, wheelbase: 2.65 },
    {
      name: "hatchback",
      length: 3.92,
      width: 1.76,
      roof: 1.48,
      wheelbase: 2.49,
    },
    {
      name: "crossover",
      length: 4.66,
      width: 1.93,
      roof: 1.78,
      wheelbase: 2.79,
    },
    { name: "pickup", length: 5.13, width: 1.98, roof: 1.83, wheelbase: 3.12 },
  ];
  function QM(n, t) {
    let e = [],
      i = [],
      s = n.length / 2,
      o = n.width / 2,
      r = t === 2 || t === 3 ? 1.05 : 0.89;
    WM(e,o,s,-s,r);
    de(i,0,.247,0,n.width*.87,.113,n.length*.83,"#1f2428");
    de(i,0,.404,s+.004,n.width*.59,.161,.044,Wo);
    de(i,0,r-.191,s-.021,n.width*.47,.127,.046,"#1a242b");
    carPanel(i,0,r-.149,s+.01,n.width*.46,.023,nm);
    carPanel(i,0,r-.186,s+.018,.069,.066,"#bac4c5");
    de(i,0,.34,-s-.009,n.width*.81,.073,.045,Wo);
    for (const side of [-1,1]) {
      const y = side>0?.436:r-.185;
      const z = side>0?s+.034:-s-.013;
      de(i,0,y,z,.317,.149,.021,"#e5ece9");
      carPanel(i,0,y+.051,z+side*.014,.293,.023,"#587296");
    }
    // The hood and tail end at the same height as the window beltline.
    // Lens planes follow the sloping bumper instead of floating ahead of it.
    for (const side of [-1,1]) {
      const a = side*o*.48, b = side*(o-.199);
      const front = [[a,r-.238,s-.014],[b,r-.216,s-.015],[b,r-.116,s-.03],[a,r-.134,s-.03]];
      const rear = [[a,r-.23,-s-.009],[a,r-.119,-s+.008],[b,r-.103,-s+.004],[b,r-.253,-s-.01]];
      if(side<0) { front.reverse(); rear.reverse(); }
      bn(i,...front,VM);
      bn(i,...rear,"#ba2421");
      carPanel(i,side*(o-.232),r-.182,s-.009,.055,.092,"#dd963a");
      carPanel(i,side*(o-.245),r-.179,-s-.012,.087,.034,"#e7bfaa");
    }
    let a =
      t === 3
        ? {
            width: n.width * 0.94,
            rear: -0.43,
            front: 1.25,
            roofRear: -0.29,
            roofFront: 0.77,
            belt: r,
            roof: n.roof,
          }
        : t === 1
          ? {
              width: n.width * 0.94,
              rear: -1.44,
              front: 0.99,
              roofRear: -1.14,
              roofFront: 0.45,
              belt: r,
              roof: n.roof,
            }
          : t === 2
            ? {
                width: n.width * 0.94,
                rear: -1.64,
                front: 1.04,
                roofRear: -1.16,
                roofFront: 0.5,
                belt: r,
                roof: n.roof,
              }
            : {
                width: n.width * 0.94,
                rear: -1.34,
                front: 1.08,
                roofRear: -0.84,
                roofFront: 0.48,
                belt: r,
                roof: n.roof,
              };
    if ((XM(e, i, a), t === 3)) {
      de(i, 0, r + 0.021, -1.4, 1.53, 0.045, 1.5, Wo);
      for (let c of [-1, 1])
        de(e, c * (o - 0.1), r + 0.12, -1.47, 0.19, 0.3, 1.82, "#ffffff");
      de(e, 0, r + 0.12, -s + 0.1, n.width, 0.3, 0.18, "#ffffff");
    }
    if (t === 2)
      for (let c of [-1, 1])
        de(i, c * 0.6, n.roof + 0.045, -0.2, 0.07, 0.06, 1.72, Wo);
    for (const side of [-1,1]) {
      const x=side*(o+.007);
      const split=(a.front+a.rear)*.5+.045;
      for(const z of [split+.212,...(t===3?[]:[split-.648])])
        carPanel(i,x,r-.179,z,.16,.037,nm,true);
      carPanel(i,x,r/2+.13,split,.013,r-.39,"#444b50",true);
      carPanel(i,x,.335,0,n.wheelbase-.763,.072,Wo,true);
      // Dark arches follow the wheels and retain the side panel between axles.
      for (const hub of [-n.wheelbase/2,n.wheelbase/2]){
        for(let j=0;j<8;j++){
          const arch=(k,radius)=>{
            const angle=Math.PI*k/8;
            return [x,.338+radius*Math.sin(angle),hub+radius*Math.cos(angle)];
          };
          const arc=[arch(j,.244),arch(j,.386),arch(j+1,.386),arch(j+1,.244)];
          if(side>0)arc.reverse();
          bn(i,...arc,Wo);
        }
      }
    }
    return { body: rn(e), details: rn(i) };
  }
  function im(n = 180) {
    let t = new Ft();
    t.name = "Waterloo road traffic";
    let e = Xo.map((r, a) => {
        let c = QM(r, a),
          l = new we(c.body, GM, n),
          h = new we(c.details, em, n);
        return (
          (l.name = "Car paint " + r.name),
          (h.name = "Car glazing and trim " + r.name),
          l.instanceMatrix.setUsage(pn),
          h.instanceMatrix.setUsage(pn),
          (l.castShadow = h.castShadow = !0),
          (l.receiveShadow = h.receiveShadow = !0),
          (l.frustumCulled = h.frustumCulled = !1),
          (l.count = h.count = 0),
          t.add(l, h),
          { paint: l, details: h, count: 0, occupants: [], tintChanged: false }
        );
      }),
      i = [],
      tire = new ie(.335,.335,.185,12);
    tire.rotateZ(Math.PI / 2);
    i.push(nn(tire,"#202429"));
    const hub = new ie(.062,.062,.218,8);
    hub.rotateZ(Math.PI/2);
    i.push(nn(hub,"#b5bdbf"));
    for(const side of [-1,1]){
      const point=(angle,radius)=>[side*.101,Math.cos(angle)*radius,Math.sin(angle)*radius];
      const section=(inner,outer,a,b,shade)=>{
        const q=[point(a,inner),point(a,outer),point(b,outer),point(b,inner)];
        if(side<0)q.reverse();
        bn(i,...q,shade);
      };
      for(let j=0;j<12;j++)section(.176,.207,j*Math.PI/6,(j+1)*Math.PI/6,"#aab4b9");
      for(let j=0;j<5;j++){
        const angle=j*Math.PI*2/5;
        section(.046,.184,angle-.169,angle+.169,"#c3cacc");
      }
    }
    const wheels = new we(rn(i), em, n * 4);
    wheels.name = "Rolling car wheels";
    wheels.count = 0;
    wheels.frustumCulled = false;
    wheels.receiveShadow = true;
    wheels.instanceMatrix.setUsage(pn);
    const distant = new ie(.335,.335,.18,8);
    distant.rotateZ(Math.PI/2);
    const farWheels = new we(nn(distant,"#24272a"),em,n*4);
    farWheels.name = "Distant tires";
    farWheels.count = 0;
    farWheels.frustumCulled = false;
    farWheels.instanceMatrix.setUsage(pn);
    const shadows = contactShadows("Vehicle contact shadows", n, .58);
    t.add(wheels,farWheels,shadows);
    return { group: t, batches: e, wheels, farWheels, shadows };
  }
  // Traffic and pedestrians use pools sized for the busiest camera angle.
  // Submit the visible prefix only, and keep unmodified colours on the GPU.
  function uploadActorInstances(mesh, count, tintChanged = false) {
    mesh.count = count;
    if (!count) return;
    const matrices = mesh.instanceMatrix;
    matrices.clearUpdateRanges();
    matrices.addUpdateRange(0, count * 16);
    matrices.needsUpdate = true;
    if (tintChanged && mesh.instanceColor) {
      const colours = mesh.instanceColor;
      colours.clearUpdateRanges();
      colours.addUpdateRange(0, count * 3);
      colours.needsUpdate = true;
    }
  }
  var cs = 2.85,
    yi = 5.5,
    qM = 36;
  function Nu(n, t, e) {
    let i = !1;
    for (let s = 0, o = e.length - 1; s < e.length; o = s++) {
      let r = e[s],
        a = e[o];
      r[1] > t != a[1] > t &&
        n < ((a[0] - r[0]) * (t - r[1])) / (a[1] - r[1]) + r[0] &&
        (i = !i);
    }
    return i;
  }
  function Fu(n) {
    return n.reduce(
      (t, e) => [
        Math.min(t[0], e[0]),
        Math.min(t[1], e[1]),
        Math.max(t[2], e[0]),
        Math.max(t[3], e[1]),
      ],
      [1 / 0, 1 / 0, -1 / 0, -1 / 0],
    );
  }
  function YM(n, t, e) {
    let i = e.a,
      s = e.b,
      o = s[0] - i[0],
      r = s[1] - i[1],
      a = St.clamp(
        ((n - i[0]) * o + (t - i[1]) * r) / (o * o + r * r || 1),
        0,
        1,
      );
    return Math.hypot(n - i[0] - o * a, t - i[1] - r * a);
  }
  function Ou(n, t = 24) {
    let e = new Map();
    for (let i of n) {
      let [s, o, r, a] = i.bounds;
      for (let c = Math.floor(s / t); c <= Math.floor(r / t); c++)
        for (let l = Math.floor(o / t); l <= Math.floor(a / t); l++) {
          let h = c + "," + l;
          (e.has(h) || e.set(h, []), e.get(h).push(i));
        }
    }
    return (i, s) => e.get(Math.floor(i / t) + "," + Math.floor(s / t)) || [];
  }
  function JM(n, t) {
    let e = t.x - n.x,
      i = t.z - n.z;
    for (let s of [
      [n.dx, n.dz],
      [n.nx, n.nz],
      [t.dx, t.dz],
      [t.nx, t.nz],
    ]) {
      let o = Math.abs(e * s[0] + i * s[1]),
        r =
          (Math.abs(n.dx * s[0] + n.dz * s[1]) * cs) / 2 +
          (Math.abs(n.nx * s[0] + n.nz * s[1]) * yi) / 2,
        a =
          (Math.abs(t.dx * s[0] + t.dz * s[1]) * cs) / 2 +
          (Math.abs(t.nx * s[0] + t.nz * s[1]) * yi) / 2;
      if (o >= r + a - 0.03) return !1;
    }
    return !0;
  }
  function ZM(n, t) {
    let e = (t.a[0] - n.x) * n.dx + (t.a[1] - n.z) * n.dz,
      i = (t.a[0] - n.x) * n.nx + (t.a[1] - n.z) * n.nz,
      s = (t.b[0] - n.x) * n.dx + (t.b[1] - n.z) * n.dz,
      o = (t.b[0] - n.x) * n.nx + (t.b[1] - n.z) * n.nz,
      r = cs / 2 + t.width / 2 + 0.22,
      a = yi / 2 + t.width / 2 + 0.22,
      c = 0,
      l = 1;
    for (let [h, u, d] of [
      [e, s - e, r],
      [i, o - i, a],
    ]) {
      if (Math.abs(u) < 1e-4) {
        if (Math.abs(h) <= d) continue;
        return !1;
      }
      let f = (-d - h) / u,
        g = (d - h) / u;
      if (
        ((c = Math.max(c, Math.min(f, g))),
        (l = Math.min(l, Math.max(f, g))),
        c > l)
      )
        return !1;
    }
    return !0;
  }
  function sm(n, t, e) {
    let i = ["E7", "CMH"].map((S) =>
      n.buildings.find((R) => R.id === n.landmarks[S]),
    );
    i.push(
      n.buildings.find((S) => !S.part && (S.short === "DC" || S.ref === "DC")),
    );
    let s = i.filter(Boolean).map((S) => {
        let R = Fu(S.ring);
        return {
          code: S.short || S.ref,
          x: (R[0] + R[2]) / 2,
          z: (R[1] + R[3]) / 2,
        };
      }),
      o = (n.areas || [])
        .filter((S) => S.type === "parking")
        .map((S) => ({ ...S, bounds: Fu(S.ring) })),
      r = [],
      a = [];
    for (let S of n.paths) {
      if (S.type === "water" || S.type === "railway") continue;
      let R = S.service === "parking_aisle";
      for (let _ = 1; _ < S.points.length; _++) {
        let M = S.points[_ - 1],
          E = S.points[_],
          T = S.width || 3,
          C = {
            a: M,
            b: E,
            width: T,
            aisle: R,
            pathId: S.id,
            bounds: [
              Math.min(M[0], E[0]) - T / 2 - 1,
              Math.min(M[1], E[1]) - T / 2 - 1,
              Math.max(M[0], E[0]) + T / 2 + 1,
              Math.max(M[1], E[1]) + T / 2 + 1,
            ],
          };
        (r.push(C), R && a.push(C));
      }
    }
    let c = Ou(o),
      l = Ou(
        (n.areas || [])
          .filter((S) => S.activeConstruction)
          .map((S) => ({ ...S, bounds: Fu(S.ring) })),
      ),
      h = Ou(r),
      u = s.map(() => []),
      d = [],
      f = new Map();
    function g(S, R, _) {
      return Nu(S, R, _.ring) && !(_.holes || []).some((M) => Nu(S, R, M));
    }
    function A(S, R, _) {
      return !g(S, R, _) ||
        t.blocked(S, R, 0.3) ||
        t.isWater(S, R) ||
        t.inTransitCorridor?.(S, R) ||
        l(S, R).some((M) => Nu(S, R, M.ring))
        ? !1
        : !h(S, R).some((M) => YM(S, R, M) < M.width / 2 + 0.22);
    }
    function m(S) {
      let R = Math.floor(S.x / 12),
        _ = Math.floor(S.z / 12);
      for (let M = R - 1; M <= R + 1; M++)
        for (let E = _ - 1; E <= _ + 1; E++)
          if ((f.get(M + "," + E) || []).some((T) => JM(S, T))) return !0;
      return !1;
    }
    function p(S) {
      let R = Math.floor(S.x / 12) + "," + Math.floor(S.z / 12);
      (f.has(R) || f.set(R, []), f.get(R).push(S));
    }
    for (let S of a) {
      let R = S.b[0] - S.a[0],
        _ = S.b[1] - S.a[1],
        M = Math.hypot(R, _);
      if (M < 8) continue;
      let E = R / M,
        T = _ / M,
        C = -T,
        P = E,
        I = S.width / 2 + yi / 2 + 0.55;
      for (let D = 4.8; D < M - 4.8; D += cs)
        for (let L of [-1, 1]) {
          let z = S.a[0] + E * D + C * L * I,
            N = S.a[1] + T * D + P * L * I,
            Z = -1,
            Y = 1 / 0;
          for (let K = 0; K < s.length; K++) {
            let G = Math.hypot(z - s[K].x, N - s[K].z);
            G < Y && ((Y = G), (Z = K));
          }
          if (Y > 275) continue;
          let nt = c(z, N).find((K) => g(z, N, K));
          if (!nt) continue;
          let rt = {
              x: z,
              z: N,
              dx: E,
              dz: T,
              nx: C * L,
              nz: P * L,
              lotId: nt.id,
              landmark: s[Z].code,
              score: Y + e() * 30,
            },
            st = [];
          for (let K of [-1, 1])
            for (let G of [-1, 1])
              st.push([
                z + (E * K * cs) / 2 + (C * L * G * yi) / 2,
                N + (T * K * cs) / 2 + (P * L * G * yi) / 2,
              ]);
          !A(z, N, nt) ||
            !st.every((K) => A(...K, nt)) ||
            m(rt) ||
            [...new Set(st.flatMap((K) => h(...K)))].some((K) => ZM(rt, K)) ||
            (p(rt), u[Z].push(rt));
        }
    }
    let y = new Map();
    for (let S of u) {
      S.sort((_, M) => _.score - M.score);
      let R = 0;
      for (let _ of S) {
        if (R >= qM) break;
        (y.get(_.lotId) || 0) >= 20 ||
          e() < 0.27 ||
          (d.push(_), R++, y.set(_.lotId, (y.get(_.lotId) || 0) + 1));
      }
    }
    const plazaCars=t.plaza?.cars || [];
    // Replace the old sparse car sample in the shops' lots. Other campus
    // parking and the road network use the original sampler.
    if (plazaCars.length) d=d.filter(q=>![194640137,39606000,267330447,267330457,267330463,1285232019].includes(q.lotId));
    let x = [];
    function v(S, R) {
      let _ = R[0] - S[0],
        M = R[1] - S[1],
        E = Math.hypot(_, M),
        T = (-M / E) * 0.035,
        C = (_ / E) * 0.035,
        P = Math.ceil(E);
      for (let I = 0; I < P; I++) {
        let D = I / P,
          L = (I + 1) / P,
          z = S[0] + _ * D,
          N = S[1] + M * D,
          Z = S[0] + _ * L,
          Y = S[1] + M * L,
          nt = t.groundHeight(z, N) + 0.055,
          rt = t.groundHeight(Z, Y) + 0.055;
        bn(
          x,
          [z - T, nt, N - C],
          [z + T, nt, N + C],
          [Z + T, rt, Y + C],
          [Z - T, rt, Y - C],
          "#f1edce",
        );
      }
    }
    for (let S of d)
      for (let R of [-1, 1]) {
        let _ = S.x + (S.dx * R * cs) / 2,
          M = S.z + (S.dz * R * cs) / 2;
        v(
          [_ - (S.nx * yi) / 2, M - (S.nz * yi) / 2],
          [_ + (S.nx * yi) / 2, M + (S.nz * yi) / 2],
        );
      }
    let w = new zt({ vertexColors: !0, side: te, depthWrite: !1 }),
      b = x.length ? new Nt(rn(x), w) : new Ft();
    return (
      (b.name = "Marked parking bays near engineering and residences"),
      (b.receiveShadow = !0),
      { stalls: d.concat(plazaCars), markings: b }
    );
  }
  var KM = new Set([
      "secondary",
      "tertiary",
      "residential",
      "unclassified",
      "secondary_link",
      "tertiary_link",
    ]),
    Rl = [
      "#dce2e4",
      "#a93132",
      "#286692",
      "#f4f3ed",
      "#435675",
      "#bcc4cd",
      "#7b838a",
      "#455961",
      "#525861",
      "#2e3037",
    ];
  function om(n) {
    let t = n >>> 0;
    return () => (
      (t = (Math.imul(t, 1664525) + 1013904223) >>> 0),
      t / 4294967296
    );
  }
  function jM(n, t) {
    return Math.round(n * 10) + "," + Math.round(t * 10);
  }
  function rm(n, t) {
    let e = St.clamp(
      ((n.x - t.a.x) * t.dx + (n.z - t.a.z) * t.dz) / t.length,
      0,
      1,
    );
    return {
      s: e * t.length,
      distance: Math.hypot(
        n.x - t.a.x - t.dx * e * t.length,
        n.z - t.a.z - t.dz * e * t.length,
      ),
    };
  }
  function $M(n, t) {
    let e = new Map(),
      i = [],
      s = new Set();
    function o(a, c) {
      let l = jM(a, c),
        h = e.get(l);
      return (
        h || ((h = { key: l, x: a, z: c, out: [], incoming: [] }), e.set(l, h)),
        h
      );
    }
    function r(a, c, l, h) {
      let u = a.key + ">" + c.key;
      if (s.has(u)) return;
      s.add(u);
      let d = Math.hypot(c.x - a.x, c.z - a.z);
      if (d < 0.45) return;
      let f = (c.x - a.x) / d,
        g = (c.z - a.z) / d,
        A =
          l.type === "secondary"
            ? 10
            : l.type === "tertiary"
              ? 8.5
              : l.name === "Ring Road"
                ? 6.7
                : l.type === "residential"
                  ? 6.2
                  : 7.2,
        m = h ? Math.min(0.65, l.width * 0.07) : Math.min(2.3, l.width * 0.24),
        p = [],
        y = {
          id: i.length,
          a,
          b: c,
          length: d,
          dx: f,
          dz: g,
          name: l.name || "",
          roadId: l.id,
          width: l.width,
          oneway: h,
          lane: m,
          speed: A,
          events: p,
        };
      for (let x of t) {
        if (
          x.type !== "road" ||
          Math.abs(f * x.roadDir[0] + g * x.roadDir[1]) < 0.68
        )
          continue;
        let w = rm(x, y);
        w.distance < Math.max(7, x.roadWidth * 0.48) &&
          p.push({ crossing: x, s: w.s });
      }
      (i.push(y), a.out.push(y), c.incoming.push(y));
    }
    for (let a of n.paths) {
      if (!KM.has(a.type) || a.width < 5 || a.points.length < 2) continue;
      let c = tm[a.id] || {};
      if (["no", "private"].includes(c.access)) continue;
      let l = String(c.oneway || "").toLowerCase(),
        h =
          l === "yes" ||
          l === "true" ||
          l === "1" ||
          l === "-1" ||
          c.junction === "roundabout";
      for (let u = 1; u < a.points.length; u++) {
        let d = o(...a.points[u - 1]),
          f = o(...a.points[u]);
        (l !== "-1" && r(d, f, a, h), (!h || l === "-1") && r(f, d, a, h));
      }
    }
    for (let a of e.values())
      a.junction =
        new Set([
          ...a.out.map((c) => c.b.key),
          ...a.incoming.map((c) => c.a.key),
        ]).size >= 3;
    return { nodes: e, edges: i };
  }
  function am(n, t, e) {
    let i = e?.crossings || [],
      s = $M(n, i),
      o = om(191901),
      r = 150,
      a = im(r + 108 + (t.plaza?.cars.length || 0)),
      c = [],
      l = om(20240391),
      h = sm(n, t, l);
    a.group.add(h.markings);
    let u = h.stalls.map((G, q) => {
        let J = Math.floor(l() * Xo.length);
        return {
          ...G,
          id: "parked-" + q,
          type: J,
          style: Xo[J],
          paint: new Pt(Rl[Math.floor(l() * Rl.length)]),
          y: t.groundHeight(G.x, G.z) + 0.065,
          yaw: Math.atan2(-G.nx, -G.nz),
          speed: 0,
          distance: l() * 30,
          fixed: !0,
        };
      }),
      d = s.edges.filter(
        (G) => G.length > 18 && G.b.out.some((q) => q.b !== G.a),
      ),
      f = d.map(
        (G) =>
          G.length *
          (/Ring Road|Seagram|University Avenue|Columbia|Phillip/.test(G.name)
            ? 2.2
            : 1),
      ),
      g = f.reduce((G, q) => G + q, 0),
      A = { x: 140, z: 196 },
      m = 0,
      p = 0,
      y = 0;
    function x(G) {
      let q = G.b.out.filter((k) => k.b !== G.a);
      if (!q.length) return null;
      let J = q[0],
        B = -1 / 0;
      for (let k of q) {
        let X = G.dx * k.dx + G.dz * k.dz,
          H = k.name && k.name === G.name ? 1.8 : 0,
          et = X * 2.3 + H + o() * 0.75;
        et > B && ((B = et), (J = k));
      }
      return J;
    }
    function v(G) {
      let q = G.route.reduce((J, B) => J + B.length, 0) - G.s;
      for (let J = 0; q < 140 && J < 100; J++) {
        let B = x(G.route.at(-1));
        if (!B) break;
        (G.route.push(B), (q += B.length));
      }
    }
    function w() {
      let G = o() * g;
      for (let q = 0; q < d.length; q++) if (((G -= f[q]), G <= 0)) return d[q];
      return d.at(-1);
    }
    function b(G, q, J) {
      return !c.some(
        (B) => B !== J && B.route[0] === G && Math.abs(B.s - q) < 12,
      );
    }
    function S(G, q) {
      let J = Math.floor(o() * Xo.length),
        B = Xo[J],
        k = {
          id: c.length,
          type: J,
          style: B,
          paint: new Pt(Rl[Math.floor(o() * Rl.length)]),
          route: [G],
          s: q,
          speed: 0,
          cruise: 0.78 + o() * 0.28,
          distance: o() * 50,
          x: 0,
          y: 0,
          z: 0,
          yaw: Math.atan2(G.dx, G.dz),
          waitReason: "",
          waiting: !1,
          parked: !1,
          seed: o(),
        };
      return (v(k), c.push(k), k);
    }
    for (let G of i.filter(
      (q) => q.type === "road" && q.id !== "transit-plaza",
    ))
      for (let q of [-1, 1])
        for (let J = 0; J < 3; J++) {
          let B = G.x + G.roadDir[0] * q * (38 + J * 23),
            k = G.z + G.roadDir[1] * q * (38 + J * 23),
            X = null,
            H = 1 / 0;
          for (let et of d) {
            if ((et.dx * G.roadDir[0] + et.dz * G.roadDir[1]) * q > -0.5)
              continue;
            let at = rm({ x: B, z: k }, et),
              dt = at.distance;
            dt < H && b(et, at.s) && ((H = dt), (X = { edge: et, s: at.s }));
          }
          X && H < 18 && S(X.edge, X.s);
        }
    for (let G = 0; c.length < r && G < r * 30; G++) {
      let q = w();
      if (!q) break;
      let J = 5 + o() * Math.max(0, q.length - 10);
      b(q, J) && S(q, J);
    }
    function R() {
      let G = new Map();
      for (let q of c) {
        if (q.parked) continue;
        let J = q.route[0].id;
        (G.has(J) || G.set(J, []), G.get(J).push(q));
      }
      for (let q of G.values()) q.sort((J, B) => J.s - B.s);
      return G;
    }
    function _(G, q) {
      let J = G.style.length / 2,
        B = -G.s,
        k = 130,
        X = "";
      for (let at of G.route) {
        for (let dt of q.get(at.id) || []) {
          if (dt === G) continue;
          let gt = B + dt.s;
          if (gt <= 0.01) continue;
          let wt = gt - J - dt.style.length / 2 - 2.4;
          wt < k && ((k = Math.max(0, wt)), (X = "traffic"));
        }
        for (let dt of at.events) {
          if (!dt.crossing.active) continue;
          let wt = B + dt.s - (dt.crossing.setback || 13) - 3 - J;
          wt < -0.2 || (wt < k && ((k = Math.max(0, wt)), (X = "crossing")));
        }
        if (((B += at.length), B > Math.min(130, k + 25))) break;
      }
      let H = G.route[0],
        et = H.length - G.s;
      if (et < 22 && H.b.junction) {
        let at = G.id,
          dt = !1;
        for (let gt of H.b.incoming)
          if (gt !== H && !(gt.dx * H.dx + gt.dz * H.dz < -0.8))
            for (let wt of q.get(gt.id) || []) {
              if (wt === G || wt.route[0].b !== H.b) continue;
              let vt = gt.length - wt.s;
              vt < 15 && vt >= 0 && (at = Math.min(at, wt.id));
            }
        for (let gt of H.b.out)
          if (gt.b !== H.a)
            for (let wt of q.get(gt.id) || [])
              wt !== G && wt.s < 8 && (dt = !0);
        if ((at !== G.id || dt) && et > 3) {
          let gt = Math.max(0, et - 4 - J);
          gt < k && ((k = gt), (X = "junction"));
        }
      }
      if (G.route.length === 1 && H.b.out.every((at) => at.b === H.a)) {
        let at = Math.max(0, et - J - 1);
        at < k && ((k = at), (X = "road end"));
      }
      return { limit: k, reason: X };
    }
    function M(G, q = 0) {
      let J = G.s + q,
        B = 0;
      for (; B < G.route.length - 1 && J > G.route[B].length;)
        ((J -= G.route[B].length), B++);
      let k = G.route[B],
        X = St.clamp(J / k.length, 0, 1);
      return {
        x: k.a.x + (k.b.x - k.a.x) * X,
        z: k.a.z + (k.b.z - k.a.z) * X,
        edge: k,
      };
    }
    function E(G) {
      let q = M(G),
        J = M(G, 2.5),
        B = G.previous,
        k = J.x - q.x,
        X = J.z - q.z;
      G.s < 2.5 &&
        B &&
        ((k = q.edge.dx * (G.s + 2.5) + B.dx * (2.5 - G.s)),
        (X = q.edge.dz * (G.s + 2.5) + B.dz * (2.5 - G.s)));
      let H = Math.hypot(k, X) || 1;
      ((k /= H),
        (X /= H),
        (G.x = q.x - X * q.edge.lane),
        (G.z = q.z + k * q.edge.lane),
        (G.y = t.groundHeight(G.x, G.z) + 0.065),
        (G.targetYaw = Math.atan2(k, X)));
    }
    function T(G) {
      for (let q = 0; q < 100; q++) {
        let J = w(),
          B = 5 + o() * Math.max(0, J.length - 10);
        if (!(Math.hypot(J.a.x - A.x, J.a.z - A.z) < 430) && b(J, B, G)) {
          ((G.route = [J]),
            (G.s = B),
            (G.speed = 0),
            (G.parked = !1),
            (G.previous = null),
            v(G));
          return;
        }
      }
      G.parked = !0;
    }
    function C(G) {
      let q = R();
      for (let J of c) {
        if (J.parked) {
          Math.hypot(J.x - A.x, J.z - A.z) > 440 && T(J);
          continue;
        }
        let B = J.route[0],
          k = _(J, q),
          X = Math.min(B.speed * J.cruise, Math.sqrt(2 * 3.4 * k.limit)),
          H = X < J.speed ? 6.5 : 1.9;
        J.speed = St.clamp(X, Math.max(0, J.speed - H * G), J.speed + H * G);
        let et = Math.min(J.speed * G, k.limit);
        for (
          J.s += et,
            J.distance += et,
            J.waitReason = k.reason,
            J.waiting = J.speed < 0.45 && !!k.reason,
            et < J.speed * G - 1e-5 && (J.speed = G > 0 ? et / G : 0);
          J.s >= J.route[0].length;
        ) {
          let dt = J.route.shift();
          if (((J.s -= dt.length), (J.previous = dt), !J.route.length)) {
            ((J.route = [dt]), (J.s = dt.length - 0.05), (J.parked = !0));
            break;
          }
          v(J);
        }
        (k.reason === "road end" &&
          J.speed < 0.1 &&
          Math.hypot(J.x - A.x, J.z - A.z) > 430 &&
          T(J),
          E(J));
        let at = Math.atan2(
          Math.sin(J.targetYaw - J.yaw),
          Math.cos(J.targetYaw - J.yaw),
        );
        J.yaw += at * (1 - Math.exp(-G * 14));
      }
    }
    let P = new pe(),
      I = new $t(),
      D = new O(),
      L = new O(1, 1, 1),
      z = new $t(),
      N = new $t(),
      Z = new $t(),
      Y = new O(),
      nt = new O(0, 1, 0),
      rt = new O(1, 0, 0),
      st = [...c, ...u];
    const carSlope = new dn(), shadeSize = new O(), steer = new $t(), turned = new $t();
    function lt() {
      for (const batch of a.batches) {
        batch.count = 0;
        batch.tintChanged = false;
      }
      let G = 0, farCount = 0;
      ((m = 0), (p = 0), (y = 0));
      for (let q of st) {
        if (q.waiting) y++;
        const distanceSq = (q.x-A.x)**2+(q.z-A.z)**2;
        if (q.parked || distanceSq > (q.plaza ? 220*220 : 500*500)) continue;
        const J = a.batches[q.type], B = J.count++;
        if (J.occupants[B] !== q) {
          J.occupants[B] = q;
          J.paint.setColorAt(B, q.paint);
          J.tintChanged = true;
        }
        const nearby = distanceSq < 85*85;
        // Retain the exact road pitch near the observer. At longer range
        // only resample after a metre of travel or a turn.
        if (q.roadPitch === undefined || (!q.fixed && (nearby ||
          (q.x-q.gradeX)**2 + (q.z-q.gradeZ)**2 > 1 || Math.abs(q.yaw-q.gradeYaw) > .08))) {
          const k = q.fixed
            ? { x: q.x + Math.sin(q.yaw) * 2, z: q.z + Math.cos(q.yaw) * 2 }
            : M(q, 2);
          const rear = t.groundHeight(q.x - Math.sin(q.yaw) * 1.7, q.z - Math.cos(q.yaw) * 1.7);
          q.roadPitch = St.clamp(Math.atan2(t.groundHeight(k.x, k.z) - rear, 3.7), -.15, .15);
          q.gradeX = q.x;
          q.gradeZ = q.z;
          q.gradeYaw = q.yaw;
        }
        let roll = 0;
        if (nearby) {
          const sx = .83*Math.cos(q.yaw), sz = -.83*Math.sin(q.yaw);
          roll = St.clamp(Math.atan2(t.groundHeight(q.x+sx,q.z+sz) -
            t.groundHeight(q.x-sx,q.z-sz),1.66),-.12,.12);
        }
        (I.setFromEuler(carSlope.set(-q.roadPitch,q.yaw,roll,"YXZ")),
          D.set(q.x, q.y-.032, q.z),
          P.compose(D, I, L),
          J.paint.setMatrixAt(B, P),
          J.details.setMatrixAt(B, P),
          q.fixed ? p++ : m++,
          z.copy(I),
          Y.copy(D),
          Z.setFromAxisAngle(rt, q.distance / 0.335),
          N.copy(z).multiply(Z));
        const yawError = q.fixed ? 0 : q.targetYaw - q.yaw;
        steer.setFromAxisAngle(nt,St.clamp(Math.sin(yawError)*.91,-.39,.39));
        turned.copy(z).multiply(steer).multiply(Z);
        shadeSize.set(q.style.width*1.52,1,q.style.length*1.42);
        a.shadows.setMatrixAt((G+farCount)/4, P.compose(Y,I,shadeSize));
        for (let at of [-1, 1])
          for (let dt of [-1, 1])
            (D.set(
              at * (q.style.width / 2 - 0.035),
              0.34,
              (dt * q.style.wheelbase) / 2,
            )
              .applyQuaternion(z)
              .add(Y),
              P.compose(D, dt>0?turned:N, L),
              nearby ? a.wheels.setMatrixAt(G++, P) : a.farWheels.setMatrixAt(farCount++,P));
      }
      for (const batch of a.batches) {
        uploadActorInstances(batch.paint, batch.count, batch.tintChanged);
        uploadActorInstances(batch.details, batch.count);
      }
      uploadActorInstances(a.farWheels, farCount);
      uploadActorInstances(a.shadows, (G+farCount)/4);
      uploadActorInstances(a.wheels, G);
    }
    for (let G of c) E(G);
    function K(G, q) {
      q && ((A.x = q.x), (A.z = q.z));
      let J = Math.min(Math.max(G, 0), 0.25);
      for (; J > 0;) {
        let B = Math.min(J, 0.05);
        (C(B), (J -= B));
      }
      lt();
    }
    return (
      K(0, A),
      {
        group: a.group,
        update: K,
        cars: c,
        parkedCars: u,
        graph: s,
        stats() {
          return {
            cars: c.length,
            visible: m,
            parked: u.length,
            visibleParked: p,
            waiting: y,
          };
        },
      }
    );
  }
  var ls = {
    origin: { lat: 43.4715, lon: -80.544 },
    route: "301 ION",
    lines: [
      {
        direction: "northbound",
        destination: "Conestoga",
        routeId: "301",
        osmRouteId: 11494375,
        osmWayIds: [1020715339, 1020715336, 39971661],
        points: [
          [896.87, 396.83],
          [865.79, 362.34],
          [833.49, 334.04],
          [810.31, 315.55],
          [751.9, 268.96],
          [747.37, 265.34],
          [740.81, 260.07],
          [732.45, 253.49],
          [721.03, 244.51],
          [626.69, 170.33],
          [509.48, 77.67],
          [501.4, 71.29],
          [498.14, 68.77],
          [495.14, 66.43],
          [486.12, 59.29],
          [483.23, 56.97],
          [481.09, 55.23],
          [469.29, 45.9],
          [446.55, 27.91],
          [370.77, -31.71],
          [348.38, -50.49],
          [328.84, -69.1],
          [303.32, -96.5],
          [283.65, -121.6],
          [269.46, -141.79],
          [256.47, -161.13],
          [229.25, -198.59],
          [215.73, -218.14],
          [201.34, -238.46],
          [197.47, -243.61],
          [194.76, -247.49],
          [178.05, -271.68],
          [168.38, -287.3],
          [161.43, -298.62],
          [156.77, -307.22],
          [147.06, -326.1],
          [132.81, -358.17],
          [122.09, -387.93],
          [91.98, -479.43],
          [89.94, -485.25],
          [86.49, -495.88],
          [84.05, -503.16],
          [79.23, -516.02],
          [67.55, -549.9],
          [34.1, -647.79],
          [-61.03, -911.35],
          [-67.41, -931.77],
          [-74.45, -959.74],
          [-80.55, -990.92],
          [-84.41, -1020.93],
          [-87.41, -1089.62],
          [-88.86, -1118.52],
          [-92.27, -1161.99],
          [-94.46, -1205.57],
          [-93.96, -1253.35],
          [-90.85, -1279.91],
        ],
        length: 2043.93,
        stops: [
          {
            id: "laurier",
            name: "Laurier\u2013Waterloo Park",
            gtfsId: "6119",
            x: 776.79,
            z: 291.86,
            distance: 160,
            trackPoint: [778.28, 290],
            platformSide: "left",
            osmPlatformId: 1022168432,
            osmStopId: 11346231685,
            osmStopPosition: [751.9, 268.96],
            gtfsPoint: [764.58, 274.35],
            platformRing: [
              [808.18, 318.13],
              [809.27, 316.81],
              [801.78, 310.13],
              [750.94, 269.9],
              [746.08, 266.47],
              [744.56, 267.82],
            ],
          },
          {
            id: "waterloo",
            name: "University of Waterloo",
            gtfsId: "6120",
            x: 229.92,
            z: -193.22,
            distance: 894.27,
            trackPoint: [232.04, -194.76],
            platformSide: "left",
            osmPlatformId: 1020715334,
            osmStopId: 1675294022,
            osmStopPosition: [215.73, -218.14],
            gtfsPoint: [218.64, -210.57],
            platformRing: [
              [208.11, -225.49],
              [212.44, -220.16],
              [250.47, -165.93],
              [253.13, -161.46],
              [251.63, -160.39],
              [206.57, -224.45],
            ],
          },
          {
            id: "research",
            name: "Research and Technology",
            gtfsId: "6121",
            x: -93.31,
            z: -1119.94,
            distance: 1883.93,
            trackPoint: [-89, -1120.28],
            platformSide: "left",
            osmPlatformId: 699821963,
            osmStopId: 11346231697,
            osmStopPosition: [-88.86, -1118.52],
            gtfsPoint: [-90.03, -1117.59],
            platformLine: [
              [-90.87, -1076.73],
              [-90.9, -1079.1],
              [-95.64, -1160.89],
              [-95.76, -1163.15],
            ],
            width: 5.23,
            widthEstimated: !0,
          },
        ],
      },
      {
        direction: "southbound",
        destination: "Fairway",
        routeId: "301",
        osmRouteId: 6885375,
        osmWayIds: [
          421340536, 1341468936, 1341468935, 1341468933, 1341468932, 1020715335,
          1020715337, 1341468930, 1341468929,
        ],
        points: [
          [-96.51, -1279.32],
          [-100.04, -1252.42],
          [-101.8, -1215],
          [-100.91, -1190.92],
          [-100.18, -1170.96],
          [-95.37, -1090.72],
          [-94.98, -1079],
          [-94.3, -1069.1],
          [-91.24, -1024.3],
          [-87.79, -997.05],
          [-72.72, -930.92],
          [-62.29, -900.56],
          [26.26, -654.84],
          [57.38, -564.12],
          [78.1, -500.42],
          [80.96, -493.26],
          [84.58, -483.09],
          [86.79, -476.45],
          [118.17, -383.76],
          [128.35, -354.59],
          [142.7, -321.48],
          [156.03, -294.62],
          [171.7, -268.89],
          [178.7, -258.48],
          [188.42, -244.04],
          [191.1, -240.23],
          [195.06, -234.98],
          [196, -233.61],
          [221.77, -196.31],
          [249.58, -156.79],
          [254.84, -149.33],
          [266.06, -134.17],
          [277.27, -118.3],
          [288.4, -103.94],
          [303.23, -86.93],
          [323.95, -65.6],
          [340.47, -50.01],
          [380.26, -17.76],
          [443.2, 31.91],
          [465.95, 50.02],
          [478.1, 59.7],
          [483.74, 64.14],
          [492.86, 71.38],
          [495.75, 73.63],
          [499.44, 76.53],
          [566.09, 128.91],
          [623.71, 174.2],
          [667.12, 209.81],
          [718.02, 251.22],
          [726.55, 258.16],
          [734.7, 264.73],
          [741.74, 270.32],
          [797.79, 315.09],
          [805.72, 321.25],
          [812.43, 326.38],
          [833.45, 343.49],
          [861.41, 367.48],
          [893.24, 401.2],
        ],
        length: 2048.65,
        stops: [
          {
            id: "research",
            name: "Research and Technology",
            gtfsId: "6003",
            x: -93.31,
            z: -1119.94,
            distance: 160,
            trackPoint: [-97.11, -1119.71],
            platformSide: "left",
            osmPlatformId: 699821963,
            osmStopId: 4211598214,
            osmStopPosition: [-95.37, -1090.72],
            gtfsPoint: [-104.93, -1115.88],
            platformLine: [
              [-90.87, -1076.73],
              [-90.9, -1079.1],
              [-95.64, -1160.89],
              [-95.76, -1163.15],
            ],
            width: 5.23,
            widthEstimated: !0,
          },
          {
            id: "waterloo",
            name: "University of Waterloo",
            gtfsId: "6004",
            x: 228.21,
            z: -191.79,
            distance: 1153.12,
            trackPoint: [226.03, -190.26],
            platformSide: "left",
            osmPlatformId: 532113393,
            osmStopId: 11346231684,
            osmStopPosition: [221.77, -196.31],
            gtfsPoint: [209.91, -204.84],
            platformRing: [
              [205.02, -223.43],
              [206.57, -224.45],
              [251.63, -160.39],
              [250.12, -159.32],
              [246.58, -163.75],
              [208.74, -217.53],
            ],
          },
          {
            id: "laurier",
            name: "Laurier\u2013Waterloo Park",
            gtfsId: "6005",
            x: 775.14,
            z: 293.47,
            distance: 1888.65,
            trackPoint: [773.42, 295.62],
            platformSide: "left",
            osmPlatformId: 696298644,
            osmStopId: 11346231686,
            osmStopPosition: [797.79, 315.09],
            gtfsPoint: [757.96, 280.78],
            platformRing: [
              [808.18, 318.13],
              [744.56, 267.82],
              [743.04, 269.17],
              [747.99, 273.56],
              [798.97, 313.79],
              [807.09, 319.47],
            ],
          },
        ],
      },
    ],
    stations: [
      {
        id: "laurier",
        name: "Laurier\u2013Waterloo Park",
        x: 775.96,
        z: 292.67,
        platforms: {
          northbound: {
            id: "laurier",
            name: "Laurier\u2013Waterloo Park",
            gtfsId: "6119",
            x: 776.79,
            z: 291.86,
            distance: 160,
            trackPoint: [778.28, 290],
            platformSide: "left",
            osmPlatformId: 1022168432,
            osmStopId: 11346231685,
            osmStopPosition: [751.9, 268.96],
            gtfsPoint: [764.58, 274.35],
            platformRing: [
              [808.18, 318.13],
              [809.27, 316.81],
              [801.78, 310.13],
              [750.94, 269.9],
              [746.08, 266.47],
              [744.56, 267.82],
            ],
          },
          southbound: {
            id: "laurier",
            name: "Laurier\u2013Waterloo Park",
            gtfsId: "6005",
            x: 775.14,
            z: 293.47,
            distance: 1888.65,
            trackPoint: [773.42, 295.62],
            platformSide: "left",
            osmPlatformId: 696298644,
            osmStopId: 11346231686,
            osmStopPosition: [797.79, 315.09],
            gtfsPoint: [757.96, 280.78],
            platformRing: [
              [808.18, 318.13],
              [744.56, 267.82],
              [743.04, 269.17],
              [747.99, 273.56],
              [798.97, 313.79],
              [807.09, 319.47],
            ],
          },
        },
      },
      {
        id: "waterloo",
        name: "University of Waterloo",
        x: 229.06,
        z: -192.5,
        platforms: {
          northbound: {
            id: "waterloo",
            name: "University of Waterloo",
            gtfsId: "6120",
            x: 229.92,
            z: -193.22,
            distance: 894.27,
            trackPoint: [232.04, -194.76],
            platformSide: "left",
            osmPlatformId: 1020715334,
            osmStopId: 1675294022,
            osmStopPosition: [215.73, -218.14],
            gtfsPoint: [218.64, -210.57],
            platformRing: [
              [208.11, -225.49],
              [212.44, -220.16],
              [250.47, -165.93],
              [253.13, -161.46],
              [251.63, -160.39],
              [206.57, -224.45],
            ],
          },
          southbound: {
            id: "waterloo",
            name: "University of Waterloo",
            gtfsId: "6004",
            x: 228.21,
            z: -191.79,
            distance: 1153.12,
            trackPoint: [226.03, -190.26],
            platformSide: "left",
            osmPlatformId: 532113393,
            osmStopId: 11346231684,
            osmStopPosition: [221.77, -196.31],
            gtfsPoint: [209.91, -204.84],
            platformRing: [
              [205.02, -223.43],
              [206.57, -224.45],
              [251.63, -160.39],
              [250.12, -159.32],
              [246.58, -163.75],
              [208.74, -217.53],
            ],
          },
        },
      },
      {
        id: "research",
        name: "Research and Technology",
        x: -93.31,
        z: -1119.94,
        platforms: {
          northbound: {
            id: "research",
            name: "Research and Technology",
            gtfsId: "6121",
            x: -93.31,
            z: -1119.94,
            distance: 1883.93,
            trackPoint: [-89, -1120.28],
            platformSide: "left",
            osmPlatformId: 699821963,
            osmStopId: 11346231697,
            osmStopPosition: [-88.86, -1118.52],
            gtfsPoint: [-90.03, -1117.59],
            platformLine: [
              [-90.87, -1076.73],
              [-90.9, -1079.1],
              [-95.64, -1160.89],
              [-95.76, -1163.15],
            ],
            width: 5.23,
            widthEstimated: !0,
          },
          southbound: {
            id: "research",
            name: "Research and Technology",
            gtfsId: "6003",
            x: -93.31,
            z: -1119.94,
            distance: 160,
            trackPoint: [-97.11, -1119.71],
            platformSide: "left",
            osmPlatformId: 699821963,
            osmStopId: 4211598214,
            osmStopPosition: [-95.37, -1090.72],
            gtfsPoint: [-104.93, -1115.88],
            platformLine: [
              [-90.87, -1076.73],
              [-90.9, -1079.1],
              [-95.64, -1160.89],
              [-95.76, -1163.15],
            ],
            width: 5.23,
            widthEstimated: !0,
          },
        },
      },
    ],
    sources: [
      {
        name: "OpenStreetMap track alignments, route relations and platforms",
        url: "https://www.openstreetmap.org/copyright",
        license: "ODbL-1.0",
        attribution: "\xA9 OpenStreetMap contributors",
        acquisitionUrl:
          "https://api.openstreetmap.org/api/0.6/map?bbox=-80.546,43.468,-80.533,43.483",
      },
      {
        name: "Grand River Transit official LRT GTFS",
        url: "https://www.grt.ca/about-grt/open-data/",
        downloadUrl:
          "https://webapps.regionofwaterloo.ca/api/grt-routes/api/staticfeeds/2",
        license: "Region of Waterloo Open Data Licence",
        licenseUrl:
          "https://www.regionofwaterloo.ca/government-and-council/transparency-and-accountability/open-data/",
        attribution:
          "Contains information provided by the Regional Municipality of Waterloo under licence",
      },
    ],
    notes: [
      "Track points follow the real mapped northbound and southbound tracks. Southbound uses the shared Waterloo Spur and the ION gauntlet branches at stations.",
      "Stop distances align the centre of the simulated train with each mapped platform. Original OSM train-front stopping points and GRT platform coordinates are retained separately.",
      "Research and Technology has a mapped platform centreline. Its rendered width is estimated from the measured gap between tracks.",
    ],
  };
  var cm = new O(0, 1, 0),
    lm = new O(1, 0, 0),
    hm = [
      "#e0ac36",
      "#749fa9",
      "#a85844",
      "#5a7e69",
      "#d4bda2",
      "#8e718c",
      "#dfd9c9",
      "#385771",
    ],
    um = ["#e5b68f", "#b67b56", "#835331", "#d39b75", "#ac7250", "#f0caab"];
  function eb(n) {
    let t = n >>> 0;
    return () => (
      (t = Math.imul(t ^ (t >>> 15), 1 | t)),
      (t ^= t + Math.imul(t ^ (t >>> 7), 61 | t)),
      ((t ^ (t >>> 14)) >>> 0) / 4294967296
    );
  }
  function nb(n, t, e, i) {
    let s = i[0] - e[0],
      o = i[1] - e[1],
      r = s * s + o * o,
      a = r ? St.clamp(((n - e[0]) * s + (t - e[1]) * o) / r, 0, 1) : 0;
    return Math.hypot(n - e[0] - s * a, t - e[1] - o * a);
  }
  function ib(n) {
    let t = 0;
    for (let e = 1; e < n.length; e++)
      t += Math.hypot(n[e][0] - n[e - 1][0], n[e][1] - n[e - 1][1]);
    return t;
  }
  function sb(n, t) {
    let e = new Map(),
      i = 32;
    function s(c, l, h) {
      let u = { a: c, b: l, radius: h };
      for (
        let d = Math.floor((Math.min(c[0], l[0]) - h) / i);
        d <= Math.floor((Math.max(c[0], l[0]) + h) / i);
        d++
      )
        for (
          let f = Math.floor((Math.min(c[1], l[1]) - h) / i);
          f <= Math.floor((Math.max(c[1], l[1]) + h) / i);
          f++
        ) {
          let g = d + "," + f;
          (e.has(g) || e.set(g, []), e.get(g).push(u));
        }
    }
    let o = new Set([
      "motorway",
      "trunk",
      "primary",
      "secondary",
      "tertiary",
      "residential",
      "unclassified",
      "service",
      "road",
    ]);
    for (let c of n.paths)
      if (o.has(c.type))
        for (let l = 1; l < c.points.length; l++)
          s(c.points[l - 1], c.points[l], (c.width || 6) / 2 + 0.7);
    for (let c of ls.lines)
      for (let l = 1; l < c.points.length; l++)
        s(c.points[l - 1], c.points[l], 6);
    function r(c, l) {
      return c < -240 ||
        c > 470 ||
        l < -440 ||
        l > 450 ||
        t.blocked(c, l, 0.4) ||
        (t.isWater(c, l) && !t.hasBridge(c, l))
        ? !1
        : !(e.get(Math.floor(c / i) + "," + Math.floor(l / i)) || []).some(
            (u) => nb(c, l, u.a, u.b) < u.radius,
          );
    }
    let a = [];
    for (let c of n.paths) {
      if (
        !["footway", "pedestrian", "path"].includes(c.type) ||
        c.id === 189317462 || // DP perimeter crosses raised rails and planting.
        c.tunnel ||
        c.points.length < 2
      )
        continue;
      let l = [],
        h = () => {
          if (l.length > 1) {
            let u = ib(l);
            u > 17 && a.push({ id: c.id, points: l, length: u });
          }
          l = [];
        };
      for (let u = 1; u < c.points.length; u++) {
        let d = c.points[u - 1],
          f = c.points[u],
          g = Math.hypot(f[0] - d[0], f[1] - d[1]),
          A = Math.max(1, Math.ceil(g / 2.5));
        for (let m = u === 1 ? 0 : 1; m <= A; m++) {
          let p = m / A,
            y = St.lerp(d[0], f[0], p),
            x = St.lerp(d[1], f[1], p);
          r(y, x) ? l.push([y, x]) : h();
        }
      }
      h();
    }
    return a;
  }
  // A shared radial mask keeps contact shadows soft when full sun shadows
  // are disabled. The unit plane is aligned to the grade by its owner.
  function contactShadows(name, capacity, opacity) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 64;
    const paint = canvas.getContext("2d");
    const gradient = paint.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, "rgba(14,19,22,1)");
    gradient.addColorStop(.42, "rgba(14,19,22,.79)");
    gradient.addColorStop(.78, "rgba(14,19,22,.27)");
    gradient.addColorStop(1, "rgba(14,19,22,0)");
    paint.fillStyle = gradient;
    paint.fillRect(0, 0, 64, 64);
    const mask = new ye(canvas);
    mask.colorSpace = ce;
    const shape = new Ie(1, 1);
    shape.rotateX(-Math.PI / 2);
    const group = new we(shape, new Ce({
      map: mask, transparent: true, depthWrite: false, opacity,
      polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
    }), capacity);
    group.name = name;
    group.count = 0;
    group.frustumCulled = false;
    group.instanceMatrix.setUsage(pn);
    return group;
  }

  // A person is assembled once as a small set of independently instanced
  // joints. Each profile row describes height, two radii and forward offset.
  function clothing(parts, rows, color = "#ffffff", sides = 8) {
    const vertices = [], faces = [];
    for (let j = 0; j < rows.length; j++) {
      const [y, width, depth, z = 0] = rows[j];
      for (let i = 0; i < sides; i++) {
        const angle = i * Math.PI * 2 / sides;
        vertices.push(width * Math.sin(angle), y, z + depth * Math.cos(angle));
        if (j > 0) {
          const a = (j - 1) * sides + i;
          const b = (j - 1) * sides + (i + 1) % sides;
          faces.push(a, b, b + sides, a, b + sides, a + sides);
        }
      }
    }
    const last = (rows.length - 1) * sides;
    for (let i = 1; i + 1 < sides; i++) {
      faces.push(0, i + 1, i, last, last + i, last + i + 1);
    }
    const shape = new qt();
    shape.setAttribute("position", new Bt(vertices, 3));
    shape.setIndex(faces);
    shape.computeVertexNormals();
    parts.push(nn(shape, color));
  }

  function ob() {
    const coat = [], face = [], hair = [], arm = [], sleeve = [], hand = [];
    const thigh = [], shin = [], shoe = [];
    clothing(coat, [
      [-.079,.215,.164], [-.03,.221,.163], [.165,.18,.13,.008],
      [.354,.202,.134,.017], [.457,.213,.112,.014], [.506,.109,.091,.024],
    ], "#ffffff", 10);
    clothing(coat, [[.445,.131,.094,-.023],[.527,.137,.104,-.025],[.543,.107,.088,-.016]], "#dbd9d6");
    de(coat, 0, .235, .154, .008, .437, .008, "#868480");
    // The pack, flap and straps move with the shoulders.
    clothing(coat, [[.013,.134,.07,-.175],[.068,.164,.097,-.187],
      [.34,.167,.093,-.182],[.439,.115,.063,-.17]], "#444f59");
    clothing(coat, [[.059,.114,.048,-.25],[.17,.123,.054,-.25],[.189,.109,.046,-.25]], "#596875");
    de(coat, 0, .172, -.304, .155, .009, .01, "#cec5ae");
    for (const sign of [-1,1]) {
      const x = sign * .126;
      Jn(coat, [x,.114,.111], [x,.376,.136], .016, "#4a4b49");
      Jn(coat, [x,.376,.136], [x,.49,.081], .016, "#444440");
      Jn(coat, [x,.49,.081], [x,.491,-.09], .016, "#393937");
    }
    clothing(face, [[.47,.06,.058,.03],[.654,.057,.058,.043]]);
    clothing(face, [
      [.576,.05,.047,.078], [.618,.083,.092,.063], [.69,.098,.111,.055],
      [.758,.099,.105,.043], [.815,.082,.083,.04],[.845,.04,.04,.041],
    ], "#ffffff", 12);
    for (const sign of [-1,1]) {
      de(face, sign*.035,.701,.16,.013,.008,.006,"#241d1b");
      de(face, sign*.037,.72,.158,.032,.006,.005,"#5b4538");
      de(face, sign*.097,.67,.042,.018,.047,.027,"#e6d0c3");
    }
    de(face, 0,.665,.162,.021,.029,.023,"#f1dfd1");
    de(face, 0,.634,.157,.04,.005,.008,"#9e6659");
    clothing(hair, [[-.037,.078,.075,-.051],[.018,.104,.11,-.013],
      [.08,.113,.12],[.134,.095,.101,.008],[.166,.042,.053,.01]], "#ffffff", 10);
    clothing(arm, [[-.304,.057,.062],[-.255,.066,.069],[-.064,.073,.077],[.017,.066,.07],[.053,.038,.043]]);
    clothing(sleeve, [[-.251,.04,.043],[-.202,.051,.055],[-.039,.063,.064],[.045,.051,.051]]);
    clothing(sleeve, [[-.263,.044,.045],[-.236,.046,.049]], "#c5c1be");
    clothing(hand, [[-.124,.018,.027,.007],[-.068,.034,.048],[-.012,.032,.035],[.024,.032,.032]]);
    clothing(thigh, [[-.463,.062,.074],[-.401,.073,.086],[-.173,.083,.098],[.008,.078,.09]]);
    clothing(shin, [[-.418,.057,.062],[-.348,.061,.07],[-.175,.074,.086,-.015],[.032,.069,.078]]);
    clothing(shoe, [[-.081,.065,.135,.047],[-.056,.068,.138,.047]], "#dedbd3");
    clothing(shoe, [[-.058,.068,.135,.047],[-.022,.065,.135,.043],[.036,.056,.08,-.006]], "#373e46");
    de(shoe, 0,.005,.103,.067,.013,.032,"#aaafb4");
    return {
      torso: rn(coat), head: rn(face), hair: rn(hair), arms: rn(arm), sleeves: rn(sleeve),
      hands: rn(hand), thighs: rn(thigh), shins: rn(shin), shoes: rn(shoe),
    };
  }
  function dm(n, t) {
    let e = new Ft();
    e.name = "Students walking between classes";
    let i = sb(n, t),
      s = eb(9471),
      o = [],
      r = [
        { x: 158, z: 240, count: 10 },
        { x: 158, z: -95, count: 8 },
        { x: 343, z: -141, count: 8 },
        { x: 24, z: -35, count: 5 },
        { x: -96, z: -20, count: 5 },
      ],
      a = new Map();
    for (let C of r) {
      let P = i
        .map((I) => ({
          route: I,
          distance: Math.min(
            ...I.points.map((D) => Math.hypot(D[0] - C.x, D[1] - C.z)),
          ),
        }))
        .filter((I) => I.distance < 140)
        .sort((I, D) => I.distance - D.distance);
      for (let I = 0; I < C.count && P.length; I++) {
        let D = P.slice(0, Math.min(12, P.length)).sort(
            (N, Z) =>
              (a.get(N.route) || 0) - (a.get(Z.route) || 0) ||
              N.distance - Z.distance,
          ),
          L = D[Math.floor(s() * Math.min(4, D.length))].route;
        a.set(L, (a.get(L) || 0) + 1);
        let z = [0];
        for (let N = 1; N < L.points.length; N++)
          z.push(
            z[N - 1] +
              Math.hypot(
                L.points[N][0] - L.points[N - 1][0],
                L.points[N][1] - L.points[N - 1][1],
              ),
          );
        o.push({
          route: L,
          distances: z,
          distance: s() * L.length,
          direction: s() > 0.5 ? 1 : -1,
          speed: 1.05 + s() * 0.45,
          pause: s() * 2,
          phase: s() * 6.28,
          yaw: 0,
          scale: 0.94 + s() * 0.13,
          jacket: hm[o.length % hm.length],
          skin: um[Math.floor(s() * um.length)],
          x: 0,
          z: 0,
        });
      }
    }
    let c = o.length,
      l = ob(),
      h = new zt({ vertexColors: !0 });
    function u(C, P, I) {
      let D = new we(P, h, I);
      return (
        (D.name = C),
        (D.count = 0),
        (D.frustumCulled = !1),
        D.instanceMatrix.setUsage(pn),
        e.add(D),
        D
      );
    }
    const d = u("Student jackets and backpacks", l.torso, c);
    const heads = u("Student heads", l.head, c);
    const hair = u("Student hair", l.hair, c);
    const arms = u("Student upper arms", l.arms, c * 2);
    const sleeves = u("Student sleeves", l.sleeves, c * 2);
    const hands = u("Student hands", l.hands, c * 2);
    const thighs = u("Student thighs", l.thighs, c * 2);
    const shins = u("Student shins", l.shins, c * 2);
    const shoes = u("Student shoes", l.shoes, c * 2);
    const groups = [d, heads, hair, arms, sleeves, hands, thighs, shins, shoes];
    for (const mesh of groups) mesh.receiveShadow = true;
    d.castShadow = heads.castShadow = thighs.castShadow = shins.castShadow = true;
    const contact = contactShadows("Student contact shadows", c * 3, .43);
    e.add(contact);
    const root = new pe(), local = new pe(), world = new pe();
    const pos = new O(), axis = new O(), size = new O();
    const rot = new $t(), yaw = new $t(), tilt = new $t();
    let newOccupant = false;
    const legs = ["#313e50", "#2f3436", "#65584f", "#3b5267", "#333035"];
    const hairColors = ["#271e19", "#4d3528", "#151515", "#77503a", "#b68b56", "#281b15"];
    for (const [index,person] of o.entries()) {
      person.jacket = new Pt(person.jacket);
      person.skin = new Pt(person.skin);
      person.pants = new Pt(legs[index % legs.length]);
      person.hair = new Pt(hairColors[index % hairColors.length]);
      person.hairScale = [.92, 1.3, 1.65, 1.06][index % 4];
      person.stepLength = .685 * person.scale;
      person.walk = 0;
      person.offsetX = person.offsetZ = 0;
      person.initial = true;
    }

    // All joints are expressed in the walker's coordinates. A single root
    // matrix covers body scale and direction. Reuse scratch transforms.
    function joint(mesh, index, x, y, z, pitch, tint, twist = 0, height = 1) {
      rot.setFromAxisAngle(lm, pitch);
      if (twist) rot.premultiply(tilt.setFromAxisAngle(cm, twist));
      local.compose(pos.set(x, y, z), rot, size.set(1, height, 1));
      mesh.setMatrixAt(index, world.multiplyMatrices(root, local));
      if (tint && newOccupant) mesh.setColorAt(index, tint);
    }
    function E(C) {
      let P = 1;
      for (; P < C.distances.length - 1 && C.distances[P] < C.distance;) P++;
      let I = C.route.points[P - 1],
        D = C.route.points[P],
        L = C.distances[P] - C.distances[P - 1],
        z = L ? (C.distance - C.distances[P - 1]) / L : 0;
      return {
        x: St.lerp(I[0], D[0], z),
        z: St.lerp(I[1], D[1], z),
        yaw: Math.atan2(
          (D[0] - I[0]) * C.direction,
          (D[1] - I[1]) * C.direction,
        ),
      };
    }
    const shown = [];
    function T(delta, observer) {
      const dt = St.clamp(delta, 0, .1);
      const turnWeight = 1 - Math.exp(-dt*7), stepWeight = 1 - Math.exp(-dt*12);
      let count = 0, remapped = false;
      for (const person of o) {
        if (person.pause > 0) person.pause -= dt;
        else {
          const travel = person.speed * dt;
          person.distance += travel * person.direction;
          person.phase = (person.phase + Math.PI * travel / person.stepLength) % (2 * Math.PI);
          if (person.distance >= person.route.length || person.distance <= 0) {
            person.distance = St.clamp(person.distance, 0, person.route.length);
            person.direction *= -1;
            person.pause = .6 + s() * 1.5;
          }
        }

        const path = E(person);
        person.walk += ((person.pause <= 0 ? 1 : 0) - person.walk) * stepWeight;
        if (person.initial) person.yaw = path.yaw;
        const turn = path.yaw - person.yaw;
        person.yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * turnWeight;
        const rangeSq = observer ? (path.x-observer.x)**2 + (path.z-observer.z)**2 : 0;
        if (rangeSq > 125*125) continue;

        // Stay close to the path, but use its width when two people pass.
        const sn = Math.sin(person.yaw), cs = Math.cos(person.yaw);
        let ox = -.27 * cs, oz = .27 * sn;
        for (let id = 0; id < count; id++) {
          const other = shown[id];
          const dx = path.x + ox - other.x, dz = path.z + oz - other.z;
          if (dx * dx + dz * dz > .45) continue;
          const separation = Math.hypot(dx, dz);
          if (separation < .03) {
            ox += .64 * cs;
            oz -= .64 * sn;
          } else {
            const push = .665 / separation - 1;
            ox += dx * push;
            oz += dz * push;
          }
        }
        const reduction = Math.max(1, Math.hypot(ox, oz) / .59);
        ox /= reduction;
        oz /= reduction;
        // A cleared 50 cm circle still contains a 32 cm walker after
        // 17 cm of travel. Near a wall, retain the exact collision check.
        const nextX = path.x + ox, nextZ = path.z + oz;
        if (person.clearX === undefined ||
            (nextX-person.clearX)**2 + (nextZ-person.clearZ)**2 > .17*.17) {
          if (!t.blocked(nextX, nextZ, .5)) {
            person.clearX = nextX;
            person.clearZ = nextZ;
          } else if (t.blocked(nextX, nextZ, .32)) {
            ox = oz = 0;
          }
        }
        const smooth = person.initial ? 1 : stepWeight;
        person.initial = false;
        person.offsetX += (ox - person.offsetX) * smooth;
        person.offsetZ += (oz - person.offsetZ) * smooth;
        person.x = path.x + person.offsetX;
        person.z = path.z + person.offsetZ;
        newOccupant = shown[count] !== person;
        if (newOccupant) remapped = true;
        shown[count] = person;

        const {x,z,phase,walk,scale} = person;
        const ground = t.groundHeight(x,z);
        // The centre follows the exact terrain every frame. The foot slope
        // changes slowly for distant walkers over a fraction of a stride.
        if (rangeSq < 30*30 || person.gradeX === undefined ||
            (x-person.gradeX)**2 + (z-person.gradeZ)**2 > .12*.12) {
          person.gradeX = x;
          person.gradeZ = z;
          person.dx = t.groundHeight(x-.3,z) - t.groundHeight(x+.3,z);
          person.dz = t.groundHeight(x,z-.3) - t.groundHeight(x,z+.3);
        }
        const {dx,dz} = person;
        axis.set(dx,.6,dz).normalize();
        yaw.setFromAxisAngle(cm, person.yaw);
        root.compose(pos.set(x,ground,z), yaw, size.setScalar(scale));
        const hip = .938 - .074 * Math.cos(phase) ** 2 * walk;
        const sway = .016 * Math.sin(phase) * walk;
        const twist = .086 * Math.cos(phase) * walk;
        joint(d,count,sway,hip,0,.028*walk,person.jacket,twist);
        joint(heads,count,sway,hip,.014*walk,0,person.skin,twist*.3);
        const hairY = hip + .705 - .084 * (person.hairScale - 1);
        joint(hair,count,sway,hairY,.034+.014*walk,0,person.hair,twist*.3,person.hairScale);
        const groundRot = rot.setFromUnitVectors(cm,axis).multiply(yaw);
        world.compose(pos.set(x,ground+.03,z),groundRot,size.set(.88*scale,1,1.08*scale));
        contact.setMatrixAt(count*3,world);

        for (const side of [-1,1]) {
          const id = count * 2 + (side > 0 ? 1 : 0);
          const arm = .095 + .31 * side * Math.cos(phase) * walk;
          const elbow = arm - .32 - .095 * walk;
          const ax = side * .221 + sway, ay = hip + .432, az = .019 - side * twist * .2;
          const ey = ay - .287 * Math.cos(arm), ez = az - .287 * Math.sin(arm);
          joint(arms,id,ax,ay,az,arm,person.jacket);
          joint(sleeves,id,ax,ey,ez,elbow,person.jacket);
          joint(hands,id,ax,ey-.26*Math.cos(elbow),ez-.26*Math.sin(elbow),elbow,person.skin);

          // During contact, foot travel cancels root motion. The swing phase
          // eases the shoe forward and flexes the knee for ground clearance.
          const cycle = (phase / Math.PI + (side < 0 ? 1 : 0)) % 2;
          const swing = Math.max(0, cycle - 1);
          const lift = Math.sin(Math.PI * swing) * walk;
          const advance = cycle < 1 ? .5 - cycle : swing * swing * (3 - swing * 2) - .5;
          const footZ = .685 * advance * walk;
          const footX = side * .094;
          const floor = St.clamp(-((footX*cs + footZ*sn)*dx + (footZ*cs - footX*sn)*dz) / .6, -.064, .064);
          const ankle = .08 + .118 * lift + floor;
          const drop = hip - ankle;
          const reach = Math.max(.03, Math.hypot(drop,footZ));
          const upper = .436, lower = .426;
          const thighAngle = Math.atan2(footZ,drop) + Math.acos(St.clamp(
            (upper*upper + reach*reach - lower*lower) / (2*upper*reach), -1, 1));
          const kneeY = hip - upper * Math.cos(thighAngle);
          const kneeZ = upper * Math.sin(thighAngle);
          const shinAngle = Math.atan2(footZ - kneeZ,kneeY - ankle);
          joint(thighs,id,footX,hip,0,-thighAngle,person.pants);
          joint(shins,id,footX,kneeY,kneeZ,-shinAngle,person.pants);
          joint(shoes,id,footX,ankle,footZ,.28*lift*Math.cos(swing*Math.PI),null);
          local.compose(pos.set(footX,floor+.027,footZ+.049),rot.identity(),
            size.set(.267,1,.46).multiplyScalar(1-.36*lift));
          contact.setMatrixAt(count*3+1+(side>0?1:0),world.multiplyMatrices(root,local));
        }
        count++;
      }
      d.count = heads.count = hair.count = count;
      arms.count = sleeves.count = hands.count = thighs.count = shins.count = shoes.count = count * 2;
      uploadActorInstances(contact, count*3);
      for (const mesh of groups) uploadActorInstances(mesh, mesh.count, remapped);
    }
    return (
      T(0, { x: 150, z: 200 }),
      {
        group: e,
        update: T,
        get count() {
          return o.length;
        },
        get visibleCount() {
          return d.count;
        },
      }
    );
  }
  var fm = {
    morning: {
      top: "#559acf",
      middle: "#9acbea",
      horizon: "#e8eff0",
      cloudLight: "#fff6e1",
      cloudShade: "#b8cbd2",
      sunColor: "#ffe4bc",
      skyLight: "#c9e4f3",
      groundLight: "#b9ab8b",
      direction: [0.9, 0.56, 0.28],
      sun: 2.9,
      ambient: 2.22,
      fog: 77e-5,
      exposure: 0.95,
      night: 0,
    },
    afternoon: {
      top: "#2268ad",
      middle: "#71add7",
      horizon: "#d7e2e6",
      cloudLight: "#fffef8",
      cloudShade: "#a3b1c0",
      sunColor: "#fff5df",
      skyLight: "#e2f2ff",
      groundLight: "#e0d9cb",
      direction: [-0.35, 0.81, 0.68],
      sun: 2.9,
      ambient: 1.94,
      fog: 8.3e-4,
      exposure: 0.95,
      night: 0,
    },
    golden: {
      top: "#769ab9",
      middle: "#d4bca4",
      horizon: "#f1d4a0",
      cloudLight: "#ffe5ad",
      cloudShade: "#b7adab",
      sunColor: "#ffd19a",
      skyLight: "#c7d3e5",
      groundLight: "#bd9c77",
      direction: [-0.96, 0.3, 0.2],
      sun: 3,
      ambient: 2,
      fog: 78e-5,
      exposure: 1,
      night: 0,
    },
    night: {
      top: "#0b1730",
      middle: "#172b47",
      horizon: "#30445b",
      cloudLight: "#5d718b",
      cloudShade: "#283e57",
      sunColor: "#a9c5ec",
      skyLight: "#7899c1",
      groundLight: "#526a84",
      direction: [-0.55, 0.68, -0.48],
      sun: 1,
      ambient: 1.25,
      fog: 9e-4,
      exposure: 1,
      night: 1,
    },
  };
  function ab(n) {
    let t = [],
      e = [],
      i = 1937,
      s = () => (
        (i = (Math.imul(i, 1664525) + 1013904223) >>> 0),
        i / 4294967296
      );
    for (let c = 0; c < 680; c++) {
      let l = 0.05 + s() * 0.95,
        h = s() * Math.PI * 2,
        u = Math.sqrt(1 - l * l);
      (t.push(Math.cos(h) * u, l, Math.sin(h) * u),
        e.push(0.22 + s() ** 3 * 0.78));
    }
    let o = new qt();
    (o.setAttribute("position", new Bt(t, 3)),
      o.setAttribute("brightness", new Bt(e, 1)));
    let r = new Tn({
        uniforms: n,
        transparent: !0,
        depthWrite: !1,
        blending: Rs,
        vertexShader: `
      attribute float brightness;
      varying float vBrightness;
      void main() {
        vBrightness = brightness;
        vec4 clip = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0);
        gl_Position = clip.xyww;
        gl_PointSize = 1.0 + brightness * 1.7;
      }
    `,
        fragmentShader: `
      uniform float uNight;
      varying float vBrightness;
      void main() {
        float dotShape = 1.0 - smoothstep(0.10, 0.50, length(gl_PointCoord - 0.5));
        gl_FragColor = vec4(vec3(0.82, 0.89, 1.0), dotShape * vBrightness * uNight * 0.8);
        #include <colorspace_fragment>
      }
    `,
      }),
      a = new Mr(o, r);
    return (
      (a.name = "Summer night stars"),
      (a.frustumCulled = !1),
      (a.renderOrder = -99),
      a
    );
  }
  function pm(n, t, origin) {
    let e = {
        uTop: { value: new Pt() },
        uMiddle: { value: new Pt() },
        uHorizon: { value: new Pt() },
        uCloudLight: { value: new Pt() },
        uCloudShade: { value: new Pt() },
        uSunColor: { value: new Pt() },
        uSunDirection: { value: new O() },
        uNight: { value: 0 },
        uTime: { value: 0 },
        uClouds: { value: WaterlooDaylight.clouds(CampusThree) },
      },
      i = new Tn({
        uniforms: e,
        side: sn,
        depthWrite: !1,
        toneMapped: !1,
        vertexShader: `
      varying vec3 vDirection;
      void main() {
        vDirection = position;
        vec4 clip = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0);
        gl_Position = clip.xyww;
      }
    `,
        fragmentShader: `
      uniform vec3 uTop, uMiddle, uHorizon, uCloudLight, uCloudShade, uSunColor, uSunDirection;
      uniform float uNight, uTime;
      uniform sampler2D uClouds;
      varying vec3 vDirection;
      void main() {
        vec3 direction = normalize(vDirection);
        float height = clamp(direction.y, 0.0, 1.0);
        vec3 color = mix(uHorizon, uMiddle, smoothstep(0.0, 0.22, height));
        color = mix(color, uTop, smoothstep(0.18, 0.90, height));
        float sunAlignment = max(dot(direction, uSunDirection), 0.0);
        float glow = pow(sunAlignment, 10.0) * 0.12 + pow(sunAlignment, 90.0) * 0.18;
        color += uSunColor * glow * mix(1.0, 0.12, uNight);
        vec2 cloudUV = direction.xz * vec2(.094,.13) / max(.063, height + .045)
          + vec2(.00041,.00017) * uTime + vec2(.35,.215);
        vec4 cloud = texture2D(uClouds, cloudUV);
        vec3 cloudColor = mix(uCloudShade, uCloudLight, smoothstep(0.20, 1.0, cloud.r));
        float cloudAlpha = cloud.a * smoothstep(0.025, 0.20, direction.y);
        color = mix(color, cloudColor, cloudAlpha * mix(0.87, 0.33, uNight));
        float disc = smoothstep(0.999977, 0.999993, sunAlignment);
        color += uSunColor * disc * mix(1.7, 0.72, uNight) * (1.0 - cloudAlpha * 0.8);
        gl_FragColor = vec4(color, 1.0);
        #include <colorspace_fragment>
      }
    `,
      }),
      s = new Nt(new Qe(1, 48, 28), i);
    ((s.name = "Waterloo sky"),
      (s.frustumCulled = !1),
      (s.renderOrder = -100),
      n.add(s));
    let o = ab(e);
    n.add(o);
    let r = new Ur();
    ((r.name = "Sky and warm ground fill"), n.add(r));
    let a = new Nr();
    ((a.name = "Campus sun"), (a.castShadow = !0));
    let c =
      typeof matchMedia == "function" &&
      matchMedia("(pointer: coarse)").matches;
    (a.shadow.mapSize.setScalar(c ? 1024 : 2048),
      (a.shadow.camera.left = -140),
      (a.shadow.camera.right = 140),
      (a.shadow.camera.top = 140),
      (a.shadow.camera.bottom = -140),
      (a.shadow.camera.near = 1),
      (a.shadow.camera.far = 1e3),
      (a.shadow.bias = -13e-5),
      (a.shadow.normalBias = 0.08),
      a.shadow.camera.updateProjectionMatrix(),
      n.add(a),
      n.add(a.target),
      (n.fog = new vr("#e0e8dd", 6e-4)));
    let l = new O(),
      h = new O(),
      u = new O(),
      d = new O(),
      f = new O(0, 1, 0),
      g = performance.now(),
      A = "afternoon", live = false, nextMinute = 0;
    function m(y) {
      live = y === "live";
      nextMinute = Date.now() + 60000;
      const sample = WaterlooDaylight.sample(y, origin);
      const x = Object.hasOwn(fm, sample.key) ? sample.key : "afternoon";
      const v = fm[x];
      // Below the horizon retain a weak, cool night fill for navigation.
      const daylight = sample.altitude > 0;
      const direction = daylight ? sample.direction : fm.night.direction;
      ((A = x),
        e.uTop.value.set(v.top),
        e.uMiddle.value.set(v.middle),
        e.uHorizon.value.set(v.horizon),
        e.uCloudLight.value.set(v.cloudLight),
        e.uCloudShade.value.set(v.cloudShade),
        e.uSunColor.value.set(v.sunColor),
        (e.uNight.value = daylight ? 0 : 1),
        l.fromArray(direction).normalize(),
        e.uSunDirection.value.copy(l),
        a.color.set(v.sunColor),
        (a.intensity = daylight ? v.sun * Math.min(1, sample.altitude / 5) : .52),
        r.color.set(v.skyLight),
        r.groundColor.set(v.groundLight),
        (r.intensity = v.ambient),
        n.fog.color.set(v.horizon),
        (n.fog.density = v.fog),
        (t.toneMappingExposure = v.exposure),
        (o.visible = v.night > 0));
    }
    function p(y, x) {
      if (live && Date.now() >= nextMinute) m("live");
      ((e.uTime.value = (performance.now() - g) / 1e3),
        h.copy(x || y.position),
        x || (h.y = 0),
        u.crossVectors(f, l).normalize(),
        d.crossVectors(l, u).normalize());
      let v = 280 / a.shadow.mapSize.x,
        w = h.dot(u),
        b = h.dot(d);
      (h.addScaledVector(u, Math.round(w / v) * v - w),
        h.addScaledVector(d, Math.round(b / v) * v - b),
        a.target.position.copy(h),
        a.position.copy(h).addScaledVector(l, 500),
        a.target.updateMatrixWorld(),
        a.updateMatrixWorld(),
        a.shadow.updateMatrices(a));
    }
    return (
      m("afternoon"),
      {
        setTime: m,
        update: p,
        sun: a,
        hemisphere: r,
        sky: e,
        get time() {
          return A;
        },
      }
    );
  }
  var cb = Math.PI * 2;
  function mm(n) {
    let t = n.map((i) => i[0]),
      e = n.map((i) => i[1]);
    return [
      (Math.min(...t) + Math.max(...t)) / 2,
      (Math.min(...e) + Math.max(...e)) / 2,
    ];
  }
  function lb(n, t, e) {
    let o = document.createElement("canvas");
    ((o.width = 256), (o.height = 96));
    let r = o.getContext("2d"),
      [a, c] = mm(n.ring),
      l = e.groundHeight(a, c) + (n.type==="water" ? .2 : n.short === "DC" ? 5.8 : 13),
      h = (g) => 96 * (0.5 - Math.atan(g) / Math.PI),
      u = [];
    for (let g of t.buildings) {
      if (g.part || g.id === n.id || g.ring.length < 3) continue;
      let [A, m] = mm(g.ring),
        p = Math.hypot(A - a, m - c);
      if (p < 8 || p > 320) continue;
      let y = e.groundHeight(A, m) + g.height,
        x = e.groundHeight(A, m),
        v = /residen|hall|modern languages|village/i.test(g.name)
          ? "#877667"
          : "#88969a";
      for (let w = 0, b = g.ring.length - 1; w < g.ring.length; b = w++) {
        let S = g.ring[b],
          R = g.ring[w];
        u.push({
          dx: S[0] - a,
          dz: S[1] - c,
          ex: R[0] - S[0],
          ez: R[1] - S[1],
          top: y,
          base: x,
          wall: v,
          levels: Math.min(12, Math.floor((y - x) / 3.6)),
        });
      }
    }
    let d = (e.trees || [])
      .map(([g, A, m]) => ({ x: g - a, z: A - c, size: m, base: 0 }))
      .filter(
        (g) => g.x * g.x + g.z * g.z < 190 ** 2 && g.x * g.x + g.z * g.z > 25,
      );
    (d.forEach((g) => (g.base = e.groundHeight(a + g.x, c + g.z))),
      (r.fillStyle = "#78916a"),
      r.fillRect(0, 96 / 2, 256, 96 / 2));
    for (let g = 0; g < 256; g++) {
      let A = ((g + 0.5) / 256 - 0.5) * cb,
        m = Math.cos(A),
        p = Math.sin(A),
        y = [];
      for (let x of u) {
        let v = m * x.ez - p * x.ex;
        if (Math.abs(v) < 1e-4) continue;
        let w = (x.dx * x.ez - x.dz * x.ex) / v,
          b = (x.dx * p - x.dz * m) / v;
        if (w < 2 || b < 0 || b > 1) continue;
        let S = b * Math.hypot(x.ex, x.ez);
        y.push({
          dist: w,
          top: h((x.top - l) / w),
          bottom: h((x.base - l) / w),
          color: x.wall,
          levels: x.levels,
          window: S % 3.2 > 0.6,
        });
      }
      for (let x of d) {
        let v = x.x * m + x.z * p,
          w = Math.abs(x.x * p - x.z * m),
          b = x.size * 3.7;
        if (v < 2 || w >= b) continue;
        let S = Math.sqrt(1 - (w / b) ** 2) * x.size * 3.5,
          R = Math.sin(x.x * 0.73 + x.z * 1.91 + w * 1.3);
        y.push({
          dist: v,
          top: h((x.base + x.size * 7 + S + R * 0.45 - l) / v),
          bottom: h((x.base + x.size * 5 - S - l) / v),
          color: R > 0.36 ? "#566f51" : R < -0.55 ? "#3e584b" : "#49684e",
        });
      }
      y.sort((x, v) => v.dist - x.dist);
      for (let x of y) {
        let v = Math.max(1, x.bottom - x.top);
        if (
          ((r.fillStyle = x.color),
          r.fillRect(g, x.top, 1, v),
          x.window && v > 5)
        ) {
          r.fillStyle = "#51636c";
          for (let w = 0; w < x.levels; w++)
            r.fillRect(
              g,
              x.top + (v * (w + 0.2)) / x.levels,
              1,
              Math.max(0.5, (0.4 * v) / x.levels),
            );
        }
      }
    }
    let f = new ye(o);
    return ((f.colorSpace = ce), (f.wrapS = Xe), f);
  }
  function gm(n, t, light) {
    const grain = i0();
    let e = new Map(
        t.buildings.filter((h) => !h.part && h.short).map((h) => [h.short, h]),
      ),
      i = new Map(),
      s = new Map(),
      o = { value: new Pt(1, 1, 1) },
      r = { value: new Pt() },
      a = { value: new Pt() };
    function c(h, u, mask) {
      let d = h.uuid + "-" + u + "-" + mask;
      if (s.has(d)) return s.get(d);
      i.has(u) || i.set(u, lb(e.get(u) || e.get("DP"), t, n));
      let f = h.clone();
      return (
        (f.onBeforeCompile = (g) => {
          if(mask==="wall") WaterlooSurfaces.stock(g,grain);
          (Object.assign(g.uniforms, {
            uProfile: { value: i.get(u) },
            campusClouds: light.sky.uClouds, campusTime: light.sky.uTime,
            campusSun: light.sky.uSunDirection, campusDark: light.sky.uNight,
            uSkyLow: r,
            uSkyHigh: a,
            uWindowLight: o,
          }),
            (g.vertexShader =
              (mask==="vertex" ? "attribute float glazing; varying float vGlazing;\n" : "") +
              `varying vec3 vGlassPosition;
` +
              g.vertexShader.replace(
                "#include <project_vertex>",
                `#include <project_vertex>
 vGlassPosition=(modelMatrix*vec4(transformed,1.)).xyz;
 ${mask==="vertex" ? "vGlazing=glazing;" : ""}`,
              )),
            (g.fragmentShader =
              (mask==="vertex" ? "varying float vGlazing;\n" : "") +
              `varying vec3 vGlassPosition; uniform sampler2D uProfile; uniform vec3 uSkyLow,uSkyHigh,uWindowLight;
uniform float campusTime, campusDark; uniform sampler2D campusClouds; uniform vec3 campusSun;
` +
              g.fragmentShader.replace(
                "#include <opaque_fragment>",
                `
        #ifdef USE_COLOR
          // Blue-green panes are authored separately from neutral mullions, frit and brick.
          float glaze=${mask==="vertex" ? "vGlazing" : mask==="all" ? "1." : mask==="wall" ? "0." :
            "smoothstep(.025,.15,vColor.b-vColor.r)*smoothstep(.018,.115,vColor.g-vColor.r)"};
          if(glaze>.005){
            vec3 viewRay=normalize(vGlassPosition-cameraPosition);
            vec3 surfaceNormal=inverseTransformDirection(normal,viewMatrix);
            vec3 ray=reflect(viewRay,surfaceNormal);
            vec2 uv=vec2(atan(ray.z,ray.x)/6.2831853+.5,asin(clamp(ray.y,-1.,1.))/3.14159265+.5);
            vec4 skyline=textureLod(uProfile,uv,0.9);
            vec3 sky=mix(uSkyLow,uSkyHigh,smoothstep(-.04,.68,ray.y));
            vec2 projection=ray.xz*vec2(.094,.13)/max(.063,ray.y+.045)
              +vec2(.00041,.00017)*campusTime+vec2(.35,.215);
            vec4 cloud=texture2D(campusClouds,projection);
            sky=mix(sky,uWindowLight*(.62+.22*cloud.r),.5*cloud.a*smoothstep(.03,.25,ray.y));
            sky+=pow(max(dot(campusSun,ray),0.),240.)*.59*(1.-campusDark);
            vec3 reflected=mix(sky,skyline.rgb*uWindowLight,skyline.a);
            float fresnel=pow(1.-abs(dot(viewRay,surfaceNormal)),3.);
            float coverage=glaze*(.40+.42*fresnel);
            outgoingLight=mix(outgoingLight*.90,reflected*(.64+.36*vColor),coverage);
          }
        #endif
        #include <opaque_fragment>`,
              )));
        }),
        (f.customProgramCacheKey = () => "campus-window-reflections-" + mask),
        s.set(d, f),
        f
      );
    }
    n.group.traverse((h) => {
      if (h.name==="Tree trunks and boughs") WaterlooSurfaces.wood(h.material,grain);
      if (!h.isMesh || !h.geometry.attributes.color) return;
      let u = h.userData.landmark;
      if (h.userData.plazaProbe) e.set(u,h.userData.plazaProbe);
      (!u && h.parent.name.startsWith("Davis Centre") && (u = "DC"),
        !u && h.parent.name.startsWith("Quantum-Nano") && (u = "QNC"),
        !u && h.parent.name.startsWith("Engineering 5") && (u = "E5"),
        !u && h.name.startsWith("buildings-") && (u = "general"),
        u && (h.material = c(h.material, u, h.geometry.hasAttribute("glazing") ? "vertex" : h.userData.glazing ? "all" :
          u==="general" && !h.name.startsWith("buildings-windows-") ? "wall" : "colour")));
    });
    function l(h) {
      if(h==="live") h=light.time;
      let u = {
        afternoon: ["#b6d6e9", "#699fca", "#ffffff"],
        morning: ["#d4e0de", "#82b4d1", "#f4ecd8"],
        golden: ["#eecda3", "#91a8b4", "#e4ba98"],
        night: ["#2b4558", "#132b48", "#556a82"],
      }[h] || ["#b6d6e9", "#699fca", "#ffffff"];
      (r.value.set(u[0]), a.value.set(u[1]), o.value.set(u[2]));
    }
    return (l("afternoon"), { setTime: l });
  }
  var hb = {
      glide:
        '<path d="m2 16 9.1-10.2a1.2 1.2 0 0 1 1.8 0L22 16l-7.8-2.8L12 18l-2.2-4.8L2 16Z"/><path d="M12 7v9"/>',
      climb: '<path d="m5 15 7-7 7 7M5 6h14"/>',
      descend: '<path d="m5 9 7 7 7-7M5 18h14"/>',
      train:
        '<rect x="4.5" y="2.5" width="15" height="16" rx="3"/><path d="M5 11h14M12 4v7M8 19l-3 3m11-3 3 3m-12-1h10"/><circle cx="8.5" cy="15" r="1"/><circle cx="15.5" cy="15" r="1"/>',
      play: '<path d="M7 4.6a1 1 0 0 1 1.5-.9l11 7.4a1 1 0 0 1 0 1.8l-11 7.4a1 1 0 0 1-1.5-.9z" fill="currentColor" stroke="none"/>',
      pause: '<path d="M8 5v14m8-14v14" stroke-width="4"/>',
      pin: '<path d="M19.5 9.5C19.5 15 12 21 12 21S4.5 15 4.5 9.5a7.5 7.5 0 1 1 15 0Z"/><circle cx="12" cy="9.4" r="2.4"/>',
      map: '<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2zm6-2v16m6-14v16"/>',
      sliders:
        '<path d="M3 7h6m4 0h8M3 17h10m4 0h4"/><circle cx="11" cy="7" r="2.1"/><circle cx="15" cy="17" r="2.1"/>',
      sound:
        '<path d="M3 9h4l5-4v14l-5-4H3zm13-2c3 3 3 7 0 10m3-13c5 5 5 11 0 16"/>',
      next: '<path d="m9 5 7 7-7 7"/>',
      close: '<path d="m5 5 14 14M19 5 5 19"/>',
      target:
        '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
      flag: '<path d="M5 21V4c6-4 8 3 14 0v10c-6 3-8-4-14 0"/>',
      search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
      home: '<path d="m2.5 11 9.5-8 9.5 8M5 10v10h5v-6h4v6h5V10"/>',
    },
    ub =
      '<svg viewBox="0 0 44 44" fill="none" aria-hidden="true"><path fill="currentColor" d="M3 27c4.4.2 7.2-.6 11.1-2.8 4.1-2.4 8.4-2.4 12.4-1.7 1.6-3.9 1.3-7.8 1.9-12 .2-2.7 2.4-4.9 5.5-5 3.3-.2 4.4 1.5 4.5 3.5l4 1.9-4.6 1.4c-.9 1.4-2.4 1.9-4 2-.8 6 .8 12.1-2.8 16.1-3.4 3.6-8.8 4.6-15.5 3.2l-2.6-.6-3 .7-4.3-1.6 2.6-1.5z"/><path d="M12 27.2c4.6 1.5 10.1 1.4 14.2-1.4" stroke="var(--goose-detail,#f9ce50)" stroke-width="1.5" stroke-linecap="round"/><path d="M32.4 11c1.1.7 2.3.8 3.9.4-.5 1.3-2.3 2.2-4 1.8z" fill="var(--goose-detail,#f9ce50)"/></svg>';
  function xm() {
    (document.querySelectorAll("[data-icon]").forEach((n) => {
      n.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        hb[n.dataset.icon] +
        "</svg>";
    }),
      document
        .querySelectorAll(".goose-logo,.goose-mini")
        .forEach((n) => (n.innerHTML = ub)));
  }
  var jt = (n) => document.getElementById(n);
  xm();
  var Zn = jt("scene"),
    Gu = jt("menu"),
    Vu = jt("hud"),
    zi = jt("load"),
    Am = zi.querySelector("span");
  function Pl(n, t) {
    ((zi.querySelector("progress").value = n), (Am.textContent = t));
  }
  function Mm(n) {
    ((Gu.hidden = !1),
      (Vu.hidden = !0),
      (jt("postcard").hidden = !0),
      (jt("play").disabled = !0),
      (jt("title-map").disabled = !0),
      (zi.hidden = !1),
      zi.classList.add("failed"),
      zi.replaceChildren(document.createTextNode(n + " ")));
    let t = document.createElement("button");
    ((t.textContent = "Reload"),
      (t.onclick = () => location.reload()),
      zi.append(t));
  }
  var db = { quality: "auto", time: "afternoon", sound: !0, jacket: "#f4bc38" },
    Ue = { ...db };
  try {
    Ue = {
      ...Ue,
      ...JSON.parse(
        localStorage.getItem("waterloo-explorer-settings") ||
          localStorage.getItem("waterloo-fowl-settings") ||
          "{}",
      ),
    };
  } catch {}
  function ym() {
    try {
      localStorage.setItem("waterloo-explorer-settings", JSON.stringify(Ue));
    } catch {}
  }
  var ci = matchMedia("(pointer:coarse)").matches,
    vm = matchMedia("(prefers-reduced-motion:reduce)").matches,
    Il = () =>
      new Promise((n) => requestAnimationFrame(() => setTimeout(n, 0)));
  async function fb() {
    let n = jt("world-data").textContent.trim(),
      t = Uint8Array.from(atob(n), (i) => i.charCodeAt(0)),
      e = new Blob([t]).stream().pipeThrough(new DecompressionStream("gzip"));
    return JSON.parse(await new Response(e).text());
  }
  var ku = T0();
  async function pb() {
    (Pl(12, "Opening the campus map\u2026"), await Il());
    let n = await fb(),
      t,
      e,
      mapView = null;
    try {
      const attrs = {
        antialias: !ci,
        alpha: false,
        powerPreference: "high-performance",
      };
      const ctx = Zn.getContext("webgl2", attrs);
      if (!ctx) throw new Error("Map view");
      e = new el({ canvas: Zn, context: ctx, ...attrs });
    } catch {
      const flat = Zn.cloneNode(false);
      Zn.replaceWith(flat);
      Zn = flat;
      Zn.setAttribute(
        "aria-label",
        "Illustrated University of Waterloo campus",
      );
      document.body.classList.add("map-view");
      // Build the map after the survey corrections have been applied.
      mapView = true;
      e = {
        shadowMap: {},
        getContext: () => ({ getExtension: () => null }),
        setSize() {},
        setPixelRatio() {},
      };
    }
    let i = e.getContext(),
      s = i.getExtension("WEBGL_debug_renderer_info"),
      o =
        !!mapView ||
        (s &&
          /swiftshader|llvmpipe|software rasterizer/i.test(
            i.getParameter(s.UNMASKED_RENDERER_WEBGL),
          )),
      r = new Ar(),
      a = new un(55, 1, 0.16, 3300);
    (r.add(a), (e.outputColorSpace = ce), (e.shadowMap.type = Fr));
    let c = pm(r, e, n.origin);
    (Pl(34, "Building the campus and its landmarks\u2026"), await Il());
    let l = location.hash === "#dc-streetview";
    jt("exit-dc-2014").hidden = !l;
    let h = M0(n, {
        transit: ls,
        historicalDavis: l,
        quality:
          ci || Ue.quality === "low" || (o && Ue.quality === "auto")
            ? "low"
            : "high",
      }),
      u = h.buildings.find((F) => F.short === "M4");
    u && n.buildings.push(u);
    let d = h.buildings.find((F) => F.short === "NRB");
    (d && n.buildings.push({ ...d, ring: du }),
      n.areas.push(...h.constructionAprons));
    // Search, walking routes and the map must use the same outlines as collision.
    // Copy only the geographical fields, leaving renderer state out of the index.
    if(h.plaza) n.plaza={locations:h.plaza.locations,places:h.plaza.places};
    const corrected = new Map(h.buildings.map(b => [b.id,b]));
    for (const b of n.buildings) {
      const source = corrected.get(b.id);
      if (!source || source===b || b.short==="NRB") continue;
      if(source.plazaShell) {
        b.plazaShell=true;
        b.name=source.name;
      }
      for (const key of ["ring","height","minHeight","renderHeight","aliases"])
        if (source[key] !== undefined) b[key]=source[key];
    }
    t = r0(n);
    if (mapView) mapView = window.makeMapView(Zn,n);
    let f = gm(h, n, c);
    const strauss = n.areas.find(area=>area.id===39945662);
    if (!mapView && strauss) {
      const probe=(x,z)=>lb({ring:[[x-4,z-4],[x+4,z-4],[x+4,z+4],[x-4,z+4]],type:"water"},n,h);
      WaterlooWater.shade(h,c.sky,lb(strauss,n,h),probe(-58,120),probe(-28,406));
    }
    h.group.traverse(node => {
      if (node.isInstancedMesh && /crowns$/.test(node.name))
        WaterlooDaylight.animateLeaves(node.material,c.sky.uTime);
    });
    r.add(h.group);
    WaterlooION.glazing(Q0,c.sky);
    let g = K0(ls, h),
      A = $0(ls, h, g),
      m = am(n, h, A),
      p = dm(n, h),
      y = b0(),
      x = w0(h),
      v = S0(n, h);
    r.add(g.group, A.group, m.group, p.group, y.group, x.group);
    const visibility = WaterlooVisibility.distances(r, o || ci ? "low" : Ue.quality);
    const foliageQuality = h.setQuality;
    h.setQuality = level => { visibility.setQuality(level); foliageQuality(level); };
    const updateTerrain = h.updateSurface;
    h.updateSurface = (x,z) => {visibility.update(x,z);updateTerrain(x,z);};
    let w = c0(n, h, t),
      b = new O(w.x, h.groundHeight(w.x, w.z), w.z),
      S = w.yaw,
      R = 0.2,
      _ = 5.7,
      M = S;
    (Pl(74, "Rounding up the geese\u2026"), await Il());
    let E = D0(n, h, b);
    r.add(E.group);
    let T = B0();
    (a.add(T.group), T.group.rotation.set(0.11, 2.03, -0.09));
    let C = !1,
      P = !1,
      I = !0,
      D = 0,
      L = 0,
      z = 1,
      N = 0,
      Z = 0,
      Y = 0,
      nt = new Set(),
      rt = new Set(),
      st = { x: 0, y: 0 },
      lt = null,
      K = !1,
      G = 0,
      q = 0,
      J = !1,
      B = null,
      k = v.update(0, b, S, {}),
      X = !1,
      H = !1,
      et = !1,
      at = 0,
      dt = null,
      gt = null,
      wt = new O(),
      vt = new O(),
      ht = new O(),
      Gt = new O(),
      Rt = new O(),
      V = o ? 0.62 : ci ? 0.9 : 1,
      U = performance.now(),
      ft = 0,
      bt = 0,
      Dt = !0;
    function Et() {
      let F = innerWidth,
        it = innerHeight;
      a.aspect = F / it;
      let ut = {
          low: [1, 85e4],
          medium: [1.45, 165e4],
          high: [2, 34e5],
          auto: [Math.min(1.65, devicePixelRatio) * V, ci ? 12e5 : 22e5],
        },
        [ot, At] = ut[Ue.quality] || ut.auto,
        Ht = Math.min(ot, devicePixelRatio, Math.sqrt(At / (F * it)));
      (e.setPixelRatio(Math.max(0.58, Ht)),
        e.setSize(F, it, !1),
        mapView && mapView.resize(),
        (e.shadowMap.enabled =
          Ue.quality !== "low" &&
          (!ci || Ue.quality === "high") &&
          (Ue.quality !== "auto" || V > 0.69)),
        r.traverse((kt) => {
          kt.material && (kt.material.needsUpdate = !0);
        }),
        a.updateProjectionMatrix(),
        (Dt = !1));
    }
    function j() {
      for (let F of ["time", "quality", "jacket"]) jt(F).value = Ue[F];
      ((jt("sound").checked = Ue.sound),
        ku.setEnabled(Ue.sound),
        c.setTime(Ue.time),
        f.setTime(Ue.time),
        y.setJacket(Ue.jacket),
        (Dt = !0));
    }
    for (let F of ["time", "quality", "jacket", "sound"])
      jt(F).addEventListener("input", () => {
        let it = jt(F);
        ((Ue[F] = F === "sound" ? it.checked : it.value),
          ym(),
          F === "time" && (c.setTime(Ue.time), f.setTime(Ue.time)),
          F === "quality" &&
            (h.setQuality(
              Ue.quality === "auto" && (ci || o) ? "low" : Ue.quality,
            ),
            (V = o ? 0.62 : ci ? 0.9 : 1),
            (Dt = !0)),
          F === "jacket" && y.setJacket(Ue.jacket),
          F === "sound" && ku.setEnabled(Ue.sound));
      });
    j();
    const forcedMap = !!mapView;
    let overhead = forcedMap;
    const viewChoice = jt("view-mode");
    viewChoice.disabled = forcedMap;
    function changeView(useMap) {
      overhead = forcedMap || useMap;
      if (overhead && !mapView) {
        const layer = document.createElement("canvas");
        layer.id = "overhead";
        layer.setAttribute("aria-hidden", "true");
        Zn.after(layer);
        mapView = window.makeMapView(layer, n);
        mapView.resize();
      }
      if (!forcedMap && jt("overhead")) jt("overhead").hidden = !overhead;
      document.body.classList.toggle("map-view", overhead);
      Zn.setAttribute(
        "aria-label",
        overhead
          ? "Illustrated University of Waterloo campus"
          : "Three-dimensional University of Waterloo campus",
      );
      viewChoice.value = overhead ? "map" : "3d";
      jt("quality").disabled = overhead;
      Dt = true;
    }
    function selectView(view) {
      changeView(view === "map");
      Ue.view = viewChoice.value;
      ym();
    }
    changeView(Ue.view === "map");
    viewChoice.onchange = () => selectView(viewChoice.value);
    window.addEventListener("keydown", (event) => {
      if (
        event.code === "KeyV" &&
        !event.ctrlKey &&
        !event.altKey &&
        !event.metaKey &&
        !event.repeat &&
        !forcedMap &&
        !xt()
      ) {
        selectView(overhead ? "3d" : "map");
      }
    });
    function $(F, it = 3) {
      ((jt("announce").textContent = F),
        jt("announce").classList.add("show"),
        (N = it));
    }
    function xt() {
      return document.querySelector("dialog[open]");
    }
    function mt() {
      (rt.clear(),
        (st.x = st.y = 0),
        (jt("joystick").firstElementChild.style.transform = ""),
        (Y = 0),
        (G = 0),
        (J = !1),
        (X = H = !1),
        v.stopMotion());
    }
    function pt(F, it, ut) {
      let [ot, At, Ht, kt] = n.bounds;
      if (F < ot + 2 || F > Ht - 2 || it < At + 2 || it > kt - 2) return !1;
      for (let se of [-0.65, 0, 0.65]) {
        let ee = F + Math.sin(ut) * se,
          fe = it + Math.cos(ut) * se;
        if (
          h.blocked(ee, fe, se === 0 ? 0.34 : 0.23) ||
          (h.isWater(ee, fe) && !h.hasBridge(ee, fe)) ||
          h.ceilingHeight(ee, fe) - h.groundHeight(ee, fe) < 1.9
        )
          return !1;
      }
      let Ot = Math.sin(ut) * 0.65,
        Yt = Math.cos(ut) * 0.65;
      return (
        Math.abs(
          h.groundHeight(F + Ot, it + Yt) - h.groundHeight(F - Ot, it - Yt),
        ) < 0.7
      );
    }
    function It(F) {
      ((K = F),
        (G = 0),
        (q = 0),
        y.setCycling(F),
        (y.group.rotation.x = y.group.rotation.z = 0),
        (x.group.visible = F && C && !g.riding),
        (jt("bike-brake").hidden = !F),
        (J = !1),
        jt("bike-toggle").setAttribute("aria-pressed", String(F)),
        jt("bike-toggle").setAttribute(
          "aria-label",
          F ? "Dismount bicycle" : "Ride bicycle",
        ),
        (jt("bike-toggle").querySelector("span").textContent = F
          ? "Dismount"
          : "Ride bike"),
        (document.querySelector(".kb-hint").innerHTML = F
          ? "<kbd>W S</kbd> Pedal &nbsp; <kbd>A D</kbd> Steer &nbsp; <kbd>Shift</kbd> Faster"
          : "<kbd>W A S D</kbd> Move &nbsp; <kbd>Shift</kbd> Run &nbsp; <kbd>Q E</kbd> Turn"),
        y.update(0, 0));
    }
    function Xt() {
      if (!(!C || xt() || g.riding)) {
        if (v.active) {
          $("Land before getting on your bicycle.");
          return;
        }
        if (!K && !pt(b.x, b.z, S)) {
          $("Move onto an open path to get on your bike.");
          return;
        }
        (It(!K),
          mt(),
          $(
            K
              ? ci
                ? "Bicycle \xB7 use the stick to pedal and steer. Hold Brake to stop."
                : "Bicycle \xB7 W to pedal, A/D to steer, Space to brake."
              : "Back on foot.",
            4,
          ));
      }
    }
    function Vt() {
      let F = v.active,
        it = F ? (v.landing ? "landing" : "flying") : "ground";
      it !== dt &&
        ((dt = it),
        jt("flight-toggle").setAttribute("aria-pressed", String(F)),
        jt("flight-toggle").setAttribute(
          "aria-label",
          F ? (v.landing ? "Cancel landing" : "Land safely") : "Take flight",
        ),
        (jt("flight-toggle").querySelector("span").textContent = F
          ? v.landing
            ? "Cancel landing"
            : "Land"
          : "Fly"),
        (jt("flight-altimeter").hidden =
          jt("flight-up").hidden =
          jt("flight-down").hidden =
            !F),
        (jt("bike-toggle").hidden = F),
        F &&
          (document.querySelector(".kb-hint").innerHTML =
            "<kbd>W S</kbd> Fly &nbsp; <kbd>A D</kbd> Turn &nbsp; <kbd>Space</kbd> Climb &nbsp; <kbd>C</kbd> Descend"));
      let ut = Math.round(k.altitude || 0);
      F &&
        ut !== gt &&
        ((gt = ut), (jt("flight-altitude").textContent = ut + " m"));
    }
    function Lt() {
      sky.stop();
      (v.reset(),
        y.setFlying?.(!1),
        E.update(0, b, {
          airborne: !1,
          heading: S,
          pitch: 0,
          bank: 0,
          speed: 0,
        }),
        (et = !1),
        (at = 0),
        Vt());
    }
    function tt() {
      if (sky.active) return;
      if (!(!C || xt() || g.riding)) {
        if (v.active) {
          if (!v.requestLanding(b)) {
            $("Fly over an open path or lawn to land.");
            return;
          }
          (Vt(),
            $(
              v.landing
                ? "Coming down to a clear landing spot."
                : "Landing cancelled. Keep flying.",
              4,
            ));
          return;
        }
        if (!v.takeoff(b, S)) {
          $("Move into an open space to spread your wings.");
          return;
        }
        (It(!1),
          y.setFlying?.(!0),
          mt(),
          wt.copy(a.position),
          vt.copy(ht),
          (et = !0),
          E.beginFlight?.(b, S),
          (jt("count").textContent = E.following),
          Vt(),
          $(
            ci
              ? "Flight \xB7 steer with the stick. Hold Climb or Descend."
              : "Flight \xB7 W to fly, A/D to turn, Space to climb, C to descend.",
            5,
          ));
      }
    }
    function Q(isRace = false) {
      (le.disembarkAnywhere(), le.reset(), Lt(), It(!1));
      let [F, it] =
        isRace === true ? [-105, -175] : h.findOpenPoint(-105, -175, 45);
      (b.set(F, h.groundHeight(F, it), it),
        (S = M = isRace === true ? Math.PI / 4 : 0.64),
        (R = isRace === true ? 0.045 : 0.28),
        _t(),
        v.takeoff(b, S, 58) &&
          (y.setFlying?.(!0),
          (et = !1),
          mt(),
          E.beginFlight?.(b, S),
          (jt("count").textContent = E.following),
          Vt(),
          $("Above SLC \xB7 your geese are ready. Honk with H.", 5),
          En(0)));
    }
    function ct(F) {
      (mt(), document.exitPointerLock?.());
      let it = xt();
      (it && it.close(), jt(F).showModal());
    }
    function Tt() {
      xt()?.close();
    }
    function _t() {
      (Tt(),
        (C = !0),
        (Gu.hidden = !0),
        (Vu.hidden = !1),
        (T.group.visible = !1),
        (y.group.visible = !0),
        Zn.focus(),
        (z = 1),
        P || ($("Honk to start your goose parade.", 5), (P = !0)));
    }
    function yt() {
      sky.stop();
      (v.active &&
        !v.landImmediately(b) &&
        b.set(w.x, h.groundHeight(w.x, w.z), w.z),
        Lt(),
        It(!1),
        Tt(),
        mt(),
        (C = !1),
        (Gu.hidden = !1),
        (Vu.hidden = !0),
        (y.group.visible = !1),
        (T.group.visible = !0),
        (L = 0),
        ta(0));
    }
    function Mt(F) {
      (Lt(),
        It(!1),
        (lt = null),
        b.set(F.x, F.y ?? h.groundHeight(F.x, F.z), F.z),
        (S = F.yaw ?? S),
        (M = S),
        mt(),
        (z = 1));
    }
    function Ut(F) {
      if (F.stationId != null) {
        le.selectStation(F);
        return;
      }
      (le.disembarkAnywhere(), le.reset(), Lt(), It(!1));
      let it = F.placeId != null ? F : Hi(F, h, n),
        [ut, ot, At, Ht] = n.bounds,
        kt = St.clamp(it.x, ut + 2, At - 2),
        Ot = St.clamp(it.z, ot + 2, Ht - 2),
        Yt = h.findOpenPoint(kt, Ot, 70);
      if (h.blocked(...Yt, 0.5) || (h.isWater(...Yt) && !h.hasBridge(...Yt))) {
        $("There is no clear landing spot at this building.");
        return;
      }
      (b.set(Yt[0], h.groundHeight(...Yt), Yt[1]), (S = it.yaw), (M = S));
      if(F.shop)R=.23;
      let se =
        t.find((ee) => ee.building.id === F.id)?.name || F.name || F.short;
      ((lt = { id: F.id, x: Yt[0], z: Yt[1], y: b.y, name: se }),
        mt(),
        _t(),
        $("Arrived at " + (se || "your destination")));
    }
    let Jt = t.find((F) => F.code === "MC").building;
    function Kt(F) {
      return F.placeId != null
        ? F
        : F.id === Jt.id
          ? { x: -6.21, z: -21.01 }
          : Hi(F, h, n);
    }
    let Wt = G0(n, t, Ut, ls, Kt),
      le = X0({
        world: n,
        transit: g,
        map: Wt,
        terrain: h,
        landmarks: t,
        player: b,
        relocate: Mt,
        begin: _t,
        notify: $,
      });
    const sky = window.makeSkyRace({
      scene: r,
      player: b,
      world: n,
      terrain: h,
      flight: v,
      map: Wt,
      flat: forcedMap,
      types: {
        Group: Ft,
        Mesh: Nt,
        Torus: Es,
        Box: Zt,
        Basic: Ce,
        goose: fM,
        wing: pM,
      },
      sound: () => Ue.sound,
      touch: ci,
      reduce: vm,
      dialog: ct,
      playing: () => C,
      title: yt,
      launch: () => {
        Q(true);
        N = 0;
        jt("announce").classList.remove("show");
        return v.active;
      },
      clear: mt,
      redraw: () => En(0),
      notify: $,
      setPitch: (value) => {
        R = value;
      },
    });
    function Fe() {
      if (sky.active) return;
      if (xt()?.id === "map-dialog") {
        Tt();
        return;
      }
      (mt(), document.exitPointerLock?.(), Tt(), Wt.open(b, S, nt));
    }
    function In(F) {
      ku.honk({
        enabled: Ue.sound,
        joined: F,
        flock: E.following,
        riding: g.riding,
      });
    }
    function wn() {
      if (!C || xt() || sky.active) return;
      if (g.riding) {
        (In(0), $("Honk! The geese will meet you off the train."));
        return;
      }
      let F = E.honk(b);
      ((jt("count").textContent = E.following),
        In(F),
        $(
          F
            ? "Honk! " +
                F +
                (F === 1 ? " goose joined" : " geese joined") +
                " your flock."
            : E.following
              ? "Your flock honks back."
              : "No geese within earshot. Keep exploring.",
        ));
    }
    let vi = () => ct("credits-dialog");
    (document.querySelectorAll(".credit-link").forEach((F) => (F.onclick = vi)),
      (jt("elevation-credit").textContent =
        "Beyond the central campus, elevations come from the Ontario Provincial Digital Elevation Model (30 metres). Contains information licensed under the Open Government Licence \u2013 Ontario."),
      (jt("download-ion").onclick = () => {
        let F = document.createElement("a"),
          it = URL.createObjectURL(
            new Blob([JSON.stringify(ls)], { type: "application/json" }),
          );
        ((F.href = it),
          (F.download = "waterloo-ion-route.json"),
          F.click(),
          setTimeout(() => URL.revokeObjectURL(it), 3e4));
      }),
      (jt("download-data").onclick = () => {
        let F = document.createElement("a"),
          it = URL.createObjectURL(
            new Blob([JSON.stringify(n)], { type: "application/json" }),
          );
        ((F.href = it),
          (F.download = "waterloo-campus-map.json"),
          F.click(),
          setTimeout(() => URL.revokeObjectURL(it), 3e4));
      }),
      jt("flight-toggle")?.addEventListener("click", tt),
      jt("title-flight")?.addEventListener("click", Q));
    for (let [F, it] of [
      ["flight-up", 1],
      ["flight-down", -1],
    ]) {
      let ut = jt(F);
      if (!ut) continue;
      let ot = (At) => {
        it > 0 ? (X = At) : (H = At);
      };
      ut.addEventListener("pointerdown", (At) => {
        (ot(!0), ut.setPointerCapture(At.pointerId), At.preventDefault());
      });
      for (let At of ["pointerup", "pointercancel", "lostpointercapture"])
        ut.addEventListener(At, () => ot(!1));
      for (let At of ["keydown", "keyup"])
        ut.addEventListener(At, (Ht) => {
          ["Enter", "Space"].includes(Ht.code) &&
            (Ht.preventDefault(), Ht.stopPropagation(), ot(At === "keydown"));
        });
    }
    ((jt("play").onclick = _t),
      (jt("title-map").onclick = Fe),
      (jt("mini-button").onclick = Fe),
      (jt("honk").onclick = wn),
      (jt("bike-toggle").onclick = Xt),
      (jt("bike-brake").onclick = () => {
        ((G = 0), (J = !1));
      }),
      jt("bike-brake").addEventListener("pointerdown", (F) => {
        ((J = !0),
          F.currentTarget.setPointerCapture(F.pointerId),
          F.preventDefault());
      }));
    for (let F of ["pointerup", "pointercancel", "lostpointercapture"])
      jt("bike-brake").addEventListener(F, () => (J = !1));
    ((jt("pause").onclick = () => ct("pause-dialog")),
      (jt("return-title").onclick = yt),
      (jt("title-settings").onclick = jt("pause-settings").onclick =
        () => ct("settings-dialog")),
      document
        .querySelectorAll("[data-close]")
        .forEach((F) => (F.onclick = Tt)),
      document.querySelectorAll("dialog").forEach((F) => {
        (F.addEventListener("close", () => {
          (mt(), (U = performance.now()), C && !xt() && Zn.focus());
        }),
          (F.onclick = (it) => {
            it.target === F && F.close();
          }));
      }),
      window.addEventListener("blur", mt),
      document.addEventListener("visibilitychange", () => {
        (mt(), (U = performance.now()));
      }),
      window.addEventListener("resize", () => {
        Dt = !0;
      }),
      window.addEventListener("keydown", (F) => {
        let it = xt();
        if (it) {
          it.id === "map-dialog" &&
            F.code === "KeyM" &&
            !(F.target instanceof HTMLInputElement) &&
            (F.preventDefault(), Tt());
          return;
        }
        !C ||
          ![
            "KeyW",
            "KeyA",
            "KeyS",
            "KeyD",
            "KeyQ",
            "KeyE",
            "KeyH",
            "KeyM",
            "KeyF",
            "KeyB",
            "KeyG",
            "KeyC",
            "Space",
            "ArrowUp",
            "ArrowDown",
            "ArrowLeft",
            "ArrowRight",
            "Escape",
            "ShiftLeft",
            "ShiftRight",
          ].includes(F.code) ||
          (F.preventDefault(),
          rt.add(F.code),
          F.repeat ||
            (F.code === "KeyH" && wn(),
            F.code === "KeyB" && Xt(),
            F.code === "KeyG" && tt(),
            F.code === "KeyF" &&
              (v.active
                ? $("Land at a platform to board the ION.")
                : le.interact()),
            F.code === "KeyM" && Fe(),
            F.code === "Escape" && ct("pause-dialog")));
      }),
      window.addEventListener("keyup", (F) => rt.delete(F.code)));
    let an = null,
      Ai = null;
    function hs(F, it) {
      let ut = S - F * 0.004;
      ((!K || pt(b.x, b.z, ut)) && (S = ut),
        (R = St.clamp(R + it * 0.004, -0.08, 1.09)));
    }
    (Zn.addEventListener("pointerdown", (F) => {
      !C ||
        xt() ||
        sky.active ||
        document.pointerLockElement === Zn ||
        F.button !== 0 ||
        ((an = { id: F.pointerId, x: F.clientX, y: F.clientY, traveled: 0 }),
        Zn.setPointerCapture(F.pointerId));
    }),
      document.addEventListener("pointermove", (F) => {
        if (!C || xt() || sky.active) return;
        if (document.pointerLockElement === Zn) {
          hs(F.movementX, F.movementY);
          return;
        }
        if (!an || an.id !== F.pointerId) return;
        let it = F.clientX - an.x,
          ut = F.clientY - an.y;
        ((an.traveled += Math.abs(it) + Math.abs(ut)),
          hs(it, ut),
          (an.x = F.clientX),
          (an.y = F.clientY));
      }),
      Zn.addEventListener("pointerup", (F) => {
        if (!an || F.pointerId !== an.id) return;
        let it = an.traveled < 4;
        if (((an = null), it && F.pointerType === "mouse" && C && !xt()))
          try {
            Zn.requestPointerLock?.()?.catch(() => {});
          } catch {}
      }),
      Zn.addEventListener("pointercancel", () => (an = null)),
      Zn.addEventListener(
        "wheel",
        (F) => {
          !C ||
            xt() ||
            (F.preventDefault(), (_ = St.clamp(_ + F.deltaY * 0.008, 3, 11)));
        },
        { passive: !1 },
      ));
    let Kn = jt("joystick");
    function us(F) {
      let it = Kn.getBoundingClientRect(),
        ut = (F.clientX - it.left - it.width / 2) / 38,
        ot = (F.clientY - it.top - it.height / 2) / 38,
        At = Math.max(1, Math.hypot(ut, ot));
      ((st.x = ut / At),
        (st.y = ot / At),
        (Kn.firstElementChild.style.transform =
          "translate(" + st.x * 25 + "px," + st.y * 25 + "px)"));
    }
    (Kn.addEventListener("pointerdown", (F) => {
      Ai === null && ((Ai = F.pointerId), Kn.setPointerCapture(Ai), us(F));
    }),
      Kn.addEventListener("pointermove", (F) => {
        F.pointerId === Ai && us(F);
      }));
    function Qo(F) {
      F.pointerId === Ai &&
        ((Ai = null),
        (st.x = st.y = 0),
        (Kn.firstElementChild.style.transform = ""));
    }
    (Kn.addEventListener("pointerup", Qo),
      Kn.addEventListener("pointercancel", Qo));
    function jr(F) {
      if (sky.active && sky.hold(F)) F = 0;
      let it = g.ridePose();
      if (
        ((y.group.visible = !it),
        (x.group.visible = K && !it),
        (jt("bike-toggle").disabled = !!it),
        jt("flight-toggle") && (jt("flight-toggle").disabled = !!it),
        it)
      ) {
        (K && It(!1), v.active && Lt());
        let oe = Number(rt.has("KeyQ")) - Number(rt.has("KeyE"));
        ((S += oe * F * 1.95),
          b.set(it.x, it.y, it.z),
          (Y = 0),
          (z += F),
          z > 0.18 &&
            ((z = 0),
            le.refresh(),
            Wt.drawMini(b, it.yaw),
            (jt("here").textContent = "ION \xB7 " + it.direction)),
          N > 0 &&
            ((N -= F), N <= 0 && jt("announce").classList.remove("show")));
        return;
      }
      let ut = (...oe) => Number(oe.some((re) => rt.has(re))),
        ot = ut("KeyW", "ArrowUp") - ut("KeyS", "ArrowDown") - st.y,
        At = ut("KeyD", "ArrowRight") - ut("KeyA", "ArrowLeft") + st.x,
        Ht = ut("ShiftLeft", "ShiftRight") || Math.hypot(st.x, st.y) > 0.94;
      if (v.active) {
        let oe = v.landingTarget;
        if (oe && Math.hypot(oe.x - b.x, oe.z - b.z) > 2) {
          let re = Math.atan2(oe.x - b.x, oe.z - b.z),
            Oe = Math.atan2(Math.sin(re - S), Math.cos(re - S));
          S += St.clamp(Oe, -F * 1.1, F * 1.1);
        } else oe || (S += (ut("KeyQ") - ut("KeyE") - At) * F * 1.25);
        const steering = sky.active
          ? sky.controls(S, ot, Ht, F)
          : {
              heading: S,
              forward: ot,
              vertical: ut("Space") - ut("KeyC") + Number(X) - Number(H),
              fast: Ht,
            };
        S = steering.heading;
        ((k = v.update(F, b, S, steering)),
          (M = S),
          (Y = k.speed),
          y.group.position.copy(b),
          y.group.rotation.set(-k.pitch, S, k.bank, "YXZ"),
          v.active ||
            (y.setFlying?.(!1),
            y.group.rotation.set(0, S, 0, "YXZ"),
            It(!1),
            (et = !1),
            (at = 0.85),
            $("Back on the ground.", 3)),
          y.update(F, Y, 0, k),
          E.update(F, b, k),
          Vt(),
          $r(F),
          sky.update(F, S, k));
        return;
      }
      let kt, Ot;
      if (K) {
        q = St.damp(q, -At, 10, F);
        let oe = ut("KeyQ") - ut("KeyE") - At,
          re = S + oe * F * (0.65 + Math.min(Math.abs(G), 6) * 0.12);
        pt(b.x, b.z, re) && (S = re);
        let Oe = ut("Space") || J,
          Ni = Oe
            ? 0
            : ot > 0
              ? Math.min(1, ot) * (Ht ? 12 : 8.8)
              : Math.max(-1, ot) * 2.4,
          cn = Oe ? 14 : ot ? 4.2 : 2.5;
        ((G += St.clamp(Ni - G, -cn * F, cn * F)),
          (kt = Math.sin(S) * G * F),
          (Ot = Math.cos(S) * G * F));
      } else {
        S += (ut("KeyQ") - ut("KeyE")) * F * 1.95;
        let oe = Math.max(1, Math.hypot(ot, At)),
          re = Ht ? 8.3 : 3.7;
        ((kt = ((Math.sin(S) * ot - Math.cos(S) * At) * re * F) / oe),
          (Ot = ((Math.cos(S) * ot + Math.sin(S) * At) * re * F) / oe));
      }
      let [Yt, se, ee, fe] = n.bounds;
      function be(oe, re) {
        return K
          ? pt(oe, re, S)
          : oe >= Yt + 2 &&
              oe <= ee - 2 &&
              re >= se + 2 &&
              re <= fe - 2 &&
              !h.blocked(oe, re, 0.32) &&
              (!h.isWater(oe, re) || h.hasBridge(oe, re));
      }
      let De = b.x,
        Re = b.z,
        Ee = Math.ceil(Math.hypot(kt, Ot) / 0.22);
      for (let oe = 0; oe < Ee; oe++) {
        let re = b.x + kt / Ee,
          Oe = b.z + Ot / Ee;
        if (be(re, Oe)) {
          ((b.x = re), (b.z = Oe));
          continue;
        }
        if (K) {
          G = 0;
          break;
        }
        (kt && be(re, b.z) && (b.x = re), Ot && be(b.x, Oe) && (b.z = Oe));
      }
      b.y = h.groundHeight(b.x, b.z);
      let ae = Math.hypot(b.x - De, b.z - Re);
      if (((Y = F ? ae / F : 0), ae > 1e-4)) {
        let oe = Math.atan2(b.x - De, b.z - Re);
        M +=
          Math.atan2(Math.sin(oe - M), Math.cos(oe - M)) *
          (1 - Math.exp(-F * 14));
      }
      if ((y.group.position.copy(b), K)) {
        M = S;
        let oe = x.update(F, Math.sign(G) * Y, S, b, q);
        (y.group.rotation.set(oe.slope, S, oe.lean, "YXZ"),
          y.update(F, Y, oe.phase));
      } else (y.group.rotation.set(0, M, 0, "YXZ"), y.update(F, Y));
      (E.update(F, b, {
        airborne: !1,
        heading: S,
        pitch: 0,
        bank: 0,
        speed: Y,
        velocity: v.velocity,
        groundHeight: b.y,
      }),
        $r(F));
    }
    function $r(F) {
      if (
        (N > 0 && ((N -= F), N <= 0 && jt("announce").classList.remove("show")),
        (z += F),
        z > 0.21)
      ) {
        z = 0;
        let it = t
          .map((ot) => ({ l: ot, d: os(b.x, b.z, ot.building.ring) }))
          .sort((ot, At) => ot.d - At.d)[0];
        lt && Math.hypot(b.x - lt.x, b.y - lt.y, b.z - lt.z) > 4 && (lt = null);
        let ut = it.d < (it.l.code === "MC" && lt?.id !== Jt.id ? 12 : 51);
        ((jt("here").textContent =
          lt?.name || (ut ? it.l.name : h.location(b.x, b.z))),
          !sky.active &&
            ut &&
            !nt.has(it.l.code) &&
            (nt.add(it.l.code),
            nt.size === 4
              ? $(
                  "Campus tour complete! Your flock made it to all four landmarks.",
                  5,
                )
              : nt.size > 1 &&
                $(it.l.name + " \xB7 " + nt.size + " of 4 landmarks visited")),
          le.refresh(),
          v.active && (jt("platform-action").hidden = !0),
          Wt.drawMini(b, S));
      }
    }
    function Dl(F = 0) {
      if (B) {
        if (!K && !v.active && !g.riding && b.distanceToSquared(B) < 0.05) {
          ((y.group.visible = !1), a.position.set(b.x, b.y + 1.75, b.z));
          let At = St.clamp(0.462 - R, -0.8, 0.95);
          (ht
            .copy(a.position)
            .add(
              Gt.set(
                Math.sin(S) * Math.cos(At),
                Math.sin(At),
                Math.cos(S) * Math.cos(At),
              ).multiplyScalar(9),
            ),
            a.lookAt(ht),
            (a.fov = a.aspect < 0.85 ? 78 : 70),
            a.updateProjectionMatrix());
          return;
        }
        ((B = null), (y.group.visible = !g.riding));
      }
      if (g.riding) {
        let At = g.ridePose(),
          Ht = S - 0.6,
          kt = 22;
        (ht.set(At.x, At.y + 1.4, At.z),
          a.position.set(
            At.x - Math.sin(Ht) * kt,
            At.y + 10.2 + R * 2,
            At.z - Math.cos(Ht) * kt,
          ),
          a.lookAt(ht),
          (a.fov = a.aspect < 0.85 ? 72 : 62),
          a.updateProjectionMatrix());
        return;
      }
      if (v.active) {
        (ht.copy(b), (ht.y += 1.2));
        let At = a.aspect < 0.85 ? 43 : 29,
          Ht = St.clamp(R + 0.14, 0.12, 1.15);
        Gt.set(
          -Math.sin(S) * Math.cos(Ht),
          Math.sin(Ht),
          -Math.cos(S) * Math.cos(Ht),
        );
        let kt = At;
        for (let Yt = 2; Yt < At; Yt += 1.2)
          if (
            (Rt.copy(ht).addScaledVector(Gt, Yt),
            !v.clearAt(Rt.x, Rt.y, Rt.z, 0.25, 0.3))
          ) {
            kt = Math.max(2, Yt - 1.3);
            break;
          }
        Rt.copy(ht).addScaledVector(Gt, kt);
        let Ot = et ? 1 - Math.exp(-F * 5) : 1;
        (wt.lerp(Rt, Ot),
          a.position.copy(wt),
          Rt.copy(ht),
          (Rt.x -= Math.sin(S) * 5.7),
          (Rt.z -= Math.cos(S) * 5.7),
          vt.lerp(Rt, Ot),
          a.lookAt(vt),
          (et = !0),
          (a.fov = (a.aspect < 0.85 ? 74 : 64) + sky.kick),
          a.updateProjectionMatrix());
        return;
      }
      (ht.copy(b), (ht.y += 1.55));
      let it = Gt.set(
          -Math.sin(S) * Math.cos(R),
          Math.sin(R),
          -Math.cos(S) * Math.cos(R),
        ),
        ut = _;
      for (let At = 0.3; At < _; At += 0.36)
        if (
          (Rt.copy(ht).addScaledVector(it, At),
          h.blocked(Rt.x, Rt.z, 0.14) ||
            Rt.y + 0.16 > h.ceilingHeight(Rt.x, Rt.z) ||
            g.cameraBlocked(Rt.x, Rt.y, Rt.z))
        ) {
          ut = Math.max(0.25, At - 0.36);
          break;
        }
      (Rt.copy(ht).addScaledVector(it, ut),
        at > 0
          ? (a.position.lerp(Rt, 1 - Math.exp(-F * 5)),
            (at = Math.max(0, at - F)))
          : a.position.copy(Rt),
        (a.position.y = Math.max(
          a.position.y,
          h.groundHeight(a.position.x, a.position.z) + 0.38,
        )),
        a.lookAt(
          ht.x + Math.sin(S) * 3.3,
          ht.y + 1.48,
          ht.z + Math.cos(S) * 3.3,
        ));
      let ot = (a.aspect < 0.85 ? 69 : 59) + (Y > 5 ? 3 : 0);
      Math.abs(a.fov - ot) > 0.1 &&
        ((a.fov += (ot - a.fov) * 0.25), a.updateProjectionMatrix());
    }
    let Bl = {
      DP: [0.72, 148, 71, 23],
      MC: [1.32, 146, 65, 16],
      E7: [-2.68, 143, 52, 16],
      CMH: [-0.97, 163, 68, 20],
    };
    function ta(F) {
      (vm || (L += F), L > 18 && ((L = 0), (D = (D + 1) % t.length)));
      let it = t[D],
        [ut, ot, At, Ht] = Bl[it.code],
        kt = h.groundHeight(it.x, it.z),
        Ot = ut + (L - 5) * 0.014;
      (a.position.set(
        it.x + Math.sin(Ot) * ot,
        kt + At,
        it.z + Math.cos(Ot) * ot,
      ),
        ht.set(it.x, kt + Ht, it.z));
      let Yt = ot * (a.aspect > 1 ? 0.28 : 0.1);
      (Rt.copy(ht),
        (Rt.x -= Math.cos(Ot) * Yt),
        (Rt.z += Math.sin(Ot) * Yt),
        a.lookAt(Rt),
        (a.fov = a.aspect < 0.85 ? 62 : 53),
        a.updateProjectionMatrix(),
        T.group.position.set(a.aspect > 1 ? 6.1 : 5.3, 8.4, -42),
        T.group.scale.setScalar(a.aspect > 1 ? 1 : 0.73),
        vm || T.update(F),
        (jt("view-name").textContent = it.name));
    }
    ((jt("next-view").onclick = () => {
      ((D = (D + 1) % t.length), (L = 0));
    }),
      Zn.addEventListener("webglcontextlost", (F) => {
        (F.preventDefault(),
          (I = !1),
          (Ue.quality = "low"),
          ym(),
          Mm(
            "The graphics connection was interrupted. Reload to continue on Low graphics.",
          ));
      }));
    function En(F) {
      Dt && Et();
      let it = xt() ? 0 : F;
      (g.update(it),
        A.update(it),
        C ? (xt() || jr(F), Dl(F)) : (ta(it), E.refreshVisible(ht)),
        m.update(it, ht),
        p.update(it, ht),
        h.updateSurface(ht.x, ht.z),
        c.update(a, ht));
      if (overhead) {
        const pos = C ? b : t[D];
        mapView.render({
          x: pos.x,
          z: pos.z,
          y: b.y,
          yaw: g.ridePose()?.yaw ?? S,
          active: C,
          flying: v.active,
          cycling: K,
          riding: g.riding,
          flock: E.following,
          time: c.time,
          jacket: Ue.jacket,
          course: sky.active ? sky.course : null,
          gate: sky.index,
          ghost: sky.ghost,
          landmark: t[D].name,
        });
      } else e.render(r, a);
    }
    function ea(F) {
      if (!I) return;
      let it = (F - U) / 1e3;
      if (((U = F), !document.hidden)) {
        let ut = Math.max(0, Math.min(it, 0.075));
        if (
          ((Z += ut),
          (!xt() || Dt) && En(ut),
          Ue.quality === "auto" &&
            !xt() &&
            it > 0.002 &&
            it < 1.5 &&
            Z > 2 &&
            ((ft += it * 1e3), bt++, bt >= 36))
        ) {
          let ot = ft / bt,
            At = V;
          (ot > 26 && (V = Math.max(0.58, V - 0.13)),
            ot < 15 && (V = Math.min(ci ? 0.95 : 1, V + 0.05)),
            At !== V &&
              ((Dt = !0),
              h.setQuality(V < 0.75 ? "low" : ci ? "medium" : "high")),
            (ft = bt = 0));
        }
      }
      requestAnimationFrame(ea);
    }
    (Pl(93, "Painting the first view\u2026"),
      await Il(),
      yt(),
      Et(),
      En(0),
      (jt("play").disabled =
        jt("title-map").disabled =
        jt("title-ion").disabled =
          !1),
      jt("title-flight") && (jt("title-flight").disabled = !1),
      (jt("postcard").hidden = !1),
      (zi.hidden = !0),
      (jt("title-race").disabled = false));
    function W() {
      if (l !== (location.hash === "#dc-streetview")) {
        location.reload();
        return;
      }
      if (location.hash === "#race") {
        sky.brief();
        return;
      }
      if (location.hash === "#fly") {
        Q();
        return;
      }
      if (
        location.hash === "#st-jeromes" ||
        location.hash === "#choate-common"
      ) {
        let ot =
            location.hash === "#st-jeromes" ? "sju-courtyard" : "sju-choate",
          At = _l(n).find((Ht) => Ht.placeId === ot);
        At && (Ut(At), En(0));
        return;
      }
      const plaza = n.plaza?.places.find(place=>"#"+place.placeId===location.hash);
      if (plaza) {
        Ut(plaza);
        R = .035;
        En(0);
        return;
      }
      if (location.hash === "#m4" && u) {
        (Ut(u), En(0));
        return;
      }
      if (location.hash === "#nrb" && d) {
        (Ut(d), En(0));
        return;
      }
      if (location.hash === "#sj2") {
        let ot = n.buildings.find((At) => At.short === "SJ2");
        ot && (Ut(ot), En(0));
        return;
      }
      if (location.hash === "#dc-streetview") {
        let [ot, At] = [-80.5435577, 43.4726803],
          Ht =
            (ot - n.origin.lon) *
            111320 *
            Math.cos((n.origin.lat * Math.PI) / 180),
          kt = (n.origin.lat - At) * 110574,
          [Ot, Yt] = h.findOpenPoint(Ht, kt, 4);
        (le.disembarkAnywhere(),
          le.reset(),
          Mt({ x: Ot, z: Yt, yaw: ((180 - 82.2048) * Math.PI) / 180 }),
          _t(),
          (R = 0.2),
          (B = b.clone()),
          $("September 2014 \xB7 the former two-storey MC\u2013DC bridge", 5),
          En(0));
        return;
      }
      if (location.hash === "#dc-atrium") {
        let ot = n.buildings.find((At) => At.short === "DC" && !At.part);
        if (!ot) return;
        (Ut(ot),
          $("Walk through the red doors to cross the Davis Centre atrium.", 5),
          En(0));
        return;
      }
      let F = {
        "#rch-stairs": "RCH",
        "#sch-stairs": "SCH",
        "#dp-stairs": "DP",
      }[location.hash];
      if (F) {
        let ot = h.stairs?.view(F);
        if (!ot) return;
        (le.disembarkAnywhere(),
          le.reset(),
          Mt(ot),
          _t(),
          (jt("here").textContent = {
            RCH: "RCH steps",
            SCH: "South Campus Hall steps",
            DP: "Dana Porter Library steps",
          }[F]),
          $("Walk forward to descend the steps.", 5),
          En(0));
        return;
      }
      if (location.hash === "#slc" || location.hash === "#slc-bike") {
        let ot = n.buildings.find((At) => At.short === "SLC" && !At.part);
        if (!ot) return;
        (Ut(ot),
          location.hash === "#slc-bike" &&
            ((S = M = Math.atan2(-127.84 - b.x, -155.05 - b.z)), Xt()),
          En(0));
        return;
      }
      if (location.hash !== "#science-quad") return;
      let it = _l(n).find((ot) => ot.name === "Science Quad");
      if (!it) return;
      (Ut(it),
        Wt.showWalkingRoute(b, Jt).length > 1 &&
          $("Walk to MC \xB7 follow the line on your campus map.", 5),
        En(0));
    }
    (W(),
      jt("historical-bridge").addEventListener("click", (F) => {
        location.hash === "#dc-streetview" && (F.preventDefault(), Tt(), W());
      }),
      window.addEventListener("hashchange", W),
      requestAnimationFrame(ea));
  }
  var mb = setTimeout(() => {
    !zi.hidden &&
      !zi.classList.contains("failed") &&
      (Am.textContent = "Still building campus geometry\u2026");
  }, 12e3);
  pb()
    .catch((n) => {
      (console.error(n),
        Mm(n.message || "Campus could not start in this browser."));
    })
    .finally(() => clearTimeout(mb));
})();
