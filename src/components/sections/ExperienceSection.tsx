import { useState, type ReactNode } from "react";
import { cn } from "../../lib/utils";

// Months are counted from year 0, so bars can be placed with plain subtraction.
const month = (year: number, m: number) => year * 12 + m - 1;
const formatMonth = (value: number) => new Date(Math.floor(value / 12), value % 12).toLocaleString("en-US", { month: "short", year: "numeric" });

const roles: { title: string; kind: string; org: string; location: string; from: number; to: number; bar: string; points: string[]; website?: string; visual: ReactNode }[] = [
  {
    title: "Freelance Web Developer",
    kind: "Experience",
    org: "Pengadilan Tinggi Agama Gorontalo",
    location: "Remote",
    from: month(2025, 10),
    to: month(2025, 11),
    bar: "bg-[#D02020]",
    points: [
      "Built a web-based guest management system (HTML, CSS, PHP, MySQL) that digitized visitor registration, replacing manual administrative processes.",
      "Designed the database and implemented CRUD features to record visitor details, visit purposes, appointment schedules, meeting methods, and supporting documents.",
      "Delivered the system based on the client's administrative requirements and adapted the implementation to the institution's workflow.",
    ],
    website: "https://garda-pentagon.pta-gorontalo.net",
    visual: <VisitRecord />,
  },
  {
    title: "Laboratory Teaching Assistant",
    kind: "Experience",
    org: "Laboratorium Terpadu Informatika UII",
    location: "Yogyakarta, Indonesia",
    from: month(2023, 9),
    to: month(2025, 7),
    bar: "bg-[#F0C020]",
    points: [
      "Guided 35 students in Scrum/Agile Development and supervised 3 project teams through sprints, providing early feedback and reporting progress to the lecturer.",
      "Helped 70+ students (2 classes) debug, test, and structure Java applications using OOP.",
      "Guided 74+ students (2 classes) through web application development in hands-on labs.",
      "Assessed assignments for 75+ students across 2 classes (Algorithms & Data Structures) and 40 students (Programming Logic), giving feedback on algorithm design and logic.",
    ],
    visual: <Students />,
  },
  {
    title: "Scientific Division Staff",
    kind: "Organization",
    org: "Himpunan Mahasiswa Informatika (HMIF UII)",
    location: "Yogyakarta, Indonesia",
    from: month(2024, 9),
    to: month(2025, 1),
    bar: "bg-[#1040C0]",
    points: [
      "Managed the planning and execution of a soft skills development webinar program as the person in charge, collaborating with one team member to coordinate event preparation and delivery for 25+ online participants.",
    ],
    visual: <Participants />,
  },
];

const start = Math.min(...roles.map((r) => r.from));
const end = Math.max(...roles.map((r) => r.to)) + 1;
const percent = (value: number) => `${((value - start) / (end - start)) * 100}%`;
const firstYear = Math.floor(start / 12);
const years = Array.from({ length: Math.floor((end - 1) / 12) - firstYear + 1 }, (_, i) => firstYear + i);

function VisitRecord() {
  const fields = [
    { name: "Visitor details", shape: "bg-[#D02020] rounded-full" },
    { name: "Visit purpose", shape: "bg-[#1040C0]" },
    { name: "Appointment schedule", shape: "bg-[#F0C020] [clip-path:polygon(50%_0%,0%_100%,100%_100%)]" },
    { name: "Meeting method", shape: "bg-[#121212] rounded-full" },
    { name: "Supporting documents", shape: "bg-[#D02020] [clip-path:polygon(50%_0%,100%_50%,50%_100%,0%_50%)]" },
  ];
  return (
    <>
      <h4 className="font-black text-xl md:text-2xl uppercase tracking-tight mb-4">What each visit records</h4>
      <ul className="border-4 border-black bg-white divide-y-2 divide-black">
        {fields.map((field) => (
          <li key={field.name} className="flex items-center gap-4 px-4 py-3 font-bold text-base md:text-lg">
            <span aria-hidden="true" className={cn("w-5 h-5 shrink-0", field.shape)} />
            {field.name}
          </li>
        ))}
      </ul>
    </>
  );
}

// "count" is the number of dots drawn; "label" is the figure as the CV states it.
const courses = [
  { name: "Scrum/Agile Development", count: 35, label: "35", dot: "bg-[#D02020]" },
  { name: "Java OOP", count: 70, label: "70+", dot: "bg-[#1040C0]" },
  { name: "Web Development", count: 74, label: "74+", dot: "bg-[#F0C020]" },
  { name: "Algorithms & Data Structures", count: 75, label: "75+", dot: "bg-[#121212]" },
  { name: "Programming Logic", count: 40, label: "40", dot: "bg-white" },
];

