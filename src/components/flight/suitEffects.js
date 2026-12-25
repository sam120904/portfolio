import { drawRobot, glow } from "./robot";

const { PI, sin, cos, min, max } = Math;
const turn = PI * 2;
const clamp = n => min(1, max(0, n));
function ease(t, start, end) {
  const n = clamp((t - start) / (end - start));
  return n * n * (3 - 2 * n);
}
const pulse = (t, start, peak, end) => ease(t, start, peak) - ease(t, peak, end);

function line(c, a, b, ink, width) {
  c.beginPath();
  c.moveTo(a.x, a.y);
  c.lineTo(b.x, b.y);
  c.lineWidth = width;
  c.strokeStyle = ink;
  c.stroke();
}

function ring(c, x, y, radius, ink, width, start = 0, length = turn) {
  c.beginPath();
  c.arc(x, y, radius, start, start + length);
  c.strokeStyle = ink;
  c.lineWidth = width;
  c.stroke();
}

// A mechanical practice target with counter-rotating vanes and a hot core.
function drone(c, p, t, tilt, opacity) {
  c.save();
  c.translate(p.x, p.y);
  c.rotate(tilt);
  c.globalAlpha *= opacity;
  for (let i = 0; i < 3; i++) {
    ring(c, 0, 0, 13, "#102b40", 4, t * 2.2 + i * turn / 3, 1.42);
    ring(c, 0, 0, 14, "#84c6df", 1, t * 2.2 + i * turn / 3, 1.18);
    ring(c, 0, 0, 10, "#ff9547", 1, -t * 3 + i * turn / 3, 1.5);
  }
  ring(c, 0, 0, 5, "#0c1827", 9);
  ring(c, 0, 0, 8, "#7097b0", 1.5);
  c.shadowColor = "#ff5628";
  c.shadowBlur = 7;
  ring(c, 0, 0, 2.6, "#ff6128", 4);
  ring(c, 0, 0, 1, "#fff6bf", 2);
  c.restore();
}

function sparks(c, p, age, strength = 1) {
  if (age < 0 || age >= .58) return;
  const u = age / .58;
  c.save();
  c.globalAlpha *= (1 - u) ** 1.45;
  ring(c, p.x, p.y, 6 + 23 * u, "#45ddff", 2 * (1 - u));
  glow(c, p.x, p.y, 32 * strength, 1);
  for (let i = 0; i < 19; i++) {
    const angle = i * 2.4;
    const speed = (18 + 28 * (i * .72 % 1)) * strength;
    const at = n => ({
      x: p.x + n * speed * cos(angle),
      y: p.y + n * speed * sin(angle) + 29 * n * n,
    });
    line(c, at(max(u - .18, 0)), at(u), i % 3 ? "#ff9137" : "#ffdf7c", 1.7);
  }
  c.restore();
}

// Layers are drawn in normal compositing mode so the core stays legible on alloy.
function beam(c, source, target, elapsed, duration, width, hot = false) {
  if (elapsed < 0 || elapsed >= duration) return;
  const k = min(ease(elapsed, 0, .08), 1 - ease(elapsed, duration - .17, duration));
  if (!k) return;
  const end = ease(elapsed, 0, .11);
  const tip = { x: source.x + (target.x - source.x) * end, y: source.y + (target.y - source.y) * end };
  c.save();
  c.lineCap = "round";
  const color = hot ? "#ff4622" : "#00cbff";
  c.shadowColor = color;
  c.shadowBlur = 10;
  line(c, source, tip, hot ? "#b53824aa" : "#006da9a8", width * k * 1.85);
  line(c, source, tip, color, width * k * 1.1);
  line(c, source, tip, "#fff", width * k * .51);
  glow(c, source.x, source.y, 18, k);
  glow(c, tip.x, tip.y, 16, k);
  c.restore();
}

