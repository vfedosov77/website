RVS.driving = function () {
  const {
    T,
    V,
    group,
    mesh,
    material,
    box,
    cylinder,
    ball,
    rod,
    light,
    batch,
  } = RVS;
  const scene = new T.Scene(),
    city = group(scene),
    car = group(scene);
  const camera = new T.PerspectiveCamera(73, 1, 0.045, 150);
  const asphalt = material("#333b40", 0.05, 0.97),
    kerb = material("#869292", 0.08, 0.85);
  const paint = "#dbd9bc",
    amber = "#fb8041",
    garden = "#465b53",
    metal = "#435058";
  light(scene);
  const sun = scene.children.find((o) => o.isDirectionalLight);
  sun.position.set(-32, 62, 27);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -43,
    right: 43,
    top: 40,
    bottom: -40,
    near: 1,
    far: 130,
  });
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.00015;
  sun.shadow.normalBias = 0.018;
  box(city, 0, -0.52, -7, 63, 0.85, 51, "#293337");
  box(city, 0, -0.09, -7, 63, 0.12, 51, "#62716d");
  // Road network. The roundabout links all four approaches.
  function street(x, z, w, d) {
    box(city, x, -0.016, z, w, 0.055, d, asphalt);
  }
  street(0, 0, 63, 5.5);
  street(0, -18, 63, 5.5);
  for (const x of [-17, 0, 17]) street(x, -7, 5.5, 51);
  cylinder(city, 0, 0.013, 0, 8.35, 8.35, 0.055, asphalt, 96);
  cylinder(city, 0, 0.102, 0, 4.78, 4.83, 0.16, kerb, 96);
  cylinder(city, 0, 0.2, 0, 4.6, 4.67, 0.09, garden, 96);
  function stripe(x, z, w, d, c = paint) {
    box(city, x, 0.045, z, w, 0.013, d, c);
  }
  function ring(radius, y, r, color) {
    const o = mesh(
      city,
      new T.TorusGeometry(radius, r, 5, 120),
      color,
      0,
      y,
      0,
    );
    o.rotation.x = Math.PI / 2;
  }
  ring(4.94, 0.062, 0.032, paint);
  for (let i = 0; i < 50; i++) {
    const a = (2 * Math.PI * i) / 50;
    const o = box(
      city,
      6.52 * Math.cos(a),
      0.058,
      6.52 * Math.sin(a),
      0.065,
      0.015,
      0.47,
      paint,
    );
    o.rotation.y = -a;
  }
  for (const z of [0, -18])
    for (let x = -30; x < 31; x += 1.85) {
      if (
        [-17, 0, 17].some((j) => Math.abs(x - j) < 3.05) ||
        (z === 0 && Math.abs(x) < 8.7)
      )
        continue;
      stripe(x, z, 1.0, 0.068);
      for (const side of [-1, 1]) stripe(x, z + side * 2.56, 1.84, 0.045);
    }
  for (const x of [-17, 0, 17])
    for (let z = -31; z < 18; z += 1.85) {
      if (Math.abs(z + 18) < 3.1 || Math.abs(z) < (x === 0 ? 8.7 : 3.1))
        continue;
      stripe(x, z, 0.07, 0.98);
      for (const side of [-1, 1]) stripe(x + side * 2.56, z, 0.045, 1.84);
    }
  const lampcolor = new T.MeshBasicMaterial({ color: "#fff2cc" });
  function signal(x, z, angle) {
    const p = group(city, x, 0, z);
    p.rotation.y = angle;
    cylinder(p, 0, 1.35, 0, 0.054, 0.075, 2.7, metal, 12);
    box(p, 0, 2.6, 0, 0.32, 0.88, 0.25, "#253133");
    for (let i = 0; i < 3; i++)
      ball(
        p,
        0,
        2.82 - i * 0.21,
        0.13,
        0.087,
        0.088,
        0.03,
        i === 2 ? "#8aeaac" : "#533d34",
      );
  }
  for (const x of [-17, 17])
    for (const z of [0, -18]) {
      for (let i = -2; i <= 2; i++) {
        for (const s of [-1, 1]) {
          stripe(x + i * 0.9, z + s * 3.1, 0.48, 0.8);
          stripe(x + s * 3.1, z + i * 0.9, 0.8, 0.48);
        }
      }
      signal(x + 3.1, z - 3.0, 0);
      signal(x - 3.1, z + 3.0, Math.PI);
    }
  function tree(x, z, size) {
    cylinder(
      city,
      x,
      0.65 * size,
      z,
      0.08 * size,
      0.12 * size,
      1.3 * size,
      "#575547",
      10,
    );
    const leaves = material("#57745d", 0, 0.95),
      lighter = material("#738a62", 0, 0.95);
    ball(
      city,
      x,
      1.65 * size,
      z,
      0.71 * size,
      0.76 * size,
      0.68 * size,
      leaves,
    );
    ball(
      city,
      x - 0.31 * size,
      1.48 * size,
      z + 0.13 * size,
      0.6 * size,
      0.58 * size,
      0.56 * size,
      lighter,
    );
    ball(
      city,
      x + 0.18 * size,
      1.99 * size,
      z - 0.16 * size,
      0.5 * size,
      0.5 * size,
      0.52 * size,
      leaves,
    );
  }
  for (const [x, z, s] of [
    [-1.6, 0.6, 1],
    [0.3, -1.7, 0.85],
    [1.3, 1.1, 0.75],
  ])
    tree(x, z, s);
  function building(x, z, w, d, h, n) {
    const body = ["#7b898a", "#a29e8d", "#678082", "#969f98"][n % 4],
      glass = ["#354b53", "#495e64", "#506870"][n % 3];
    box(city, x, 0.11, z, w + 1, 0.24, d + 1, kerb);
    box(city, x, h / 2 + 0.24, z, w, h, d, body);
    for (let y = 0.95; y < h - 0.1; y += 1.05) {
      box(city, x, y, z, w + 0.035, 0.47, d + 0.04, glass);
      for (let xx = -w / 2 + 0.32; xx < w / 2; xx += 1.05)
        for (const side of [-1, 1])
          box(
            city,
            x + xx,
            y,
            z + side * (d / 2 + 0.026),
            0.11,
            0.5,
            0.04,
            body,
          );
      for (let zz = -d / 2 + 0.4; zz < d / 2; zz += 1.1)
        for (const side of [-1, 1])
          box(
            city,
            x + side * (w / 2 + 0.026),
            y,
            z + zz,
            0.04,
            0.5,
            0.12,
            body,
          );
    }
    box(city, x, h + 0.3, z, w + 0.16, 0.17, d + 0.16, metal);
    box(city, x + 0.35, h + 0.64, z - 0.4, w * 0.36, 0.6, d * 0.34, body);
  }
  let n = 0;
  for (const x of [-25.7, -8.4, 8.4, 25.7])
    for (const z of [-26, -9.6, 10]) {
      building(x, z, 5.5 + (n % 3) * 0.65, 5.3, 3.8 + ((n * 3) % 7), n++);
      tree(x - 3.95, z + 2, 1.25);
      tree(x + 3.9, z - 2.7, 1);
      cylinder(city, x - 3.55, 1.9, z + 3.7, 0.05, 0.07, 3.8, metal, 10);
      box(city, x - 3.55, 3.8, z + 3.4, 0.15, 0.13, 0.8, lampcolor);
    }
  // A distant skyline gives the cockpit a horizon beyond the modelled city blocks.
  const skyline = group(scene);
  for (let i = 0; i < 48; i++) {
    const a = (2 * Math.PI * i) / 48,
      radius = 65 + (i % 5) * 3,
      height = 3 + ((i * 7) % 13);
    box(
      skyline,
      radius * Math.cos(a),
      height / 2,
      -7 + radius * Math.sin(a),
      3 + (i % 3),
      height,
      4,
      "#748b8d",
    );
  }
  box(skyline, 0, -0.8, 0, 240, 0.3, 240, "#748780");
  batch(skyline);
  const skyCanvas = document.createElement("canvas");
  skyCanvas.width = 4;
  skyCanvas.height = 256;
  const skyCtx = skyCanvas.getContext("2d"),
    sky = skyCtx.createLinearGradient(0, 0, 0, 256);
  sky.addColorStop(0, "#749eaf");
  sky.addColorStop(0.55, "#c7cfc4");
  sky.addColorStop(0.78, "#f3d9b8");
  skyCtx.fillStyle = sky;
  skyCtx.fillRect(0, 0, 4, 256);
  const skyMap = RVS.texture(skyCanvas);
  const fog = new T.FogExp2("#b7c3ba", 0.019);
  function dashboard(p) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 192;
    const g = c.getContext("2d");
    g.fillStyle = "#182a2e";
    g.fillRect(0, 0, 512, 192);
    g.strokeStyle = "#516a66";
    g.lineWidth = 3;
    for (let i = 0; i < 11; i++) {
      g.beginPath();
      g.moveTo(175 + i * 31, 0);
      g.lineTo(115 + i * 31, 192);
      g.stroke();
    }
    for (let i = 0; i < 8; i++) {
      g.beginPath();
      g.moveTo(145, i * 29);
      g.lineTo(512, i * 29 + 23);
      g.stroke();
    }
    g.lineWidth = 8;
    g.strokeStyle = "#ffa366";
    g.beginPath();
    g.moveTo(342, 190);
    g.lineTo(368, 120);
    g.quadraticCurveTo(409, 99, 375, 84);
    g.lineTo(383, 48);
    g.lineTo(472, 54);
    g.stroke();
    g.fillStyle = "#f0eee3";
    g.font = "bold 34px monospace";
    g.fillText("E2E", 18, 67);
    g.font = "20px monospace";
    g.fillStyle = "#a1ccae";
    g.fillText("ACTIVE", 18, 126);
    const screen = mesh(
      p,
      new T.PlaneGeometry(0.31, 0.123),
      new T.MeshBasicMaterial({ map: RVS.texture(c), toneMapped: false }),
      0.1,
      0.955,
      -0.446,
    );
    screen.rotation.x = 0;
  }
  function bodyShell(p, sections, mat) {
    const verts = [],
      indices = [];
    sections.forEach(([z, w, bottom, top]) =>
      verts.push(
        -w * 0.93,
        bottom,
        z,
        w * 0.93,
        bottom,
        z,
        w,
        top - 0.1,
        z,
        w * 0.9,
        top,
        z,
        -w * 0.9,
        top,
        z,
        -w,
        top - 0.1,
        z,
      ),
    );
    for (let i = 0; i < sections.length - 1; i++)
      for (let j = 0; j < 6; j++) {
        const a = i * 6 + j,
          b = i * 6 + ((j + 1) % 6);
        indices.push(a, b, b + 6, a, b + 6, a + 6);
      }
    for (let j = 1; j < 5; j++) {
      indices.push(0, j + 1, j);
      const k = 6 * (sections.length - 1);
      indices.push(k, k + j, k + j + 1);
    }
    const geom = new T.BufferGeometry();
    geom.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
    geom.setIndex(indices);
    geom.computeVertexNormals();
    return mesh(p, geom, mat, 0, 0, 0);
  }
  function windowPanel(p, points, mat) {
    const geom = new T.BufferGeometry();
    geom.setAttribute(
      "position",
      new T.Float32BufferAttribute(points.flat(), 3),
    );
    geom.setIndex([0, 1, 2, 0, 2, 3]);
    geom.computeVertexNormals();
    mesh(p, geom, mat, 0, 0, 0);
  }
  function vehicle(p, color, interior) {
    const trim = "#20292d",
      glass = new T.MeshStandardMaterial({
        color: "#83a3a6",
        transparent: true,
        opacity: 0.18,
        roughness: 0.18,
        side: T.DoubleSide,
        depthWrite: false,
      });
    const paintwork = material(color, 0.52, 0.27);
    bodyShell(
      p,
      [
        [-2.15, 0.66, 0.29, 0.53],
        [-2.06, 0.8, 0.23, 0.62],
        [-1.76, 0.91, 0.2, 0.71],
        [-1.37, 0.93, 0.19, 0.77],
        [-0.99, 0.91, 0.19, 0.82],
        [-0.88, 0.91, 0.19, 0.63],
        [0.93, 0.91, 0.19, 0.64],
        [1.08, 0.91, 0.19, 0.84],
        [1.35, 0.93, 0.2, 0.85],
        [1.77, 0.87, 0.23, 0.79],
        [2.07, 0.75, 0.3, 0.71],
      ],
      paintwork,
    );
    bodyShell(
      p,
      [
        [-2.13, 0.69, 0.27, 0.39],
        [-2.04, 0.81, 0.21, 0.38],
        [-1.84, 0.85, 0.21, 0.32],
      ],
      trim,
    );
    box(p, 0, 0.4, -2.14, 0.91, 0.096, 0.035, trim);
    for (let n = 0; n < 11; n++)
      box(p, -0.4 + 0.08 * n, 0.4, -2.162, 0.014, 0.071, 0.014, "#65706c");
    bodyShell(
      p,
      [
        [-2.03, 0.69, 0.45, 0.62],
        [-1.73, 0.78, 0.49, 0.72],
        [-1.2, 0.81, 0.6, 0.81],
        [-0.96, 0.81, 0.63, 0.84],
      ],
      paintwork,
    );
    bodyShell(
      p,
      [
        [0.99, 0.8, 0.58, 0.84],
        [1.58, 0.85, 0.59, 0.85],
        [1.99, 0.75, 0.56, 0.77],
      ],
      paintwork,
    );
    for (const side of [-1, 1]) {
      rod(
        p,
        V(side * 0.86, 0.815, -1.03),
        V(side * 0.86, 0.85, 1.3),
        0.023,
        trim,
      );
      windowPanel(
        p,
        [
          [side * 0.86, 0.82, -1.0],
          [side * 0.68, 1.4, -0.35],
          [side * 0.68, 1.41, 0.63],
          [side * 0.83, 0.85, 1.36],
        ],
        glass,
      );
      rod(
        p,
        V(side * 0.86, 0.82, -1.0),
        V(side * 0.68, 1.4, -0.35),
        0.043,
        trim,
      );
      rod(
        p,
        V(side * 0.83, 0.85, 1.36),
        V(side * 0.68, 1.41, 0.63),
        0.08,
        paintwork,
      );
      rod(
        p,
        V(side * 0.86, 0.83, 0.3),
        V(side * 0.68, 1.41, 0.26),
        0.049,
        trim,
      );
      windowPanel(
        p,
        [
          [side * 0.91, 0.585, -0.91],
          [side * 0.86, 0.81, -1.01],
          [side * 0.86, 0.85, 1.35],
          [side * 0.91, 0.59, 1.32],
        ],
        new T.MeshStandardMaterial({
          color,
          metalness: 0.5,
          roughness: 0.27,
          side: T.DoubleSide,
        }),
      );
      for (const z of [0.13, 1.04]) {
        box(p, side * 0.903, 0.728, z, 0.032, 0.03, 0.166, trim);
        rod(
          p,
          V(side * 0.917, 0.7, z + 0.11),
          V(side * 0.92, 0.28, z + 0.13),
          0.006,
          trim,
        );
      }
      rod(
        p,
        V(side * 0.91, 0.26, -0.92),
        V(side * 0.91, 0.26, 0.88),
        0.035,
        trim,
      );
      for (const z of [-1.34, 1.33]) {
        const hubPart = (x, r, h, m) => {
          const o = cylinder(p, side * x, 0.34, z, r, r, h, m);
          o.rotation.z = Math.PI / 2;
        };
        hubPart(0.87, 0.341, 0.21, trim);
        hubPart(0.973, 0.254, 0.014, "#a5aeae");
        hubPart(0.984, 0.229, 0.017, "#354048");
        hubPart(0.999, 0.06, 0.033, "#bdc2c0");
        for (let i = 0; i < 10; i++) {
          const a = i * Math.PI * 0.2;
          const spoke = box(
            p,
            side * 0.998,
            0.34 + 0.143 * Math.sin(a),
            z + 0.143 * Math.cos(a),
            0.018,
            0.027,
            0.162,
            "#c1c6c5",
          );
          spoke.rotation.x = -a + 0.15;
        }
        const archPoints = [];
        for (let j = 0; j <= 8; j++) {
          const a = (j * Math.PI) / 8;
          archPoints.push([
            side * 0.94,
            0.34 + 0.375 * Math.sin(a),
            z + 0.375 * Math.cos(a),
          ]);
        }
        RVS.cable(p, archPoints, 0.025, paintwork);
      }
      rod(
        p,
        V(side * 0.49, 0.553, -2.151),
        V(side * 0.77, 0.592, -2.04),
        0.038,
        trim,
      );
      rod(
        p,
        V(side * 0.5, 0.561, -2.17),
        V(side * 0.78, 0.601, -2.048),
        0.015,
        lampcolor,
      );
      rod(
        p,
        V(side * 0.77, 0.6, -2.045),
        V(side * 0.86, 0.63, -1.89),
        0.013,
        lampcolor,
      );
      rod(
        p,
        V(side * 0.39, 0.657, 2.073),
        V(side * 0.754, 0.67, 2.054),
        0.027,
        "#b84127",
      );
      rod(
        p,
        V(side * 0.82, 0.9, -0.65),
        V(side * 0.98, 0.95, -0.65),
        0.027,
        trim,
      );
      ball(p, side * 0.984, 0.977, -0.65, 0.115, 0.065, 0.132, paintwork);
      if (interior) {
        ball(p, side * 0.43, 0.69, 0.14, 0.27, 0.08, 0.28, "#454e50");
        const back = ball(
          p,
          side * 0.43,
          0.88,
          0.42,
          0.26,
          0.29,
          0.093,
          "#4a5354",
        );
        back.rotation.x = 0.14;
        ball(p, side * 0.43, 1.17, 0.48, 0.12, 0.098, 0.067, "#4a5354");
      }
    }
    bodyShell(
      p,
      [
        [-0.38, 0.685, 1.395, 1.44],
        [-0.12, 0.7, 1.421, 1.48],
        [0.46, 0.7, 1.421, 1.48],
        [0.69, 0.67, 1.395, 1.44],
      ],
      paintwork,
    );
    box(p, 0, 1.405, 0.15, 1.34, 0.019, 1.03, trim);
    windowPanel(
      p,
      [
        [-0.68, 1.41, 0.65],
        [0.68, 1.41, 0.65],
        [0.83, 0.85, 1.36],
        [-0.83, 0.85, 1.36],
      ],
      glass,
    );
    windowPanel(
      p,
      [
        [-0.68, 1.4, -0.35],
        [0.68, 1.4, -0.35],
        [0.86, 0.82, -1.0],
        [-0.86, 0.82, -1.0],
      ],
      glass,
    );
    if (interior) {
      box(p, 0, 0.824, -0.67, 1.55, 0.18, 0.37, "#374041");
      box(p, 0, 0.825, -0.475, 1.5, 0.022, 0.035, "#b3a78c");
      box(p, 0.1, 0.95, -0.47, 0.34, 0.15, 0.043, "#263034");
      dashboard(p);
      box(p, -0.42, 0.926, -0.56, 0.36, 0.12, 0.08, trim);
      for (const x of [-0.49, -0.35]) {
        const dial = cylinder(
          p,
          x,
          0.926,
          -0.511,
          0.046,
          0.046,
          0.012,
          "#869c99",
        );
        dial.rotation.x = Math.PI / 2;
        const face = cylinder(p, x, 0.926, -0.5, 0.04, 0.04, 0.011, "#233038");
        face.rotation.x = Math.PI / 2;
        box(p, x, 0.939, -0.49, 0.005, 0.024, 0.004, amber).rotation.z = -0.42;
      }
      for (const x of [-0.65, 0.5])
        for (let i = 0; i < 4; i++)
          box(p, x, 0.864 + i * 0.009, -0.482, 0.13, 0.004, 0.03, trim);
      box(p, 0, 1.35, -0.49, 0.028, 0.11, 0.022, trim);
      box(p, 0, 1.305, -0.49, 0.23, 0.074, 0.032, trim);
      box(p, 0, 1.305, -0.468, 0.21, 0.057, 0.007, "#859ca2");
      box(p, 0, 0.635, 0.04, 0.18, 0.16, 0.58, "#303a3d");
      box(p, 0, 0.653, 0, 1.52, 0.035, 1.65, "#2e393a");
      const steering = group(p, -0.42, 0.94, -0.4);
      steering.rotation.x = -0.26;
      mesh(steering, new T.TorusGeometry(0.181, 0.023, 10, 40), trim, 0, 0, 0);
      box(steering, 0, -0.02, 0, 0.34, 0.036, 0.035, trim);
      box(steering, 0, -0.088, 0, 0.05, 0.15, 0.035, trim);
      box(steering, 0, 0, 0.019, 0.118, 0.074, 0.035, "#626c6b");
      return steering;
    }
  }
  const wheel = vehicle(car, "#e67c42", true);
  wheel.removeFromParent();
  batch(car);
  car.add(wheel);
  // A continuous lane-centre path through two signalized turns and a four-arm roundabout.
  const path = [];
  const point = (x, z) => new T.Vector2(x, z);
  function start(x, z) {
    path.push(point(x, z));
  }
  function lineTo(x, z) {
    const a = path.at(-1),
      b = point(x, z),
      steps = Math.ceil(a.distanceTo(b) * 5);
    for (let i = 1; i <= steps; i++) path.push(a.clone().lerp(b, i / steps));
  }
  function turn(cx, cz, x, z) {
    const a = path.at(-1),
      b = point(cx, cz),
      c = point(x, z);
    for (let i = 1; i <= 30; i++) {
      const t = i / 30;
      path.push(a.clone().lerp(b, t).lerp(b.clone().lerp(c, t), t));
    }
  }
  start(-12, 1.28);
  lineTo(-8.8, 1.28);
  turn(-6.75, 1.28, -5.7, 3.14);
  const angle = Math.atan2(3.14, -5.7),
    radius = Math.hypot(3.14, 5.7);
  for (let i = 1; i <= 80; i++) {
    const a = angle + ((Math.PI - 2 * angle) * i) / 80;
    path.push(point(radius * Math.cos(a), radius * Math.sin(a)));
  }
  turn(6.75, 1.28, 8.8, 1.28);
  lineTo(14.55, 1.28);
  turn(18.28, 1.28, 18.28, -2.45);
  lineTo(18.28, -15.6);
  turn(18.28, -19.28, 14.55, -19.28);
  lineTo(-14.55, -19.28);
  turn(-18.28, -19.28, -18.28, -15.55);
  lineTo(-18.28, -2.45);
  turn(-18.28, 1.28, -14.55, 1.28);
  lineTo(-12, 1.28);
  const distances = [0];
  for (let i = 1; i < path.length; i++)
    distances.push(distances[i - 1] + path[i].distanceTo(path[i - 1]));
  const length = distances.at(-1);
  function sample(distance) {
    const d = ((distance % length) + length) % length;
    let left = 0,
      right = distances.length - 1;
    while (right - left > 1) {
      const mid = (left + right) >> 1;
      if (distances[mid] <= d) left = mid;
      else right = mid;
    }
    const p = path[left],
      q = path[right],
      t = (d - distances[left]) / (distances[right] - distances[left]);
    return V(p.x + (q.x - p.x) * t, 0, p.y + (q.y - p.y) * t);
  }
  // The guidance trace sits on the asphalt, visible from both camera positions.
  const trace = new T.CatmullRomCurve3(
    Array.from({ length: 220 }, (_, i) =>
      sample((i * length) / 220).add(V(0, 0.067, 0)),
    ),
    true,
  );
  mesh(
    city,
    new T.TubeGeometry(trace, 360, 0.043, 5, true),
    new T.MeshBasicMaterial({ color: "#f49253" }),
    0,
    0,
    0,
  );
  const traffic = [31, 67].map((offset, i) => {
    const vehicleRoot = group(scene);
    vehicle(vehicleRoot, i ? "#b4bbad" : "#637d87", false);
    batch(vehicleRoot);
    return { vehicleRoot, offset };
  });
  batch(city);
  for (const root of [city, car, ...traffic.map((v) => v.vehicleRoot)])
    root.traverse((o) => {
      if (o.isMesh && !o.material.transparent) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
  function pose(p, d) {
    const pos = sample(d),
      ahead = sample(d + 0.23);
    p.position.copy(pos);
    p.rotation.y = Math.atan2(pos.x - ahead.x, pos.z - ahead.z);
  }
  let mode = "cockpit";
  return {
    scene,
    camera,
    fit(aspect) {
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    },
    setView(v) {
      mode = v;
    },
    update(t) {
      const d = (t * 2.7 + 1.6) % length;
      pose(car, d);
      traffic.forEach(({ vehicleRoot, offset }) =>
        pose(vehicleRoot, d + offset),
      );
      const a = sample(d),
        b = sample(d + 0.6),
        c = sample(d + 1.2);
      wheel.rotation.z = Math.max(
        -0.64,
        Math.min(
          0.64,
          ((b.x - a.x) * (c.z - b.z) - (b.z - a.z) * (c.x - b.x)) * -14,
        ),
      );
      if (mode === "cockpit") {
        skyline.visible = true;
        scene.background = skyMap;
        scene.fog = fog;
        camera.fov = 72;
        camera.position.copy(car.localToWorld(V(0.1, 1.17, 0.23)));
        camera.lookAt(car.localToWorld(V(-0.12, 1.02, -4.5)));
      } else {
        skyline.visible = false;
        scene.background = null;
        scene.fog = null;
        camera.fov = 40;
        const zoom = Math.max(1, 1.46 / camera.aspect);
        camera.position
          .copy(car.position)
          .add(V(14 * zoom, 17 * zoom, 19 * zoom));
        camera.lookAt(car.position);
      }
      camera.updateProjectionMatrix();
    },
  };
};
