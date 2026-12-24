// Local armour plates for the articulated flight rig. Reuse the path geometry
// across frames and across the intro and small portfolio guides.
const paths = new Map();
// Sampled from images.jpg. Keep the mask's pale highlights separate from the darker limb alloy.
const ink = "#100404";
const red = ["#160607", "#5e1411", "#d46e60", "#973331", "#430b0c", "#190101", "#975e64"];
const gold = ["#242418", "#8b835f", "#ece7ca", "#ada28c", "#554c2b", "#1e1a0e", "#c7c6b2"];
const steel = ["#1a1d16", "#606159", "#e5e4df", "#91908b", "#484b44", "#100404", "#a8b3af"];
const edge = "#ece7cab3";
const cyan = "#83f3ff";
const sides = [-1, 1];

function metal(c, colors, radius, slope = 0) {
  const g = c.createLinearGradient(-radius, -slope, radius, slope);
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
  return g;
}

function plate(c, d, fill, width = .24, stroke = ink) {
  if (!paths.has(d)) paths.set(d, new Path2D(d));
  const path = paths.get(d);
  if (fill) {
    c.fillStyle = fill;
    c.fill(path);
  }
  if (width) {
    c.lineWidth = width;
    c.strokeStyle = stroke;
    c.stroke(path);
  }
}

function circle(c, x, y, radius, fill) {
  c.fillStyle = fill;
  c.beginPath();
  c.arc(x, y, radius, 0, 2 * Math.PI);
  c.fill();
}

export function glow(c, x, y, radius, strength = 1) {
  if (strength <= 0 || radius <= 0) return;
  const light = c.createRadialGradient(x, y, 0, x, y, radius);
  light.addColorStop(0, "#fffff8");
  light.addColorStop(.12, "#83f3ffdf");
  light.addColorStop(.32, "#49bcc388");
  light.addColorStop(.7, "#25547228");
  light.addColorStop(1, "#0f3c6500");
  c.save();
  c.globalCompositeOperation = "lighter";
  c.globalAlpha *= Math.min(1, strength);
  c.fillStyle = light;
  c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  c.restore();
}

export function helmet(c, yaw) {
  const shell = metal(c, red, 6.4, 1.1);
  const mask = metal(c, ["#40382b", "#cdc7b7", "#fff6ea", "#e7d6c2", "#90897f", "#2b2517"], 5.6, 1.35);
  plate(c, "M-6.1 -2 Q-6.1 -7.7 0 -7.8 Q6.1 -7.7 6.1 -2 L5.8 3 3.3 6.6 2.3 7.4H-2.3L-3.3 6.6 -5.8 3Z", shell, .4);
  plate(c, "M-5.2 -5.5 Q-2 -8 2.1 -7.1 L.7 -6.8 -3 -6Z", "#fba59691", 0);
  for (const side of sides) {
    c.save();
    c.scale(side, 1);
    plate(c, "M5 -1L6.4 -1.8 6.2 2.3 5 3.8Z", "#430b0c");
    plate(c, "M5.85 -.98L5.7 1.8", null, .31, edge);
    c.restore();
  }
  c.translate(yaw * 1.18, 0);
  c.scale(1 - .17 * Math.abs(yaw), 1);
  plate(c, "M-5.33 -3.9L-3.66 -5.9 -2.8 -5.6 -2.1 -3.18H2.1L2.8 -5.6 3.66 -5.9 5.33 -3.9 5.04 -.84 4.45 .4 4.69 2.35 3.17 3.72 2.72 5.71 1.88 6.57H-1.88L-2.72 5.71 -3.17 3.72 -4.69 2.35 -4.45 .4 -5.04 -.84Z", mask);
  plate(c, "M-3.5 -1.7L-2.54 -2.77H2.54L3.5 -1.7 1.2 -.36H-1.2Z", "#fffff430", 0);
  for (const side of sides) {
    c.save();
    c.scale(side, 1);
    plate(c, "M4.97 -3.78L3.75 -4.83 3.38 -1.39 4.6 -.9Z", "#edebd650", 0);
    plate(c, "M4.47 .3L2.45 1.25 1.64 3.98 2.74 5.38 3.17 3.72 4.69 2.35Z", "#21170b55", .13);
    plate(c, "M.49 -.15L4.84 -1.04 4.02 .45 1.2 .88Z", "#1a1d16", .16);
    plate(c, "M.97 .07L4.35 -.62 3.8 .14 1.5 .52Z", "#fffff4", 0);
    glow(c, 2.55, .02, 2.4, .56);
    plate(c, "M1.12 .95L1.85 3.42 2.9 4.32", null, .12, "#40382b");
    c.restore();
  }
  plate(c, "M-2.88 5.27L-1.94 4.48H1.94L2.88 5.27 1.86 4.94H-1.86Z", "#21170b", .1);
  plate(c, "M-1.96 5.32H1.96L1.49 6.25H-1.49Z", "#edebd688", 0);
}

