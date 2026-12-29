"use client";

import { useEffect, useRef } from "react";
import layers from "../content/community-art.json";

// The 42 picture layers and their fade timings come from slide 22 of the club presentation.
function ClubArtwork() {
  return (
    <span className="club-artwork">
      {layers.map(({ name, ...style }) => (
        <span key={name} aria-hidden="true" data-layer={name} style={style} />
      ))}
    </span>
  );
}

export default function CommunityArt({ zh }: { zh: boolean }) {
  const preview = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const target = preview.current;
    if (!target) return;
    if (!("IntersectionObserver" in window)) {
      target.classList.add("play");
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      target.classList.add("play");
      observer.disconnect();
    }, { threshold: 0.25 });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <button ref={preview} type="button" className="club-preview" aria-haspopup="dialog"
        aria-label={zh ? "放大查看 AI 社的 Scaling Law" : "Enlarge the AI Club Scaling Law illustration"}
        onClick={() => dialog.current?.showModal()}>
        <ClubArtwork />
      </button>
      <dialog ref={dialog} className="club-zoom" aria-label="Scaling Law"
        onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <ClubArtwork />
        <button type="button" className="club-close" aria-label={zh ? "关闭" : "Close"}
          onClick={() => dialog.current?.close()}>
          <svg width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
            <path d="M4 4L16 16M16 4L4 16" />
          </svg>
        </button>
      </dialog>
    </>
  );
}
