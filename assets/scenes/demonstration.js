// The screen and both mechanical grippers sample the same assembly choreography.
(() => {
  const ease = (t) => t * t * (3 - 2 * t);
  const frames = [
    [0, 0, 0.38, 0, 0],
    [0.09, 0, 0, 0, 0],
    [0.19, 0, 0.48, 0, 0.48],
    [0.34, 1, 0.48, 1, 0.48],
    [0.43, 1, 0, 1, 0],
    [0.52, 1, 0.35, 1, 0],
    [0.59, 1, 0, 1, 0],
    [0.68, 1, 0.48, 1, 0.48],
    [0.83, 0, 0.48, 0, 0.48],
    [0.92, 0, 0, 0, 0],
    [1, 0, 0.38, 0, 0],
  ];
  RVS.action = function (seconds) {
    const t = (((seconds % 10) + 10) % 10) / 10;
    const i = frames.findIndex((f) => f[0] > t),
      a = frames[i - 1],
      b = frames[i];
    const s = ease((t - a[0]) / (b[0] - a[0]));
    return a.slice(1).map((v, j) => v + (b[j + 1] - v) * s);
  };
  RVS.demonstration = function () {
    const c = document.createElement("canvas");
    c.width = 768;
    c.height = 396;
    const ctx = c.getContext("2d"),
      tex = RVS.texture(c);
    function rect(x, y, w, h, color) {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, h);
    }
    function oval(x, y, rx, ry, col) {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
    }
    function line(x, y, a, b, w, col) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(a, b);
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.lineCap = "round";
      ctx.stroke();
    }
    function drawPerson(x, flip, hair, skin, shirt, state) {
      ctx.save();
      ctx.translate(x, 0);
      ctx.scale(flip, 1);
      const [hand, lift, part, height] = state,
        hx = 66 + 57 * hand,
        hy = 284 - lift * 127;
      // Workshop coats, collars, hair and faces in a two-person instructional film.
      const fabric = ctx.createLinearGradient(-55, 0, 50, 0);
      fabric.addColorStop(0, "#2f474c");
      fabric.addColorStop(0.55, shirt);
      fabric.addColorStop(1, "#78928e");
      oval(0, 210, 56, 65, fabric);
      rect(-55, 207, 109, 66, fabric);
      rect(-13, 133, 26, 34, skin);
      const face = ctx.createLinearGradient(-27, 100, 29, 116);
      face.addColorStop(0, "#946d59");
      face.addColorStop(0.5, skin);
      face.addColorStop(1, "#e1b192");
      oval(0, 116, 29, 39, face);
      oval(25, 122, 8, 6, skin);
      ctx.beginPath();
      ctx.moveTo(-28, 122);
      ctx.bezierCurveTo(-45, 64, 5, 62, 27, 90);
      ctx.quadraticCurveTo(25, 103, 10, 101);
      ctx.quadraticCurveTo(-7, 100, -13, 120);
      ctx.closePath();
      ctx.fillStyle = hair;
      ctx.fill();
      if (flip < 0) oval(-29, 101, 15, 18, hair);
      oval(-15, 121, 6, 9, skin);
      line(5, 113, 15, 115, 3, hair);
      oval(13, 119, 2.4, 1.8, "#27332f");
      line(14, 138, 23, 136, 2, "#87634f");
      if (flip > 0) {
        line(-13, 114, 4, 117, 2, hair);
        ctx.strokeStyle = hair;
        ctx.lineWidth = 2;
        ctx.strokeRect(4, 114, 16, 11);
        ctx.strokeRect(22, 116, 7, 9);
      }
      line(-12, 159, 0, 174, 6, "#d7e3de");
      line(0, 174, 14, 157, 6, "#d7e3de");
      line(-19, 161, -26, 203, 5, "#394e4e");
      line(14, 162, 20, 201, 5, "#394e4e");
      rect(-38, 199, 75, 73, "#4b6261");
      rect(-19, 210, 35, 22, "#647a73");
      line(-18, 212, 15, 212, 2, "#acb7a5");
      line(-37, 182, -57, 230, 25, shirt);
      line(-57, 230, -28, 269, 17, skin);
      oval(-25, 269, 12, 7, skin);
      // Solve a two-link arm so the demonstrator keeps a natural elbow bend.
      const dx = hx - 34,
        dy = hy - 186,
        d = Math.hypot(dx, dy),
        upper = 61,
        fore = 69;
      const along = (upper * upper - fore * fore + d * d) / (2 * d);
      const across = Math.sqrt(Math.max(0, upper * upper - along * along));
      const ex = 31 + (along * dx - across * dy) / d,
        ey = 180 + (along * dy + across * dx) / d;
      line(31, 180, ex, ey, 23, shirt);
      line(ex, ey, hx - 3, hy - 8, 15, skin);
      line(ex + 2, ey - 4, ex - 2, ey + 2, 15, "#8ba09a");
      oval(hx - 3, hy - 8, 11, 7, skin);
      line(hx + 3, hy - 10, hx + 7, hy - 2, 5, skin);
      rect(101, 287, 43, 8, "#385051");
      rect(118, 265, 9, 22, "#acb8ae");
      const px = 66 + part * 57,
        py = 285 - height * 127;
      rect(px - 16, py - 9, 32, 10, "#ed7541");
      oval(px, py - 9, 16, 5, "#ffb075");
      oval(px, py - 9, 5, 2, "#82492d");
      ctx.restore();
    }
    function render(t) {
      const bg = ctx.createLinearGradient(0, 0, 0, 396);
      bg.addColorStop(0, "#52676b");
      bg.addColorStop(1, "#a2b9ae");
      rect(0, 0, 768, 396, bg);
      for (let x = 0; x < 768; x += 48) rect(x, 0, 1, 310, "#849b97");
      for (let y = 0; y < 312; y += 48) rect(0, y, 768, 1, "#849b97");
      rect(30, 46, 238, 8, "#b5c5b7");
      rect(500, 46, 234, 8, "#b5c5b7");
      rect(0, 262, 768, 61, "#ced4be");
      rect(0, 302, 768, 20, "#89998c");
      drawPerson(180, 1, "#3b3734", "#c28e6d", "#4c696a", RVS.action(t));
      drawPerson(
        591,
        -1,
        "#303a3a",
        "#d7a07c",
        "#667d78",
        RVS.action(t + 0.18),
      );
      rect(0, 322, 768, 74, "#1c3032");
      ctx.font = "bold 25px monospace";
      ctx.fillStyle = "#e4e6d6";
      ctx.fillText("ASSEMBLY DEMONSTRATION", 24, 360);
      oval(631, 352, 6, 6, "#ff794d");
      ctx.font = "19px monospace";
      ctx.fillText("REC", 651, 360);
      for (let y = 0; y < 396; y += 5) rect(0, y, 768, 1, "rgba(9,24,24,.09)");
      tex.needsUpdate = true;
    }
    render(0);
    return { tex, render };
  };
})();