export function dorsalFins(c, spread, power) {
  // Each blade pivots at a separate socket on the pack.
  for (const side of sides) {
    for (let i = 0; i < 3; i++) {
      c.save();
      c.scale(side, 1);
      c.translate(6, -15 + i * 2);
      c.rotate([.34, .94, 1.39][i] + (.25 + .13 * i) * spread);
      c.scale(1, [1, .86, .7][i] * (.72 + .28 * spread));
      plate(c, "M-2 0L-3.23 -17 -2.56 -22 -.85 -26.7 .8 -27.8 2.7 -22.84 3.05 -17 2 0Z", metal(c, red, 3), .34);
      plate(c, "M-2.8 -19L-.9 -25.7 1.54 -23.14 2.11 -17 1.04 -4 -1.1 -5Z", metal(c, steel, 2.7));
      plate(c, "M-1.9 -18L-.25 -24 1.55 -19 1 -7H-1.1Z", "#122029");
      plate(c, "M2.53 -21L2.16 -8M-2.85 -17L-2.18 -12", null, .32, edge);
      for (const y of [-20, -15.8, -11.6]) {
        circle(c, 0, y, 1.42, "#216578");
        circle(c, 0, y, .88, cyan);
        glow(c, 0, y, 4, .44 + power * .4);
      }
      c.restore();
    }
  }
}

export function torso(c, charge) {
  const ruby = metal(c, red, 10.5, 1.3);
  plate(c, "M-4 -24H4L5 -21 11 -19 10 -9 7 -3 8 3 5 7H-5L-8 3 -7 -3 -10 -9 -11 -19 -5 -21Z", metal(c, steel, 10), .45);
  plate(c, "M-4 -24H4L3 -19H-3Z", ruby);
  plate(c, "M-8 1L0 -1 8 1 9 6 5 8 0 6 -5 8 -9 6Z", ruby);
  plate(c, "M-6 2L0 3 6 2 2 8H-2Z", metal(c, red, 6));
  for (const side of sides) {
    c.save();
    c.scale(side, 1);
    plate(c, "M4 -22L11 -20 10 -13 7.4 -11 6 -16 1 -18Z", ruby);
    plate(c, "M3.3 -20.9L10.8 -19 6 -18Z", "#ada28c");
    plate(c, "M10 -12L7 -9 6 -4 8 0 3.3 -4 3.4 -10Z", "#430b0c");
    plate(c, "M9 -11L7 -5 5 -4 5 -8Z", metal(c, gold, 10));
    plate(c, "M7 -2L9 1 6 4 3 2Z", metal(c, red, 9));
    c.restore();
  }
  for (let i = 0; i < 4; i++) {
    c.save();
    c.translate(0, -9 + i * 2.93);
    c.scale(1 - i * .083, 1);
    plate(c, "M-6.5 -2L0 -1 6.5 -2 5.3 1.05 0 3 -5.3 1.05Z", metal(c, red, 6.5, 1));
    plate(c, "M-5 .75L0 2.49 4.2 1.1", null, .2, "#fba5969c");
    c.restore();
  }
  plate(c, "M-11 -18.8L-6 -20 0 -17.5 6 -20 11 -18.8 11.4 -14.1 8.7 -10.3 4.7 -9.8 0 -8 -4.7 -9.8 -8.7 -10.3 -11.4 -14.1Z", ruby, .32);
  for (const side of sides) {
    c.save();
    c.scale(side, 1);
    plate(c, "M1 -17L6.1 -19.3 10.6 -18.2 4.2 -16.7Z", "#ee9d9c85", 0);
    plate(c, "M2.2 -11.1L10.84 -14.29 8.44 -10.7 4.51 -10.2Z", "#1606078f", 0);
    plate(c, "M4.6 -14.18L9 -16.7 10 -17", null, .24, "#db7c76");
    c.restore();
  }
  plate(c, "M-4.5 -16L0 -16.58 4.5 -16 3.84 -13.65 1 -9.75H-1L-3.84 -13.65Z", metal(c, steel, 4));
  plate(c, "M-3.6 -15.3H3.6L.38 -10.69H-.38Z", cyan, .48);
  plate(c, "M-2.5 -14.8H2.5L0 -11.5Z", "#fff", 0);
  glow(c, 0, -13.78, 6 + charge * 3, .62);
}

