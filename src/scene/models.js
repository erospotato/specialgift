(() => {
  const loader = new THREE.GLTFLoader();
  const cache = new Map();

  function tuneMaterials(root) {
    root.traverse((obj) => {
      if (!obj.isMesh) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => {
        if (!m) return;
        if (m.isMeshStandardMaterial) {
          m.metalness = Math.min(m.metalness ?? 0, 0.25);
          m.roughness = Math.max(m.roughness ?? 0.7, 0.45);
        }
        m.needsUpdate = true;
      });
    });
  }

  function loadRaw(file) {
    if (!cache.has(file)) {
      const url = "models/beach%203d/" + encodeURIComponent(file);
      cache.set(
        file,
        new Promise((resolve, reject) => {
          loader.load(
            url,
            (gltf) => {
              tuneMaterials(gltf.scene);
              resolve(gltf.scene);
            },
            undefined,
            reject,
          );
        }),
      );
    }
    return cache.get(file).then((scene) => scene.clone(true));
  }

  /**
   * Loads a GLB model, normalizes scale and pivot inside `parent`,
   * and optionally removes or hides fallback geometry.
   */
  function attachGLB(file, parent, opts = {}) {
    return loadRaw(file)
      .then((model) => {
        const wrapper = new THREE.Group();
        if (opts.beforeNormalize) {
          opts.beforeNormalize(model);
        }
        if (opts.rotation) {
          model.rotation.set(...opts.rotation);
        }
        wrapper.add(model);
        wrapper.updateMatrixWorld(true);

        const box = new THREE.Box3().setFromObject(wrapper);
        const size = new THREE.Vector3();
        box.getSize(size);
        const maxDim = Math.max(size.x, size.y, size.z) || 1;

        let scale = 1;
        if (opts.height) scale = opts.height / (size.y || 1);
        else if (opts.size) scale = opts.size / maxDim;
        else if (opts.scale) scale = opts.scale;

        wrapper.scale.multiplyScalar(scale);
        wrapper.updateMatrixWorld(true);

        const scaledBox = new THREE.Box3().setFromObject(wrapper);
        const center = new THREE.Vector3();
        scaledBox.getCenter(center);

        if (opts.centerX !== false) wrapper.position.x -= center.x;
        if (opts.centerZ !== false) wrapper.position.z -= center.z;

        const alignY = opts.alignY || "bottom";
        if (alignY === "bottom") {
          wrapper.position.y -= scaledBox.min.y;
        } else if (alignY === "center") {
          wrapper.position.y -= center.y;
        } else if (alignY === "top") {
          wrapper.position.y -= scaledBox.max.y;
        }

        if (opts.offset) {
          wrapper.position.x += opts.offset[0] || 0;
          wrapper.position.y += opts.offset[1] || 0;
          wrapper.position.z += opts.offset[2] || 0;
        }

        if (opts.clearParent && parent.children.length) {
          [...parent.children].forEach((c) => parent.remove(c));
        } else if (opts.hide) {
          opts.hide.forEach((o) => {
            if (o) o.visible = false;
          });
        }

        parent.add(wrapper);
        if (opts.onLoad) opts.onLoad(wrapper, scaledBox);
        return wrapper;
      })
      .catch((err) => {
        console.warn("Could not load GLB:", file, err);
      });
  }

  FP.models = { attachGLB, loadRaw };
})();
