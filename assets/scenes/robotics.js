RVS.robotics = function () {
  const {
    T,
    V,
    group,
    mesh,
    material,
    box,
    cylinder,
    rod,
    cable,
    label,
    light,
    batch,
  } = RVS;
  const scene = new T.Scene(),
    fixed = group(scene),
    camera = new T.OrthographicCamera(-4, 4, 3, -3, 0.1, 80);
  const orange = material("#e96023", 0.33, 0.32),
    gold = material("#ff9250", 0.38, 0.29);
  const steel = material("#939e9e", 0.67, 0.31),
    alloy = material("#48535a", 0.59, 0.38);
  const black = material("#232b2e", 0.43, 0.37),
    rubber = material("#161d20", 0.05, 0.68);
  const white = material("#deddd0", 0.33, 0.39),
    led = new T.MeshBasicMaterial({ color: "#ff9b61" });
  const mint = new T.MeshBasicMaterial({ color: "#a7e4c4" });
  light(scene, true);
  box(fixed, 0, -0.02, 0, 6.65, 0.27, 3.54, black);
  box(fixed, 0, 0.14, 0, 6.85, 0.1, 3.66, steel);
  box(fixed, 0, 0.26, 0, 6.8, 0.16, 3.62, alloy);
  const workmat = material("#384247", 0.3, 0.57);
  for (let n = -2; n <= 2; n++) {
    box(fixed, n * 1.345, 0.353, 0, 1.33, 0.035, 3.58, workmat);
    for (const z of [-1.6, 1.58])
      for (const dx of [-0.54, 0.54])
        cylinder(fixed, n * 1.345 + dx, 0.38, z, 0.043, 0.043, 0.013, steel, 6);
  }
  for (const x of [-2.84, 2.84])
    for (const z of [-1.25, 1.25]) {
      cylinder(fixed, x, -0.22, z, 0.23, 0.19, 0.19, rubber);
      cylinder(fixed, x, -0.16, z, 0.22, 0.22, 0.04, steel);
    }
  for (let i = 0; i < 8; i++) {
    box(
      fixed,
      -3.15 + i * 0.105,
      0.195,
      1.835,
      0.05,
      0.077,
      0.01,
      orange,
    ).rotation.z = -0.42;
    box(
      fixed,
      2.61 + i * 0.078,
      0.405,
      1.22,
      0.037,
      0.014,
      0.39,
      gold,
    ).rotation.y = -0.55;
  }
  label(fixed, "RVS   /   MOTION LAB", 0.4, 0.025, 1.778, 1.43, 0.15);
  for (const x of [-1.27, 1.27]) {
    box(fixed, x, 0.4, -1.34, 0.66, 0.08, 0.56, black);
    box(fixed, x, 1.73, -1.39, 0.14, 2.68, 0.17, alloy);
    box(fixed, x, 1.69, -1.285, 0.035, 2.5, 0.025, steel);
    rod(fixed, V(x, 0.44, -0.94), V(x, 1.2, -1.38), 0.048, steel);
  }
  const screen = RVS.demonstration();
  box(fixed, 0, 3.19, -1.39, 4.32, 2.39, 0.17, black);
  box(fixed, 0, 3.19, -1.28, 4.27, 2.33, 0.09, alloy);
  box(fixed, 0, 3.19, -1.224, 4.15, 2.23, 0.035, rubber);
  mesh(
    fixed,
    new T.PlaneGeometry(4.01, 2.07),
    new T.MeshBasicMaterial({ map: screen.tex, toneMapped: false }),
    0,
    3.205,
    -1.201,
  );
  box(fixed, 1.88, 2.094, -1.2, 0.12, 0.021, 0.015, mint);
  cable(
    fixed,
    [
      [1.65, 2.05, -1.44],
      [1.68, 1.85, -1.56],
      [1.45, 0.65, -1.58],
      [1.25, 0.41, -1.31],
    ],
    0.037,
    rubber,
  );
  // Raised jig with two machined pins for the assembly operation.
  box(fixed, 0, 0.48, 0.6, 3.36, 0.18, 0.98, black);
  box(fixed, 0, 0.595, 0.6, 3.25, 0.06, 0.92, steel);
  for (let x = -1.52; x < 1.53; x += 0.19)
    box(fixed, x, 0.634, 0.62, 0.016, 0.012, 0.85, alloy);
  const deck = 0.64,
    shoulder = 1.26,
    baseX = 2.49,
    axisZ = 0.56;
  function bearing(p, y, r, depth) {
    const c = (z, rad, h, m, n = 40) => {
      cylinder(p, 0, y, z, rad, rad, h, m, n).rotation.x = Math.PI / 2;
    };
    c(0, r, depth, black);
    for (const side of [-1, 1]) {
      c(side * (depth / 2 + 0.011), r * 0.85, 0.046, steel);
      c(side * (depth / 2 + 0.044), r * 0.69, 0.046, alloy);
      c(side * (depth / 2 + 0.069), r * 0.44, 0.027, black);
      c(side * (depth / 2 + 0.09), r * 0.2, 0.025, steel, 6);
      for (let j = 0; j < 6; j++) {
        const a = (j * Math.PI) / 3;
        cylinder(
          p,
          Math.cos(a) * r * 0.72,
          y + Math.sin(a) * r * 0.72,
          side * (depth / 2 + 0.043),
          0.024,
          0.024,
          0.024,
          rubber,
          6,
        ).rotation.x = Math.PI / 2;
      }
    }
  }
  function shell(g, l, w, d, mat) {
    const s = new T.Shape();
    s.moveTo(-w * 0.8, 0.02);
    s.quadraticCurveTo(-w * 1.22, l * 0.19, -w * 0.82, l * 0.4);
    s.lineTo(-w * 0.61, l * 0.85);
    s.quadraticCurveTo(-w * 0.66, l + 0.03, 0, l + 0.07);
    s.quadraticCurveTo(w * 0.68, l + 0.04, w * 0.62, l * 0.82);
    s.lineTo(w, l * 0.29);
    s.quadraticCurveTo(w * 1.21, 0.06, w * 0.65, 0);
    s.closePath();
    const geo = new T.ExtrudeGeometry(s, {
      depth: d,
      bevelEnabled: true,
      bevelSegments: 3,
      bevelSize: 0.045,
      bevelThickness: 0.045,
      curveSegments: 12,
    });
    mesh(g, geo, mat, 0, 0, -d / 2);
  }
  const arms = [];
  function makeArm(sign, delay, id) {
    const root = group(scene, -sign * baseX, deck, axisZ);
    root.scale.x = sign;
    // Pedestal, rotary encoder, shoulder yoke, and rear-facing vision sensor.
    const foot = group(root, 0, -0.27, 0);
    cylinder(foot, 0, 0.055, 0, 0.53, 0.59, 0.11, black);
    cylinder(foot, 0, 0.17, 0, 0.46, 0.54, 0.12, steel);
    cylinder(foot, 0, 0.26, 0, 0.49, 0.5, 0.09, rubber);
    cylinder(foot, 0, 0.38, 0, 0.36, 0.48, 0.2, orange);
    cylinder(foot, 0, 0.51, 0, 0.38, 0.38, 0.085, black);
    cylinder(foot, 0, 0.56, 0, 0.37, 0.37, 0.036, steel);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      cylinder(
        foot,
        0.48 * Math.cos(a),
        0.123,
        0.48 * Math.sin(a),
        0.045,
        0.045,
        0.045,
        steel,
        6,
      );
    }
    for (const z of [-0.23, 0.23])
      box(foot, 0, 0.69, z, 0.49, 0.36, 0.12, orange);
    const vision = group(root),
      head = group(vision, 0, 0.16, 0);
    cylinder(vision, 0, 0.06, 0, 0.1, 0.13, 0.14, alloy);
    box(head, 0, 0, 0, 0.43, 0.21, 0.25, white);
    box(head, 0, 0.005, -0.133, 0.405, 0.16, 0.03, black);
    for (const x of [-0.114, 0.114]) {
      cylinder(head, x, 0.006, -0.165, 0.061, 0.071, 0.061, alloy).rotation.x =
        Math.PI / 2;
      cylinder(head, x, 0.006, -0.202, 0.043, 0.045, 0.02, mint).rotation.x =
        Math.PI / 2;
    }
    box(head, 0, 0.008, 0.133, 0.28, 0.044, 0.014, black);
    box(head, 0.137, 0.072, 0.135, 0.037, 0.02, 0.014, mint);
    batch(foot);
    const upper = group(root, 0, shoulder - deck, 0),
      fore = group(root),
      wrist = group(root);
    const L = 1.56,
      F = 1.45;
    shell(upper, L, 0.235, 0.38, orange);
    rod(upper, V(-0.27, 0.2, -0.07), V(-0.22, L - 0.19, -0.07), 0.077, black);
    rod(upper, V(-0.27, 0.25, -0.07), V(-0.23, 0.83, -0.07), 0.112, alloy);
    cable(
      upper,
      [
        [-0.16, 0.06, -0.22],
        [-0.34, 0.4, -0.23],
        [-0.25, 1.13, -0.25],
        [-0.14, L, -0.18],
      ],
      0.044,
      rubber,
    );
    bearing(upper, 0, 0.35, 0.54);
    for (let i = 0; i < 4; i++)
      box(upper, 0.015, 0.48 + 0.065 * i, 0.237, 0.27, 0.024, 0.012, black);
    label(
      upper,
      "RVS / " + id,
      0,
      1.02,
      0.244,
      0.33,
      0.083,
      "#c95320",
      "#fff3d8",
    );
    shell(fore, F, 0.166, 0.28, white);
    bearing(fore, 0, 0.285, 0.46);
    rod(fore, V(0.18, 0.19, -0.02), V(0.14, F - 0.14, -0.02), 0.056, alloy);
    for (const z of [-0.19, 0.19])
      cable(
        fore,
        [
          [0.04, 0.02, z],
          [0.22, 0.22, z],
          [0.18, 0.8, z],
          [0.1, F - 0.08, z],
        ],
        0.032,
        rubber,
      );
    cylinder(wrist, 0, -0.04, 0, 0.15, 0.13, 0.16, black);
    cylinder(wrist, 0, -0.133, 0, 0.128, 0.145, 0.045, orange);
    box(wrist, 0, -0.215, 0, 0.32, 0.13, 0.18, steel);
    const fingers = [-1, 1].map((s) => {
      const g = group(wrist, s * 0.114, -0.34, 0);
      box(g, 0, 0, 0, 0.05, 0.18, 0.11, black);
      box(g, -s * 0.02, -0.087, 0, 0.085, 0.045, 0.12, steel);
      return g;
    });
    batch(upper);
    batch(fore);
    // Initial feed position and final assembly boss.
    for (const x of [1.01, 1.79]) {
      cylinder(root, x, 0.022, 0, 0.207, 0.22, 0.043, black);
      cylinder(root, x, 0.05, 0, 0.171, 0.171, 0.026, steel);
    }
    cylinder(root, 1.79, 0.105, 0, 0.056, 0.067, 0.135, alloy);
    const ring = group(root);
    const torus = mesh(
      ring,
      new T.TorusGeometry(0.117, 0.047, 12, 40),
      orange,
      0,
      0,
      0,
    );
    torus.rotation.x = Math.PI / 2;
    arms.push((t) => {
      const [h, l, p, py] = RVS.action(t - delay);
      const x = 1.01 + h * 0.78,
        y = 0.106 + l + 0.425,
        dy = y - (shoulder - deck);
      const dist = Math.hypot(x, dy);
      const angle =
        Math.atan2(dy, x) +
        Math.acos((dist * dist + L * L - F * F) / (2 * dist * L));
      const ex = Math.cos(angle) * L,
        ey = Math.sin(angle) * L;
      vision.position.set(ex, shoulder - deck + ey + 0.2, 0);
      // The stereo camera follows the instructor and glances down at the assembly jig.
      const attention = (1 + Math.cos(((t - delay) * Math.PI * 2) / 5)) * 0.5;
      const direction = V(0.74, 0.26, -1.13)
        .lerp(V(0.7, -1.3, -0.25), attention * 0.86)
        .normalize();
      head.quaternion.setFromUnitVectors(V(0, 0, -1), direction);
      upper.rotation.z = angle - Math.PI / 2;
      fore.position.set(ex, shoulder - deck + ey, 0);
      fore.rotation.z = Math.atan2(dy - ey, x - ex) - Math.PI / 2;
      wrist.position.set(x, y, 0);
      fingers.forEach(
        (g, i) =>
          (g.position.x =
            (i ? 1 : -1) *
            (0.13 +
              0.05 * Math.min(1, Math.abs(h - p) + Math.abs(l - py) * 3))),
      );
      ring.position.set(1.01 + p * 0.78, 0.106 + py, 0);
    });
  }
  makeArm(1, 0.8, "01");
  makeArm(-1, 0.62, "02");
  batch(fixed);
  scene.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  // Ground-plane markings fade into the hero background.
  const floorCanvas = document.createElement("canvas");
  floorCanvas.width = 1024;
  floorCanvas.height = 768;
  const fc = floorCanvas.getContext("2d");
  for (let i = 0; i < 1024; i += 44) {
    fc.fillStyle = "rgba(155,179,164,.23)";
    fc.fillRect(i, 0, 1.2, 768);
  }
  for (let i = 0; i < 768; i += 44) fc.fillRect(0, i, 1024, 1.2);
  fc.globalCompositeOperation = "destination-in";
  const fade = fc.createRadialGradient(512, 382, 140, 512, 382, 480);
  fade.addColorStop(0, "#000");
  fade.addColorStop(1, "transparent");
  fc.fillStyle = fade;
  fc.fillRect(0, 0, 1024, 768);
  const grid = mesh(
    scene,
    new T.PlaneGeometry(13, 9.75),
    new T.MeshBasicMaterial({
      map: RVS.texture(floorCanvas),
      transparent: true,
      depthWrite: false,
    }),
    0,
    -0.335,
    0,
  );
  grid.rotation.x = -Math.PI / 2;
  const shadow = mesh(
    scene,
    new T.PlaneGeometry(23, 21),
    new T.ShadowMaterial({ opacity: 0.34 }),
    0,
    -0.325,
    0,
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.receiveShadow = true;
  camera.position.set(5.15, 4.65, 10.6);
  camera.lookAt(0, 1.97, -0.05);
  return {
    scene,
    camera,
    fit(aspect) {
      const h = Math.max(5.72, 8.7 / aspect);
      camera.left = (-h * aspect) / 2;
      camera.right = (h * aspect) / 2;
      camera.top = h / 2;
      camera.bottom = -h / 2;
      camera.updateProjectionMatrix();
    },
    update(t) {
      screen.render(t);
      arms.forEach((move) => move(t));
      camera.position.x = 5.15 + 0.46 * Math.sin(t * 0.2);
      camera.lookAt(0, 1.97, -0.05);
    },
  };
};
