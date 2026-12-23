import { useState } from "react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { CatEgg } from "../3d/CatEgg";
import { Button } from "../ui/Button";
import { cn } from "../../lib/utils";

const email = "mfaizjauzah24@gmail.com";
const offers = ["an internship", "a full-time role"];
const roles = ["AI/ML Engineering", "Data Engineering", "Data Science", "Computer Vision", "Web Development", "Mobile Development", "Software Engineering"];

// The postcard's stamp changes with the chosen role.
const stamps = [
  { paper: "bg-[#1040C0]", shape: "bg-[#F0C020] rounded-full" },
  { paper: "bg-[#D02020]", shape: "bg-white [clip-path:polygon(50%_0%,0%_100%,100%_100%)]" },
  { paper: "bg-[#F0C020]", shape: "bg-[#1040C0]" },
  { paper: "bg-[#E0E0E0]", shape: "bg-[#D02020] [clip-path:polygon(50%_0%,100%_50%,50%_100%,0%_50%)]" },
];

// Shapes use bg-current, so they change color together with the tile text.
const links = [
  { label: "Phone", value: "+62 812 2873 0052", href: "tel:+6281228730052", tile: "bg-[#1040C0] text-white hover:bg-[#121212]", shape: "" },
  { label: "LinkedIn", value: "in/faizjauzah", href: "https://www.linkedin.com/in/faizjauzah", tile: "bg-[#F0C020] text-[#121212] hover:bg-[#121212] hover:text-[#F0C020]", shape: "[clip-path:polygon(50%_0%,0%_100%,100%_100%)]" },
  { label: "GitHub", value: "faizjauzah", href: "https://github.com/faizjauzah", tile: "bg-white text-[#121212] hover:bg-[#121212] hover:text-white", shape: "rounded-full" },
  { label: "Instagram", value: "@faizjauzah", href: "https://instagram.com/faizjauzah", tile: "bg-[#D02020] text-white hover:bg-[#121212]", shape: "[clip-path:polygon(50%_0%,100%_50%,50%_100%,0%_50%)]" },
];

function Pick({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (value: string) => void }) {
  return (
    <span className="relative inline-block max-w-full align-baseline leading-none">
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="field-sizing-content max-w-full cursor-pointer appearance-none truncate bg-[#F0C020] text-[#121212] uppercase leading-tight py-1 pl-2 md:pl-3 pr-8 md:pr-12 transition-colors hover:bg-white focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-white"
      >
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
      <ChevronDown aria-hidden="true" strokeWidth={4} className="pointer-events-none absolute right-2 md:right-3 top-1/2 -translate-y-1/2 w-5 h-5 md:w-7 md:h-7 text-[#121212]" />
    </span>
  );
}

