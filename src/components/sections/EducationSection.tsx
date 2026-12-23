const levels = ["A1", "A2", "B1", "B2", "C1", "C2"];
const reached = levels.indexOf("C1");

export function EducationSection() {
  return (
    // The black background shows through the gaps as the poster's grid lines.
    <section id="education" className="bg-black border-b-4 border-black grid grid-cols-1 md:grid-cols-12 gap-1">
      {/* Nine letters set 3x3, with the A and O drawn as shapes from the logo */}
      <div className="md:col-span-5 bg-[#D02020] p-8 md:p-10 flex items-center justify-center">
        <h2 className="w-full max-w-xs lg:max-w-sm">
          <span className="sr-only">Education</span>
          <span aria-hidden="true" className="grid grid-cols-3 place-items-center gap-y-2 font-black text-8xl lg:text-9xl leading-none text-white">
            {[..."EDUCATION"].map((letter, i) =>
              letter === "A" ? (
                <span key={i} className="w-[0.75em] h-[0.72em] bg-[#F0C020]" style={{ clipPath: "polygon(50% 0%, 0% 100%, 100% 100%)" }} />
              ) : letter === "O" ? (
                <span key={i} className="w-[0.75em] h-[0.75em] rounded-full bg-[#F0C020]" />
              ) : (
                <span key={i}>{letter}</span>
              ),
            )}
          </span>
        </h2>
      </div>

      <div className="md:col-span-7 bg-[#F0F0F0] p-8 md:p-12 flex flex-col justify-between gap-10">
        <p className="font-black text-2xl md:text-3xl tracking-tighter flex items-center gap-4">
          2022
          <span className="h-1 flex-1 bg-black" aria-hidden="true" />
          <span className="sr-only">to</span>
          2026
        </p>
        <div>
          <h3 className="font-black text-4xl lg:text-6xl uppercase tracking-tighter leading-[0.9] mb-6">Bachelor of Computer Science</h3>
          <p className="font-bold text-lg md:text-xl">Informatics, Universitas Islam Indonesia, Yogyakarta</p>
        </div>
      </div>

      <div className="md:col-span-7 bg-[#1040C0] text-white p-8 md:p-12 flex flex-wrap items-center gap-4 md:gap-8 lg:gap-12">
        {/* Disc filled to 3.79 / 4.00 */}
        <div
          aria-hidden="true"
          className="w-24 h-24 md:w-40 md:h-40 lg:w-56 lg:h-56 shrink-0 rounded-full border-4 border-black"
          style={{ background: "conic-gradient(#F0C020 94.75%, #121212 0)" }}
        />
        <div>
          <p className="font-black text-7xl lg:text-9xl tracking-tighter leading-none">3.79</p>
          <p className="font-bold text-lg md:text-xl uppercase tracking-widest mt-2">GPA out of 4.00</p>
          <p className="inline-block mt-4 bg-[#F0C020] text-black px-4 py-2 font-black text-xl uppercase tracking-wider">Cum Laude</p>
        </div>
      </div>

      <div className="md:col-span-5 bg-[#121212] text-white p-8 md:p-10 flex flex-col justify-between gap-8">
        <div>
          <h3 className="font-black text-4xl lg:text-5xl uppercase tracking-tighter leading-none">English C1</h3>
          <p className="font-bold text-lg mt-2">CEFR level, CEPT score 591</p>
        </div>
        <div aria-hidden="true" className="flex items-end gap-1 h-40">
          {levels.map((level, i) => (
            <div
              key={level}
              className={`flex-1 border-2 pt-1 text-center font-black text-sm ${i === reached ? "bg-[#F0C020] border-[#F0C020] text-black" : i < reached ? "bg-white border-white text-black" : "border-white"}`}
              style={{ height: `${((i + 1) / levels.length) * 100}%` }}
            >
              {level}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
