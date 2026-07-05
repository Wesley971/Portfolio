import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const items = [
  { name: "React", cat: "Frontend", accent: false },
  { name: "TypeScript", cat: "Langage", accent: false },
  { name: "NestJS", cat: "Backend", accent: false },
  { name: "Prisma", cat: "ORM / BDD", accent: false },
  { name: "Docker", cat: "DevOps", accent: false },
  { name: "Node.js", cat: "Runtime", accent: false },
];

export default function Stack() {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  // Same scrubbed-stagger grammar as the Projects cards, applied to the tech grid.
  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      const sitems = gsap.utils.toArray<HTMLElement>(".sitem", gridRef.current);
      gsap.timeline({
        scrollTrigger: {
          trigger: gridRef.current,
          start: "top 95%",
          end: "top 75%",
          scrub: true,
        },
      }).from(sitems, {
        opacity: 0,
        y: 70,
        stagger: 0.1,
        ease: "none",
      });
    }, sectionRef.current ?? undefined);

    return () => ctx.revert();
  }, []);

  return (
    <section id="stack" ref={sectionRef}>
      <div className="wrap">
        <p className="lbl rv">Stack technique</p>
        <div className="sgrid" ref={gridRef}>
          {items.map((item) => (
            <div key={item.name} className="sitem">
              <div
                className="sdot"
                style={{ background: item.accent ? "var(--accent)" : "var(--br)" }}
              />
              <div className="sname">{item.name}</div>
              <div className="scat">{item.cat}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
