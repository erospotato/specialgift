(() => {
  const { S, C, M, add, B, Cy } = FP.scene;
  const { attachGLB } = FP.models;

  // fishing hook (fishHook.glb with sphere fallback) + caught junk (Boots.glb, Kelp.glb)
  const bob = new THREE.Group();
  bob.position.set(0, -0.35, -9.0);
  S.add(bob);
  const bobFallback = add(
    new THREE.SphereGeometry(0.1, 8, 8),
    0xd94f4f,
    0,
    0,
    0,
    bob,
  );
  attachGLB("fishHook.glb", bob, {
    height: 0.36,
    rotation: [0, 0.35, 0],
    alignY: "top",
    offset: [0, 0.05, 0],
    hide: [bobFallback],
    onLoad: (wrapper) => {
      C.updateMatrixWorld(true);
      bob.updateMatrixWorld(true);
      const bobInv = new THREE.Matrix4().copy(bob.matrixWorld).invert();
      let bestY = -Infinity;
      const eyeLocal = new THREE.Vector3(0, 0, 0);
      const tmp = new THREE.Vector3();
      wrapper.traverse((obj) => {
        if (!obj.isMesh) return;
        obj.material = new THREE.MeshStandardMaterial({
          color: 0xd8e2ec,
          metalness: 0.55,
          roughness: 0.3,
          emissive: 0x334455,
          emissiveIntensity: 0.2,
        });
        if (!obj.geometry) return;
        const pos = obj.geometry.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          tmp
            .fromBufferAttribute(pos, i)
            .applyMatrix4(obj.matrixWorld)
            .applyMatrix4(bobInv);
          if (tmp.y > bestY) {
            bestY = tmp.y;
            eyeLocal.copy(tmp);
          }
        }
      });
      bob.userData.eyeLocal = eyeLocal;
    },
  });
  const junk = new THREE.Group();
  junk.position.set(0, -0.3, 0);
  junk.visible = false;
  bob.add(junk);

  const junkBoot = new THREE.Group();
  add(B(0.25, 0.15, 0.1), 0x6b4a2b, 0, 0, 0, junkBoot);
  junk.add(junkBoot);
  attachGLB("Boots.glb", junkBoot, {
    size: 0.42,
    alignY: "center",
    clearParent: true,
  });

  const junkKelp = new THREE.Group();
  add(B(0.25, 0.15, 0.1), 0x3f8a4a, 0, 0, 0, junkKelp);
  junk.add(junkKelp);
  attachGLB("Kelp.glb", junkKelp, {
    size: 0.5,
    alignY: "center",
    clearParent: true,
  });

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.25, 0.015, 6, 20),
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.5,
    }),
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.set(0, -0.38, -9.0);
  S.add(ring);

  // fishing rod on dock (shown after putting rod down) - fallback + Fishing pole.glb
  const rodDock = new THREE.Group();
  rodDock.position.set(0.9, 0.09, -3.5);
  rodDock.visible = false;
  S.add(rodDock);
  add(Cy(0.012, 0.03, 3.2, 6), 0x2a2a2a, 0, 0, 0, rodDock).rotation.x =
    Math.PI / 2;
  attachGLB("Fishing pole.glb", rodDock, {
    size: 3.2,
    rotation: [-Math.PI / 2, 0, 0],
    alignY: "bottom",
    clearParent: true,
  });

  // fishing rod in hand - fallback + Fishing pole.glb
  const rod = new THREE.Group();
  rod.position.set(0.16, -0.5, -0.35);
  rod.rotation.set(0.4, 0.05, 0);
  C.add(rod);
  const rodFallback = new THREE.Group();
  rod.add(rodFallback);
  {
    const g = Cy(0.012, 0.03, 3.2, 6);
    g.translate(0, 1.6, 0);
    g.rotateX(-Math.PI / 2);
    rodFallback.add(new THREE.Mesh(g, M(0x2a2a2a)));
    add(B(0.1, 0.1, 0.4), 0x7a3b2a, 0, 0, 0.1, rodFallback);
  }
  attachGLB("Fishing pole.glb", rod, {
    size: 3.3,
    rotation: [-Math.PI / 2, 0, 0],
    alignY: "center",
    offset: [0, 0, -1.55],
    hide: [rodFallback],
    onLoad: (wrapper) => {
      C.updateMatrixWorld(true);
      const rodInv = new THREE.Matrix4().copy(rod.matrixWorld).invert();
      let bestZ = Infinity;
      const tipLocal = new THREE.Vector3(0, 0, -3.2);
      const tmp = new THREE.Vector3();
      wrapper.traverse((obj) => {
        if (!obj.isMesh || !obj.geometry) return;
        const pos = obj.geometry.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          tmp
            .fromBufferAttribute(pos, i)
            .applyMatrix4(obj.matrixWorld)
            .applyMatrix4(rodInv);
          if (tmp.z < bestZ) {
            bestZ = tmp.z;
            tipLocal.copy(tmp);
          }
        }
      });
      rod.userData.tipLocal = tipLocal;
    },
  });

  add(B(0.14, 0.5, 0.14), 0xd7a77a, 0.18, -0.55, -0.2, C).rotation.x = -1.2;
  add(B(0.14, 0.5, 0.14), 0xd7a77a, -0.15, -0.55, -0.25, C).rotation.x = -1.2;

  const lg = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(),
    new THREE.Vector3(),
  ]);
  const line = new THREE.Line(
    lg,
    new THREE.LineBasicMaterial({ color: 0xffffff }),
  );
  line.frustumCulled = false;
  S.add(line);

  // parcel - fallback + Present.glb
  const box = new THREE.Group();
  box.userData.glb = false;
  S.add(box);
  const boxFallback = new THREE.Group();
  box.add(boxFallback);
  add(B(0.8, 0.5, 0.8), 0xc99a5b, 0, 0.25, 0, boxFallback);
  const lid = new THREE.Group();
  lid.position.set(0, 0.5, -0.4);
  boxFallback.add(lid);
  add(B(0.84, 0.08, 0.84), 0xb88646, 0, 0, 0.4, lid);
  add(B(0.12, 0.09, 0.84), 0xd94f4f, 0, 0.01, 0.4, lid);
  const presentWrap = new THREE.Group();
  box.add(presentWrap);
  attachGLB("Present.glb", presentWrap, {
    size: 0.95,
    alignY: "bottom",
    hide: [boxFallback],
    onLoad: () => {
      box.userData.glb = true;
    },
  });
  const glow = new THREE.PointLight(0xffd97a, 0, 4);
  glow.position.set(0, 0.6, 0);
  box.add(glow);

  // 3D sparkles around the gift when opening
  const sparkles = new THREE.Group();
  sparkles.visible = false;
  box.add(sparkles);
  const sparkleColors = [0xfff3a8, 0xffd97a, 0xffffff, 0xffb3c6];
  const sparkleGeo = new THREE.OctahedronGeometry(0.065, 0);
  for (let i = 0; i < 18; i++) {
    const m = new THREE.Mesh(
      sparkleGeo,
      new THREE.MeshBasicMaterial({
        color: sparkleColors[i % sparkleColors.length],
        transparent: true,
        opacity: 0,
      }),
    );
    m.userData = {
      a: (i / 18) * Math.PI * 2 + (i % 3) * 0.25,
      r: 0.38 + (i % 4) * 0.14,
      h: 0.35 + (i % 5) * 0.22,
      spd: 1.5 + (i % 3) * 0.5,
      ph: i * 0.7,
      sc: 0.7 + (i % 4) * 0.25,
    };
    sparkles.add(m);
  }

  box.position.set(4.6, 0.1, -5.0);

  // cat factory shared by the orange cat and black cat
  function buildCat({ fur, accentFur, eyeColor, hasShades, hasPullArm }) {
    const root = new THREE.Group();
    S.add(root);
    add(B(0.9, 0.4, 0.4), fur, 0, 0.45, 0, root);
    const hd = new THREE.Group();
    hd.position.set(0.55, 0.6, 0);
    root.add(hd);
    add(B(0.4, 0.36, 0.36), fur, 0, 0, 0, hd);
    [0.12, -0.12].forEach((z) => {
      add(new THREE.ConeGeometry(0.08, 0.16, 4), fur, 0.02, 0.26, z, hd);
      add(
        new THREE.ConeGeometry(0.04, 0.1, 4),
        0xf4a9bd,
        0.04,
        0.25,
        z,
        hd,
      );
    });
    const eyeArr = [];
    [0.09, -0.09].forEach((z) => {
      const eye = new THREE.Group();
      eye.position.set(0.195, 0.055, z);
      hd.add(eye);
      add(B(0.02, 0.065, 0.055), eyeColor, 0, 0, 0, eye);
      add(B(0.024, 0.045, 0.026), 0x1b1510, 0.004, 0, 0, eye);
      eyeArr.push(eye);
    });
    add(B(0.04, 0.04, 0.06), 0xf4a9bd, 0.21, -0.04, 0, hd);

    let sh = null;
    if (hasShades) {
      sh = new THREE.Group();
      sh.position.set(0.22, 0.06, 0);
      hd.add(sh);
      [0.09, -0.09].forEach((z) => {
        const lens = add(Cy(0.072, 0.072, 0.032, 20), 0x111111, 0, 0, z, sh);
        lens.rotation.z = Math.PI / 2;
        const rim = add(
          new THREE.TorusGeometry(0.072, 0.009, 6, 20),
          0x2b2b2b,
          0.012,
          0,
          z,
          sh,
        );
        rim.rotation.y = Math.PI / 2;
      });
      add(B(0.03, 0.02, 0.06), 0x2b2b2b, 0.01, 0.02, 0, sh);
      add(B(0.2, 0.02, 0.02), 0x2b2b2b, -0.1, 0.02, 0.165, sh);
      add(B(0.2, 0.02, 0.02), 0x2b2b2b, -0.1, 0.02, -0.165, sh);
    }

    [1, -1].forEach((sg) =>
      [-1, 0, 1].forEach((i) => {
        const w = add(
          B(0.01, 0.01, 0.32),
          0xffffff,
          0.2,
          -0.06 + i * 0.03,
          sg * 0.2,
          hd,
        );
        w.rotation.x = -sg * i * 0.25;
        w.rotation.y = sg * 0.15;
      }),
    );

    const t1 = new THREE.Group();
    t1.position.set(-0.45, 0.5, 0);
    root.add(t1);
    add(B(0.1, 0.3, 0.1), fur, 0, 0.15, 0, t1);
    const t2 = new THREE.Group();
    t2.position.set(0, 0.3, 0);
    t1.add(t2);
    add(B(0.09, 0.28, 0.09), fur, 0, 0.14, 0, t2);
    const t3 = new THREE.Group();
    t3.position.set(0, 0.28, 0);
    t3.rotation.z = -0.7;
    t2.add(t3);
    add(B(0.09, 0.2, 0.09), accentFur, 0, 0.1, 0, t3);

    const legArr = [
      [0.3, 0.15],
      [0.3, -0.15],
      [-0.3, 0.15],
      [-0.3, -0.15],
    ].map((p) => add(B(0.1, 0.3, 0.1), accentFur, p[0], 0.15, p[1], root));

    let arm = null;
    if (hasPullArm) {
      arm = new THREE.Group();
      arm.position.set(0.34, 0.36, 0.16);
      arm.visible = false;
      root.add(arm);
      add(B(0.76, 0.1, 0.1), fur, 0.38, 0, 0, arm);
      add(B(0.14, 0.12, 0.13), accentFur, 0.76, -0.02, 0, arm);
    }

    return {
      root,
      head: hd,
      eyes: eyeArr,
      shades: sh,
      tail: t1,
      tail2: t2,
      tail3: t3,
      legs: legArr,
      pullArm: arm,
    };
  }

  const catRig = buildCat({
    fur: 0xe38a3d,
    accentFur: 0xc9712a,
    eyeColor: 0xffe066,
    hasShades: true,
    hasPullArm: true,
  });
  const {
    root: cat,
    head,
    eyes,
    shades,
    tail,
    tail2,
    tail3,
    legs,
    pullArm,
  } = catRig;

  const blackCatRig = buildCat({
    fur: 0x22202a,
    accentFur: 0x33303f,
    eyeColor: 0x9fe870,
    hasShades: false,
    hasPullArm: false,
  });
  const blackCat = blackCatRig.root;
  blackCat.userData.baseScale = 0.68;
  blackCat.scale.setScalar(blackCat.userData.baseScale);
  blackCat.visible = false;

  // bouquet - paws + fallback + Roses.glb
  const bq = new THREE.Group();
  bq.position.set(0.98, 0.12, 0);
  bq.visible = false;
  cat.add(bq);
  [0.17, -0.17].forEach((z) =>
    add(B(0.1, 0.12, 0.1), 0xe38a3d, 0, 0.12, z, bq),
  );
  const bqFlowers = new THREE.Group();
  bq.add(bqFlowers);
  add(
    new THREE.ConeGeometry(0.17, 0.42, 8),
    0xf4c6d8,
    0,
    0.1,
    0,
    bqFlowers,
  ).rotation.z = Math.PI;
  add(
    new THREE.SphereGeometry(0.17, 8, 6),
    0x3f8a4a,
    0,
    0.33,
    0,
    bqFlowers,
  ).scale.y = 0.45;
  [0, 1, 2, 3, 4].forEach((i) => {
    const a = i * 1.256;
    add(
      new THREE.SphereGeometry(0.065, 8, 8),
      i % 2 ? 0xd62f4b : 0xb81d3a,
      Math.cos(a) * 0.07,
      0.42 + (i % 2) * 0.03,
      Math.sin(a) * 0.07,
      bqFlowers,
    );
  });
  [0, 1, 2, 3].forEach((i) => {
    const a = i * 1.57 + 0.7;
    const g = new THREE.Group();
    g.position.set(Math.cos(a) * 0.13, 0.4, Math.sin(a) * 0.13);
    g.rotation.set(Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6);
    bqFlowers.add(g);
    add(new THREE.ConeGeometry(0.06, 0.16, 6), 0xfdf8ff, 0, 0.08, 0, g);
    add(new THREE.SphereGeometry(0.025, 6, 6), 0xf5a623, 0, 0.17, 0, g);
  });
  attachGLB("Roses.glb", bqFlowers, {
    height: 0.55,
    offset: [0, -0.05, 0],
    clearParent: true,
  });

  cat.position.set(3.0, 0.1, -5.0);
  cat.userData.baseScale = 0.72;
  cat.scale.setScalar(cat.userData.baseScale);

  // jet ski + spray
  const jet = new THREE.Group();
  S.add(jet);
  add(B(2.2, 0.35, 0.8), 0xf2c230, 0, -0.1, 0, jet);
  add(B(0.6, 0.25, 0.7), 0xf2c230, -1.3, -0.05, 0, jet);
  add(B(1.4, 0.04, 0.5), 0x222222, 0.1, 0.1, 0, jet);
  add(B(0.06, 0.3, 0.5), 0x333333, -0.95, 0.25, 0, jet);
  add(Cy(0.01, 0.01, 1), 0x555555, 1, 0.6, 0.3, jet);
  add(B(0.4, 0.25, 0.02), 0xd94f4f, 1.2, 0.9, 0.3, jet);

  const spray = [];
  for (let i = 0; i < 14; i++) {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 6, 6),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.8,
      }),
    );
    S.add(m);
    spray.push(m);
  }
  [jet, cat, box, ...spray].forEach((o) => (o.visible = false));

  // boombox on the dock edge - fallback + Radio.glb
  const bb = new THREE.Group();
  bb.position.set(-0.55, 0.06, -5.55);
  bb.rotation.y = 0.35;
  bb.userData.glb = false;
  S.add(bb);

  const bbFallback = new THREE.Group();
  bb.add(bbFallback);
  add(B(0.9, 0.42, 0.3), 0x2f3a4a, 0, 0.21, 0, bbFallback);
  add(B(0.9, 0.05, 0.3), 0x8a96a8, 0, 0.44, 0, bbFallback);
  add(B(0.5, 0.04, 0.04), 0x555555, 0, 0.52, 0, bbFallback);
  [-0.2, 0.2].forEach((x) =>
    add(B(0.04, 0.08, 0.04), 0x555555, x, 0.48, 0, bbFallback),
  );
  const spk = [-0.28, 0.28].map((x) => {
    const g = new THREE.Group();
    g.position.set(x, 0.2, 0.16);
    bbFallback.add(g);
    add(Cy(0.12, 0.12, 0.04, 16), 0x111111, 0, 0, 0, g).rotation.x =
      Math.PI / 2;
    add(Cy(0.05, 0.05, 0.05, 12), 0x777777, 0, 0, 0, g).rotation.x =
      Math.PI / 2;
    return g;
  });
  add(B(0.22, 0.12, 0.02), 0xd8d2c0, 0, 0.3, 0.16, bbFallback);
  add(B(0.06, 0.04, 0.02), 0xd94f4f, -0.1, 0.1, 0.16, bbFallback);
  add(B(0.06, 0.04, 0.02), 0x6fc27a, 0, 0.1, 0.16, bbFallback);
  add(B(0.06, 0.04, 0.02), 0xe0b04a, 0.1, 0.1, 0.16, bbFallback);
  add(
    Cy(0.008, 0.008, 0.5, 5),
    0xcccccc,
    0.38,
    0.65,
    -0.08,
    bbFallback,
  ).rotation.z = -0.4;

  attachGLB("Radio.glb", bb, {
    size: 0.9,
    clearParent: true,
    onLoad: (wrapper) => {
      bb.userData.glb = true;
      const palette = {
        Black: 0x5a95c4, // main boombox body
        DarkGrey: 0x42617d, // speaker cones & deck
        LightGrey: 0xf4efe4, // handle & antenna
        Red: 0xff5555, // accent button
      };
      wrapper.traverse((obj) => {
        if (!obj.isMesh) return;
        const recolor = (m) => {
          if (!m) return m;
          const hex = palette[m.name] ?? 0x8a96a8;
          return new THREE.MeshLambertMaterial({
            color: hex,
            emissive: hex,
            emissiveIntensity: 0.15,
          });
        };
        obj.material = Array.isArray(obj.material)
          ? obj.material.map(recolor)
          : recolor(obj.material);
      });
    },
  });

  // bouquet held in player's hands after taking it from the cat
  const handBouquet = new THREE.Group();
  handBouquet.position.set(-0.22, -0.58, -0.44);
  handBouquet.rotation.set(0.18, 0.2, 0.12);
  handBouquet.visible = false;
  C.add(handBouquet);
  attachGLB("Roses.glb", handBouquet, {
    height: 0.48,
    alignY: "bottom",
  });

  // falling rose petals when taking the bouquet
  const petals = new THREE.Group();
  petals.visible = false;
  S.add(petals);
  const petalGeo = new THREE.BoxGeometry(0.06, 0.012, 0.045);
  const petalColors = [0xd62f4b, 0xe84d6a, 0xff7a96];
  for (let i = 0; i < 14; i++) {
    const m = new THREE.Mesh(
      petalGeo,
      new THREE.MeshBasicMaterial({
        color: petalColors[i % petalColors.length],
        transparent: true,
        opacity: 0.95,
      }),
    );
    m.userData = {
      x: 0.35 + (Math.random() - 0.5) * 0.8,
      y: 1.0 + Math.random() * 0.5,
      z: -4.6 + (Math.random() - 0.5) * 0.8,
      vy: 0.35 + Math.random() * 0.25,
      ph: Math.random() * 6.28,
    };
    petals.add(m);
  }

  // floating sky lanterns rising from the dock during deeper sunset
  const lanterns = new THREE.Group();
  lanterns.visible = false;
  S.add(lanterns);
  const lanternGeo = new THREE.BoxGeometry(0.28, 0.38, 0.28);
  for (let i = 0; i < 10; i++) {
    const g = new THREE.Group();
    const m = new THREE.Mesh(
      lanternGeo,
      new THREE.MeshBasicMaterial({
        color: i % 2 ? 0xffb84d : 0xff9248,
        transparent: true,
        opacity: 0.92,
      }),
    );
    g.add(m);
    const core = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.18, 0.16),
      new THREE.MeshBasicMaterial({ color: 0xfff3b0 }),
    );
    core.position.y = -0.04;
    g.add(core);
    g.userData = {
      x0: -2.2 + (i % 5) * 1.15 + (i > 4 ? 0.4 : 0),
      y0: 0.3 + (i % 3) * 0.35,
      z0: -5.4 + (i % 2) * 1.6,
      spd: 0.55 + (i % 4) * 0.16,
      ph: i * 1.1,
      delay: i * 0.55,
    };
    lanterns.add(g);
  }

  // fireflies appearing as the sky darkens
  const fireflies = new THREE.Group();
  fireflies.visible = false;
  S.add(fireflies);
  const ffGeo = new THREE.SphereGeometry(0.015, 6, 6);
  for (let i = 0; i < 34; i++) {
    const m = new THREE.Mesh(
      ffGeo,
      new THREE.MeshBasicMaterial({
        color: i % 3 ? 0xeaff85 : 0xffe48a,
        transparent: true,
        opacity: 0,
      }),
    );
    m.userData = {
      x: (Math.random() - 0.5) * 14,
      y: 0.4 + Math.random() * 3.8,
      z: -2 - Math.random() * 14,
      ph: Math.random() * 6.28,
      sp: 0.6 + Math.random() * 0.9,
    };
    fireflies.add(m);
  }

  // starry sky + shining 4-point sparkle stars appearing as sunset deepens
  const stars = new THREE.Group();
  stars.visible = false;
  S.add(stars);
  let starFieldMat;
  const shiningStars = [];
  const constellationMats = [];
  {
    const count = 240;
    const pos = new Float32Array(count * 3);
    const cols = new Float32Array(count * 3);
    const palette = [
      new THREE.Color(0xfffdf2),
      new THREE.Color(0xffe8a3),
      new THREE.Color(0xdbe8ff),
    ];
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = 0.16 + Math.random() * 1.15;
      const r = 128 + (Math.random() - 0.5) * 10;
      pos[i * 3] = Math.cos(theta) * Math.cos(phi) * r;
      pos[i * 3 + 1] = Math.sin(phi) * r;
      pos[i * 3 + 2] = Math.sin(theta) * Math.cos(phi) * r;
      const c = palette[i % palette.length];
      cols[i * 3] = c.r;
      cols[i * 3 + 1] = c.g;
      cols[i * 3 + 2] = c.b;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(cols, 3));
    starFieldMat = new THREE.PointsMaterial({
      size: 0.9,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      fog: false,
    });
    stars.add(new THREE.Points(geo, starFieldMat));

    const flareGeo = new THREE.OctahedronGeometry(1, 0);
    for (let i = 0; i < 28; i++) {
      const g = new THREE.Group();
      const mat = new THREE.MeshBasicMaterial({
        color: i % 3 === 0 ? 0xffe8a3 : i % 3 === 1 ? 0xfffef4 : 0xdcebff,
        transparent: true,
        opacity: 0,
        fog: false,
      });
      const vRay = new THREE.Mesh(flareGeo, mat);
      vRay.scale.set(0.22, 1.55, 0.14);
      const hRay = new THREE.Mesh(flareGeo, mat);
      hRay.scale.set(1.55, 0.22, 0.14);
      g.add(vRay, hRay);
      // Place hero shining stars across the upper dome, biased toward the sunset horizon view
      const az =
        i < 18
          ? -Math.PI * 0.5 + (Math.random() - 0.5) * 1.85
          : Math.random() * Math.PI * 2;
      const el = 0.22 + Math.random() * 0.72;
      const r = 122;
      g.position.set(
        Math.cos(az) * Math.cos(el) * r,
        Math.sin(el) * r,
        Math.sin(az) * Math.cos(el) * r,
      );
      g.lookAt(0, 1.2, -3);
      const baseSc = 0.7 + Math.random() * 0.75;
      g.scale.setScalar(baseSc);
      g.userData = {
        mat,
        baseSc,
        ph: Math.random() * 6.28,
        spd: 1.6 + Math.random() * 2.2,
      };
      stars.add(g);
      shiningStars.push(g);
    }

    const skyPt = (az, el, r = 118) =>
      new THREE.Vector3(
        Math.cos(az) * Math.cos(el) * r,
        Math.sin(el) * r,
        Math.sin(az) * Math.cos(el) * r,
      );

    function addConstellation({ starsDef, edges, az, el, span = 26, specialIdx = -1 }) {
      const center = skyPt(az, el, 118);
      const dir = center.clone().normalize();
      const worldUp = new THREE.Vector3(0, 1, 0);
      const right = new THREE.Vector3().crossVectors(worldUp, dir).normalize();
      const up = new THREE.Vector3().crossVectors(dir, right).normalize();

      const pts = starsDef.map(([ux, uy, sz], idx) => {
        const p = center
          .clone()
          .addScaledVector(right, ux * span)
          .addScaledVector(up, uy * span)
          .normalize()
          .multiplyScalar(118);

        const g = new THREE.Group();
        const isSpecial = idx === specialIdx;
        const mat = new THREE.MeshBasicMaterial({
          color: isSpecial ? 0xffa469 : 0xfff8df,
          transparent: true,
          opacity: 0,
          fog: false,
        });
        const vRay = new THREE.Mesh(flareGeo, mat);
        vRay.scale.set(0.24, 1.4, 0.16);
        const hRay = new THREE.Mesh(flareGeo, mat);
        hRay.scale.set(1.4, 0.24, 0.16);
        g.add(vRay, hRay);
        g.position.copy(p);
        g.lookAt(0, 1.2, -3);
        const baseSc = 0.85 * sz;
        g.scale.setScalar(baseSc);
        g.userData = {
          mat,
          baseSc,
          ph: idx * 0.75 + az,
          spd: 1.5 + (idx % 4) * 0.45,
        };
        stars.add(g);
        shiningStars.push(g);
        return p;
      });

      const linePos = [];
      edges.forEach(([a, b]) => {
        linePos.push(pts[a].x, pts[a].y, pts[a].z, pts[b].x, pts[b].y, pts[b].z);
      });
      const lineGeo = new THREE.BufferGeometry();
      lineGeo.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(linePos, 3),
      );
      const lineMat = new THREE.LineBasicMaterial({
        color: 0xc2d4ff,
        transparent: true,
        opacity: 0,
        fog: false,
      });
      stars.add(new THREE.LineSegments(lineGeo, lineMat));
      constellationMats.push(lineMat);
    }

    // Capricorn (left upper sky)
    addConstellation({
      az: -Math.PI * 0.5 - 0.36,
      el: 0.31,
      span: 26,
      starsDef: [
        [-0.46, 0.24, 1.1],
        [-0.42, 0.14, 1.15],
        [-0.18, 0.11, 0.9],
        [0.14, 0.14, 1.05],
        [0.42, 0.2, 1.25],
        [0.3, -0.02, 0.9],
        [0.14, -0.18, 1.0],
        [-0.04, -0.26, 1.05],
        [-0.24, -0.14, 0.9],
        [-0.36, 0.02, 0.85],
      ],
      edges: [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 4],
        [4, 5],
        [5, 6],
        [6, 7],
        [7, 8],
        [8, 9],
        [9, 1],
      ],
    });

    // Scorpio (right upper sky, with bright amber Antares heart)
    addConstellation({
      az: -Math.PI * 0.5 + 0.36,
      el: 0.31,
      span: 26,
      specialIdx: 5,
      starsDef: [
        [-0.34, 0.34, 1.1],
        [-0.44, 0.22, 0.9],
        [-0.35, 0.07, 1.05],
        [-0.25, 0.21, 1.15],
        [-0.14, 0.15, 0.95],
        [-0.04, 0.1, 1.4],
        [0.05, 0.01, 0.95],
        [0.12, -0.12, 1.05],
        [0.12, -0.26, 1.0],
        [0.2, -0.36, 1.0],
        [0.34, -0.36, 1.0],
        [0.44, -0.28, 1.15],
        [0.46, -0.14, 1.05],
        [0.38, -0.06, 1.05],
        [0.31, -0.1, 1.2],
      ],
      edges: [
        [0, 3],
        [1, 3],
        [2, 3],
        [3, 4],
        [4, 5],
        [5, 6],
        [6, 7],
        [7, 8],
        [8, 9],
        [9, 10],
        [10, 11],
        [11, 12],
        [12, 13],
        [13, 14],
      ],
    });
  }

  // one shooting star crossing the twilight sky
  const shootingStar = new THREE.Group();
  shootingStar.visible = false;
  S.add(shootingStar);
  {
    const starHead = new THREE.Mesh(
      new THREE.SphereGeometry(0.9, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xfffbe0, fog: false }),
    );
    shootingStar.add(starHead);
    const starGlow = new THREE.Mesh(
      new THREE.SphereGeometry(1.7, 12, 12),
      new THREE.MeshBasicMaterial({
        color: 0xffdf8e,
        transparent: true,
        opacity: 0.35,
        fog: false,
      }),
    );
    shootingStar.add(starGlow);
    const starTail = new THREE.Mesh(
      new THREE.ConeGeometry(0.82, 26, 8),
      new THREE.MeshBasicMaterial({
        color: 0xffe49e,
        transparent: true,
        opacity: 0.72,
        fog: false,
      }),
    );
    starTail.rotation.z = Math.PI / 2;
    starTail.position.x = -13;
    shootingStar.add(starTail);
  }

  FP.entities = {
    bob,
    junk,
    junkBoot,
    junkKelp,
    ring,
    rodDock,
    rod,
    line,
    box,
    presentWrap,
    sparkles,
    lid,
    glow,
    cat,
    catRig,
    blackCat,
    blackCatRig,
    head,
    eyes,
    shades,
    tail,
    tail2,
    tail3,
    legs,
    pullArm,
    bq,
    handBouquet,
    petals,
    lanterns,
    fireflies,
    stars,
    starFieldMat,
    shiningStars,
    constellationMats,
    shootingStar,
    jet,
    spray,
    bb,
    spk,
  };
})();
