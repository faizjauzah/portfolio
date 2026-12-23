import { Component, lazy, Suspense, type ReactNode } from "react";
import { Button } from "../ui/Button";
import { scrollToSection } from "../../lib/scroll";

// three.js is large, so it loads after the text.
const Hero3DView = lazy(() => import("../3d/Hero3DView").then((m) => ({ default: m.Hero3DView })));

// Without this, a failed 3D chunk or model download blanks the whole page.
class HideOnError extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function HeroSection() {
  const navCards = [
    { title: "Experience", color: "bg-[#D02020]", id: "experience", text: "text-white" },
    { title: "Projects", color: "bg-[#1040C0]", id: "projects", text: "text-white" },
    { title: "Skills", color: "bg-[#F0C020]", id: "skills" },
  ];

  return (
    <section className="relative isolate min-h-[calc(100vh-5rem)] flex flex-col items-center justify-center overflow-hidden border-b-4 border-black bg-[#F0F0F0]">
      <HideOnError>
        <Suspense fallback={null}>
          <Hero3DView />
        </Suspense>
      </HideOnError>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 py-12 md:py-24 flex flex-col items-center pointer-events-none">
        <div className="text-center mb-16 md:mb-20">
          <h1 className="font-black uppercase leading-[0.85] text-[#121212] text-outline-white">
            <span className="block text-4xl md:text-6xl lg:text-8xl tracking-tighter mb-2 md:mb-4">Hi, I'm</span>
            <span className="block text-6xl md:text-8xl lg:text-[10rem] tracking-normal">Faiz Jauzah</span>
          </h1>
          <p className="mt-8 md:mt-12 font-bold text-2xl md:text-4xl bg-[#F0C020] border-4 border-black shadow-[6px_6px_0px_0px_black] inline-block px-6 py-3 md:px-8 md:py-4 uppercase pointer-events-auto transform -rotate-2">
            I build ML systems and the apps around them
          </p>
          <div className="mt-8 md:mt-10 flex flex-wrap justify-center gap-4 md:gap-6">
            <a
              href={`${import.meta.env.BASE_URL}MuhammadFaizJauzah_Resume.pdf`}
              download
              className="pointer-events-auto inline-flex items-center justify-center h-14 px-8 text-lg md:text-xl font-bold uppercase tracking-wider border-2 border-black bg-[#1040C0] text-white shadow-[4px_4px_0px_0px_black] transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
            >
              Download CV
            </a>
            <Button variant="outline" size="lg" className="pointer-events-auto hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none" onClick={() => scrollToSection("contact")}>
              Contact me
            </Button>
          </div>
        </div>

        <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-12 mt-auto pointer-events-auto flex-wrap">
          {navCards.map((card, i) => (
            <a
              key={card.title}
              href={`#${card.id}`}
              onClick={(e) => {
                e.preventDefault();
                scrollToSection(card.id);
              }}
              className={`block border-4 border-black shadow-[6px_6px_0px_0px_black] p-6 hover:-translate-y-2 transition-transform ${card.color} ${card.text || "text-black"}`}
              style={{ transform: `rotate(${i === 1 ? "1deg" : i === 0 ? "-2deg" : "2deg"})` }}
            >
              <h2 className="font-black text-3xl md:text-4xl uppercase tracking-tighter text-center">{card.title}</h2>
            </a>
          ))}
        </div>
      </div>

      <div className="bauhaus-dot-pattern absolute inset-0 pointer-events-none z-[-1]" />
    </section>
  );
}