// Each plate spans a segment of nominal length 16. The rig adjusts its
// projected length at the shoulder, elbow, hip or knee as the suit moves.
export function upperArm(c) {
  plate(c, "M-3 0H3L3.26 10 2 16H-2L-3.26 10Z", metal(c, red, 3.3));
  plate(c, "M-3.4 3Q-4 9 -1 13L1 12 3.6 8 3.4 3Z", metal(c, gold, 3.6));
  plate(c, "M-2.9 5L-1.65 9.8 -.4 11M2.5 4L1.3 9", null, .19);
  const shoulder = metal(c, ["#3b3320", "#98946e", "#fef9e5", "#c4bea6", "#7d7551", "#494730", "#aeaa9f"], 5, 1.6);
  plate(c, "M-4.3 .3Q-3.6 -5.2 1.2 -4.4 5 -4 5.13 2.9L3.9 5.3 -1.9 4.5Z", shoulder);
  plate(c, "M-3.8 .6Q-2.4 -4.2 1 -3.99L2 -3.4Q-1 -3.6 -3.8 .6Z", "#fef9e5", 0);
  plate(c, "M-1.9 4.5L4 4 5 2.8", null, .47);
}

export function gauntlet(c) {
  plate(c, "M-2.55 0Q0 -3.4 2.55 0L3.7 4 2.26 14.5 1.9 16H-2L-3.8 5Z", metal(c, red, 3.9));
  plate(c, "M-3.6 3L-1.3 5.3 0 13.4 2.14 11 3.7 3.2 1.4 5.3 -1.4 1Z", metal(c, gold, 3.7));
  plate(c, "M0 12L.3 6 3.8 2 4 7.4 2 13Z", metal(c, red, 4));
  plate(c, "M-2.32 14L2.25 13.2 2.2 15.6 -1.86 16Z", metal(c, steel, 2.3));
}

export function thigh(c) {
  plate(c, "M-4.1 0L-4.52 6 -2.55 16H2.8L4.8 6 4.5 0 1 -2Z", metal(c, red, 5));
  plate(c, "M-3 1L.5 -1 4 2 4.13 7 2 14 -1.6 13 -3.5 8Z", metal(c, gold, 4.45, .67));
  plate(c, "M-2.8 1L-1.36 3 -.1 10 2.2 13M3 2L2.18 9 .4 11", null, .19);
  plate(c, "M-2.63 2L-1.45 8.8 -1.9 8.2Z", "#f6f3e0", 0);
  plate(c, "M-4.1 4L-1.86 11 1.81 13.5 -1.4 15.3 -3.6 10Z", metal(c, red, 4));
}

