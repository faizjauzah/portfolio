import { useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { reducedMotion } from "../../lib/motion";
import { Stage } from "./Stage";

// Points are in px from the top left of the cat's stage. A new poke is a new object.
export type CatTarget = { pointer: { x: number; y: number }; poke: { x: number; y: number } | null; atBottom: boolean };

const YELLOW = "#F0C020";
const BLACK = "#121212";
const RED = "#D02020";
const SIDES = [-1, 1];

// Annoyance: one per poke, fading over time. Five quick pokes start a fight.
const GLARE_AT = 2.2;
const FIGHT_AT = 4;

// The entrance, in ms: peek over the edge until this, then stare at the visitor until that.
const PEEK_UNTIL = 1300;
const STARE_UNTIL = 2900;

// How far down the head goes, in head radii, to be out of sight.
const HIDDEN = -2.6;

// Eyelid angles in radians: the lid is half a sphere that rolls forward over the eye.
const LID_OPEN = -0.95;
const LID_CLOSED = 1;

// Springs, all resting at 0: head turn, nod, tilt, slide, stretch, and the two ears.
const AXES = ["yaw", "pitch", "roll", "x", "y", "stretchX", "stretchY", "ear0", "ear1"] as const;
type Axis = (typeof AXES)[number];
const still = () => Object.fromEntries(AXES.map((axis) => [axis, 0])) as Record<Axis, number>;

const newMood = () => ({
  pos: { ...still(), y: reducedMotion ? 0 : HIDDEN },
  vel: still(),
  shownAt: Infinity,
  seenPoke: null as CatTarget["poke"],
  annoyed: 0,
  petted: 0,
  strokedAt: -Infinity,
  movedAt: -Infinity,
  last: { x: 0, y: 0 },
  sneezeAt: Infinity,
  fightAt: Infinity,
  foughtAt: -Infinity,
  blinkAt: 0,
  twitchAt: Infinity,
  lid: 0,
  look: { x: 0, y: 0 },
});

// Which part of the cat is under a point, with x and y in head radii from its centre (y up).
function catPart(x: number, y: number) {
  if (Math.hypot(x, y + 0.2) < 0.27) return "nose";
  const across = Math.abs(x);
  if (y > 0.6 && y < 1.4 && across > 0.3 && across < 1.05) return "ear";
  return Math.hypot(x / 1.15, y) < 1 ? "cheek" : null;
}

// A long lens, because the head fills most of its stage and a wide one would distort it.
export function CatView({ target }: { target: RefObject<CatTarget> }) {
  return (
    <Stage fov={12}>
      <CatModel target={target} />
    </Stage>
  );
}

function CatModel({ target }: { target: RefObject<CatTarget> }) {
  const root = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const ears = useRef<(THREE.Group | null)[]>([]);
  const eyes = useRef<(THREE.Group | null)[]>([]);
  const lids = useRef<(THREE.Group | null)[]>([]);
  const mood = useRef<ReturnType<typeof newMood>>(null);

  useFrame(({ viewport, size }, delta) => {
    if (!root.current || !head.current) return;
    const m = (mood.current ??= newMood());
    const { pos, vel } = m;
    const now = performance.now();
    const dt = Math.min(delta, 1 / 30);
    const { pointer, poke, atBottom } = target.current;

    // Sits low enough for the page's edge to crop its chin
    const radius = size.height * 0.36;
    const centerY = size.height - radius * 0.75;
    const unit = viewport.height / size.height;
    root.current.position.set(0, (size.height / 2 - centerY) * unit, 0);
    root.current.scale.setScalar(radius * unit);

    // Stage px to head radii from the middle of the face, wherever the head has moved to
    const toFace = (point: { x: number; y: number }) => ({
      x: (point.x - size.width / 2) / radius - pos.x,
      y: (centerY - point.y) / radius - pos.y,
    });

    if (!atBottom) m.shownAt = Infinity;
    else if (m.shownAt === Infinity) {
      m.shownAt = now;
      m.twitchAt = now + 6000;
    }
    // 0 while hidden: an infinite value would reach the springs as NaN, and they never recover
    const shownFor = atBottom ? now - m.shownAt : 0;

    if (poke && poke !== m.seenPoke) {
      const { x, y } = toFace(poke);
      const part = catPart(x, y);
      const side = x < 0 ? -1 : 1;
      if (part) {
        m.annoyed += 1;
        m.petted = 0;
      }
      if (part === "cheek") {
        vel.stretchX -= 4.5;
        vel.stretchY += 2.5;
        vel.x -= side * 3;
        vel.yaw -= side * 7;
        vel.roll += side * 5;
      } else if (part === "ear") {
        vel[side < 0 ? "ear0" : "ear1"] += side * 22;
        vel.stretchY -= 3;
        vel.stretchX += 1.5;
        vel.roll += side * 3;
      } else if (part === "nose") {
        vel.stretchX += 3;
        vel.stretchY += 2;
        vel.pitch -= 4;
        m.sneezeAt = now + 950;
      }
      if (m.annoyed >= FIGHT_AT) {
        m.annoyed = 0;
        m.sneezeAt = Infinity;
        m.fightAt = now + 480;
      }
    }
    m.seenPoke = poke;

    // Stroking: the cursor moving slowly across the head
    const travelled = Math.hypot(pointer.x - m.last.x, pointer.y - m.last.y) / radius;
    const face = toFace(pointer);
    if (travelled > 0.001) m.movedAt = now;
    if (travelled > 0.001 && travelled / dt < 9 && catPart(face.x, face.y)) m.strokedAt = now;
    m.last = { ...pointer };
    const stroking = now - m.strokedAt < 200;
    m.petted = THREE.MathUtils.clamp(m.petted + (stroking ? 1.4 : -0.9) * dt, 0, 1);
    m.annoyed = Math.max(0, m.annoyed - (stroking ? 1.2 : 0.35) * dt);

    if (now >= m.sneezeAt) {
      m.sneezeAt = Infinity;
      vel.pitch += 16;
      vel.y -= 5;
      vel.stretchY -= 5;
      vel.stretchX += 4;
      vel.ear0 += 10;
      vel.ear1 -= 10;
    }
    if (now >= m.fightAt) {
      m.fightAt = Infinity;
      m.foughtAt = now;
    }

    // A fight: glare, lunge at the visitor, duck out of sight, come back smug
    const sinceFight = now - m.foughtAt;
    const lunging = sinceFight < 220;
    const ducking = !lunging && sinceFight < 1700;
    const smug = !lunging && !ducking && sinceFight < 3800;
    const windingUp = m.fightAt < Infinity;
    const glaring = windingUp || lunging || m.annoyed > GLARE_AT;
    const aboutToSneeze = m.sneezeAt < Infinity;
    const purring = m.petted > 0.6 && !windingUp && !lunging && !ducking;
    const peeking = shownFor < PEEK_UNTIL;
    const staring = !peeking && shownFor < STARE_UNTIL;

    // Follow the cursor, or look at the visitor once it goes quiet
    const atVisitor = reducedMotion || smug || staring || now - m.movedAt > 4000;
    let lookX = atVisitor ? 0 : Math.atan2(face.x, 2.5);
    const lookY = atVisitor || peeking ? 0 : Math.atan2(face.y, 2.5);
    // Check both ways before coming out
    if (peeking) lookX = Math.sin((shownFor / PEEK_UNTIL) * Math.PI * 2) * -1.2;

    const goal = still();
    goal.yaw = THREE.MathUtils.clamp(lookX * 0.5, -0.38, 0.38);
    goal.pitch = THREE.MathUtils.clamp(-lookY * 0.45, -0.25, 0.25);
    if (!atBottom || ducking) {
      goal.y = HIDDEN;
    } else if (peeking) {
      goal.y = -0.62;
      goal.yaw *= 0.3;
    } else if (staring) {
      goal.roll = 0.16;
    } else if (aboutToSneeze) {
      goal.pitch = -0.2;
      goal.yaw = 0;
      goal.stretchY = 0.1;
    } else if (lunging) {
      goal.stretchX = 0.8;
      goal.stretchY = 0.8;
      goal.y = -0.7;
      goal.pitch = 0.3;
    } else if (glaring) {
      goal.pitch += 0.15;
      if (windingUp) goal.y = -0.25;
      // Ears flat
      goal.ear0 = 0.5;
      goal.ear1 = -0.5;
    } else if (purring) {
      goal.x = face.x * 0.16 + Math.sin(now / 14) * 0.012;
      goal.y = face.y * 0.1;
      goal.roll = -face.x * 0.28;
      goal.yaw = face.x * 0.2;
      goal.pitch = -0.15;
    }

    if (now > m.twitchAt) {
      vel[Math.random() < 0.5 ? "ear0" : "ear1"] += 9;
      m.twitchAt = now + 4000 + Math.random() * 5000;
    }

    // Reduced motion: it just sits there, awake
    if (!reducedMotion) {
      for (const axis of AXES) {
        vel[axis] += ((goal[axis] - pos[axis]) * 170 - vel[axis] * 13) * dt;
        pos[axis] += vel[axis] * dt;
      }
    }

    head.current.position.set(pos.x, pos.y, 0);
    head.current.rotation.set(pos.pitch, pos.yaw, pos.roll);
    // Bulge one way when squeezed the other, like something soft
    const wide = Math.max(0.6, 1 + pos.stretchX);
    const tall = Math.max(0.6, 1 + pos.stretchY);
    head.current.scale.set(wide, tall, 1 / Math.sqrt(wide * tall));
    ears.current.forEach((ear, i) => ear && (ear.rotation.z = pos[i ? "ear1" : "ear0"]));

    if (now > m.blinkAt + 130) m.blinkAt = now + 2200 + Math.random() * 3500;
    const blinking = !reducedMotion && now > m.blinkAt;

    let lid = 0;
    if (purring || blinking) lid = 1;
    else if (aboutToSneeze) lid = m.sneezeAt - now < 280 ? 0.85 : 0;
    else if (glaring || smug) lid = 0.42;
    const blend = reducedMotion ? 1 : 1 - Math.exp(-28 * dt);
    m.lid += (lid - m.lid) * blend;

    m.look.x += (THREE.MathUtils.clamp(lookX * 0.5, -0.3, 0.3) - m.look.x) * blend;
    m.look.y += (THREE.MathUtils.clamp(lookY * 0.5, -0.25, 0.08) - m.look.y) * blend;
    SIDES.forEach((side, i) => {
      // Cross-eyed at its own nose before a sneeze
      if (aboutToSneeze) eyes.current[i]?.rotation.set(0.5, -side * 0.6, 0);
      else eyes.current[i]?.rotation.set(-m.look.y, m.look.x, 0);
      lids.current[i]?.rotation.set(THREE.MathUtils.lerp(LID_OPEN, LID_CLOSED, m.lid), 0, glaring ? side * 0.4 : 0, "ZXY");
    });
  });

  return (
    <group ref={root}>
      <group ref={head}>
        <mesh scale={[1.12, 0.95, 0.9]}>
          <sphereGeometry args={[1, 48, 32]} />
          <Plastic color={YELLOW} />
        </mesh>

        {SIDES.map((side, i) => (
          <group key={side}>
            <group ref={(el) => void (ears.current[i] = el)} position={[side * 0.6, 0.62, 0]}>
              <group rotation-z={-side * 0.3} scale={[1, 1, 0.55]}>
                <mesh position-y={0.3}>
                  <coneGeometry args={[0.44, 0.85, 40]} />
                  <Plastic color={YELLOW} />
                </mesh>
                <mesh position={[0, 0.27, 0.2]}>
                  <coneGeometry args={[0.27, 0.58, 40]} />
                  <Plastic color={RED} />
                </mesh>
              </group>
            </group>

            <group position={[side * 0.43, 0.16, 0.68]} scale={0.32}>
              <group ref={(el) => void (eyes.current[i] = el)}>
                <mesh>
                  <sphereGeometry args={[1, 32, 24]} />
                  <Plastic color="#FFFFFF" />
                </mesh>
                <mesh position-z={0.72} scale={[0.36, 0.62, 0.34]}>
                  <sphereGeometry args={[1, 32, 24]} />
                  <Plastic color={BLACK} />
                </mesh>
              </group>
              <group ref={(el) => void (lids.current[i] = el)}>
                <mesh>
                  <sphereGeometry args={[1.1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
                  <Plastic color={YELLOW} />
                </mesh>
                <mesh rotation-x={Math.PI / 2}>
                  <torusGeometry args={[1.1, 0.08, 10, 48]} />
                  <Plastic color={BLACK} />
                </mesh>
              </group>
            </group>

            <mesh position={[side * 0.17, -0.38, 0.76]} scale={[0.25, 0.2, 0.2]}>
              <sphereGeometry args={[1, 32, 24]} />
              <Plastic color="#FFFFFF" />
            </mesh>
            {[-1, 0, 1].map((row) => (
              <mesh key={row} position={[side * 0.72, -0.36 - row * 0.12, 0.74]} rotation-z={Math.PI / 2 - side * row * 0.16}>
                <cylinderGeometry args={[0.014, 0.014, 0.75]} />
                <Plastic color="#FFFFFF" />
              </mesh>
            ))}
          </group>
        ))}

        <mesh position={[0, -0.22, 0.93]} scale={[0.13, 0.09, 0.09]}>
          <sphereGeometry args={[1, 32, 24]} />
          <Plastic color={RED} />
        </mesh>
      </group>
    </group>
  );
}

// Same finish as the hand, with a little glow because shaded yellow turns olive
function Plastic({ color }: { color: string }) {
  return <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.3} roughness={0.3} metalness={0.1} />;
}
