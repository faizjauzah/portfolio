import type { Label, Point } from "./sketch";

export type Shape = Exclude<Label, "other">;
export type Body = Point & {
  shape: Shape;
  size: number; // circle radius, or centre to corner
  reach: number; // shortcut: shapes bump each other as circles of this radius, swap in real polygon contacts if they ever need to stack neatly
  corners: Point[]; // unrotated, empty for circles
  angle: number;
  vx: number;
  vy: number;
  spin: number;
  wait: number; // seconds left before it starts falling
  pull: Point | null; // where a pointer is dragging it
};

const GRAVITY = 900;
const BOUNCE = 0.65; // speed kept after a hit, 0..1
const MAX_SPEED = 2600;
const FRICTION = 0.5;

export function createBody(shape: Shape, x: number, y: number, size: number): Body {
  const count = { circle: 0, square: 4, triangle: 3 }[shape];
  const first = shape === "square" ? Math.PI / 4 : -Math.PI / 2;
  const corners = Array.from({ length: count }, (_, i) => {
    const angle = first + (i * 2 * Math.PI) / count;
    return { x: Math.cos(angle) * size, y: Math.sin(angle) * size };
  });
  const reach = size * { circle: 1, square: 0.8, triangle: 0.7 }[shape];
  return { shape, x, y, size, reach, corners, angle: 0, vx: 0, vy: 0, spin: 0, wait: 0.35, pull: null };
}

export const rotated = ({ corners, angle }: Body) =>
  corners.map(({ x, y }) => ({ x: x * Math.cos(angle) - y * Math.sin(angle), y: x * Math.sin(angle) + y * Math.cos(angle) }));

const mass = (body: Body) => (body.pull ? 20 : 1) * body.reach ** 2;

// Advances every body by dt seconds inside a width × height box.
export function stepBodies(bodies: Body[], width: number, height: number, dt: number, floaty: boolean) {
  for (const body of bodies) {
    if (body.wait > 0) {
      body.wait -= dt;
      continue;
    }
    if (body.pull) {
      body.vx = (body.pull.x - body.x) * 25;
      body.vy = (body.pull.y - body.y) * 25;
      body.spin *= 1 - 5 * dt;
    } else if (floaty) {
      body.vx = body.vy = body.spin = 0;
    } else {
      body.vy += GRAVITY * dt;
      body.vx *= 1 - 0.4 * dt;
      body.spin *= 1 - 1 * dt;
    }
    const tooFast = Math.max(1, Math.hypot(body.vx, body.vy) / MAX_SPEED);
    body.vx /= tooFast;
    body.vy /= tooFast;
    body.x += body.vx * dt;
    body.y += body.vy * dt;
    body.angle += body.spin * dt;
  }

  // Several passes, so weight travels down through a pile and it can come to rest
  for (let pass = 0; pass < 6; pass++) {
    bumpBodies(bodies);
    // Walls last, so a crowded pile can never push a shape out of the box
    for (const body of bodies) {
      hitWall(body, 0, -1, -height);
      hitWall(body, 0, 1, 0);
      hitWall(body, 1, 0, 0);
      hitWall(body, -1, 0, -width);
    }
  }
}

function bumpBodies(bodies: Body[]) {
  bodies.forEach((a, i) => {
    for (const b of bodies.slice(i + 1)) {
      const distance = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const overlap = a.reach + b.reach - distance;
      if (overlap <= 0) continue;
      const nx = (b.x - a.x) / distance;
      const ny = (b.y - a.y) / distance;
      const shareA = mass(b) / (mass(a) + mass(b));
      const shareB = 1 - shareA;
      a.x -= nx * overlap * shareA;
      a.y -= ny * overlap * shareA;
      b.x += nx * overlap * shareB;
      b.y += ny * overlap * shareB;
      const closing = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      if (closing >= 0) continue;
      const bounce = closing * (closing < -80 ? 1 + BOUNCE : 1);
      a.vx += nx * bounce * shareA;
      a.vy += ny * bounce * shareA;
      b.vx -= nx * bounce * shareB;
      b.vy -= ny * bounce * shareB;
    }
  });
}

// The wall is the line n · p = offset, with n pointing into the box.
function hitWall(body: Body, nx: number, ny: number, offset: number) {
  const inertia = body.size ** 2 / 2; // per unit of mass
  const contacts = body.corners.length ? rotated(body) : [{ x: -nx * body.size, y: -ny * body.size }];
  let deepest = 0;

  for (const r of contacts) {
    const depth = offset - ((body.x + r.x) * nx + (body.y + r.y) * ny);
    if (depth <= 0) continue;
    deepest = Math.max(deepest, depth);

    // Push the contact point along a direction, spinning the body if the push is off-centre.
    const speedAlong = (dx: number, dy: number) => (body.vx - body.spin * r.y) * dx + (body.vy + body.spin * r.x) * dy;
    const lever = (dx: number, dy: number) => r.x * dy - r.y * dx;
    const push = (dx: number, dy: number, impulse: number) => {
      body.vx += dx * impulse;
      body.vy += dy * impulse;
      body.spin += (lever(dx, dy) * impulse) / inertia;
    };

    const into = speedAlong(nx, ny);
    if (into >= 0) continue;
    const impulse = (-into * (into < -80 ? 1 + BOUNCE : 1)) / (1 + lever(nx, ny) ** 2 / inertia);
    push(nx, ny, impulse);
    const [tx, ty] = [-ny, nx];
    const grip = -speedAlong(tx, ty) / (1 + lever(tx, ty) ** 2 / inertia);
    push(tx, ty, Math.max(-FRICTION * impulse, Math.min(FRICTION * impulse, grip)));
  }

  body.x += nx * deepest;
  body.y += ny * deepest;
}
