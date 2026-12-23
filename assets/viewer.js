(() => {
  const stage = document.querySelector("#stage"),
    poster = document.querySelector("#poster");
  const pause = document.querySelector("#pause"),
    view = document.querySelector("#view");
  const time = document.querySelector("#time"),
    status = document.querySelector("#status");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const scenes = {},
    clocks = { robotics: 2.5, driving: 0 };
  const names = {
    robotics: [
      "01",
      "Imitation learning",
      "Two robots watch people assemble parts on a TV and copy their movements.",
    ],
    driving: [
      "02",
      "End-to-end driving",
      "View from an empty car as it drives through a roundabout and signalized intersections.",
    ],
  };
  let active = "robotics",
    angle = "cockpit",
    renderer,
    paused = motion.matches,
    visible = true,
    lost = false,
    frame = 0,
    last;
  function fit() {
    if (!renderer || lost) return;
    const w = stage.clientWidth,
      h = stage.clientHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
    renderer.setSize(w, h, false);
    scenes[active].fit(w / h);
  }
  function draw() {
    const scene = scenes[active];
    scene.update(clocks[active]);
    renderer.render(scene.scene, scene.camera);
    const sec = Math.floor(clocks[active]);
    time.textContent = [Math.floor(sec / 60), sec % 60]
      .map((n) => String(n).padStart(2, "0"))
      .join(":");
    stage.classList.add("ready");
  }
  function tick(now) {
    frame = 0;
    if (!visible || document.hidden || paused || !renderer || lost) return;
    if (last !== undefined && now - last < 1000 / 30) {
      frame = requestAnimationFrame(tick);
      return;
    }
    if (last !== undefined)
      clocks[active] += Math.min((now - last) / 1000, 0.12);
    last = now;
    draw();
    frame = requestAnimationFrame(tick);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    frame = 0;
    last = undefined;
    pause.hidden = !renderer || lost;
    status.textContent = pause.hidden
      ? "Scene study"
      : paused
        ? "Paused"
        : "3D animation";
    const name = paused ? "Play animation" : "Pause animation";
    pause.setAttribute("aria-label", name);
    pause.title = name;
    pause.firstElementChild.className = paused ? "play-icon" : "pause-icon";
    if (renderer && !lost) {
      fit();
      draw();
      if (!paused && visible && !document.hidden)
        frame = requestAnimationFrame(tick);
    }
  }
  function select(key) {
    active = key;
    document
      .querySelectorAll("[data-scene]")
      .forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.scene === key)),
      );
    const [fig, title, description] = names[key];
    document.querySelector("#figure").textContent = "FIG. " + fig;
    document.querySelector("#scene-title").textContent = title;
    stage.setAttribute(
      "aria-label",
      key === "driving" && angle === "city"
        ? "Aerial view of the driverless car navigating the city circuit."
        : description,
    );
    poster.src =
      "assets/" +
      (key === "robotics"
        ? "lab-poster.webp"
        : angle === "city"
          ? "city-poster.webp"
          : "cockpit-poster.webp");
    view.hidden = key !== "driving";
    view.textContent = angle === "cockpit" ? "City view ↗" : "Cockpit view ↗";
    if (renderer && !lost) {
      if (!scenes[key]) {
        scenes[key] = RVS[key]();
        RVS.studio(renderer, scenes[key].scene);
      }
      if (key === "driving") scenes[key].setView(angle);
    }
    refresh();
  }
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "low-power",
    });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    stage.appendChild(renderer.domElement);
    renderer.domElement.addEventListener("webglcontextlost", (event) => {
      event.preventDefault();
      lost = true;
      stage.classList.remove("ready");
      refresh();
    });
    renderer.domElement.addEventListener("webglcontextrestored", () => {
      lost = false;
      RVS.resetStudio(renderer);
      Object.values(scenes).forEach((s) => RVS.studio(renderer, s.scene));
      select(active);
    });
  } catch {
    renderer = null;
  }
  document
    .querySelectorAll("[data-scene]")
    .forEach((b) => b.addEventListener("click", () => select(b.dataset.scene)));
  view.addEventListener("click", () => {
    angle = angle === "cockpit" ? "city" : "cockpit";
    select("driving");
  });
  pause.addEventListener("click", () => {
    paused = !paused;
    refresh();
  });
  motion.addEventListener("change", () => {
    paused = motion.matches;
    refresh();
  });
  document.addEventListener("visibilitychange", refresh);
  new ResizeObserver(() => {
    if (renderer && !lost) {
      fit();
      draw();
    }
  }).observe(stage);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  }).observe(stage);
  select(active);
})();