function shield(c, origin, strength, time, color) {
  if (!strength) return;
  c.save();
  c.translate(origin.x, origin.y);
  c.scale(.54 * strength, strength);
  c.globalAlpha *= strength;
  c.fillStyle = "#1bcaff32";
  ring(c, 0, 0, 32, color, 2.5);
  c.fill();
  c.setLineDash([8, 4]);
  ring(c, 0, 0, 28, "#40dcff", 2, -time * 2);
  c.setLineDash([]);
  for (let i = 0; i < 6; i++) {
    c.rotate(PI / 3);
    line(c, { x: 0, y: 9 }, { x: 0, y: 24 }, color, 1);
  }
  c.restore();
}

function hologram(c, center, strength, t, color, mail) {
  if (!strength) return;
  c.save();
  c.translate(center.x, center.y);
  c.scale(strength, strength);
  c.globalAlpha *= strength;
  if (mail) {
    c.rotate(-.22);
    c.beginPath();
    c.moveTo(18, -8); c.lineTo(-12, -8); c.lineTo(-4, 1);
    c.lineTo(-3, 10); c.closePath();
    c.fillStyle = "#86f2ff";
    c.fill();
    c.strokeStyle = color;
    c.lineWidth = 1.6;
    c.stroke();
    line(c, { x: -4, y: 1 }, { x: 18, y: -8 }, color, 1.5);
  } else {
    ring(c, 0, 0, 21, color, 1.4, t * 2, 4.8);
    ring(c, 0, 0, 16, "#00bddb", 2, -t * 2, 5.4);
    const a = { x: -8, y: 0 }, b = { x: -2, y: 6 };
    line(c, a, b, color, 3.2);
    line(c, b, { x: 10, y: -7 }, color, 3.2);
  }
  c.restore();
}

export const sceneDuration = 4.6;

