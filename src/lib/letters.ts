type Point = { x: number; y: number };

const STIFFNESS = 170;
const DAMPING = 11;

// Letters up to this many px tall move freely; bigger things (the hero's shapes) are heavier.
const LIGHT = 150;
const lightness = (el: HTMLElement) => Math.min(1, LIGHT / el.offsetHeight);

// Hangs each letter, or background shape, on a spring. State per letter is [x px, y px, rotation deg, extra scale].
export function springLetters(elements: HTMLElement[]) {
  const letters = elements.map((el) => ({ el, pos: [0, 0, 0, 0], vel: [0, 0, 0, 0] }));
  let cursor: Point | null = null;
  let frame = 0;
  let last = 0;

  // Vector from a viewport point to where the letter rests, ignoring its current offset.
  const from = (point: Point, { el, pos }: (typeof letters)[number]) => {
    const box = el.getBoundingClientRect();
    const dx = box.left + box.width / 2 - pos[0] - point.x;
    const dy = box.top + box.height / 2 - pos[1] - point.y;
    return { dx, dy, distance: Math.hypot(dx, dy) || 1 };
  };

  const step = (now: number) => {
    const dt = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    let moving = false;

    const pushes = letters.map((letter) => {
      if (!cursor) return [0, 0, 0, 0];
      const { dx, dy, distance } = from(cursor, letter);
      const reach = letter.el.offsetHeight;
      const force = Math.max(0, 1 - distance / reach) * reach * 60 * lightness(letter.el) ** 2;
      return [(dx / distance) * force, (dy / distance) * force, (dx / distance) * force * 0.3, 0];
    });

    letters.forEach(({ el, pos, vel }, i) => {
      for (let axis = 0; axis < 4; axis++) {
        const accel = pushes[i][axis] - STIFFNESS * pos[axis] - DAMPING * vel[axis];
        vel[axis] += accel * dt;
        pos[axis] += vel[axis] * dt;
        // Scale is in units, the rest in px or deg, so it needs a finer cutoff.
        const rest = axis === 3 ? 0.01 : 1;
        if (Math.abs(vel[axis]) > rest || Math.abs(accel) > rest * 10) moving = true;
      }
      el.style.transform = `translate(${pos[0]}px, ${pos[1]}px) rotate(${pos[2]}deg) scale(${1 + pos[3]})`;
    });

    frame = moving ? requestAnimationFrame(step) : 0;
  };

  const run = () => {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(step);
  };

  return {
    // Blast every letter away from a viewport point, hardest up close.
    knock(point: Point) {
      for (const letter of letters) {
        const { dx, dy, distance } = from(point, letter);
        const reach = letter.el.offsetHeight * 1.2;
        const power = 1 / (1 + (distance / reach) ** 2);
        const light = lightness(letter.el);
        const speed = power * letter.el.offsetHeight * 16 * light;
        letter.vel[0] += (dx / distance) * speed;
        letter.vel[1] += (dy / distance) * speed;
        letter.vel[2] += (Math.random() - 0.5) * power * 1400 * light;
        letter.vel[3] += power * 6 * light;
      }
      run();
    },
    // Letters lean away from this point until it moves.
    shove(point: Point) {
      cursor = point;
      run();
    },
  };
}
