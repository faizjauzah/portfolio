import { useEffect, useRef, useMemo, type RefObject } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { reducedMotion } from "../../lib/motion";

// x and y are -1..1 across the hero (y up); poke.at is a performance.now() timestamp and
// poke.pace stretches the timeline (2 = half speed).
export type HandTarget = { x: number; y: number; poke: { x: number; y: number; at: number; pace: number } };

// Measured from hand.glb once it is centered and 6 units long: the index finger lies along -Y.
// The pivot is mid-hand but on the finger's line, so turning the hand aims the finger exactly.
const PIVOT = new THREE.Vector3(0.86, 0, 0.88);
const PIVOT_TO_TIP = 3;

// Poke timeline in ms: line up and pull back, thrust, hold, then return.
const PULL_BACK_UNTIL = 130;
const HOLD_UNTIL = 320;

const FORWARD = new THREE.Vector3(0, 0, 1);

export function HandModel({ target, onReady }: { target: RefObject<HandTarget>; onReady: () => void }) {
  const ref = useRef<THREE.Group>(null);
  const { scene: obj } = useLoader(GLTFLoader, `${import.meta.env.BASE_URL}hand.glb`);

  const hand = useMemo(() => {
    const clone = obj.clone();

    // Apply the strict Bauhaus Red material with lighting support
    const mat = new THREE.MeshStandardMaterial({
      color: "#D02020",
      roughness: 0.3,
      metalness: 0.1,
    });
    clone.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.material = mat;
      }
    });

    // Scale to 6 units long, then put the pivot at the origin
    const size = new THREE.Box3().setFromObject(clone).getSize(new THREE.Vector3());
    clone.scale.setScalar(6 / Math.max(size.x, size.y, size.z));
    clone.position.sub(new THREE.Box3().setFromObject(clone).getCenter(new THREE.Vector3())).sub(PIVOT);
    return clone;
  }, [obj]);

  useEffect(onReady, [onReady]);

  useFrame(({ viewport, camera }, delta) => {
    const group = ref.current;
    if (!group) return;
    const { x, y, poke } = target.current;
    const sincePoke = (performance.now() - poke.at) / poke.pace;
    const poking = sincePoke < HOLD_UNTIL;

    const scale = Math.min(0.62, viewport.width / 7);
    group.scale.setScalar(scale);

    // Where a hero coordinate sits in 3D at a given depth; nearer the camera the view is narrower
    const toWorld = (px: number, py: number, z: number) => {
      const narrowing = (camera.position.z - z) / camera.position.z;
      return new THREE.Vector3((px * viewport.width * narrowing) / 2, (py * viewport.height * narrowing) / 2, z);
    };

    // Rest in the gap under the name, which is higher up on phones because the tagline and buttons stack
    const restY = viewport.aspect < 0.7 ? 0.1 : -0.17;
    const rest = toWorld(x * 0.15, restY + (y - restY) * 0.15, 0);

    // Aiming at a point only slightly in front of the hand keeps the finger side-on and easy to read
    const aim = poking ? toWorld(poke.x, poke.y, scale) : toWorld(x, y, 2.4 * scale);
    const direction = aim.clone().sub(rest).normalize();

    let speed = 12;
    const position = rest;
    if (poking) {
      const pullingBack = sincePoke < PULL_BACK_UNTIL;
      speed = (pullingBack ? 24 : 45) / poke.pace;
      position.copy(aim).addScaledVector(direction, -(PIVOT_TO_TIP + (pullingBack ? 2.4 : 0)) * scale);
    }

    const blend = reducedMotion ? 1 : 1 - Math.exp(-speed * delta);
    group.position.lerp(position, blend);
    group.quaternion.slerp(new THREE.Quaternion().setFromUnitVectors(FORWARD, direction), blend);
  });

  return (
    <group ref={ref}>
      {/* Finger toward the viewer, back of the hand up */}
      <group rotation-x={-Math.PI / 2}>
        <primitive object={hand} />
      </group>
    </group>
  );
}
