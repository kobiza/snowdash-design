// Newton reference line: a point mass on the sim's own surface (swish.surfaceAt), no skis, no keys.
// Gravity + air drag (airDrag·v²) + snow friction; contact by projection: after each step, if the point is
// below the snow or within `snap` (2 cm) above it, put it on the snow and remove the velocity into it.
// It leaves the snow only when the surface falls away more than `snap` below its path (a real takeoff).
// friction: 'sim' (default) = snowFriction·g·n_y·dt, the sim's own law; 'load' = snowFriction × the normal impulse
// (friction by load, includes the wall's extra push).
// Lesson (phase 1w, 2026-12-07): without the snap the point made micro-hops on curved snow in ~27% of steps and
// skipped friction there, so it ran up to 0.41 s ahead of the game on sb26 and looked like "the game loses speed
// on curved walls". With the snap: game within 0.27 m of Newton over 16.7 s, same finish. Not a game bug.
// Limit (bug 4 verification, tuning log #84): on steep walls (ch20) this page version still hops in ~18% of samples,
// because the sim's 1 m smoothed normal doesn't match the local slope of the height; expect up to ~0.7 m there.
// The in-game reference (check group "Wall steer") follows the sim's surface model better (0.043 m on ch20): trust it first.
// Usage in the page (?dev):  const line = await newtonLine({map:'wall-lab', x:-2, z:55, heading:-30, speed:20, T:16})
// Returns rows [t, x, z, y, speed, air] at 30 Hz. Compare with swish.simulate(..., {overlay:{surfaceSteer:1}, inputs:[], sampleHz:30}).
async function newtonLine({map, x, z, heading, speed, T, g = 9.81, mu = 0.035, kd = 0.0042, dt = 1 / 240, snap = 0.02, friction = 'sim'}) {
  const S = (x, z) => swish.surfaceAt({map, x, z});
  let p = await S(x, z), y = p.y, n = p.normal;
  let vx = -Math.sin(heading * Math.PI / 180) * speed, vz = Math.cos(heading * Math.PI / 180) * speed;
  let vy = -(n[0] * vx + n[2] * vz) / n[1];
  const k = speed / Math.hypot(vx, vy, vz); vx *= k; vy *= k; vz *= k;
  const every = Math.round(1 / (30 * dt)), out = []; let air = false;
  for (let i = 0; i <= T / dt; i++) {
    if (i % every === 0) out.push([+(i * dt).toFixed(4), +x.toFixed(3), +z.toFixed(3), +y.toFixed(3), +Math.hypot(vx, vy, vz).toFixed(3), air ? 1 : 0]);
    const v = Math.hypot(vx, vy, vz);
    vx += -kd * v * vx * dt; vy += (-g - kd * v * vy) * dt; vz += -kd * v * vz * dt;
    x += vx * dt; y += vy * dt; z += vz * dt;
    const q = await S(x, z);
    if (y <= q.y + snap) {
      const m = q.normal, vn = vx * m[0] + vy * m[1] + vz * m[2]; let Ni = 0;
      if (vn < 0) { vx -= vn * m[0]; vy -= vn * m[1]; vz -= vn * m[2]; Ni = -vn; }
      const vt = Math.hypot(vx, vy, vz), dv = Math.min(friction === 'load' ? mu * Ni : mu * g * m[1] * dt, vt);
      if (vt > 0) { vx -= dv * vx / vt; vy -= dv * vy / vt; vz -= dv * vz / vt; }
      y = q.y; air = false;
    } else air = true;
  }
  return out;
}
