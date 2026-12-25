import { boot, dorsalFins, energyBlade, gauntlet, helmet, palm, shin, thigh, torso, upperArm } from "./armour";
export { glow } from "./armour";

const { sin, cos, PI, hypot } = Math;
const sides = [-1, 1];

function local(c, p, rotation, side, paint) {
  c.save();
  c.translate(p.x, p.y);
  c.rotate(rotation);
  c.scale(p.s * side, p.s);
  paint(c);
  c.restore();
}

// Attach each plate to both ends of a projected bone so it stays connected
// even when the joints rotate towards the camera.
function link(c, a, b, side, paint) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const length = hypot(dx, dy);
  local(c, a, Math.atan2(-dx, dy), side, () => {
    c.scale(1, Math.max(.1, length / (16 * a.s)));
    paint(c);
  });
}

export function drawRobot(c, pose, t) {
  const { distance = 180, flight = 0, wave = 0, aim = 0, point = 0,
    stride = 0, yaw = 0, bank = 0, power = 0, charge = 0, speed = 0, bladePose = false,
    guard = 0, punch = 0, slash = 0 } = pose;
  const project = ([x, y, z]) => {
    const u = x * cos(yaw) + z * sin(yaw);
    const s = 180 / (distance - z * cos(yaw) + x * sin(yaw));
    return { x: (u * cos(bank) - y * sin(bank)) * s, y: (u * sin(bank) + y * cos(bank)) * s, s };
  };
  const palms = [];
  const spread = Math.min(1, .4 + flight * .8 + charge * .22);
  local(c, project([0, 0, -4]), bank, 1, () => dorsalFins(c, spread, power + charge));

  for (const side of sides) {
    const step = stride * side;
    const lift = side === -1 ? flight : 0;
    const hip = [side * 5, 5, 0];
    const out = .13 + lift * .65 + (bladePose && side === 1 ? .28 : 0);
    const tilt = step * .62 + lift * 1.27 + .08;
    const knee = [hip[0] + side * 18.4 * sin(out),
      hip[1] + 18.4 * cos(out) * cos(tilt), 18.4 * cos(out) * sin(tilt)];
    const calf = tilt - .16 - lift * 2.68 - Math.max(0, step) * .54;
    const sweep = lift * .55 + (side === 1 ? flight * (bladePose ? .51 : .14) : 0);
    const foot = [knee[0] + 18.7 * sin(sweep),
      knee[1] + 18.7 * cos(sweep) * cos(calf), knee[2] + 18.7 * cos(sweep) * sin(calf)];
    link(c, project(hip), project(knee), side, thigh);
    link(c, project(knee), project(foot), side, shin);
    local(c, project(foot), bank - side * .1 - lift * .5, side, () => boot(c, flight, speed));
  }

  local(c, project([0, 0, 0]), bank, 1, () => {
    c.scale(1 - Math.abs(yaw) * .2, 1);
    torso(c, charge);
  });
  local(c, project([0, -30.4, 1.4]), bank - wave * .12 + .03 * sin(t * 2), 1,
    () => helmet(c, sin(yaw)));

  for (const side of sides) {
    const hello = side === 1 ? wave : 0;
    const reach = side === 1 ? point : 0;
    const shoulder = [side * 11.7, -17.2, 0];
    const extended = bladePose && side === -1;
    // Keep the off hand up while the lead arm extends into a strike.
    const strike = side === 1 ? punch : 0;
    const block = guard * (1 - strike);
    const upper = extended ? 1.12 : .19 + .34 * flight + hello * .92 + reach * 1.2 + aim * .36
      + block * .28 + strike * 1.28;
    const forward = aim * 1.04 - stride * side * .58 + block * .55;
    const elbow = [shoulder[0] + side * 14 * sin(upper) * cos(forward),
      shoulder[1] + 14 * cos(upper) * cos(forward), 14 * sin(forward)];
    // The blade folds across the chest in the hero, leaving both hands free in the intro.
    const braced = bladePose && side === 1;
    let bend = .07 + hello * (2.77 + .35 * sin(t * 11)) + reach * 1.54 + aim * .48
      + block * 2.94 + strike * 1.62;
    if (braced) bend = -2.18;
    if (extended) bend = 1.34;
    const depth = .2 + aim * 1.15 + hello * .16 - stride * side * .42;
    const hand = [elbow[0] + side * 13.4 * sin(bend) * cos(depth),
      elbow[1] + 13.4 * cos(bend) * cos(depth), elbow[2] + 13.4 * sin(depth)];
    const p = project(hand);
    link(c, project(shoulder), project(elbow), side, upperArm);
    link(c, project(elbow), p, side, gauntlet);
    local(c, p, bank + side * (PI - bend) * (1 - aim), side, () => {
      const scale = .87 + aim * .35;
      c.scale(scale, scale);
      palm(c, Math.max(hello, aim, reach), power + charge);
    });
    if (braced) {
      local(c, p, bank - 1.24, 1, () => energyBlade(c, 1.32));
    } else if (side === 1 && slash > 0) {
      local(c, p, bank + .34 + strike * 1.28, 1, () => energyBlade(c, slash));
    } else if (side === -1 && speed > .12) {
      local(c, p, bank - .95, 1, () => energyBlade(c, Math.min(1, (speed - .12) * 2.1)));
    }
    palms.push(p);
  }
  return palms;
}
