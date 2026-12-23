import { useState } from "react";
import { cn } from "../../lib/utils";

const categories = [
  { name: "Programming", skills: ["Python", "SQL", "Java", "JavaScript", "TypeScript", "PHP", "HTML", "CSS", "Kotlin"] },
  { name: "Machine Learning & AI", skills: ["PyTorch", "Scikit-learn", "YOLOv12", "OpenCV", "Semi-Supervised Learning", "Computer Vision", "NLP", "NLTK", "RAG", "LLM Evaluation (RAGAS)", "Semantic Search"] },
  { name: "Data & Backend", skills: ["Pandas", "NumPy", "PySpark", "FastAPI", "ChromaDB", "MySQL", "PostgreSQL", "REST APIs", "phpMyAdmin", "Spring Boot"] },
  { name: "Tools & Deployment", skills: ["Docker", "Git", "GitHub Actions", "Linux", "Streamlit", "React", "Next.js", "Vite.js", "Tailwind", "Three.js", "Android Studio"] },
] as const;

type Skill = (typeof categories)[number]["skills"][number];

const projects: { name: string; section: string; shape: string; uses: Skill[] }[] = [
  {
    name: "F1 RaceView",
    section: "bg-[#1040C0] text-white",
    shape: "bg-[#1040C0] [clip-path:polygon(50%_0%,0%_100%,100%_100%)]",
    uses: ["TypeScript", "Python", "NumPy", "React", "Vite.js", "Tailwind", "Three.js", "GitHub Actions"],
  },
  {
    name: "F1 Rulebook RAG",
    section: "bg-[#D02020] text-white",
    shape: "bg-[#D02020] rounded-full",
    uses: ["Python", "RAG", "LLM Evaluation (RAGAS)", "Semantic Search", "FastAPI", "ChromaDB", "Docker"],
  },
  {
    name: "PlaySense",
    section: "bg-[#F0C020] text-[#121212]",
    shape: "bg-[#F0C020]",
    uses: ["Java", "SQL", "PostgreSQL", "REST APIs", "Spring Boot", "Docker", "React", "Next.js"],
  },
  {
    name: "YOLOv12 Thesis",
    section: "bg-[#121212] text-white",
    shape: "bg-[#808080] rounded-t-full [clip-path:inset(0_0_25%_0)]",
    uses: ["Python", "YOLOv12", "Semi-Supervised Learning", "Computer Vision", "Pandas", "NumPy", "Streamlit"],
  },
  {
    name: "Guest System",
    section: "bg-white text-[#121212]",
    shape: "bg-[#D02020] [clip-path:polygon(50%_0%,100%_50%,50%_100%,0%_50%)]",
    uses: ["PHP", "HTML", "CSS", "MySQL"],
  },
];

export function SkillsSection() {
  const [selected, setSelected] = useState<string | null>(null);
  const project = projects.find((p) => p.name === selected);

  return (
    <section id="skills" className={cn("py-12 md:py-16 px-4 md:px-8 border-b-4 border-black transition-colors duration-300", project?.section ?? "bg-[#F0F0F0] text-[#121212]")}>
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2 mb-6">
          <h2 className="font-black text-6xl md:text-8xl uppercase tracking-tighter leading-none">Skills</h2>
          <p role="status" className="font-bold text-lg md:text-2xl">
            {project ? `${project.uses.length} skills used in ${project.name}` : "Pick a project to see what I built it with."}
            {project && <span className="sr-only">: {project.uses.join(", ")}</span>}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 md:gap-3 mb-6 md:mb-8">
          {projects.map((p) => (
            <button
              key={p.name}
              aria-pressed={p.name === selected}
              onClick={() => setSelected(p.name === selected ? null : p.name)}
              className={cn(
                "flex items-center gap-2 md:gap-3 border-2 md:border-4 px-2 md:px-4 py-2 font-black uppercase tracking-wide md:tracking-wider text-xs md:text-base transition-colors",
                p.name === selected ? "bg-[#121212] text-white border-white" : "bg-white text-black border-black hover:bg-gray-200",
              )}
            >
              <span aria-hidden="true" className={cn("w-4 h-4 shrink-0", p.shape)} />
              {p.name}
            </button>
          ))}
        </div>

        {categories.map((cat) => (
          <div key={cat.name} className="border-t-4 border-current py-3 md:py-4 grid gap-1 md:grid-cols-[13rem_1fr] md:gap-8">
            <h3 className="font-bold text-xs md:text-sm uppercase tracking-widest md:pt-2">{cat.name}</h3>
            <ul className="flex flex-wrap gap-x-2 md:gap-x-3 gap-y-1 font-black text-lg md:text-3xl lg:text-4xl uppercase tracking-tight leading-none">
              {cat.skills.map((skill) => (
                <li
                  key={skill}
                  className={cn("transition-opacity duration-300 not-last:after:content-['/'] after:ml-2 md:after:ml-3 after:font-normal after:opacity-40", project && !project.uses.includes(skill) && "opacity-20")}
                >
                  {skill}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
