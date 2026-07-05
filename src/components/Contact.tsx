import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const EMAIL = "Abdoulwes@gmail.com";

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  // Same grammar, dialed down: this is the exit section, so a single subtle
  // layer on the title rather than a multi-layer depth stack.
  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.to(titleRef.current, {
        y: -35,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });
    }, sectionRef.current ?? undefined);

    return () => ctx.revert();
  }, []);

  const handleEmail = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  return (
    <section id="contact" ref={sectionRef}>
      <div className="wrap">
        <h2 className="ctitle" ref={titleRef}>Discutons.</h2>
        <div className="cdiv rv d1" />
        <a
          href={`mailto:${EMAIL}`}
          className={`cemail rv d2${copied ? " cemail-copied" : ""}`}
          onClick={handleEmail}
        >
          {copied ? "Copié !" : EMAIL}
        </a>
        <div className="cbtns rv d3">
          <a
            href="https://github.com/Wesley971"
            target="_blank"
            rel="noopener noreferrer"
            className="cbtn"
          >
            GitHub
          </a>
          <a
            href="https://www.linkedin.com/in/wesley-abdoul/"
            target="_blank"
            rel="noopener noreferrer"
            className="cbtn"
          >
            LinkedIn
          </a>
        </div>
      </div>
    </section>
  );
}