// Everything, including the sparks, follows a single clock. Replaying a move
// or waking a background tab cannot leave delayed shots in the next scene.
export function drawScene({ ctx: c, w, h }, move, section, t, dark) {
  const arc = move === "reactor", guard = move === "shield", fight = move === "duel";
  const scan = move === "scan", mail = move === "salute", lasers = move === "lasers";
  const color = dark ? "#86ebff" : "#00647c";
  const scale = min(h / 118, w / 174);
  const width = w / scale;
  const depart = ease(t, 3.08, 3.95);
  const launch = ease(t, .18, .85);
  const float = section === "projects" || section === "contact" ? .36 : 0;
  const attack = ease(t, .66, 1.22) - ease(t, 2.92, 3.64);
  const power = arc ? ease(t, .64, 1.85) - ease(t, 2.64, 3.04) : 0;
  const recoil = arc ? pulse(t, 1.86, 2.03, 3.24) : 0;
  const jab = fight ? pulse(t, 1.04, 1.34, 1.69) : 0;
  const slash = fight ? pulse(t, 1.91, 2.27, 2.79) : 0;
  const thrust = fight ? ease(t, .74, 1.24) - ease(t, 2.62, 3.43) : 0;
  const blast = lasers ? pulse(t, 1.25, 1.47, 1.8) + pulse(t, 2.02, 2.23, 2.64) : 0;
  const walk = section === "experience" ? 1 - launch + depart : 0;
  const landing = section === "about" ? 1 - launch : 0;
  const flight = min(1, float + landing + thrust * .64 + power * .34);
  const bank = -.17 * recoil + .2 * (jab + slash) - .1 * blast;
  const home = 44;
  const x = home + (width - 148) * thrust + 11 * jab + 7 * slash - recoil * 9 - blast * 4;
  const y = 3 * sin(4 * t) * flight - 5 * flight - 15 * landing;
  const target = {
    x: width - 38 - 15 * jab + 12 * pulse(t, 1.34, 1.55, 1.9) * Number(fight) + 9 * recoil,
    y: -13 + 7 * sin(3.2 * t) * (1 - power) - 12 * slash,
  };
  const impact = arc ? 1.97 : guard ? 2.53 : fight ? 2.22 : 2.33;
  c.clearRect(0, 0, w, h);
  c.save();
  c.translate(0, h / 2);
  c.scale(scale, scale);
  c.lineCap = "round";

  c.save();
  c.translate(x, 47);
  c.scale(1, .16);
  c.globalAlpha = .24;
  ring(c, 0, 0, 14, color, 13);
  ring(c, 0, 0, 27, color, 1.8);
  c.restore();
  if (!mail && !scan) {
    const alpha = 1 - ease(t, impact, impact + .22) + ease(t, 3.7, 4.45);
    drone(c, target, t, (jab + slash + power) * .85, alpha);
  }
  const arm = lasers || scan || guard ? attack : 0;
  const pose = {
    flight, bank, yaw: .22 + thrust * .37, stride: walk * sin(t * 8),
    wave: mail ? 1 - ease(t, 1.12, 1.52) + depart : 0,
    point: max(arm, mail ? pulse(t, 1.52, 1.97, 2.84) : 0,
      section === "skills" ? .85 * (1 - attack) : 0),
    guard: fight ? attack : 0, punch: jab + slash,
    slash: fight ? ease(t, 1.73, 1.99) - ease(t, 2.4, 2.76) : 0,
    charge: power, power: blast + .44 * arm,
  };
  c.save();
  c.translate(x, y);
  const [, hand] = drawRobot(c, pose, t);
  c.restore();
  const palm = { x: hand.x + x, y: hand.y + y };
  // The triangular emitter is painted at (0, -13.78) in torso coordinates.
  const core = { x: x + 13.78 * sin(bank), y: y - 13.78 * cos(bank) };
  if (arc) {
    for (let i = 0; i < 3; i++) {
      const phase = (t * 1.46 + i / 3) % 1;
      c.save();
      c.globalAlpha *= power * phase;
      ring(c, core.x, core.y, 5 + 24 * (1 - phase), color, 1.7, t * 5 + i, 4.6);
      c.restore();
    }
    glow(c, core.x, core.y, power * 25, power);
    beam(c, core, target, t - 1.86, .98, 9 + sin(t * 24));
  } else if (lasers) {
    beam(c, palm, target, t - 1.36, .44, 4);
    sparks(c, target, t - 1.47, .62);
    beam(c, palm, target, t - 2.22, .55, 5);
  } else if (guard) {
    const wall = { x: palm.x + 7, y: palm.y + 4 };
    const deflect = { x: wall.x + 17, y: wall.y };
    shield(c, wall, pulse(t, .8, 1.16, 2.95), t, color);
    beam(c, target, deflect, t - 1.26, .52, 3.6, true);
    sparks(c, deflect, t - 1.37, .68);
    beam(c, deflect, { x: width - 10, y: -54 }, t - 1.37, .37, 3, true);
    beam(c, palm, target, t - 2.42, .49, 4.5);
  } else if (fight) {
    sparks(c, target, t - 1.34, .72);
    if (slash) {
      c.save();
      c.globalAlpha = slash * .85;
      ring(c, x + 9, y - 9, 58, color, 3, -.98, 1.39 * slash);
      c.restore();
    }
  } else {
    const throwTime = ease(t, 1.92, 3.14);
    const hologramPoint = mail
      ? { x: x + 52 + (width - x - 60) * throwTime, y: -17 - 24 * throwTime }
      : target;
    const strength = mail ? ease(t, 1.68, 2) - ease(t, 2.82, 3.18) : attack;
    if (scan && strength) {
      c.save();
      c.globalAlpha = strength * .42;
      line(c, palm, { x: target.x - 12, y: target.y + 15 * sin(6 * t) }, color, 1.6);
      c.restore();
    }
    hologram(c, hologramPoint, strength, t, color, mail);
  }
  if (!mail && !scan) sparks(c, target, t - impact);
  c.restore();
}
