import type { MotionValue } from "framer-motion";

const tau = 2 * Math.PI;
function ease(value: number, start: number, end: number) {
  const t = Math.min(1, Math.max(0, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

// A repeatable 3D field. Moving the camera through it in either direction must
// reveal the same points, even after a jump using the navigation links.
function createNodes(count: number) {
  let seed = 675;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  return Array.from({ length: count }, () => ({
    x: random() * 2 - 1,
    y: random() * 2 - 1,
    z: random(),
    color: random() > 0.48 ? "#67daff" : "#af8aff",
  }));
}

// The four corners of each frame meet the rails at the same depth.
function signalGrid(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  distance: number,
  strength: number,
  bank: number,
) {
  ctx.save();
  ctx.rotate(bank);
  const rails = 12;
  for (const side of [-1, 1]) {
    const hue = side > 0 ? "#47baff" : "#9766ff";
    ctx.strokeStyle = hue;
    ctx.lineWidth = 1;
    for (let j = -rails; j <= rails; j++) {
      ctx.globalAlpha = strength * (j % 3 === 0 ? 0.45 : 0.23);
      ctx.beginPath();
      ctx.moveTo((j * width * 0.08) / rails, side * height * 0.08);
      ctx.lineTo((j * width * 1.25) / rails, side * height * 1.25);
      ctx.stroke();
    }
    for (let i = 0; i < 22; i++) {
      const z = (i / 22 + distance) % 1;
      const d = 0.08 + z * z * 1.17;
      ctx.globalAlpha = strength * ease(z, 0, 0.25) * (0.21 + 0.36 * z);
      ctx.beginPath();
      ctx.moveTo(-width * d, side * height * d);
      ctx.lineTo(width * d, side * height * d);
      ctx.stroke();
    }
    // Light packets on alternating lanes, with a short trailing glow.
    ctx.lineCap = "round";
    for (let i = 0; i < 9; i++) {
      const z = (distance + i * 0.381) % 1;
      const dx = (i % 2 ? 1 : -1) * (1 - i / rails) * width;
      const dy = side * height;
      const d = 0.08 + z * z * 1.17;
      const tail = d - 0.19 * z;
      ctx.globalAlpha = strength * ease(z, 0.05, 0.31) * 0.94;
      ctx.strokeStyle = hue;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(dx * tail, dy * tail);
      ctx.lineTo(dx * d, dy * d);
      ctx.stroke();
      ctx.globalAlpha *= 0.18;
      ctx.lineWidth = 9;
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function animateNetwork(
  canvas: HTMLCanvasElement,
  camera: MotionValue<number>,
  route: MotionValue<number>,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const core = new Image();
  core.src = `${import.meta.env.BASE_URL}data-core.webp`;
  const nodes = createNodes(242);
  let width = 0,
    height = 0,
    frame = 0,
    last = 0,
    dirty = true;
  const resize = new ResizeObserver(([entry]) => {
    width = entry.contentRect.width;
    height = entry.contentRect.height;
    const dpr = Math.min(window.devicePixelRatio, 1.5, 1750 / Math.max(width, height));
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dirty = true;
  });
  resize.observe(canvas);
  const unbind = route.on("change", () => {
    dirty = true;
  });
  function draw(now: number) {
    frame = requestAnimationFrame(draw);
    if (!width || !height || !ctx || (!dirty && now - last < 42)) return;
    last = now;
    dirty = false;
    const t = now * 0.001;
    const p = camera.get();
    const scroll = route.get();
    const small = width < 861;
    const diag = Math.hypot(width, height);
    ctx.clearRect(0, 0, width, height);

    // The vanishing point follows the robot from the right-hand dock to the centre.
    const entry = ease(p, 0.13, 0.55);
    const handoff = ease(p, 0.52, 0.95);
    const zoom = ease(p, 1, 1.93);
    const connect = ease(p, 1.37, 1.97);
    const planar = ease(p, 2, 3);
    const finish = ease(p, 3, 4);
    const cx = width * (small ? 0.5 : 0.72 - 0.22 * entry - 0.13 * handoff + 0.13 * zoom);
    const cy = height * (small ? 0.7 - 0.2 * entry : 0.5 + 0.043 * handoff);
    const speed = Math.max(
      0,
      Math.sin(Math.PI * entry),
      Math.sin(Math.PI * zoom),
      Math.sin(Math.PI * planar),
      Math.sin(Math.PI * finish),
    );
    const advance =
      scroll * 2.6 + entry * 0.94 + handoff * 0.43 + zoom * 1.14 + planar * 0.4 + finish * 1.4;
    const aperture = entry * diag * 0.62;
    if (aperture > 0 && connect < 1) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.beginPath();
      ctx.arc(0, 0, aperture, 0, tau);
      if (entry < 1) {
        ctx.shadowColor = "#53aaff";
        ctx.shadowBlur = 24;
        ctx.strokeStyle = "#a8f6ff";
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.shadowBlur = 0;
      }
      ctx.clip();
      ctx.fillStyle = "#020827";
      ctx.fillRect(-width, -height, width * 2, height * 2);
      if (core.naturalWidth) {
        const h =
          Math.max(height * 1.12, width * 0.62) *
          (0.8 + 0.48 * entry + 0.4 * handoff + zoom * 2.35);
        const w = (h * core.naturalWidth) / core.naturalHeight;
        ctx.rotate(-0.22 * (1 - entry) + 0.19 * handoff + zoom * 0.75);
        ctx.globalAlpha = (0.93 - 0.36 * handoff - 0.25 * zoom) * (1 - connect);
        ctx.drawImage(core, -w * 0.5, -h * 0.5, w, h);
      }
      ctx.restore();
    }
    const network = ease(p, 1.11, 1.95) * (1 - finish);
    if (network > 0) {
      ctx.save();
      ctx.globalAlpha = network;
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, diag * 0.62);
      glow.addColorStop(0, "#14286c");
      glow.addColorStop(0.55, "#091448");
      glow.addColorStop(1, "#02051c");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }
    // Signal gates change from concentric rings to rectangular frames as
    // the network straightens. Each passes completely beyond the viewport.
    if (speed > 0.001) {
      const phase = entry + zoom + planar + (1 - finish);
      for (let i = 0; i < 4; i++) {
        const a = (phase + i / 4) % 1;
        const radius = diag * (0.045 + 0.65 * a * a);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.globalAlpha = 0.53 * speed * Math.sin(a * Math.PI);
        ctx.rotate(a * 0.86);
        ctx.beginPath();
        if (p > 2) {
          ctx.roundRect(-radius, -radius, radius * 2, radius * 2, radius * 0.08);
        } else {
          ctx.arc(0, 0, radius, 0, tau);
        }
        ctx.strokeStyle = i % 2 ? "#49d9ff" : "#a59bff";
        ctx.lineWidth = 0.45 + 2 * a;
        ctx.setLineDash([radius * 0.28, radius * 0.055]);
        ctx.stroke();
        ctx.restore();
      }
    }
    // Depth projection stretches the points into light trails during acceleration.
    const active = [];
    for (const [i, node] of nodes.entries()) {
      const z = 1 - ((node.z + advance) % 1);
      const perspective = 0.42 / (z + 0.03);
      const dx = node.x * width * perspective,
        dy = node.y * height * perspective;
      const x = cx + dx + Math.sin(i + t * 0.31) * 9,
        y = cy + dy + Math.cos(t * 0.43 + node.x * 23) * 11;
      if (x < 0 || x > width || y < 0 || y > height) continue;
      const alpha =
        Math.min(1, Math.sin(Math.PI * z) * 1.9) * (0.64 + 0.35 * Math.cos(t * 1.3 + i));
      ctx.globalAlpha = alpha * (0.49 + 0.5 * speed);
      ctx.fillStyle = node.color;
      const size = Math.min(3.2, 0.64 / (z + 0.1));
      ctx.fillRect(x, y, size, size);
      if (speed > 0.001) {
        ctx.strokeStyle = node.color;
        ctx.lineWidth = Math.min(2, size * 0.7);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - dx * 0.31 * speed, y - dy * 0.31 * speed);
        ctx.stroke();
      }
      if (network > 0 && planar < 1) active.push({ x, y, z });
    }
    if (active.length) {
      const range = Math.min(225, width * 0.21);
      for (const [i, a] of active.entries()) {
        for (let j = i + 1; j < active.length; j++) {
          const b = active[j];
          const d = (a.x - b.x) ** 2 + (a.y - b.y) ** 2 + ((a.z - b.z) * range * 2.2) ** 2;
          if (d > range * range) continue;
          ctx.globalAlpha = 0.48 * (1 - d / (range * range)) * network * (1 - planar);
          ctx.strokeStyle = "#569cff";
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
          const k = (t * 0.33 + a.z + scroll * 6) % 1;
          ctx.fillStyle = "#7de9ff";
          ctx.fillRect(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, 2, 2);
        }
      }
    }
    // The signal paths resolve into a receding, two-sided server grid.
    if (planar > 0 && finish < 1) {
      ctx.save();
      ctx.translate(cx, cy);
      signalGrid(
        ctx,
        width,
        height,
        advance,
        planar * (1 - finish),
        (1 - planar) * 0.6 - finish * 0.72,
      );
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  frame = requestAnimationFrame(draw);
  return () => {
    cancelAnimationFrame(frame);
    resize.disconnect();
    unbind();
  };
}