export function Footer() {
  const [offer, setOffer] = useState(offers[0]);
  const [role, setRole] = useState(roles[0]);
  const [copyLabel, setCopyLabel] = useState("Copy");

  const subject = `${offer.replace(/^an? /, "")} in ${role}`;
  const message = `We have ${offer} in ${role}. Are you free to talk?`;
  const mailto = `mailto:${email}?subject=${encodeURIComponent(subject[0].toUpperCase() + subject.slice(1))}&body=${encodeURIComponent(`Hi Faiz,\r\n\r\n${message}`)}`;
  const stamp = stamps[roles.indexOf(role) % stamps.length];

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopyLabel("Copied");
    } catch {
      setCopyLabel("Copy failed");
    }
    setTimeout(() => setCopyLabel("Copy"), 2000);
  };

  return (
    <footer id="contact" className="bg-[#121212] text-white pt-16 md:pt-24 px-4 md:px-8 border-t-8 border-[#D02020]">
      <div className="max-w-7xl mx-auto">
        <div className="grid xl:grid-cols-2 gap-12 xl:gap-16 items-center mb-16 md:mb-20">
          <div>
            <h2 className="font-black text-6xl md:text-8xl uppercase tracking-tighter leading-none mb-4">Let's talk</h2>
            <p className="font-bold text-lg md:text-2xl max-w-3xl mb-8 md:mb-10">
              I'm an Informatics graduate (Cum Laude, GPA 3.79/4.00) focused on AI and Data Engineering, and I'm looking for my next role.
            </p>
            <p className="font-black text-[min(5vw,1.25rem)] sm:text-2xl md:text-4xl uppercase tracking-normal leading-[2] sm:leading-[2] md:leading-[1.8]">
              Got <Pick label="Type of role" options={offers} value={offer} onChange={setOffer} /> in{" "}
              <span className="whitespace-nowrap">
                <Pick label="Field" options={roles} value={role} onChange={setRole} /> ?
              </span>
            </p>
          </div>

          {/* Postcard: a live preview of the email. Hovering the link postmarks the stamp. */}
          <div className="group max-w-2xl xl:rotate-1 bg-white text-[#121212] shadow-[8px_8px_0px_0px_#1040C0]">
            <div className="grid sm:grid-cols-2 sm:min-h-72">
              <div className="p-5 md:p-6 font-medium text-lg md:text-xl leading-snug">
                <p className="mb-4">Hi Faiz,</p>
                <p>{message}</p>
              </div>
              <div className="flex flex-col justify-between gap-6 p-5 md:p-6 border-t-4 sm:border-t-0 sm:border-l-4 border-[#121212]">
                <div aria-hidden="true" className="relative self-end">
                  {/* A dotted border in the card's white cuts the stamp's perforated edge. */}
                  <div className={cn("flex items-center justify-center w-20 h-24 border-[6px] border-dotted border-white transition-colors", stamp.paper)}>
                    <span className={cn("w-10 h-10", stamp.shape)} />
                  </div>
                  <svg viewBox="0 0 120 60" fill="none" stroke="currentColor" strokeWidth="3" className="absolute -left-16 top-8 w-32 -rotate-12 opacity-0 scale-150 transition duration-200 motion-reduce:transition-none group-has-[a:hover]:opacity-100 group-has-[a:hover]:scale-100 group-has-[a:focus-visible]:opacity-100 group-has-[a:focus-visible]:scale-100">
                    <circle cx="30" cy="30" r="27" />
                    <circle cx="30" cy="30" r="18" />
                    <path d="M57 18h60M57 30h60M57 42h60" />
                  </svg>
                </div>
                <div className="font-bold">
                  <p className="border-b-2 border-[#121212] pb-1 mb-2">Faiz Jauzah</p>
                  <p className="border-b-2 border-[#121212] pb-1 mb-3 text-sm md:text-base break-all">{email}</p>
                  <Button variant="outline" size="sm" className="shadow-none hover:bg-[#F0C020]" aria-label={copyLabel === "Copy" ? "Copy email address" : undefined} onClick={copyEmail}>
                    <span aria-live="polite">{copyLabel}</span>
                  </Button>
                </div>
              </div>
            </div>
            <a
              href={mailto}
              className="flex items-center justify-between gap-4 bg-[#D02020] text-white px-5 md:px-6 py-4 font-black text-lg md:text-2xl uppercase tracking-tight transition-colors hover:bg-[#F0C020] hover:text-[#121212] focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              Open in your email app
              <ArrowUpRight aria-hidden="true" strokeWidth={3} className="w-7 h-7 shrink-0" />
            </a>
          </div>
        </div>

        <ul className="grid grid-cols-2 lg:grid-cols-4 border-4 border-white bg-white gap-1">
          {links.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                {...(link.href.startsWith("http") && { target: "_blank", rel: "noreferrer" })}
                className={cn("flex h-full flex-col p-4 md:p-6 transition-colors focus-visible:outline-4 focus-visible:-outline-offset-8 focus-visible:outline-current", link.tile)}
              >
                <span aria-hidden="true" className={cn("w-10 h-10 md:w-16 md:h-16 mb-8 md:mb-12 bg-current", link.shape)} />
                <span className="font-black text-xl md:text-3xl uppercase tracking-tighter">{link.label}</span>
                <span className="font-bold text-sm md:text-base">{link.value}</span>
              </a>
            </li>
          ))}
        </ul>

        <p className="mt-8 text-center font-bold uppercase tracking-widest text-sm text-gray-400">© {new Date().getFullYear()} Muhammad Faiz Jauzah. Form Follows Function.</p>
      </div>
      <CatEgg />
    </footer>
  );
}
