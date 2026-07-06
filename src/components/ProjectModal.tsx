import { useEffect, useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import type { Project } from "./Projects";

const OPEN_MS = 560;
const CLOSE_MS = 520;

// Stagger order: tl + br land first (the pair already used on the About photo),
// tr + bl complete the frame a beat later — the panel "finishes" the motif.
const CORNERS = [
  { key: "tl", cls: "mc-tl" },
  { key: "br", cls: "mc-br" },
  { key: "tr", cls: "mc-tr" },
  { key: "bl", cls: "mc-bl" },
] as const;

const CORNER_COLLAPSED = [
  "translate(8px, 8px) scale(.75)",
  "translate(-8px, -8px) scale(.75)",
  "translate(-8px, 8px) scale(.75)",
  "translate(8px, -8px) scale(.75)",
];

interface ProjectModalProps {
  project: Project;
  originRect: DOMRect;
  isClosing: boolean;
  onClose: () => void;
}

export default function ProjectModal({
  project,
  originRect,
  isClosing,
  onClose,
}: ProjectModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const cornerRefs = useRef<Array<HTMLSpanElement | null>>([]);

  const reducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Opening — the backdrop pulls out of focus while the panel morphs up from the
  // clicked card's rect; once it lands, the four corner brackets snap into place
  // in two beats, completing the frame.
  useLayoutEffect(() => {
    const panel = panelRef.current;
    const overlay = overlayRef.current;
    const corners = cornerRefs.current;
    if (!panel || !overlay) return;

    if (reducedMotion) {
      panel.style.transition = "opacity .25s ease";
      overlay.style.transition = "opacity .25s ease";
      requestAnimationFrame(() => {
        panel.style.opacity = "1";
        overlay.style.opacity = "1";
      });
      corners.forEach((el) => {
        if (el) el.style.opacity = "1";
      });
      closeBtnRef.current?.focus();
      return;
    }

    const final = panel.getBoundingClientRect();
    const scaleX = originRect.width / final.width;
    const scaleY = originRect.height / final.height;
    const dx = originRect.left + originRect.width / 2 - (final.left + final.width / 2);
    const dy = originRect.top + originRect.height / 2 - (final.top + final.height / 2);

    panel.style.transformOrigin = "center center";
    panel.style.transition = "none";
    panel.style.transform = `translate(${dx}px, ${dy}px) scale(${scaleX}, ${scaleY})`;
    panel.style.opacity = "0.5";

    overlay.style.transition = "none";
    overlay.style.backdropFilter = "blur(0px)";

    corners.forEach((el, i) => {
      if (!el) return;
      el.style.transition = "none";
      el.style.opacity = "0";
      el.style.transform = CORNER_COLLAPSED[i];
    });

    void panel.offsetHeight; // force reflow before animating to the resting state

    requestAnimationFrame(() => {
      panel.style.transition = `transform ${OPEN_MS}ms cubic-bezier(.16,1,.3,1), opacity ${
        OPEN_MS * 0.6
      }ms ease`;
      panel.style.transform = "translate(0, 0) scale(1, 1)";
      panel.style.opacity = "1";

      overlay.style.transition = `opacity ${OPEN_MS * 0.6}ms ease, backdrop-filter ${
        OPEN_MS * 0.6
      }ms ease`;
      overlay.style.opacity = "1";
      overlay.style.backdropFilter = "blur(10px)";

      // corners assemble just after the morph substantially lands — a distinct
      // second beat, separate from the backdrop's defocus and the panel's arrival
      window.setTimeout(() => {
        corners.forEach((el, i) => {
          if (!el) return;
          el.style.transition = `opacity 260ms cubic-bezier(.16,1,.3,1) ${i * 55}ms, transform 260ms cubic-bezier(.16,1,.3,1) ${i * 55}ms`;
          el.style.opacity = "1";
          el.style.transform = "translate(0, 0) scale(1)";
        });
      }, OPEN_MS * 0.6);
    });

    closeBtnRef.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Closing — the frame disassembles quickly while the panel reverses its morph
  // back onto the origin card and the backdrop returns to focus.
  useEffect(() => {
    if (!isClosing) return;
    const panel = panelRef.current;
    const overlay = overlayRef.current;
    const corners = cornerRefs.current;
    if (!panel || !overlay) return;

    corners.forEach((el, i) => {
      if (!el) return;
      el.style.transition = "opacity 140ms ease, transform 140ms ease";
      el.style.opacity = "0";
      el.style.transform = CORNER_COLLAPSED[i];
    });

    if (reducedMotion) {
      panel.style.transition = "opacity .2s ease";
      overlay.style.transition = "opacity .2s ease";
      panel.style.opacity = "0";
      overlay.style.opacity = "0";
      return;
    }

    const current = panel.getBoundingClientRect();
    const scaleX = originRect.width / current.width;
    const scaleY = originRect.height / current.height;
    const dx = originRect.left + originRect.width / 2 - (current.left + current.width / 2);
    const dy = originRect.top + originRect.height / 2 - (current.top + current.height / 2);

    panel.style.transition = `transform ${CLOSE_MS}ms cubic-bezier(.4,0,.2,1), opacity ${
      CLOSE_MS * 0.6
    }ms ease`;
    panel.style.transform = `translate(${dx}px, ${dy}px) scale(${scaleX}, ${scaleY})`;
    panel.style.opacity = "0.4";

    overlay.style.transition = `opacity ${CLOSE_MS}ms ease, backdrop-filter ${CLOSE_MS}ms ease`;
    overlay.style.opacity = "0";
    overlay.style.backdropFilter = "blur(0px)";
  }, [isClosing]);

  // Escape closes the dialog; Tab/Shift+Tab is trapped inside it while open,
  // per the WAI-ARIA dialog pattern.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab") return;

      const panel = panelRef.current;
      if (!panel) return;

      const focusables = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => !el.hasAttribute("disabled") && el.offsetParent !== null);
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const activeEl = document.activeElement;

      if (e.shiftKey) {
        if (activeEl === first || !panel.contains(activeEl)) {
          e.preventDefault();
          last.focus();
        }
      } else if (activeEl === last || !panel.contains(activeEl)) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const d = project.description;
  const titleId = `modal-title-${project.id}`;

  return createPortal(
    <div
      ref={overlayRef}
      className="modal-overlay"
      style={{ opacity: 0 }}
      onClick={(e) => {
        if (e.target === overlayRef.current) onClose();
      }}
    >
      <div
        ref={panelRef}
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        {CORNERS.map((c, i) => (
          <span
            key={c.key}
            ref={(el) => {
              cornerRefs.current[i] = el;
            }}
            className={`modal-corner ${c.cls}`}
            aria-hidden="true"
          />
        ))}

        <button
          ref={closeBtnRef}
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Fermer"
        >
          ×
        </button>

        <div className="modal-scroll">
          <p className="modal-eyebrow" id={titleId}>
            {project.name}
          </p>
          <p className="modal-tagline">{d.tagline}</p>

          <div className="modal-section">
            <p className="lbl">Contexte</p>
            <p className="modal-text">{d.context}</p>
          </div>

          <div className="modal-section">
            <p className="lbl">Stack</p>
            <ul className="modal-stack">
              {d.stack.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>

          <div className="modal-section">
            <p className="lbl">Ce que j'ai construit</p>
            <p className="modal-text">{d.achievements}</p>
          </div>

          <div className="modal-section">
            <p className="lbl">{d.closingLabel}</p>
            <p className="modal-text">{d.closing}</p>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
