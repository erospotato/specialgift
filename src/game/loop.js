(() => {
  const { CONST, state, dom, scene, world, entities, audio, controls } = FP;
  const { hint, menu } = dom;
  const { R, S, C } = scene;
  const { water, waterGlints, boat, clouds, birds, chair, setSunset } = world;
  const {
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
  } = entities;

  const Q = CONFIG.question;
  const tipV = new THREE.Vector3(0, 0, -3.2);
  const ease = (k) => k * k * (3 - 2 * k);
  const HEART_TAILS = {
    black: {
      dir: -1,
      pose: [
        [-0.69, 0.06],
        [1.305, -0.055],
        [1.345, 0],
      ],
    },
    orange: {
      dir: 1,
      pose: [
        [0.71, 0.27],
        [-1.44, -0.11],
        [-1.355, 0.17],
      ],
    },
  };

  function wagTail(
    rig,
    now,
    periodMs,
    amp,
    z1 = 0.9,
    z2 = -0.45,
    z3 = -0.65,
    xBias = 0,
  ) {
    const p = now / periodMs;
    rig.tail.rotation.x = xBias + Math.sin(p) * amp;
    rig.tail2.rotation.x = xBias * 0.45 + Math.sin(p - 0.85) * amp * 1.25;
    rig.tail3.rotation.x = xBias * 0.25 + Math.sin(p - 1.7) * amp * 1.45;
    rig.tail.rotation.z = z1 + Math.cos(p * 2) * (amp * 0.14);
    rig.tail2.rotation.z = z2 + Math.cos(p * 2 - 0.8) * (amp * 0.18);
    rig.tail3.rotation.z = z3 + Math.sin(p - 1.2) * (amp * 0.22);
  }

  function resetLegPose(rig) {
    rig.legs.forEach((l, i) => {
      l.position.set(i < 2 ? 0.3 : -0.3, 0.15, i % 2 === 0 ? 0.15 : -0.15);
      l.rotation.set(0, 0, 0);
    });
  }

  function walkCatLegs(rig, phase, strideFade = 1) {
    rig.legs.forEach((l, i) => {
      const off = i === 1 || i === 2 ? Math.PI : 0;
      const s = Math.sin(phase + off) * strideFade;
      l.position.set(
        (i < 2 ? 0.3 : -0.3) + s * 0.04,
        0.15 + Math.max(0, Math.cos(phase + off)) * 0.045 * strideFade,
        i % 2 === 0 ? 0.15 : -0.15,
      );
      l.rotation.set(0, 0, s * 0.38);
    });
  }

  function applyHeadPat(rig, now, patK, idleYaw, idlePitch, baseHeadRoll = 0, baseBodyRoll = 0) {
    const side = state.patSide || 1;
    const tiltTarget =
      baseHeadRoll * (1 - patK) +
      side * (0.28 + Math.sin(now / 210) * 0.09) * patK;
    const yawTarget =
      idleYaw * (1 - patK) +
      (idleYaw * 0.35 + side * 0.14 + Math.sin(now / 260) * 0.15) * patK;
    const pitchTarget =
      idlePitch + (0.22 + Math.sin(now / 190) * 0.05) * patK;
    rig.head.rotation.x += (tiltTarget - rig.head.rotation.x) * 0.16;
    rig.head.rotation.y += (yawTarget - rig.head.rotation.y) * 0.14;
    rig.head.rotation.z += (pitchTarget - rig.head.rotation.z) * 0.15;
    rig.root.rotation.x +=
      (baseBodyRoll * (1 - patK) + side * 0.05 * patK - rig.root.rotation.x) *
      0.12;
  }

  function poseLayDown(rig, layK, now, opts) {
    const {
      x,
      z,
      rotY,
      startY = 0,
      patK = 0,
      headYaw = 0.14,
      headPitch = 0.09,
      headRoll = 0,
      bodyRoll = 0,
      tailXBias = 0,
      heartSide = null,
      heartK = 0,
    } = opts;
    const baseSc = rig.root.userData.baseScale || 1;
    const endY = 0.06 - 0.25 * baseSc;
    rig.root.position.set(x, startY + (endY - startY) * layK, z);
    rig.root.rotation.order = "YXZ";
    rig.root.rotation.y = rotY;
    rig.root.scale.y =
      baseSc *
      (1 +
        Math.sin(now / (patK > 0.1 ? 75 : 950)) *
          (patK > 0.1 ? 0.028 * patK : 0.018 * layK));
    rig.legs.forEach((l, i) => {
      const side = i % 2 === 0 ? 1 : -1;
      if (i < 2) {
        l.position.set(
          0.3 + 0.22 * layK,
          0.15 + 0.15 * layK,
          side * (0.15 - 0.01 * layK),
        );
        l.rotation.set(0, -side * 0.14 * layK, (Math.PI / 2) * layK);
      } else {
        l.position.set(
          -0.3 + 0.02 * layK,
          0.15 + 0.17 * layK,
          side * (0.15 + 0.07 * layK),
        );
        l.rotation.set(0, side * 0.28 * layK, 1.38 * layK);
      }
    });
    rig.head.position.set(0.55 - 0.03 * layK, 0.6 - 0.11 * layK, 0);
    if (rig.shades) {
      rig.shades.position.set(0.22 - 0.06 * layK, 0.06 + 0.11 * layK, 0);
      rig.shades.rotation.z = 0.55 * layK;
    }
    applyHeadPat(
      rig,
      now,
      patK,
      headYaw * layK,
      (headPitch + Math.sin(now / 1400) * 0.015) * layK,
      headRoll * layK,
      bodyRoll * layK,
    );
    wagTail(
      rig,
      now,
      patK > 0.1 ? 115 : 240 + 180 * layK,
      patK > 0.1 ? 0.44 : 0.24 + 0.08 * layK,
      0.85 + 0.59 * layK,
      -0.45 + 0.23 * layK,
      -0.6 + 0.15 * layK,
      tailXBias * layK,
    );
    if (heartK > 0 && heartSide && HEART_TAILS[heartSide]) {
      const hRate = patK > 0.1 ? 135 : 420;
      const beat = Math.sin(now / hRate) * (patK > 0.1 ? 0.075 : 0.042);
      const sway = Math.cos(now / 620) * (patK > 0.1 ? 0.08 : 0.045);
      const { dir, pose } = HEART_TAILS[heartSide];
      const segs = [rig.tail, rig.tail2, rig.tail3];
      const dxScale = [1, -1.6, -1.2];
      const dzScale = [1, 0.7, 0.45];
      segs.forEach((seg, i) => {
        const [tx, tz] = pose[i];
        const hx = tx + dir * dxScale[i] * beat;
        const hz = tz + dzScale[i] * sway;
        seg.rotation.x += (hx - seg.rotation.x) * heartK;
        seg.rotation.z += (hz - seg.rotation.z) * heartK;
      });
    }
  }

  function poseOrangeRelaxed(layK, now, patK = 0, cuddleBias = 0, heartK = 0) {
    poseLayDown(catRig, layK, now, {
      x: 0.35,
      z: -4.25,
      rotY: Math.PI / 2,
      startY: 0,
      patK,
      headYaw: 0.14,
      headPitch: 0.09,
      bodyRoll: -0.04 * cuddleBias,
      heartSide: "orange",
      heartK,
    });
  }

  function poseBlackCuddle(cuddleK, now, patK = 0, heartK = 0) {
    poseLayDown(blackCatRig, cuddleK, now, {
      x: 0.07,
      z: -4.22,
      rotY: 1.45,
      startY: 0.06,
      patK,
      headYaw: -0.26,
      headPitch: 0.04,
      headRoll: 0.24,
      bodyRoll: 0.1,
      tailXBias: 0.35,
      heartSide: "black",
      heartK,
    });
  }
  const W = new THREE.Vector3(0, -0.35, -9.0);
  const JN = ["An old boot.", "Kelp."];

  const dh = (x) => {
    if (x >= 3.0) return 0.1;
    if (x <= 2.2) return 0;
    const u = (3.0 - x) / 0.8;
    return 0.1 * (1 - u) + Math.sin(Math.PI * u) * 0.5;
  };

    let fishPh = -1;
  function fishSfx(n, u) {
    const ph = u < 2 ? 0 : u < 2.5 ? 1 : u < 2.9 ? 2 : u < 3.9 ? 3 : u < 4.6 ? 4 : 5;
    const key = n * 10 + ph;
    if (key === fishPh) return;
    fishPh = key;
    if (ph === 1) audio.nibble();
    else if (ph === 2) audio.reel();
    else if (ph === 3) audio.catchJunk();
    else if (ph === 4) audio.whoosh();
    else if (ph === 5) audio.splash();
  }

  function fish(tt) {
    const T = 5;
    const n = Math.floor(tt / T);
        const u = tt % T;
    fishSfx(n, u);
    
    const now = performance.now();
    let rx = 0.4;
    let sl = 0;

    C.updateMatrixWorld();
    const hang = rod.localToWorld((rod.userData.tipLocal || tipV).clone());
    hang.y -= 0.9;

    const idle = () =>
      bob.position.set(W.x, -0.35 + Math.sin(now / 700) * 0.04, W.z);

    if (u < 2) idle();
    else if (u < 2.5) {
      bob.position.set(
        W.x,
        -0.35 - 0.12 * Math.abs(Math.sin((u - 2) * 20)),
        W.z,
      );
      rx = 0.4 - 0.05 * Math.sin((u - 2) * 20);
    } else if (u < 2.9) {
      const k = (u - 2.5) / 0.4;
      rx = 0.4 + 0.6 * ease(k);
      bob.position.lerpVectors(W, hang, ease(k));
    } else if (u < 3.9) {
      rx = 1;
      bob.position.copy(hang);
      bob.position.x += Math.sin(now / 250) * 0.1;
      sl = Math.sin((u - 2.9) * Math.PI) * 0.08;
    } else if (u < 4.6) {
      const k = (u - 3.9) / 0.7;
      rx = 1 - 0.6 * ease(k);
      bob.position.lerpVectors(hang, W, ease(k));
      bob.position.y += Math.sin(Math.PI * k) * 1.5;
    } else idle();

    const kind = n % 2;
    junk.visible = u >= 2.7 && u < 4.25;
    junkBoot.visible = kind === 0;
    junkKelp.visible = kind === 1;
    junk.rotation.y = now / 400;
    rod.rotation.x = rx + Math.sin(now / 1800) * 0.015;
    C.position.y -= sl;

    const msg =
      u > 2.9 && u < 4.6 ? JN[kind] : "The bucket is already full…";
    if (hint.textContent !== msg) hint.textContent = msg;
  }

  function loop() {
    requestAnimationFrame(loop);
    const now = performance.now();
    if (state.st >= 0) state.t += 0.016;

    C.rotation.set(state.pitch, state.yaw, 0, "YXZ");
    C.position.y = state.camYBase + Math.sin(now / 1500) * 0.012;
    C.position.z = state.camZBase;

    if (water.userData.ocean) {
      const { pos, rest } = water.userData.ocean;
      for (let i = 0; i < pos.count; i++) {
        const rx = rest[i * 3];
        const ry = rest[i * 3 + 1];
        const rz = rest[i * 3 + 2];
        pos.setY(
          i,
          ry +
            Math.sin(rx * 0.045 + now / 700) * 18 +
            Math.cos(rz * 0.055 + now / 900) * 14,
        );
      }
      pos.needsUpdate = true;
    } else {
      const p = water.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) {
        p.setY(
          i,
          Math.sin(p.getX(i) * 0.4 + now / 700) * 0.08 +
            Math.cos(p.getZ(i) * 0.5 + now / 900) * 0.06,
        );
      }
      p.needsUpdate = true;
    }

    if (waterGlints) {
      waterGlints.children.forEach((m) => {
        const u = m.userData;
        const tw = 0.5 + 0.5 * Math.sin((now / 1000) * u.sp + u.ph);
        m.position.x = u.x0 + Math.sin(now / 900 + u.ph) * 0.25;
        m.material.opacity = (0.12 + 0.34 * tw) * (0.55 + 0.45 * state.sunsetK);
      });
    }

    boat.position.set(
      -12 + Math.sin(now / 30000) * 6,
      -0.3 + Math.sin(now / 900) * 0.05,
      -26,
    );
    boat.rotation.z = Math.sin(now / 1100) * 0.03;

    clouds.forEach((c) => {
      c.position.x += 0.01;
      if (c.position.x > 110) c.position.x = -110;
    });
    birds.forEach((g) => {
      const u = g.userData;
      const a = now / 4000 + u.p;
      const flap = Math.sin(now / 150 + u.p * 2.1);
      g.position.set(
        Math.cos(a) * u.r,
        u.h + Math.sin(a * 3) * 0.5 - (u.glb ? flap * 0.12 : 0),
        -40 + Math.sin(a) * u.r * 0.6,
      );
      g.rotation.y = -a;
      if (u.glb) {
        g.rotation.z = Math.sin(now / 450 + u.p) * 0.12;
        u.wingMeshes.forEach(({ pos, rest, zCenter, halfSpan }) => {
          const span = Math.max(halfSpan - 6, 1);
          for (let i = 0; i < pos.count; i++) {
            const ry = rest[i * 3 + 1];
            const rz = rest[i * 3 + 2];
            const dz = rz - zCenter;
            const wingT = Math.max(0, (Math.abs(dz) - 6) / span);
            if (wingT > 0) {
              const bend = Math.pow(wingT, 1.25);
              pos.setY(i, ry + flap * bend * 18);
              pos.setZ(i, rz - Math.sign(dz) * Math.abs(flap) * bend * 3.5);
            }
          }
          pos.needsUpdate = true;
        });
      } else {
        const w = Math.sin(now / 120 + u.p) * 0.5;
        u.a.rotation.z = w;
        u.b.rotation.z = -w;
      }
    });

    if (bb.userData.glb) {
      bb.scale.setScalar(
        1 + (state.bbPlay ? Math.abs(Math.sin(now / 130)) * 0.075 : 0),
      );
    } else {
      spk.forEach((g, i) =>
        g.scale.setScalar(
          1 + (state.bbPlay ? Math.abs(Math.sin(now / 130 + i)) * 0.15 : 0),
        ),
      );
    }
    bb.position.y =
      0.06 + (state.bbPlay ? Math.abs(Math.sin(now / 260)) * 0.015 : 0);

    ring.scale.setScalar(1 + (now % 2000) / 2000);
    ring.material.opacity = 0.5 * (1 - (now % 2000) / 2000);

    if (state.st <= 0) fish(state.t);
    else {
      bob.position.set(W.x, -0.35 + Math.sin(now / 700) * 0.04, W.z);
      junk.visible = false;
      if (state.st < 4) rod.rotation.x = 0.4 + Math.sin(now / 1800) * 0.015;
    }

    C.updateMatrixWorld();
    bob.updateMatrixWorld();
    const tipPt = rod.localToWorld((rod.userData.tipLocal || tipV).clone());
    const hookPt = bob.userData.eyeLocal
      ? bob.localToWorld(bob.userData.eyeLocal.clone())
      : bob.position.clone();
    line.geometry.setFromPoints([tipPt, hookPt]);

    if (state.st === 0 && state.t > 10) {
      state.st = 1;
      state.t = 0;
      audio.engine();
      [jet, cat, box, ...spray].forEach((o) => (o.visible = true));
      hint.textContent = "…is that an engine?";
    }

    if (state.st === 1) {
      const k = Math.min(state.t / 4.5, 1);
      const u = 1 - Math.pow(1 - k, 3);
      const jx = 3.8 + 41.2 * (1 - u);
      const jz = -5.0 - 6.4 * (1 - u);
      jet.position.set(jx, Math.sin(now / 90) * 0.03 * (1 - u), jz);
      jet.rotation.set(0, 0.22 * (1 - u), -0.15 * (1 - u));
      box.position.set(jx + 0.8, 0.1, jz);
      cat.position.set(jx - 0.8, 0.1, jz);
      cat.rotation.y = Math.PI;
      spray.forEach((s, i) => {
        s.visible = k < 0.93;
        s.position.set(
          jx + 1.4 + i * 0.22,
          0.05 + ((now / 70 + i * 3) % 4) * 0.1,
          jz + Math.sin(i * 5 + now / 90) * 0.35,
        );
        s.scale.setScalar(0.5 + (i % 3) * 0.2);
      });
      if (state.t > 1.2) {
        const q = Math.min((state.t - 1.2) / 1.6, 1);
        state.yaw = state.turnFrom + (CONST.TURN - state.turnFrom) * ease(q);
        state.pitch = state.pitchFrom + (CONST.PT - state.pitchFrom) * ease(q);
      } else {
        state.turnFrom = state.yaw;
        state.pitchFrom = state.pitch;
      }
      if (k >= 1) {
        state.st = 2;
        state.t = 0;
        jet.rotation.set(0, 0, 0);
        audio.meow();
        hint.textContent = "Meow!";
      }
    }

    if (state.st === 2) {
      const k = Math.min(state.t / 4.5, 1);
      const x = 4.6 - 3.1 * ease(k);
      box.position.set(x, dh(x), -5.0);
      cat.position.set(
        x - 1.28,
        dh(x - 1.28) + Math.abs(Math.sin(state.t * 9)) * 0.03,
        -5.0,
      );
      cat.rotation.y = Math.PI * (1 - ease(Math.min(state.t / 0.6, 1)));
      pullArm.visible = state.t > 0.35;
      legs[0].visible = !pullArm.visible;
      pullArm.rotation.z = -0.08 + Math.sin(state.t * 9) * 0.12;
      legs.forEach(
        (l, i) =>
          (l.position.y =
            0.15 +
            Math.max(0, Math.sin(state.t * 9 + (i % 2) * Math.PI)) * 0.07),
      );
      if (k >= 1) {
        state.st = 3;
        state.t = 0;
        audio.meow();
        hint.textContent = "Press E or click to put the rod down.";
      }
    }

    if (state.st >= 2) jet.position.y = Math.sin(now / 500) * 0.04;

    if (state.st >= 3 && (state.st !== 8 || state.yesStage === "done")) {
      const relaxed = state.yesStage === "done";
      pullArm.visible = false;
      legs[0].visible = true;
      if (state.catK < 0) {
        cat.position.x += (0.45 - cat.position.x) * 0.08;
      }
      const pp = state.patT > 0 ? 1 : 0;
      const patK = state.patT > 0 ? Math.min(1, state.patT / 0.45) : 0;
      const orangePatK = state.patTarget === "black" ? 0 : patK;
      const blackPatK = state.patTarget === "black" ? patK : 0;
      state.patT = Math.max(0, state.patT - 0.016);
      state.sadT = Math.max(0, state.sadT - 0.016);
      if (bq.visible) {
        state.bqK = Math.min(state.bqK + 0.04, 1);
        bq.scale.setScalar(Math.max(0.01, ease(state.bqK) * 1.7));
      }
      if (relaxed) {
        state.heartT = Math.min(1, (state.heartT || 0) + 0.012);
        const heartK = ease(state.heartT);
        poseOrangeRelaxed(1, now, orangePatK, 1, heartK);
        blackCat.visible = true;
        poseBlackCuddle(1, now, blackPatK, heartK);
        blackCatRig.eyes.forEach(
          (e) => (e.scale.y += (0.08 - e.scale.y) * 0.15),
        );
      } else {
        blackCat.visible = false;
        cat.rotation.y =
          (Math.PI + 0.83) * ease(state.st === 3 ? Math.min(state.t, 1) : 1);
        resetLegPose(catRig);
        head.position.set(0.55, 0.6, 0);
        if (state.sadT > 0) {
          tail.rotation.set(0, 0, 0.15);
          tail2.rotation.set(0, 0, 0.1);
          tail3.rotation.set(0, 0, 0.1);
        } else {
          wagTail(catRig, now, pp ? 115 : 280, pp ? 0.44 : 0.28);
        }
        applyHeadPat(
          catRig,
          now,
          patK,
          Math.sin(now / 900) * 0.3,
          state.sadT > 0 ? -0.4 : 0,
        );
        cat.scale.y =
          (cat.userData.baseScale || 1) *
          (1 + Math.sin(now / 75) * 0.028 * patK);
      }
      eyes.forEach(
        (e) =>
          (e.scale.y += ((pp || relaxed ? 0.08 : 1) - e.scale.y) * 0.15),
      );
    }

    // Yes ending sequence
    if (state.st === 8 && state.yesStage !== "done") {
      state.yesT += 0.016;
      pullArm.visible = false;
      legs[0].visible = true;
      state.patT = Math.max(0, state.patT - 0.016);
      if (bq.visible) {
        state.bqK = Math.min(state.bqK + 0.04, 1);
        bq.scale.setScalar(Math.max(0.01, ease(state.bqK) * 1.7));
      }

      if (state.yesStage === "hop") {
        const k = Math.min(state.yesT / 1.5, 1);
        const e = ease(k);
        cat.position.set(
          0.45 + 0.45 * e,
          k < 1 ? Math.abs(Math.sin(k * Math.PI * 3)) * 0.14 : 0,
          -5.0 - 0.25 * e,
        );
        cat.rotation.y = Math.PI + 0.88;
        state.yaw = state.cy0 + (-0.45 - state.cy0) * e;
        state.pitch = state.cp0 + (-0.22 - state.cp0) * e;
        wagTail(catRig, now, 140, 0.36);
        if (k >= 1) {
          state.lock = 0;
          state.yesStage = "bow";
          state.yesT = 0;
        }
      } else if (state.yesStage === "bow") {
        const k = Math.min(state.yesT / 1.5, 1);
        const bow = Math.sin(k * Math.PI);
        cat.rotation.y = Math.PI + 0.88;
        cat.rotation.z = -0.35 * bow;
        head.rotation.z = -0.32 * bow;
        wagTail(catRig, now, 130, 0.38, 0.95);
        if (k >= 1) {
          cat.rotation.z = 0;
          head.rotation.z = 0;
          state.yesStage = "spin";
          state.yesT = 0;
        }
      } else if (state.yesStage === "spin") {
        const k = Math.min(state.yesT / 1.6, 1);
        const e = ease(k);
        cat.rotation.y = Math.PI + 0.88 + e * Math.PI * 2;
        cat.position.y = Math.abs(Math.sin(k * Math.PI * 2)) * 0.18;
        wagTail(catRig, now, 85, 0.52, 1.0, -0.4, -0.6);
        if (k >= 1) {
          cat.rotation.y = Math.PI + 0.88;
          cat.position.y = 0;
          state.yesStage = "offer";
          state.yesT = 0;
        }
      } else if (state.yesStage === "offer") {
        const k = Math.min(state.yesT / 1.1, 1);
        const e = ease(k);
        cat.position.set(
          0.9 - 0.35 * e,
          k < 1 ? Math.abs(Math.sin(k * Math.PI * 2)) * 0.1 : 0,
          -5.25 + 0.45 * e,
        );
        cat.rotation.y = Math.PI + 0.92;
        bq.position.x = 1.12 + Math.sin(now / 260) * 0.08;
        wagTail(catRig, now, 150, 0.34);
        if (hint.textContent !== "Press E or click to take the flowers") {
          hint.textContent = "Press E or click to take the flowers";
        }
        hint.style.opacity = 1;
        R.domElement.style.cursor = "pointer";
      } else if (state.yesStage === "sunset") {
        const yt = state.yesT;
        R.domElement.style.cursor = controls.pick() === "bb" ? "pointer" : "default";

        // Hand bouquet rises smoothly into hands
        const hbK = ease(Math.min(yt / 1.2, 1));
        handBouquet.position.y = -0.95 + 0.37 * hbK + Math.sin(now / 1200) * 0.01;

        // Deeper sunset
        state.sunsetK = Math.min(1, yt / 10);
        setSunset(state.sunsetK);

        // Caption "H and M" fades in and out
        if (FP.ending) {
          FP.ending.showCaption(yt > 1.8 && yt < 6.8);
        }

        // Orange cat moves in front of you (once chair clears), lies down looking at the sunset, closes eyes
        if (yt < 3.2) {
          const ok = yt / 3.2;
          const wk = ease(ok);
          cat.position.set(
            0.55 - 0.2 * wk,
            Math.abs(Math.sin(wk * Math.PI * 6)) * 0.04 * (ok > 0.85 ? (1 - ok) / 0.15 : 1),
            -4.8 + 0.55 * wk,
          );
          cat.rotation.y = Math.PI + 0.92 + (Math.PI / 2 - (Math.PI + 0.92)) * wk;
          walkCatLegs(catRig, yt * 8.0, ok > 0.85 ? (1 - ok) / 0.15 : 1);
          wagTail(catRig, now, 240, 0.24, 0.85, -0.45, -0.6);
        } else {
          const layK = ease(Math.min((yt - 3.2) / 1.1, 1));
          const cuddleLean = ease(Math.min(Math.max((yt - 9.0) / 1.5, 0), 1));
          poseOrangeRelaxed(layK, now, 0, cuddleLean);
          const eyeClose = ease(Math.min(Math.max((yt - 4.0) / 2.6, 0), 1));
          eyes.forEach((e) => (e.scale.y = 1 - 0.92 * eyeClose));
        }

        // After orange cat lies down, black cat walks from behind us and cuddles up next to it
        if (yt < 4.3) {
          blackCat.visible = false;
        } else if (yt < 9.0) {
          blackCat.visible = true;
          const bk = (yt - 4.3) / 4.7;
          const be = ease(bk);
          const turnK = bk > 0.72 ? ease((bk - 0.72) / 0.28) : 0;
          const strideFade = bk > 0.85 ? (1 - bk) / 0.15 : 1;
          blackCat.position.set(
            -0.68 + 0.75 * be,
            0.06 + Math.abs(Math.sin(yt * 7.5)) * 0.025 * strideFade,
            -2.0 - 2.22 * be,
          );
          blackCat.rotation.set(0, 1.245 + (1.45 - 1.245) * turnK, 0);
          walkCatLegs(blackCatRig, yt * 7.5, strideFade);
          blackCatRig.head.position.set(0.55, 0.6, 0);
          blackCatRig.head.rotation.set(0, -0.16, Math.sin(yt * 7.5) * 0.04 * strideFade);
          blackCatRig.eyes.forEach((e) => (e.scale.y = 1));
          wagTail(blackCatRig, now, 210, 0.28, 0.9, -0.45, -0.6);
        } else {
          blackCat.visible = true;
          const cuddleK = ease(Math.min((yt - 9.0) / 1.5, 1));
          poseBlackCuddle(cuddleK, now, 0);
          const blackEyeClose = ease(
            Math.min(Math.max((yt - 9.6) / 1.8, 0), 1),
          );
          blackCatRig.eyes.forEach(
            (e) => (e.scale.y = 1 - 0.92 * blackEyeClose),
          );
        }

        // Shooting star timing & camera tracking
        const starStart = 10.4;
        const starDur = 7.6;
        const starEnd = starStart + starDur;
        const sk = Math.min(Math.max((yt - starStart) / starDur, 0), 1);
        const sx = -52 + sk * 104;
        const sy = 24 - sk * 12;
        const sz = -95;

        // Camera slowly pulls back, pans to follow the shooting star, then settles back on the cats
        if (yt > 1.8) {
          chair.visible = false;
          const ck = ease(Math.min((yt - 1.8) / 8.0, 1));
          state.camZBase = -3.8 + 1.85 * ck;
          state.camYBase = 1.15 + 0.16 * ck;

          const baseYaw = state.cy0 + (0.04 - state.cy0) * ck;
          const basePitch = state.cp0 + (-0.1 - state.cp0) * ck;

          let starCamK = 0;
          if (yt >= 10.0 && yt < 11.7) {
            starCamK = ease((yt - 10.0) / 1.7);
          } else if (yt >= 11.7 && yt < 17.3) {
            starCamK = 1;
          } else if (yt >= 17.3 && yt < 19.3) {
            starCamK = 1 - ease((yt - 17.3) / 2.0);
          }

          if (!state.userMovedCam) {
            const dx = sx;
            const dy = sy - state.camYBase;
            const dz = sz - state.camZBase;
            const starYaw = Math.atan2(-dx, -dz) * 0.62;
            const starPitch = Math.atan2(dy, Math.hypot(dx, -dz)) - 0.04;
            state.yaw = baseYaw + (starYaw - baseYaw) * starCamK;
            state.pitch = basePitch + (starPitch - basePitch) * starCamK;
          }
        }

        // One shooting star crosses the sky for a "make a wish" moment
        if (yt >= starStart && yt <= starEnd) {
          shootingStar.visible = true;
          shootingStar.position.set(sx, sy, sz);
          shootingStar.rotation.z = -0.115;
          const edgeFade = Math.min(1, sk / 0.07) * Math.min(1, (1 - sk) / 0.07);
          shootingStar.scale.setScalar(Math.max(0.01, edgeFade));
        } else {
          shootingStar.visible = false;
        }
        if (yt >= 10.2 && yt < 18.6) {
          const wMsg = (CONFIG.ending && CONFIG.ending.wishText) || "Make a wish…";
          if (hint.textContent !== wMsg) hint.textContent = wMsg;
          hint.style.opacity = 1;
        } else if (yt >= 18.6) {
          hint.style.opacity = 0;
        }

        // After calm pause back on the cuddled cats, add couple polaroid & show final screen
        if (yt >= 20.6 && !state.dateShown) {
          state.dateShown = 1;
          state.yesStage = "done";
          hint.style.opacity = 0;
          if (FP.ending) FP.ending.showEnding();
        }
      }
    }

    // Falling rose petals
    if (state.petalT > 0) {
      state.petalT = Math.max(0, state.petalT - 0.016);
      petals.visible = true;
      const alpha = Math.min(1, state.petalT / 1.0);
      petals.children.forEach((m) => {
        const u = m.userData;
        u.y -= u.vy * 0.016;
        m.position.set(
          u.x + Math.sin(now / 350 + u.ph) * 0.2,
          Math.max(0.08, u.y),
          u.z + Math.cos(now / 420 + u.ph) * 0.15,
        );
        m.rotation.set(now / 400 + u.ph, now / 300, Math.sin(now / 250) * 0.5);
        m.material.opacity = u.y <= 0.1 ? 0 : alpha;
      });
    } else {
      petals.visible = false;
    }

    // Floating lanterns & fireflies once sunset starts
    if (state.sunsetK > 0) {
      lanterns.visible = true;
      const lt = state.yesStage === "sunset" ? state.yesT : 20 + state.t;
      lanterns.children.forEach((g) => {
        const u = g.userData;
        const dt = Math.max(0, lt - u.delay);
        const loopY = (dt * u.spd) % 26;
        g.position.set(
          u.x0 + Math.sin(now / 900 + u.ph) * 0.45,
          u.y0 + loopY,
          u.z0 - loopY * 0.25 + Math.cos(now / 1100 + u.ph) * 0.35,
        );
        g.rotation.y = now / 2000 + u.ph;
        g.visible = dt > 0;
      });

      if (state.sunsetK > 0.2) {
        stars.visible = true;
        const starAlpha = ease(Math.min(1, (state.sunsetK - 0.2) / 0.65));
        starFieldMat.opacity = 0.9 * starAlpha;
        const lineAlpha =
          state.sunsetK > 0.35
            ? ease(Math.min(1, (state.sunsetK - 0.35) / 0.55)) * 0.32
            : 0;
        constellationMats.forEach((m) => (m.opacity = lineAlpha));
        shiningStars.forEach((g) => {
          const u = g.userData;
          const tw = 0.5 + 0.5 * Math.sin((now / 1000) * u.spd + u.ph);
          u.mat.opacity = starAlpha * (0.4 + 0.6 * tw);
          g.scale.setScalar(u.baseSc * (0.72 + 0.58 * tw));
        });
      } else {
        stars.visible = false;
      }

      if (state.sunsetK > 0.25) {
        fireflies.visible = true;
        const ffAlpha = Math.min(1, (state.sunsetK - 0.25) / 0.5);
        fireflies.children.forEach((m) => {
          const u = m.userData;
          m.position.set(
            u.x + Math.sin((now / 1000) * u.sp + u.ph) * 0.6,
            u.y + Math.cos((now / 800) * u.sp + u.ph) * 0.35,
            u.z + Math.sin((now / 1200) * u.sp + u.ph) * 0.5,
          );
          m.material.opacity =
            ffAlpha * (0.25 + 0.75 * Math.max(0, Math.sin(now / 320 + u.ph * 2)));
        });
      }
    }

    if (handBouquet.visible && state.yesStage === "done") {
      handBouquet.position.y = -0.58 + Math.sin(now / 1200) * 0.01;
    }

    box.rotation.z =
      !state.opened && state.st >= 3 && state.st !== 4
        ? Math.sin(now / 400) * 0.02
        : 0;

    if (state.st === 7) {
      const k = Math.min(state.t / 1, 1);
      const e = ease(k);
      rod.position.set(0.28, -0.5 - 0.7 * e, -0.35 + 0.2 * e);
      rod.rotation.x = 0.4 + 1.1 * e;
      if (k >= 1) {
        state.st = 6;
        rod.visible = false;
        line.visible = false;
        bob.visible = false;
        ring.visible = false;
        rodDock.visible = true;
      }
    }

    if (state.st === 6) {
      const h = controls.pick();
      const m = state.happy
        ? Q.yesMessage
        : state.patT > 0
          ? "Purr…"
          : h === "cat" || h === "blackCat"
            ? "Press E or click to pat the cat"
            : h === "bb"
              ? state.bbPlay
                ? "Press E or click to open the boombox"
                : state.bbStarted
                  ? "Press E or click to resume the music"
                  : "Press E or click to play music"
              : h === "box"
                ? "Press E or click to open the parcel"
                : "Point at the cat, the parcel or the boombox";
      if (hint.textContent !== m) hint.textContent = m;
      hint.style.opacity = 1;
      R.domElement.style.cursor = h ? "pointer" : "default";
    }

    if (state.sparkleT > 0) {
      state.sparkleT = Math.max(0, state.sparkleT - 0.016);
      const p = 1 - state.sparkleT / 1.6;
      const fade = Math.sin(p * Math.PI);
      sparkles.visible = true;
      sparkles.children.forEach((m) => {
        const u = m.userData;
        const a = u.a + p * u.spd;
        const r = u.r + p * 0.45;
        m.position.set(
          Math.cos(a) * r,
          0.25 + p * u.h * 1.4,
          Math.sin(a) * r,
        );
        m.rotation.y += 0.14;
        m.rotation.x += 0.09;
        const tw = 0.4 + 0.8 * Math.abs(Math.sin(now / 80 + u.ph));
        m.scale.setScalar(u.sc * tw * fade);
        m.material.opacity = Math.min(1, fade * 1.25);
      });
    } else {
      sparkles.visible = false;
    }

    if (state.st === 4) {
      lid.rotation.x = -Math.min(state.t * 1.6, 2);
      if (box.userData.glb) {
        const k = Math.min(state.t / 1.4, 1);
        presentWrap.position.y = Math.sin(k * Math.PI) * 0.18;
        presentWrap.rotation.y = k * 0.5;
        presentWrap.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.14);
      }
      glow.intensity = Math.min(state.t * 2, 2.5);
      if (state.t > 1.4) {
        state.st = 5;
        menu.style.display = "flex";
      }
    } else if (box.userData.glb) {
      presentWrap.position.y = 0;
      presentWrap.scale.setScalar(1);
    }

    R.render(S, C);
  }

  loop();
})();
