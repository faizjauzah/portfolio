import { lazy, Suspense, useCallback, useEffect, useRef, type MouseEvent, type PointerEvent } from "react";
import type { HandTarget } from "../3d/HandModel";
import { Button } from "../ui/Button";
import { HideOnError } from "../ui/HideOnError";
import { springLetters } from "../../lib/letters";
import { reducedMotion } from "../../lib/motion";
import { scrollToSection } from "../../lib/scroll";

// three.js is large, so it loads after the text.
const Hero3DView = lazy(() => import("../3d/Hero3DView").then((m) => ({ default: m.Hero3DView })));

// When the fingertip lands, in ms after the poke starts (see the timeline in HandModel).
const HIT_DELAY = 180;
// The opening poke runs slower, so nobody misses it.
const INTRO_PACE = 2.5;

// The poster behind the hand. Entrances use the CSS `translate` property because the springs own `transform`.
const SHAPES = [
  // Circle behind the hand, kept below the name so the letters stay readable
  "left-1/2 -translate-x-[62%] top-[29%] w-[80%] md:-translate-x-[68%] md:top-[41%] md:w-auto md:h-[66%] aspect-square rounded-full bg-[#1040C0] [--from:-100vw_0]",
  // Triangle above the buttons, as big as the visible part of the top left circle
  "right-[3%] top-[47%] md:right-[7%] md:top-[58%] h-[11%] md:h-[13%] lg:h-[20%] aspect-square bg-[#D02020] [clip-path:polygon(50%_0,100%_100%,0_100%)] [--from:100vw_0] [--delay:120ms]",
  // Striped disc, the only thing that moves when idle
  "hidden md:block right-[24%] top-[45%] h-[20%] aspect-square rounded-full hero-stripes [--from:0_-100vh] [--delay:240ms]",
  // Accents for the top corners. The left one is a full circle, so no straight edge shows when it gets knocked
  "hidden md:block left-0 top-0 -translate-x-1/2 -translate-y-1/2 h-[26%] lg:h-[40%] aspect-square rounded-full bg-[#F0C020] [--from:-100%_-100%] [--delay:320ms]",
  "hidden lg:block right-[7%] top-[5%] h-[7%] aspect-square bg-[#1040C0] [--from:100vw_0] [--delay:400ms]",
];

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const nameRef = useRef<HTMLSpanElement>(null);
  const letters = useRef<ReturnType<typeof springLetters>>(null);
  const target = useRef<HandTarget>({ x: 0, y: 0, poke: { x: 0, y: 0, at: -Infinity, pace: 1 } });

  useEffect(() => {
    letters.current = springLetters([...sectionRef.current!.querySelectorAll<HTMLElement>("[data-letter], [data-shape]")]);
  }, []);

  // Viewport pixels to the hand's -1..1 coordinates.
  const toHero = useCallback((x: number, y: number) => {
    const box = sectionRef.current!.getBoundingClientRect();
    return { x: ((x - box.left) / box.width) * 2 - 1, y: 1 - ((y - box.top) / box.height) * 2 };
  }, []);

  const poke = useCallback((x: number, y: number, pace = 1) => {
    target.current.poke = { ...toHero(x, y), at: performance.now(), pace };
    setTimeout(() => letters.current?.knock({ x, y }), HIT_DELAY * pace);
  }, [toHero]);

  // With no cursor around, the finger parts the U and Z, hinting that the letters can be poked.
  const rest = useCallback(() => {
    const word = nameRef.current!.lastElementChild!;
    const [j, , , z] = word.querySelectorAll<HTMLElement>("[data-letter]");
    const box = word.getBoundingClientRect();
    // offsetLeft ignores the springs' transforms, so this is the gap between the letters at rest
    const point = { x: box.left + z.offsetLeft - j.offsetLeft, y: box.top + box.height * 0.8 };
    Object.assign(target.current, toHero(point.x, point.y));
    if (!reducedMotion) letters.current?.shove(point);
    return point;
  }, [toHero]);

  useEffect(() => {
    window.addEventListener("resize", rest);
    return () => window.removeEventListener("resize", rest);
  }, [rest]);

  // Opening move: once the hand has loaded, it pokes the name.
  const handleHandReady = useCallback(() => {
    rest();
    if (reducedMotion) return;
    setTimeout(() => {
      const { x, y } = rest();
      poke(x, y, INTRO_PACE);
    }, 700);
  }, [poke, rest]);

  // Touch only pokes; following a finger that is scrolling the page would look random.
  const handlePointerMove = (e: PointerEvent) => {
    if (reducedMotion || e.pointerType !== "mouse") return;
    Object.assign(target.current, toHero(e.clientX, e.clientY));
    letters.current?.shove({ x: e.clientX, y: e.clientY });
  };

  const handleClick = (e: MouseEvent) => {
    if (reducedMotion || (e.target as Element).closest("a, button")) return;
    poke(e.clientX, e.clientY);
  };

  return (
    <section
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={rest}
      onClick={handleClick}
      className="relative isolate min-h-[calc(100svh-5rem)] flex flex-col overflow-hidden border-b-4 border-black bg-[#F0F0F0] select-none motion-safe:cursor-crosshair"
    >
      <HideOnError>
        <Suspense fallback={null}>
          <Hero3DView target={target} onReady={handleHandReady} />
        </Suspense>
      </HideOnError>

      <div className="relative flex-1 w-full max-w-7xl mx-auto px-4 md:px-8 py-10 flex flex-col justify-between gap-60 md:gap-44">
        <h1 className="text-center font-black uppercase leading-[0.85] text-[#121212]">
          <span className="sr-only">Hi, I'm Faiz Jauzah</span>
          <span aria-hidden="true">
            <span className="block text-4xl md:text-6xl lg:text-7xl tracking-tighter mb-2 md:mb-4">Hi, I'm</span>
            <span ref={nameRef} className="block text-[min(4.5rem,18vw)] md:text-8xl lg:text-[8.5rem] xl:text-[10.5rem]">
              {["Faiz", "Jauzah"].map((word) => (
                <span key={word} className="inline-block whitespace-nowrap mx-[0.12em]">
                  {[...word].map((letter, i) => (
                    <span key={i} data-letter className="inline-block">
                      {letter}
                    </span>
                  ))}
                </span>
              ))}
            </span>
          </span>
        </h1>

        <div className="relative z-20 flex flex-col md:flex-row items-center md:items-end justify-between gap-8">
          <p className="max-w-md font-bold text-2xl md:text-3xl text-center md:text-left bg-[#F0C020] border-4 border-black shadow-[6px_6px_0px_0px_black] px-6 py-3 md:py-4 uppercase -rotate-2">
            I build ML systems and the apps around them
          </p>
          <div className="flex flex-wrap justify-center gap-4 md:gap-6">
            <a
              href={`${import.meta.env.BASE_URL}MuhammadFaizJauzah_Resume.pdf`}
              download
              className="inline-flex items-center justify-center h-14 px-8 text-lg md:text-xl font-bold uppercase tracking-wider border-2 border-black bg-[#1040C0] text-white shadow-[4px_4px_0px_0px_black] transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
            >
              Download CV
            </a>
            <Button variant="outline" size="lg" className="hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none" onClick={() => scrollToSection("contact")}>
              Contact me
            </Button>
          </div>
        </div>
      </div>

      <div aria-hidden="true" className="absolute inset-0 pointer-events-none z-[-1]">
        <div className="bauhaus-dot-pattern absolute inset-0" />
        {SHAPES.map((shape) => (
          <div key={shape} data-shape className={`hero-shape absolute ${shape}`} />
        ))}
      </div>
    </section>
  );
}
