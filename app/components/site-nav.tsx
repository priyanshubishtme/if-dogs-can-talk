"use client";

import Link from "next/link";
import { useState } from "react";
import { copy } from "@/app/content";

export function BrandLogo({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      viewBox="0 0 36 36"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect fill="#FAF7EE" height="33" rx="10" stroke="#1C1B19" strokeWidth="1.8" width="33" x="1.5" y="1.5" />
      {/* Minimalist floppy-ear dog silhouette + cerulean watercolor dot */}
      <circle cx="25.5" cy="10.5" fill="#1E7CC5" r="3.6" />
      <path
        d="M11 22.5c0-5.4 3.4-9.2 7.8-9.2 4.4 0 7.7 3.7 7.7 9.1 0 3.2-2.2 5.4-5.4 5.4-1 0-1.9-.3-2.3-.7-.4.4-1.2.7-2.4.7-3.1 0-5.4-2.1-5.4-5.3Z"
        stroke="#1C1B19"
        strokeWidth="1.7"
      />
      <path
        d="M11.6 17.4c-2.2.8-3.6 3.2-2.8 5.6.5 1.4 2 1.6 2.8.5M25.8 17.6c2.1.8 3.4 3.2 2.6 5.5-.5 1.4-2 1.5-2.7.5"
        stroke="#1C1B19"
        strokeLinecap="round"
        strokeWidth="1.7"
      />
      <circle cx="15.8" cy="20.4" fill="#1C1B19" r="1.25" />
      <circle cx="21.8" cy="20.4" fill="#1C1B19" r="1.25" />
      <ellipse cx="18.8" cy="23.2" fill="#1C1B19" rx="2" ry="1.4" />
    </svg>
  );
}

type SiteNavProps = {
  active?: "home" | "meet" | "talk";
  savedDogName?: string | null;
};

export function SiteNav({ active = "home", savedDogName }: SiteNavProps) {
  const [open, setOpen] = useState(false);

  return (
    <header className="bk-header">
      <Link className="bk-brand" href="/" onClick={() => setOpen(false)}>
        <BrandLogo className="bk-brand-logo" />
        <span className="bk-brand-text">{copy.brand}</span>
      </Link>

      <div className="bk-mobile-actions">
        <Link className="bk-mini-pill" href="/talk" onClick={() => setOpen(false)}>
          Talk
        </Link>
        <button
          aria-controls="bk-menu"
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          className="bk-menu-btn"
          onClick={() => setOpen((v) => !v)}
          type="button"
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>

      <nav aria-label={copy.nav.label} className={`bk-nav${open ? " is-open" : ""}`} id="bk-menu">
        <a href={active === "home" ? "#part-1" : "/#part-1"} onClick={() => setOpen(false)}>
          {copy.nav.story}
        </a>
        <a href={active === "home" ? "#rio" : "/#rio"} onClick={() => setOpen(false)}>
          {copy.nav.rio}
        </a>
        <Link className={active === "talk" ? "is-active" : ""} href="/talk" onClick={() => setOpen(false)}>
          {copy.nav.talk}
        </Link>
        <Link className="bk-nav-cta" href="/meet" onClick={() => setOpen(false)}>
          {savedDogName ? savedDogName : copy.nav.meet}
        </Link>
      </nav>
    </header>
  );
}
