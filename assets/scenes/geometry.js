/* Shared hard-surface modeling primitives. All dimensions use scene units. */
window.RVS = (() => {
  const T = THREE;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const materials = new Map();
  const unitBox = new T.BoxGeometry();
  const unitBall = new T.SphereGeometry(1, 24, 16);
  const cylinders = new Map();
  function material(color, metalness = 0.12, roughness = 0.48) {
    const key = [color, metalness, roughness].join("/");
    if (!materials.has(key))
      materials.set(
        key,
        new T.MeshStandardMaterial({ color, metalness, roughness }),
      );
    return materials.get(key);
  }
  function mesh(parent, geo, mat, x, y, z) {
    const m = new T.Mesh(geo, typeof mat === "object" ? mat : material(mat));
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }
  function group(parent, x = 0, y = 0, z = 0) {
    const g = new T.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  }
  function box(p, x, y, z, w, h, d, m) {
    const o = mesh(p, unitBox, m, x, y, z);
    o.scale.set(w, h, d);
    return o;
  }
  function cylinder(p, x, y, z, top, bottom, h, m, n = 48) {
    const key = [top, bottom, h, n].join("/");
    if (!cylinders.has(key))
      cylinders.set(key, new T.CylinderGeometry(top, bottom, h, n));
    return mesh(p, cylinders.get(key), m, x, y, z);
  }
  function ball(p, x, y, z, w, h, d, m) {
    const o = mesh(p, unitBall, m, x, y, z);
    o.scale.set(w, h, d);
    return o;
  }
  function rod(p, a, b, r, m) {
    const dir = b.clone().sub(a);
    const o = cylinder(p, 0, 0, 0, r, r, dir.length(), m, 16);
    o.position.copy(a).lerp(b, 0.5);
    o.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize());
    return o;
  }
  function cable(p, points, r, m) {
    const path = new T.CatmullRomCurve3(points.map((c) => V(...c)));
    return mesh(p, new T.TubeGeometry(path, 24, r, 8, false), m, 0, 0, 0);
  }
  function texture(canvas) {
    const tex = new T.CanvasTexture(canvas);
    tex.colorSpace = T.SRGBColorSpace;
    return tex;
  }
  function label(p, txt, x, y, z, w, h, bg = "#192124", fg = "#dae1dd") {
    const c = document.createElement("canvas");
    c.width = 768;
    c.height = 96;
    const ctx = c.getContext("2d");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 768, 96);
    ctx.font = "bold 54px monospace";
    ctx.fillStyle = fg;
    ctx.fillText(txt, 18, 68);
    return mesh(
      p,
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map: texture(c) }),
      x,
      y,
      z,
    );
  }
  // Render softbox reflections once and share the filtered environment across scenes.
  const environments = new WeakMap();
  function studio(renderer, scene) {
    if (!environments.has(renderer)) {
      const room = new T.Scene();
      room.background = new T.Color("#667371");
      function softbox(x, y, z, w, h, brightness) {
        const panel = new T.Mesh(
          new T.PlaneGeometry(w, h),
          new T.MeshBasicMaterial({
            color: new T.Color().setRGB(...brightness),
            side: T.DoubleSide,
          }),
        );
        panel.position.set(x, y, z);
        panel.lookAt(0, 0, 0);
        room.add(panel);
      }
      softbox(-4, 4, 3, 7, 3, [4.1, 3.8, 3.3]);
      softbox(4, 1, -2, 2, 7, [2.0, 2.4, 2.8]);
      softbox(0, 6, -3, 6, 2, [3.2, 3.3, 3.4]);
      softbox(-3, -2, -2, 6, 4, [0.03, 0.04, 0.05]);
      const pmrem = new T.PMREMGenerator(renderer);
      environments.set(renderer, pmrem.fromScene(room, 0.05));
      pmrem.dispose();
      room.children.forEach((o) => {
        o.geometry.dispose();
        o.material.dispose();
      });
    }
    scene.environment = environments.get(renderer).texture;
  }
  function resetStudio(renderer) {
    environments.get(renderer)?.dispose();
    environments.delete(renderer);
  }
  function light(scene, shadows = false) {
    scene.add(new T.HemisphereLight(0xfff3e5, 0x899ca8, 1.3));
    [
      [-4, 9, 6, 0xffeee0, 3.8],
      [5, 4, -3, 0xbae5ff, 3],
      [-4, 3, -4, 0xffb073, 1.3],
    ].forEach(([x, y, z, c, i]) => {
      const l = new T.DirectionalLight(c, i);
      l.position.set(x, y, z);
      scene.add(l);
      if (shadows && x === -4 && y === 9) {
        l.castShadow = true;
        Object.assign(l.shadow.camera, {
          left: -5,
          right: 5,
          bottom: -5,
          top: 5,
          near: 0.1,
          far: 23,
        });
        l.shadow.mapSize.set(1024, 1024);
        l.shadow.bias = -0.0006;
        l.shadow.normalBias = 0.012;
      }
    });
  }
  // Batch repeated rigid parts in each static assembly.
  function batch(root) {
    root.updateWorldMatrix(true, true);
    const inverse = root.matrixWorld.clone().invert(),
      sets = new Map();
    root.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || o.material.transparent) return;
      const key = o.geometry.uuid + o.material.uuid;
      if (!sets.has(key)) sets.set(key, []);
      sets.get(key).push(o);
    });
    for (const parts of sets.values()) {
      if (parts.length < 3) continue;
      const im = new T.InstancedMesh(
        parts[0].geometry,
        parts[0].material,
        parts.length,
      );
      parts.forEach((o, i) => {
        im.setMatrixAt(i, inverse.clone().multiply(o.matrixWorld));
        o.removeFromParent();
      });
      root.add(im);
    }
  }
  return {
    T,
    V,
    group,
    mesh,
    material,
    box,
    cylinder,
    ball,
    rod,
    cable,
    label,
    texture,
    light,
    studio,
    resetStudio,
    batch,
  };
})();
