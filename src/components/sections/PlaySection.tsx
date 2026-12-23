import { useEffect, useRef, useState } from "react";
import { scrollToSection } from "../../lib/scroll";
import { LABELS } from "../../lib/sketch";
import { sketchBoard } from "../../lib/sketchBoard";
import weights from "../../lib/sketchWeights.json";
import { Button } from "../ui/Button";

const bars = { circle: "bg-[#D02020]", square: "bg-[#1040C0]", triangle: "bg-[#F0C020]", other: "bg-[#121212]" };

export function PlaySection() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [started, setStarted] = useState(false);
  const [guess, setGuess] = useState([0, 0, 0, 0]);
  const [answer, setAnswer] = useState({ title: "Your move.", hint: "Draw a shape, or throw these around." });

  useEffect(
    () =>
      sketchBoard(canvasRef.current!, {
        onStroke: () => setStarted(true),
        onGuess: setGuess,
        onAnswer: (shape, confidence) => {
          if (!shape) setAnswer({ title: "Hmm, no idea.", hint: "I only know circles, squares and triangles. Try again?" });
          else setAnswer({ title: confidence > 0.9 ? `Oh, it's a ${shape}!` : `I think it's a ${shape}?`, hint: "Now grab it and throw it." });
        },
      }),
    [],
  );

  return (
    <section id="play" className="py-12 md:py-16 px-4 md:px-8 border-b-4 border-black bg-[#F0C020] text-[#121212]">
      <div className="max-w-7xl mx-auto">
        <h2 className="font-black text-5xl md:text-7xl uppercase tracking-tighter leading-none">Hey, try this first</h2>
        <div className="mt-4 mb-6 md:mb-8 flex flex-col items-start gap-4">
          <p className="max-w-2xl font-bold text-lg md:text-2xl">
            My résumé can wait ten seconds. Draw a circle, a square or a triangle, and my tiny model will guess which one it is.
          </p>
          <Button variant="outline" size="sm" onClick={() => scrollToSection("experience")}>
            No games, show me the résumé
          </Button>
        </div>

        <div className="grid gap-6 md:gap-8 md:grid-cols-[1fr_20rem]">
          <div className="relative h-80 md:h-[26rem] border-4 border-black bg-white shadow-[8px_8px_0px_0px_black]">
            <div className="bauhaus-dot-pattern absolute inset-0" />
            {!started && (
              <p aria-hidden="true" className="absolute inset-0 grid place-items-center font-black text-4xl md:text-6xl uppercase tracking-tighter text-black/20">
                Draw here
              </p>
            )}
            {/* touch-none lets a finger draw instead of scrolling the page */}
            <canvas ref={canvasRef} role="img" aria-label="Drawing board for a mouse, pen or finger" className="absolute inset-0 w-full h-full touch-none select-none cursor-crosshair" />
          </div>

          <div className="flex flex-col justify-between gap-6 md:gap-4">
            <div role="status" className="min-h-24 md:min-h-28">
              <p className="font-black text-3xl md:text-4xl uppercase tracking-tighter leading-none">{answer.title}</p>
              <p className="mt-2 font-bold">{answer.hint}</p>
            </div>
            <dl className="grid gap-3">
              {LABELS.map((label, i) => (
                <div key={label}>
                  <div className="flex justify-between font-bold text-sm uppercase tracking-widest">
                    <dt>{label === "other" ? "Something else" : label}</dt>
                    <dd className="tabular-nums">{Math.round(guess[i] * 100)}%</dd>
                  </div>
                  <div className="h-5 border-2 border-black bg-white">
                    <div className={`h-full origin-left transition-transform duration-150 ${bars[label]}`} style={{ transform: `scaleX(${guess[i]})` }} />
                  </div>
                </div>
              ))}
            </dl>
            <p className="text-sm font-medium">
              A neural network with {weights.size.toLocaleString("en-US")} weights, running in your browser. It got {(weights.accuracy * 100).toFixed(1)}% of{" "}
              {weights.tested.toLocaleString("en-US")} unseen sketches right. Data:{" "}
              <a href="https://github.com/googlecreativelab/quickdraw-dataset" target="_blank" rel="noreferrer" className="underline font-bold whitespace-nowrap">
                Google Quick, Draw!
              </a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
