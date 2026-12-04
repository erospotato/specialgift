(() => {
  const R = new THREE.WebGLRenderer({ antialias: true });
  R.setSize(innerWidth, innerHeight);
  R.setPixelRatio(Math.min(devicePixelRatio, 2));
  document.body.appendChild(R.domElement);

  const S = new THREE.Scene();
  S.fog = new THREE.Fog(0xebb490, 32, 110);

  const C = new THREE.PerspectiveCamera(
    70,
    innerWidth / innerHeight,
    0.1,
    200,
  );
  C.position.set(0, 1.15, -3.8);
  S.add(C);

  const hemiLight = new THREE.HemisphereLight(0xffdfb8, 0x385878, 0.78);
  S.add(hemiLight);
  const ambLight = new THREE.AmbientLight(0xffe0c8, 0.18);
  S.add(ambLight);
  const sun = new THREE.DirectionalLight(0xffbe7d, 0.82);
  sun.position.set(-28, 18, -120);
  S.add(sun);

  const M = (c) => new THREE.MeshLambertMaterial({ color: c });
  const add = (g, c, x, y, z, p) => {
    const m = new THREE.Mesh(g, M(c));
    m.position.set(x, y, z);
    (p || S).add(m);
    return m;
  };
  const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const Cy = (a, b, h, s) => new THREE.CylinderGeometry(a, b, h, s || 8);

  addEventListener("resize", () => {
    R.setSize(innerWidth, innerHeight);
    C.aspect = innerWidth / innerHeight;
    C.updateProjectionMatrix();
  });

  FP.scene = { R, S, C, M, add, B, Cy, hemiLight, ambLight, sun };
})();
