(() => {
  const { S, add, B, Cy, hemiLight, ambLight, sun } = FP.scene;
  const { attachGLB } = FP.models;

  // sky (dynamic gradient for deeper sunset transition)
  const skyCanvas = document.createElement("canvas");
  skyCanvas.width = 2;
  skyCanvas.height = 256;
  const skyCtx = skyCanvas.getContext("2d");
  const skyTex = new THREE.CanvasTexture(skyCanvas);
  const drawSky = (k) => {
    const lerpC = (a, b) => {
      const c1 = new THREE.Color(a);
      const c2 = new THREE.Color(b);
      return "#" + c1.lerp(c2, k).getHexString();
    };
    const g = skyCtx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, lerpC("#3e5c8a", "#120e2e"));
    g.addColorStop(0.38, lerpC("#b57d92", "#3d245c"));
    g.addColorStop(0.6, lerpC("#ee9a70", "#9c4176"));
    g.addColorStop(0.82, lerpC("#f9be82", "#df6b7d"));
    g.addColorStop(1, lerpC("#ffd69c", "#f79a74"));
    skyCtx.fillStyle = g;
    skyCtx.fillRect(0, 0, 2, 256);
    skyTex.needsUpdate = true;
  };
  drawSky(0);
  {
    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(150, 16, 16),
      new THREE.MeshBasicMaterial({
        map: skyTex,
        side: THREE.BackSide,
        fog: false,
      }),
    );
    S.add(sky);
  }

  const sunD = new THREE.Mesh(
    new THREE.SphereGeometry(5.2, 20, 20),
    new THREE.MeshBasicMaterial({ color: 0xffe8b0, fog: false }),
  );
  sunD.position.set(-28, 9.5, -120);
  const sunHalo = new THREE.Mesh(
    new THREE.SphereGeometry(9.5, 16, 16),
    new THREE.MeshBasicMaterial({
      color: 0xffb36b,
      transparent: true,
      opacity: 0.22,
      fog: false,
    }),
  );
  sunD.add(sunHalo);
  sun.position.set(-28, 22, -120);
  S.add(sunD);

  // water - fallback plane + ocean.glb + gentle coastal shimmer glints
  const wg = new THREE.PlaneGeometry(200, 200, 48, 48);
  wg.rotateX(-Math.PI / 2);
  const water = add(wg, 0x165e82, 0, -0.4, 0);
  water.userData.ocean = null;
  water.userData.oceanMat = null;

  const oceanGroup = new THREE.Group();
  S.add(oceanGroup);
  attachGLB("ocean.glb", oceanGroup, {
    size: 220,
    alignY: "center",
    offset: [0, -0.4, 0],
    beforeNormalize: (model) => {
      model.scale.set(1, 0.03, 1);
    },
    hide: [water],
    onLoad: (wrapper) => {
      wrapper.traverse((obj) => {
        if (!obj.isMesh || !obj.geometry) return;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (m) {
            m.color.setHex(0x165e82);
            m.emissive.setHex(0x09334d);
            m.emissiveIntensity = 0.22;
            m.roughness = 0.44;
            m.metalness = 0.14;
            water.userData.oceanMat = m;
          }
        });
        const pos = obj.geometry.attributes.position;
        water.userData.ocean = {
          pos,
          rest: Float32Array.from(pos.array),
        };
      });
    },
  });

  const waterGlints = new THREE.Group();
  S.add(waterGlints);
  const glintGeo = new THREE.BoxGeometry(0.45, 0.015, 0.12);
  for (let i = 0; i < 42; i++) {
    const t = i / 42;
    const z = -10 - t * 48;
    const spread = 1.8 + t * 9.5;
    const sunTrackX = (-28 / 120) * Math.abs(z);
    const m = new THREE.Mesh(
      glintGeo,
      new THREE.MeshBasicMaterial({
        color: 0xffd28a,
        transparent: true,
        opacity: 0.35,
      }),
    );
    const x = sunTrackX + (Math.random() - 0.5) * spread;
    m.position.set(x, -0.28, z);
    m.scale.x = 0.6 + t * 1.4;
    m.userData = {
      x0: x,
      ph: Math.random() * 6.28,
      sp: 1.5 + Math.random() * 1.8,
    };
    waterGlints.add(m);
  }

  // dock: narrower, shifted back, cozy front edge
  for (let z = 3.0; z > -5.9; z -= 0.55) {
    add(B(4.2, 0.12, 0.5), 0x9a6b3f, 0, 0, z);
  }

  [
    [-2.2, 2.8],
    [2.2, 2.8],
    [-2.2, 0.0],
    [2.2, 0.0],
    [-2.2, -2.8],
    [2.2, -2.8],
    [-2.2, -5.7],
    [2.2, -5.7],
  ].forEach((p) => add(Cy(0.1, 0.12, 1.1), 0x5a3d22, p[0], 0.1, p[1]));

  // chair (her seat) - fallback + Beach chair.glb
  const chair = new THREE.Group();
  chair.position.set(0, 0.06, -3.4);
  S.add(chair);
  add(B(0.9, 0.06, 0.8), 0x3c6fa8, 0, 0.44, 0, chair);
  add(B(0.9, 0.7, 0.06), 0x3c6fa8, 0, 0.79, 0.4, chair);
  add(B(0.06, 0.3, 0.06), 0x777777, -0.4, 0.24, -0.3, chair);
  add(B(0.06, 0.3, 0.06), 0x777777, 0.4, 0.24, -0.3, chair);
  add(B(0.08, 0.05, 0.7), 0x2d4f7a, -0.5, 0.74, 0.1, chair);
  add(B(0.08, 0.05, 0.7), 0x2d4f7a, 0.5, 0.74, 0.1, chair);
  attachGLB("Beach chair.glb", chair, {
    size: 1.35,
    rotation: [0, Math.PI, 0],
    clearParent: true,
  });

  // bucket of fish - fallback + Bucket of Fish.glb (kept clean at left dock edge)
  const bucket = new THREE.Group();
  bucket.position.set(-1.42, 0.06, -4.65);
  S.add(bucket);
  add(Cy(0.2, 0.16, 0.35, 10), 0x6a8aa0, 0, 0.14, 0, bucket);
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9;
    const f = new THREE.Group();
    f.position.set(
      Math.cos(a) * 0.1,
      0.32 + (i % 3) * 0.03,
      Math.sin(a) * 0.1,
    );
    f.rotation.set(Math.sin(a) * 0.6, a, Math.cos(a) * 0.6);
    add(B(0.34, 0.07, 0.12), i % 2 ? 0xc9c9d6 : 0xe8884a, 0, 0, 0, f);
    add(B(0.07, 0.1, 0.02), i % 2 ? 0xa9a9b8 : 0xd06a30, 0.19, 0, 0, f);
    bucket.add(f);
  }
  function colorizeBucketFish(wrapper) {
    const palettes = [
      { body: 0xe85d44, fin: 0xffab76, hi: 0xfff0e0 }, // Coral Snapper
      { body: 0x2f7ec4, fin: 0x7bd0e8, hi: 0xeaf6ff }, // Ocean Mackerel
      { body: 0xf09d22, fin: 0xffd966, hi: 0xfff6cc }, // Golden Dorado
      { body: 0x279b7e, fin: 0xff8599, hi: 0xe6fff5 }, // Tropical Wrasse
    ];

    wrapper.traverse((obj) => {
      if (!obj.isMesh || !obj.geometry || !obj.geometry.index) return;
      const geo = obj.geometry.clone();
      obj.geometry = geo;
      const pos = geo.attributes.position;
      const uv = geo.attributes.uv;
      const idx = geo.index.array;

      const keyToId = new Map();
      const vertGroup = new Int32Array(pos.count);
      for (let i = 0; i < pos.count; i++) {
        const k = `${Math.round(pos.getX(i) * 100000)},${Math.round(pos.getY(i) * 100000)},${Math.round(pos.getZ(i) * 100000)}`;
        if (!keyToId.has(k)) keyToId.set(k, keyToId.size);
        vertGroup[i] = keyToId.get(k);
      }

      const parent = Array.from({ length: keyToId.size }, (_, i) => i);
      const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));
      const union = (a, b) => {
        a = find(a);
        b = find(b);
        if (a !== b) parent[a] = b;
      };
      for (let i = 0; i < idx.length; i += 3) {
        union(vertGroup[idx[i]], vertGroup[idx[i + 1]]);
        union(vertGroup[idx[i + 1]], vertGroup[idx[i + 2]]);
      }

      const compVerts = new Map();
      const compOrder = [];
      for (let i = 0; i < pos.count; i++) {
        const r = find(vertGroup[i]);
        if (!compVerts.has(r)) {
          compVerts.set(r, []);
          compOrder.push(r);
        }
        compVerts.get(r).push(i);
      }

      const fishOfRoot = new Map();
      const bucketColorOfRoot = new Map();
      let fishIdx = -1;
      let plankIdx = 0;
      for (const r of compOrder) {
        const vs = compVerts.get(r);
        const n = vs.length;
        if (n === 269) {
          fishIdx++;
          fishOfRoot.set(r, fishIdx);
        } else if ((n === 75 || n === 143) && fishIdx >= 0) {
          fishOfRoot.set(r, fishIdx);
        } else if (n === 128 || n === 22) {
          bucketColorOfRoot.set(r, 0x8d9ba8); // brushed steel hoop & straps
        } else if (n === 48) {
          const minY = Math.min(...vs.map((i) => pos.getY(i)));
          if (minY > 0.004) {
            bucketColorOfRoot.set(r, 0xd4aa78); // handle grip
          } else {
            bucketColorOfRoot.set(r, plankIdx++ % 2 ? 0xc68e58 : 0xb57c48); // wooden staves
          }
        } else {
          bucketColorOfRoot.set(r, 0x9c6a3d); // bottom slats
        }
      }

      const colors = new Float32Array(pos.count * 3).fill(1);
      const col = new THREE.Color();
      for (let i = 0; i < pos.count; i++) {
        const r = find(vertGroup[i]);
        const f = fishOfRoot.get(r);
        if (f !== undefined) {
          const pal = palettes[f % palettes.length];
          const u = uv ? uv.getX(i) : 0.42;
          col.setHex(u < 0.45 ? pal.body : u < 0.5 ? pal.hi : pal.fin);
        } else {
          col.setHex(bucketColorOfRoot.get(r) ?? 0xb57c48);
        }
        colors[i * 3] = col.r;
        colors[i * 3 + 1] = col.g;
        colors[i * 3 + 2] = col.b;
      }
      geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

      obj.material = new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.45,
        metalness: 0.12,
      });
    });
  }

  attachGLB("Bucket of Fish.glb", bucket, {
    size: 1.05,
    rotation: [0, 0.6, 0],
    clearParent: true,
    onLoad: colorizeBucketFish,
  });

  // seagull perched on dock piling
  const perchedGull = new THREE.Group();
  perchedGull.position.set(-2.2, 0.65, -5.7);
  S.add(perchedGull);
  attachGLB("Seagull.glb", perchedGull, {
    height: 0.48,
    rotation: [0, 0.65, 0],
  });

  // dock lantern tucked neatly near the left edge
  add(Cy(0.04, 0.04, 0.4), 0x333333, -1.88, 0.3, -4.15);
  const lamp = add(
    new THREE.SphereGeometry(0.11, 10, 10),
    0xffd77a,
    -1.88,
    0.54,
    -4.15,
  );
  lamp.material = new THREE.MeshBasicMaterial({ color: 0xffe3a0 });
  const lampLight = new THREE.PointLight(0xffcf70, 0.45, 11);
  lampLight.position.set(-1.88, 0.62, -4.15);
  S.add(lampLight);
  const lighthouseLight = new THREE.PointLight(0xffe08a, 0, 35);
  lighthouseLight.position.set(11.1, 13.5, -45);
  S.add(lighthouseLight);

  // scenery
  const palm = (x, z, h, b = 0.55) => {
    add(Cy(0.12, 0.2, h), 0x7a5a3a, x, h / 2 + b, z);
    for (let i = 0; i < 6; i++) {
      const l = add(
        B(2, 0.05, 0.35),
        0x3f8a4a,
        x + Math.cos(i) * 0.9,
        h + b - 0.1,
        z + Math.sin(i) * 0.9,
      );
      l.rotation.y = -i;
      l.rotation.z = 0.3;
    }
  };

  // left island (island.glb with fallback)
  const leftIslandGroup = new THREE.Group();
  leftIslandGroup.position.set(-22, -1.8, -40);
  S.add(leftIslandGroup);
  const leftIslFallback = new THREE.Group();
  leftIslandGroup.add(leftIslFallback);
  const isl = add(
    new THREE.SphereGeometry(12, 16, 8),
    0xe8c88a,
    0,
    1.2,
    0,
    leftIslFallback,
  );
  isl.scale.y = 0.12;
  attachGLB("island.glb", leftIslandGroup, {
    size: 28,
    rotation: [0, 1.8, 0],
    alignY: "bottom",
    hide: [leftIslFallback],
  });

  // lighthouse island (island.glb + Lighthouse scene.glb grounded on top)
  const islandGroup = new THREE.Group();
  islandGroup.position.set(10, -1.8, -45);
  S.add(islandGroup);
  const isl2Fallback = add(
    new THREE.SphereGeometry(11, 20, 10),
    0x6fa070,
    0,
    0.9,
    0,
    islandGroup,
  );
  isl2Fallback.scale.y = 0.14;

  const lighthouse = new THREE.Group();
  S.add(lighthouse);
  const lighthouseFallback = new THREE.Group();
  lighthouse.add(lighthouseFallback);
  add(Cy(0.8, 1.3, 7, 10), 0xf4f0e6, 10, 3.95, -45, lighthouseFallback);
  add(Cy(0.85, 0.85, 0.6, 10), 0xc9463d, 10, 6.25, -45, lighthouseFallback);
  add(Cy(0.6, 0.6, 1, 10), 0xffe08a, 10, 7.35, -45, lighthouseFallback);
  add(
    new THREE.ConeGeometry(0.9, 0.8, 10),
    0xc9463d,
    10,
    8.25,
    -45,
    lighthouseFallback,
  );

  function trimLighthouseBase(model) {
    model.traverse((obj) => {
      if (!obj.isMesh || !obj.geometry || !obj.geometry.index) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => {
        if (m) m.side = THREE.DoubleSide;
      });
      const geo = obj.geometry.clone();
      obj.geometry = geo;
      const pos = geo.attributes.position;
      const idx = geo.index.array;
      const kept = [];
      const used = new Uint8Array(pos.count);
      for (let i = 0; i < idx.length; i += 3) {
        const a = idx[i];
        const b = idx[i + 1];
        const c = idx[i + 2];
        if (
          pos.getY(a) >= -0.5 &&
          pos.getY(b) >= -0.5 &&
          pos.getY(c) >= -0.5
        ) {
          kept.push(a, b, c);
          used[a] = used[b] = used[c] = 1;
        }
      }
      if (kept.length) {
        const ref = kept[0];
        const rx = pos.getX(ref);
        const ry = pos.getY(ref);
        const rz = pos.getZ(ref);
        for (let v = 0; v < pos.count; v++) {
          if (!used[v]) pos.setXYZ(v, rx, ry, rz);
        }
        pos.needsUpdate = true;
        geo.setIndex(kept);
        geo.computeBoundingBox();
        geo.computeBoundingSphere();
      }
    });
  }

  const lhX = 11.1;
  const lhZ = -45;
  let lhY = 3.8;
  let lhWrapper = null;

  const placeLighthouseOnIsland = () => {
    if (!lhWrapper) return;
    lighthouse.position.set(lhX, lhY, lhZ);
  };

  attachGLB("island.glb", islandGroup, {
    size: 30,
    alignY: "bottom",
    hide: [isl2Fallback],
    onLoad: () => {
      islandGroup.updateMatrixWorld(true);
      const samplePts = [
        [0, 0],
        [2.2, 0],
        [-2.2, 0],
        [0, 2.2],
        [0, -2.2],
      ];
      const hitYs = [];
      for (const [dx, dz] of samplePts) {
        const downRay = new THREE.Raycaster(
          new THREE.Vector3(lhX + dx, 25, lhZ + dz),
          new THREE.Vector3(0, -1, 0),
        );
        const hits = downRay.intersectObject(islandGroup, true);
        if (hits.length) hitYs.push(hits[0].point.y);
      }
      if (hitYs.length) {
        lhY = Math.min(...hitYs) - 0.5;
        placeLighthouseOnIsland();
      }
    },
  });

  attachGLB("Lighthouse scene.glb", lighthouse, {
    height: 11.5,
    rotation: [0, -0.7, 0],
    alignY: "bottom",
    beforeNormalize: trimLighthouseBase,
    hide: [lighthouseFallback],
    onLoad: (wrapper) => {
      lhWrapper = wrapper;
      lighthouseFallback.parent.remove(lighthouseFallback);
      placeLighthouseOnIsland();
    },
  });

  // right island (island2.glb)
  const rightIslandGroup = new THREE.Group();
  rightIslandGroup.position.set(46, -0.5, -26);
  S.add(rightIslandGroup);
  attachGLB("island2.glb", rightIslandGroup, {
    size: 28,
    rotation: [0, -0.8, 0],
    alignY: "bottom",
    onLoad: (wrapper) => {
      wrapper.traverse((obj) => {
        if (!obj.isMesh) return;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (m) m.side = THREE.DoubleSide;
        });
      });
    },
  });

  // distant coastal headlands tucked out on the outer horizon flanks (keeping sun & center sea open)
  [
    [-68, 0.8, -96, 16, 2.2, 5],
    [-52, 0.4, -98, 13, 1.4, 4],
    [54, 0.5, -97, 14, 1.6, 4],
    [72, 0.9, -95, 17, 2.4, 5],
  ].forEach(([x, y, z, sx, sy, sz]) => {
    const m = add(new THREE.ConeGeometry(1, 2, 7), 0x415674, x, y, z);
    m.scale.set(sx, sy, sz);
  });

  // boat - fallback + Boat.glb
  const boat = new THREE.Group();
  S.add(boat);
  add(B(2.4, 0.5, 0.8), 0x7a3b2a, 0, 0, 0, boat);
  add(Cy(0.05, 0.05, 3), 0x555555, 0, 1.8, 0, boat);
  {
    const sh = new THREE.Shape();
    sh.moveTo(0, 0);
    sh.lineTo(1.5, 0);
    sh.lineTo(0, 2.6);
    const s = new THREE.Mesh(
      new THREE.ShapeGeometry(sh),
      new THREE.MeshLambertMaterial({
        color: 0xfff4e0,
        side: THREE.DoubleSide,
      }),
    );
    s.position.set(0.1, 0.35, 0);
    boat.add(s);
  }
  attachGLB("Boat.glb", boat, {
    size: 4.4,
    rotation: [0, Math.PI / 2, 0],
    offset: [0, -0.2, 0],
    clearParent: true,
  });

  // clouds (shared material so they naturally darken with dusk)
  const clouds = [];
  const cloudMat = new THREE.MeshBasicMaterial({
    color: 0xfff0df,
    transparent: true,
    opacity: 0.86,
    fog: false,
  });
  for (let i = 0; i < 7; i++) {
    const g = new THREE.Group();
    for (let j = 0; j < 4; j++) {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(2 + (j % 2), 8, 6),
        cloudMat,
      );
      m.position.set(j * 2.2, 0, j % 2);
      m.scale.y = 0.5;
      g.add(m);
    }
    g.position.set(-90 + i * 28, 24 + (i % 3) * 6, -90 + (i % 2) * 40);
    S.add(g);
    clouds.push(g);
  }

  // flying seagulls - fallback + Flying seagull.glb (with animated wing-flap)
  const birds = [];
  for (let i = 0; i < 5; i++) {
    const g = new THREE.Group();
    const a = add(B(0.7, 0.03, 0.2), 0xffffff, 0.35, 0, 0, g);
    const b = add(B(0.7, 0.03, 0.2), 0xffffff, -0.35, 0, 0, g);
    g.userData = {
      a,
      b,
      r: 14 + i * 3,
      p: i * 1.3,
      h: 9 + i,
      glb: false,
      wingMeshes: [],
    };
    S.add(g);
    birds.push(g);
    attachGLB("Flying seagull.glb", g, {
      size: 1.5,
      rotation: [0, -Math.PI / 2, 0],
      alignY: "center",
      clearParent: true,
      onLoad: (wrapper) => {
        g.userData.glb = true;
        wrapper.traverse((obj) => {
          if (!obj.isMesh || !obj.geometry) return;
          obj.geometry = obj.geometry.clone();
          obj.geometry.computeBoundingBox();
          const bb = obj.geometry.boundingBox;
          const zCenter = (bb.min.z + bb.max.z) / 2;
          const halfSpan = Math.max(bb.max.z - zCenter, zCenter - bb.min.z, 10);
          const pos = obj.geometry.attributes.position;
          g.userData.wingMeshes.push({
            pos,
            rest: Float32Array.from(pos.array),
            zCenter,
            halfSpan,
          });
        });
      },
    });
  }

  // island behind the fisherwoman (island2.glb taller & connected directly to the dock)
  {
    const backIslandGroup = new THREE.Group();
    backIslandGroup.position.set(0, -0.5, 13.8);
    S.add(backIslandGroup);

    const shoreFallback = add(
      new THREE.SphereGeometry(9, 20, 8),
      0xe8c88a,
      0,
      -0.6,
      11,
    );
    shoreFallback.scale.y = 0.16;

    attachGLB("island2.glb", backIslandGroup, {
      size: 24,
      rotation: [0, 0.38, 0],
      alignY: "bottom",
      beforeNormalize: (model) => {
        model.scale.set(1, 1.3, 1);
      },
      hide: [shoreFallback],
      onLoad: (wrapper) => {
        wrapper.traverse((obj) => {
          if (!obj.isMesh) return;
          const mats = Array.isArray(obj.material)
            ? obj.material
            : [obj.material];
          mats.forEach((m) => {
            if (m) m.side = THREE.DoubleSide;
          });
        });
        backIslandGroup.updateMatrixWorld(true);
        // Raycast horizontally from dock toward +Z at dock level to snap the shore flush to z = 2.9
        const fwdRay = new THREE.Raycaster(
          new THREE.Vector3(0, 0.25, -2),
          new THREE.Vector3(0, 0, 1),
        );
        const hits = fwdRay.intersectObject(backIslandGroup, true);
        if (hits.length) {
          backIslandGroup.position.z += 2.9 - hits[0].point.z;
        }
      },
    });
  }

  let lastSunsetK = -1;
  const fogDay = new THREE.Color(0xebb490);
  const fogNight = new THREE.Color(0x2c1b3e);
  const sunDay = new THREE.Color(0xffe3a3);
  const sunDeep = new THREE.Color(0xff7054);
  const haloDay = new THREE.Color(0xffbd7a);
  const haloDeep = new THREE.Color(0xff5a8a);
  const dirDay = new THREE.Color(0xffbe7d);
  const dirDeep = new THREE.Color(0xf47a8e);
  const hemiSkyDay = new THREE.Color(0xffdfb8);
  const hemiSkyDeep = new THREE.Color(0x704982);
  const hemiGndDay = new THREE.Color(0x385878);
  const hemiGndDeep = new THREE.Color(0x1a1e42);
  const oceanDay = new THREE.Color(0x1b4f78);
  const oceanDeep = new THREE.Color(0x16244b);
  const oceanEmissiveDay = new THREE.Color(0x0c3452);
  const oceanEmissiveDeep = new THREE.Color(0x241d4a);
  const cloudDay = new THREE.Color(0xffe8d2);
  const cloudDeep = new THREE.Color(0x70456f);

  function setSunset(k) {
    const t = Math.max(0, Math.min(1, k));
    if (Math.abs(t - lastSunsetK) < 0.005) return;
    lastSunsetK = t;
    drawSky(t);
    S.fog.color.copy(fogDay).lerp(fogNight, t);
    sunD.position.y = 9.5 - 4.2 * t;
    sunD.material.color.copy(sunDay).lerp(sunDeep, t);
    sunHalo.material.color.copy(haloDay).lerp(haloDeep, t);
    sunHalo.material.opacity = 0.22 + 0.12 * t;
    sun.position.set(-28, 22 - 8 * t, -120);
    sun.color.copy(dirDay).lerp(dirDeep, t);
    sun.intensity = 0.82 - 0.37 * t;
    hemiLight.color.copy(hemiSkyDay).lerp(hemiSkyDeep, t);
    hemiLight.groundColor.copy(hemiGndDay).lerp(hemiGndDeep, t);
    hemiLight.intensity = 0.78 - 0.36 * t;
    ambLight.intensity = 0.18 - 0.06 * t;
    cloudMat.color.copy(cloudDay).lerp(cloudDeep, t);
    cloudMat.opacity = 0.86 - 0.3 * t;
    lampLight.intensity = 0.45 + 2.1 * t;
    lighthouseLight.intensity = 2.6 * t;
    if (water.userData.oceanMat) {
      const m = water.userData.oceanMat;
      m.color.copy(oceanDay).lerp(oceanDeep, t);
      m.emissive.copy(oceanEmissiveDay).lerp(oceanEmissiveDeep, t);
      m.emissiveIntensity = 0.22 + 0.08 * t;
      m.roughness = 0.44 + 0.08 * t;
      m.metalness = 0.14;
    } else {
      water.material.color.copy(oceanDay).lerp(oceanDeep, t);
      water.material.emissive.copy(oceanEmissiveDay).lerp(oceanEmissiveDeep, t);
      water.material.emissiveIntensity = 0.18 + 0.08 * t;
    }
  }

  FP.world = { water, waterGlints, boat, clouds, birds, chair, setSunset };
})();