function Students() {
  const [selected, setSelected] = useState<string | null>(null);
  const course = courses.find((c) => c.name === selected);

  return (
    <>
      <h4 className="font-black text-xl md:text-2xl uppercase tracking-tight">One dot, one student</h4>
      <p role="status" className="font-bold mb-4">
        {course ? `${course.label} students in ${course.name}` : "Counted per course. Pick one to find its students."}
      </p>
      <div aria-hidden="true" className="flex flex-wrap gap-1 mb-5">
        {courses.flatMap((c) =>
          Array.from({ length: c.count }, (_, i) => (
            <span key={`${c.name}-${i}`} className={cn("w-3 h-3 md:w-4 md:h-4 rounded-full border-2 border-black transition-opacity duration-300", c.dot, course && course !== c && "opacity-15")} />
          )),
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {courses.map((c) => (
          <button
            key={c.name}
            aria-pressed={c === course}
            onClick={() => setSelected(c === course ? null : c.name)}
            className={cn(
              "flex items-center gap-2 border-2 border-black px-3 py-2 font-bold text-sm text-left transition-colors focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#1040C0]",
              c === course ? "bg-[#121212] text-white" : "bg-white hover:bg-gray-200",
            )}
          >
            <span aria-hidden="true" className={cn("w-4 h-4 shrink-0 rounded-full border-2", c === course ? "border-white" : "border-black", c.dot)} />
            {c.name}
            <span className="font-black">{c.label}</span>
          </button>
        ))}
      </div>
    </>
  );
}

function Participants() {
  return (
    <>
      <p className="font-black text-7xl md:text-8xl tracking-tighter leading-none">25+</p>
      <p className="font-bold text-lg uppercase tracking-wider mb-5">Online participants</p>
      <div aria-hidden="true" className="grid grid-cols-5 gap-2 w-fit">
        {Array.from({ length: 25 }, (_, i) => (
          <span key={i} className="w-7 h-7 md:w-8 md:h-8 rounded-full border-2 border-black bg-[#1040C0]" />
        ))}
      </div>
    </>
  );
}

export function ExperienceSection() {
  const [selected, setSelected] = useState(roles[0]);

  return (
    <section id="experience" className="bg-[#1040C0] py-16 md:py-24 px-4 md:px-8 border-b-4 border-black">
      <div className="max-w-7xl mx-auto">
        <div className="mb-12 border-b-4 border-black pb-4 inline-block bg-white px-6 py-2 shadow-[4px_4px_0px_0px_black] transform -rotate-1">
          <h2 className="font-black text-4xl md:text-6xl uppercase tracking-tighter text-[#121212]">Experience</h2>
        </div>

        <div className="bg-white text-[#121212] border-4 border-black shadow-[8px_8px_0px_0px_black]">
          {/* Timeline, drawn to scale by month */}
          <div aria-hidden="true" className="px-4 md:px-6 pt-4 pb-2 lg:grid lg:grid-cols-[22rem_1fr] lg:gap-8 border-b-4 border-black">
            <div className="lg:col-start-2 relative h-6 font-black text-sm md:text-lg leading-6">
              {years.map((year) => (
                <span key={year} className="absolute" style={{ left: percent(Math.max(month(year, 1), start)) }}>
                  {year}
                </span>
              ))}
            </div>
          </div>
          {roles.map((role) => {
            const isSelected = role === selected;
            return (
              <button
                key={role.title}
                aria-pressed={isSelected}
                onClick={() => setSelected(role)}
                className={cn(
                  "w-full text-left px-4 md:px-6 py-3 md:py-4 grid gap-3 lg:grid-cols-[22rem_1fr] lg:gap-8 lg:items-center border-b-4 border-black transition-colors focus-visible:outline-4 focus-visible:-outline-offset-8 focus-visible:outline-current",
                  isSelected ? "bg-[#121212] text-white" : "hover:bg-gray-200",
                )}
              >
                <span>
                  <span className="block font-black text-lg md:text-xl uppercase tracking-tight leading-tight">{role.title}</span>
                  <span className="block font-bold text-sm">
                    {formatMonth(role.from)} - {formatMonth(role.to)}
                  </span>
                </span>
                <span aria-hidden="true" className="relative block h-7 md:h-10">
                  <span className="absolute inset-x-0 top-1/2 border-t-2 border-current opacity-25" />
                  {years.slice(1).map((year) => (
                    <span key={year} className="absolute inset-y-0 border-l-2 border-current opacity-25" style={{ left: percent(month(year, 1)) }} />
                  ))}
                  <span
                    className={cn("absolute inset-y-0 border-2 md:border-4", isSelected ? "border-white" : "border-black", role.bar)}
                    style={{ left: percent(role.from), right: `calc(100% - ${percent(role.to + 1)})` }}
                  />
                </span>
              </button>
            );
          })}

          <div className="grid lg:grid-cols-2">
            <div className="p-5 md:p-10">
              <p className="font-bold text-sm uppercase tracking-widest text-gray-600 mb-2">
                {selected.kind} · {selected.location}
              </p>
              <h3 className="font-black text-2xl md:text-4xl uppercase tracking-tighter leading-none mb-2">{selected.title}</h3>
              <p className="font-bold text-lg md:text-xl mb-6">{selected.org}</p>
              <ul className="space-y-4 text-base md:text-lg font-medium leading-relaxed list-[square] pl-5">
                {selected.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
              {selected.website && (
                <a
                  href={selected.website}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-8 inline-flex items-center justify-center h-11 px-6 font-bold uppercase tracking-wider border-2 border-black bg-[#D02020] text-white shadow-[4px_4px_0px_0px_black] transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
                >
                  Visit website
                </a>
              )}
            </div>
            <div className="p-5 md:p-10 bg-[#F0F0F0] border-t-4 lg:border-t-0 lg:border-l-4 border-black">{selected.visual}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
