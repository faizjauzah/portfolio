import { Accordion } from "../ui/Accordion";

export function ExperienceSection() {
  const experiences = [
    {
      title: "Freelance Web Developer",
      content: (
        <div className="space-y-4">
          <p className="font-bold text-[#D02020] uppercase tracking-wider text-sm md:text-base">Pengadilan Tinggi Agama Gorontalo | Oct 2025 - Nov 2025</p>
          <p>Built a web-based guest management system (HTML, CSS, PHP, MySQL) that digitized visitor registration, replacing manual administrative processes.</p>
          <p>
            Designed the database and implemented <strong>CRUD features</strong> to record visitor details, visit purposes, appointment schedules, meeting methods, and supporting documents.
          </p>
          <p>Delivered the system based on the client's administrative requirements and adapted the implementation to the institution's workflow.</p>
        </div>
      ),
    },
    {
      title: "Laboratory Teaching Assistant",
      content: (
        <div className="space-y-4">
          <p className="font-bold text-[#1040C0] uppercase tracking-wider text-sm md:text-base">Laboratorium Terpadu Informatika UII | Sep 2023 - Jul 2025</p>
          <p>
            Guided <strong>35 students</strong> in Scrum/Agile Development and supervised 3 project teams through sprints, providing early feedback and reporting progress to the lecturer.
          </p>
          <p>
            Helped <strong>70+ students</strong> (2 classes) debug, test, and structure Java applications using OOP.
          </p>
          <p>
            Guided <strong>74+ students</strong> (2 classes) through web application development in hands-on labs.
          </p>
          <p>
            Assessed assignments for <strong>75+ students</strong> across 2 classes (Algorithms & Data Structures) and <strong>40 students</strong> (Programming Logic), giving feedback on algorithm design and logic.
          </p>
        </div>
      ),
    },
    {
      title: "Scientific Division Staff",
      content: (
        <div className="space-y-4">
          <p className="font-bold text-[#121212] uppercase tracking-wider text-sm md:text-base">HMIF UII | Sep 2024 - Jan 2025</p>
          <p>
            Managed the planning and execution of a soft skills development webinar program as the person in charge, collaborating with one team member to coordinate event preparation and delivery for <strong>25+ online participants</strong>.
          </p>
        </div>
      ),
    },
  ];

  return (
    <section id="experience" className="bg-[#1040C0] py-16 md:py-24 px-4 md:px-8 border-b-4 border-black">
      <div className="max-w-4xl mx-auto">
        <div className="mb-12 border-b-4 border-black pb-4 inline-block bg-white px-6 py-2 shadow-[4px_4px_0px_0px_black] transform -rotate-1">
          <h2 className="font-black text-4xl md:text-6xl uppercase tracking-tighter text-[#121212]">Experience</h2>
        </div>

        <div className="transform rotate-1">
          <Accordion items={experiences} />
        </div>
      </div>
    </section>
  );
}
