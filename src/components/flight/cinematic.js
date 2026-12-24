import { drawRobot, glow } from "./robot";

const { sin, cos, PI, min, max, hypot } = Math;
const clamp = n => max(0, min(1, n));
const ramp = (t, start, end) => {
  const p = clamp((t - start) / (end - start));
  return p * p * (3 - 2 * p);
};

export const duration = 6.45;

export function sizeCanvas(canvas, cap = 1.5) {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  const ratio = min(window.devicePixelRatio || 1, cap, 2400 / max(1, w, h));
  canvas.width = Math.round(w * ratio);
  canvas.height = Math.round(h * ratio);
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { ctx, w, h };
}

function ring(c, x, y, radius, stroke, width = 1) {
  c.beginPath();
  c.arc(x, y, radius, 0, PI * 2);
  c.lineWidth = width;
  c.strokeStyle = stroke;
  c.stroke();
}

function stars(c, w, h, t, speed, entry) {
  const radius = hypot(w, h) / 2;
  for (let i = 0; i < 128; i++) {
    const a = i * 2.39996;
    const r = radius * ((i * .324717957 + t * .048 + entry * .54) % 1);
    const tail = 1 + speed * r * .15;
    c.beginPath();
    c.moveTo(r * cos(a), r * sin(a));
    c.lineTo((r + tail) * cos(a), (r + tail) * sin(a));
    c.strokeStyle = i % 4 ? "#80beff5c" : "#ebfcffbc";
    c.lineWidth = i % 4 ? .7 : 1.35;
    c.stroke();
  }
}

function pulse(c, p, charge, fire, t, reach) {
  const { x, y } = p;
  c.save();
  c.translate(x, y);
  c.globalCompositeOperation = "lighter";
  glow(c, 0, 0, 38 * charge, charge);
  for (let i = 0; i < 30; i++) {
    const radius = 2 + 28 * ((i * .371 - t * .88 + 9) % 1);
    c.rotate(2.4 + t * .022);
    c.beginPath();
    c.moveTo(radius, 0);
    c.lineTo(radius + 3, 1.3);
    c.lineWidth = .24;
    c.strokeStyle = `rgba(112,230,255,${charge * (1 - radius / 32)})`;
    c.stroke();
  }
  ring(c, 0, 0, 3 + charge * 5, `rgba(147,255,255,${charge})`, .38);
  c.restore();
  if (fire <= 0) return;
  // Each beam widens towards the camera, with a bright core and a softer ion trail.
  const blast = reach * fire ** 2;
  const tipX = x * (1 + 2 * fire);
  const tipY = y - 8 * fire;
  const beam = c.createLinearGradient(x, y, tipX, tipY);
  beam.addColorStop(0, "#00caff");
  beam.addColorStop(.55, "#a1f9ff");
  beam.addColorStop(1, "#ffffff");
  c.save();
  c.globalCompositeOperation = "lighter";
  c.beginPath();
  c.moveTo(x, y - 2.5);
  c.lineTo(tipX, tipY - 3 - blast * .17);
  c.lineTo(tipX, tipY + 3 + blast * .17);
  c.lineTo(x, y + 2.5);
  c.fillStyle = beam;
  c.fill();
  c.restore();
  glow(c, tipX, tipY, blast + 28, 1);
  ring(c, x, y, 5 + blast * .42, "#bdffffcc", .9 + blast * .03);
  c.beginPath();
  c.arc(tipX, tipY, 3 + blast * .24, 0, 2 * PI);
  c.fillStyle = "#f0ffff";
  c.fill();
}

// Absolute time keeps both emitters and the reveal aligned on slow displays.
export function renderFlight({ ctx: c, w, h }, t) {
  c.clearRect(0, 0, w, h);
  const entry = ramp(t, .08, 1.78);
  const retreat = ramp(t, 3.47, 4.38);
  const wave = ramp(t, 1.55, 2.08) - ramp(t, 3.12, 3.6);
  const aim = ramp(t, 4.06, 4.76);
  const charge = ramp(t, 4.54, 5.57);
  const fire = ramp(t, 5.55, 6.04);
  const flight = .31 + .69 * (1 - entry) + .5 * sin(PI * retreat);
  const unit = min(w / 122, h / 139);
  const span = hypot(w, h);
  const speed = sin(entry * PI);
  c.save();
  c.translate(w / 2, h * .46);
  c.globalAlpha = ramp(t, 0, .56);
  stars(c, w, h, t, speed, entry);
  glow(c, 0, 0, min(w, h) * .58, .18 + .28 * speed);
  c.save();
  c.globalAlpha *= .34;
  c.setLineDash([1, 9]);
  ring(c, 0, 0, unit * (58 + 9 * entry), "#56c9ee", 3);
  c.setLineDash([]);
  ring(c, 0, 0, unit * (60 + 9 * entry), "#298eb774");
  c.restore();
  c.translate(-w * .16 * speed - min(w * .085, unit * 10) * wave,
    h * (-.16 * (1 - entry) + .018 * sin(3.7 * t)));
  c.scale(unit, unit);
  const distance = 127 + 2290 * (1 - entry) ** 2 + 116 * retreat;
  const palms = drawRobot(c, {
    distance,
    yaw: -.53 * speed + .12 * sin(PI * retreat),
    bank: -.36 * speed + .14 * sin(PI * retreat),
    power: .4 * ramp(t, .45, 1.28), flight, wave, aim, charge, speed,
  }, t);
  if (charge > 0) palms.forEach(p => pulse(c, p, charge, fire, t, span / unit));
  c.restore();
}