export function shin(c) {
  plate(c, "M-2.8 -.4L-3.8 4 -1.86 16H2L3.43 5 2.55 -.4Z", metal(c, red, 3.8));
  plate(c, "M-2.6 -.3L-2 3.5 .31 7 2.7 1.2 1 -2Z", metal(c, gold, 3.2));
  plate(c, "M-3.16 -.45L-1.09 -2.53 1.6 -2.46 3.1 .18 .91 3.1H-1.3Z", metal(c, steel, 3.17));
  plate(c, "M-2 .3L0 -1.8 1.87 .32 0 2.5Z", metal(c, gold, 2));
  plate(c, "M-2.9 5L-.5 8 2.94 4 1.52 11 .4 14 -1.39 11Z", metal(c, red, 3.8));
  plate(c, "M.6 8L.3 13", null, .25, edge);
}

export function boot(c, flight, speed) {
  if (flight > 0) {
    const tail = 21 * flight + 72 * speed;
    const jet = c.createLinearGradient(0, 3, 0, 3 + tail);
    jet.addColorStop(0, "#fffff8");
    jet.addColorStop(.25, "#60e7faba");
    jet.addColorStop(1, "#25547200");
    plateJet(c, tail, speed, jet);
    glow(c, 0, 3, 11, flight);
  }
  plate(c, "M-2.18 -1H1.91L2.8 1.7 3.8 3.39 3.6 4.3H-2.3Z", metal(c, red, 3.4));
  plate(c, "M-2.2 1.9L.28 .7 2.43 2.2 1.3 2.1 -.3 1.7Z", edge, 0);
  plate(c, "M-2.1 3.7H3.4", null, .41, flight ? cyan : ink);
}

function plateJet(c, tail, speed, jet) {
  c.beginPath();
  c.moveTo(-2.3, 3);
  c.quadraticCurveTo(-1.4, tail * .65, speed * tail * .56, 5 + tail);
  c.quadraticCurveTo(3, tail * .65, 2.3, 3);
  c.fillStyle = jet;
  c.fill();
}

export function palm(c, open, power) {
  const shell = metal(c, red, 3.55);
  for (let i = 0; i < 4; i++) {
    c.save();
    c.translate((i - 1.5) * 1.6, -1.65);
    c.rotate((i - 1.5) * .18 * open);
    c.scale(1, (.45 + open * .55) * [1, 1.1, .99, .81][i]);
    plate(c, "M-.72 .5L-.62 -4.9 -.33 -5.7H.3L.64 -5 .74 .5Z", metal(c, red, .76));
    plate(c, "M-.65 -3.99H.65M-.65 -2.34H.65", null, .42, ink);
    plate(c, "M-.5 -4.42H.4M-.5 -2.7H.5", null, .26, edge);
    c.restore();
  }
  plate(c, "M-3.22 -2L3.22 -2.4 3.43 .9 1.82 3.5H-1.82L-3.5 .71Z", shell);
  plate(c, "M-2.58 2L-4.36 .36 -5.06 -2.09 -4.71 -3 -3.9 -2.71 -3.3 -1.22 -2.66 -.67Z", metal(c, red, 5));
  circle(c, 0, 0, 2.36, ink);
  circle(c, 0, 0, 2.04, metal(c, gold, 2.1));
  circle(c, 0, 0, 1.65, power > .08 ? cyan : "#255472");
  glow(c, 0, 0, 8 + power * 6, power);
}

export function energyBlade(c, amount) {
  c.scale(amount * .77, amount);
  plate(c, "M0 3L-3 0 -3.72 -11 -2.1 -23 0 -34 2.1 -23 3.75 -11 3 0Z", metal(c, ["#002b3c", "#255472", "#97b2bb", "#2d4d58", "#0f3c65"], 4), .4);
  plate(c, "M0 1L-2.5 -8 0 -29 2.45 -8Z", metal(c, red, 2.6));
  plate(c, "M-3 0L-3.72 -11 0 -34 3.75 -11 3 0", null, .74, "#255472");
  plate(c, "M0 -9V-28", null, .48, "#97b2bb");
}
