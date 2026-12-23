import { lazy, Suspense, useEffect, useRef, useState, type MouseEvent } from "react";
import { reducedMotion } from "../../lib/motion";
import { HideOnError } from "../ui/HideOnError";
import type { CatTarget } from "./CatModel";

const CatView = lazy(() => import("./CatModel").then((m) => ({ default: m.CatView })));

// Easter egg: a cat that pops up from the bottom edge once you reach the very end of the page.
export function CatEgg() {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const target = useRef<CatTarget>({ pointer: { x: 0, y: 0 }, poke: null, atBottom: false });

  useEffect(() => {
    const el = ref.current!;
    const observer = new IntersectionObserver(
      ([{ isIntersecting, intersectionRatio }]) => {
        if (isIntersecting) setNear(true);
        // Up at the end of the page, down again once you scroll away
        if (intersectionRatio >= 0.9) target.current.atBottom = true;
        else if (intersectionRatio < 0.5) target.current.atBottom = false;
      },
      { threshold: [0, 0.5, 0.9] },
    );
    observer.observe(el);

    // Its eyes follow the cursor anywhere on the page, not only over the cat
    const follow = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !target.current.atBottom) return;
      const box = el.getBoundingClientRect();
      target.current.pointer = { x: e.clientX - box.left, y: e.clientY - box.top };
    };
    window.addEventListener("pointermove", follow);
    return () => {
      observer.disconnect();
      window.removeEventListener("pointermove", follow);
    };
  }, []);

  const handleClick = (e: MouseEvent) => {
    if (reducedMotion) return;
    const box = ref.current!.getBoundingClientRect();
    target.current.poke = { x: e.clientX - box.left, y: e.clientY - box.top };
  };

  return (
    <div ref={ref} aria-hidden="true" onClick={handleClick} className="relative h-44 md:h-56 overflow-hidden select-none">
      {near && (
        <HideOnError>
          <Suspense fallback={null}>
            <CatView target={target} />
          </Suspense>
        </HideOnError>
      )}
    </div>
  );
}
