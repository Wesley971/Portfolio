import { useEffect, useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import type { Project } from "./Projects";

const TRANSITION_MS = 550;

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

  const reducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Opening — morph from the clicked card's rect up to the panel's resting position
  useLayoutEffect(() => {
    const panel = panelRef.current;
    const overlay = overlayRef.current;
    if (!panel || !overlay) return;

    if (reducedMotion) {
      panel.style.transition = "opacity .25s ease";
      overlay.style.transition = "opacity .25s ease";
      requestAnimationFrame(() => {
        panel.style.opacity = "1";
        overlay.style.opacity = "1";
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
    panel.style.setProperty("--corner-op", "0");

    void panel.offsetHeight; // force reflow before animating to the resting state

    requestAnimationFrame(() => {
      panel.style.transition = `transform ${TRANSITION_MS}ms cubic-bezier(.16,1,.3,1), opacity ${
        TRANSITION_MS * 0.6
      }ms ease`;
      panel.style.transform = "translate(0, 0) scale(1, 1)";
      panel.style.opacity = "1";
      overlay.style.transition = `opacity ${TRANSITION_MS}ms ease`;
      overlay.style.opacity = "1";
      // corner brackets settle in just after the morph lands — a focus-lock moment
      window.setTimeout(() => {
        panel.style.setProperty("--corner-op", "1");
      }, TRANSITION_MS * 0.7);
    });

    closeBtnRef.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Closing — reverse the morph back onto the origin card
  useEffect(() => {
    if (!isClosing) return;
    const panel = panelRef.current;
    const overlay = overlayRef.current;
    if (!panel || !overlay) return;

    panel.style.setProperty("--corner-op", "0");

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

    panel.style.transition = `transform ${TRANSITION_MS}ms cubic-bezier(.4,0,.2,1), opacity ${
      TRANSITION_MS * 0.6
    }ms ease`;
    panel.style.transform = `translate(${dx}px, ${dy}px) scale(${scaleX}, ${scaleY})`;
    panel.style.opacity = "0.4";

    overlay.style.transition = `opacity ${TRANSITION_MS}ms ease`;
    overlay.style.opacity = "0";
  }, [isClosing]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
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
        <button
          ref={closeBtnRef}
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Fermer"
        >
          ×
        </button>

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
    </div>,
    document.body,
  );
}
