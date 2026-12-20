"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { copy } from "@/app/content";
import { CustomDogAvatar } from "@/app/components/dog-characters";
import { BrandLogo, SiteNav } from "@/app/components/site-nav";
import { speakAsDog, stopDogSpeech } from "@/app/lib/dog-audio";
import {
  clearAllDogStorage,
  loadSavedProfile,
  loadSavedWall,
  type DogProfile,
  type WallStory,
} from "@/app/lib/dog-types";

export function SiteExperience() {
  const [profile, setProfile] = useState<DogProfile | null>(null);
  const [wall, setWall] = useState<WallStory[]>([]);
  const [activePrompt, setActivePrompt] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [loopsPlaying, setLoopsPlaying] = useState(true);
  const [toast, setToast] = useState("");

  useEffect(() => {
    const id = window.setTimeout(() => {
      setProfile(loadSavedProfile());
      setWall(loadSavedWall());
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setLoopsPlaying(false);
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(""), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => () => stopDogSpeech(), []);

  const currentWhisper = copy.part3.prompts[activePrompt];

  function toggleSpeakWhisper() {
    if (isSpeaking) {
      stopDogSpeech();
      setIsSpeaking(false);
      return;
    }
    setIsSpeaking(true);
    speakAsDog(currentWhisper.a, profile?.voiceStyle ?? "warm", {
      pitch: profile?.voicePitch ?? 1.08,
      rate: profile?.voiceRate ?? 0.96,
      onEnd: () => setIsSpeaking(false),
      onError: () => {
        setIsSpeaking(false);
        setToast("Voice playback isn't available in this browser.");
      },
    });
  }

  function clearLocal() {
    if (!window.confirm("Remove your saved dogs and Wall entries from this browser?")) return;
    clearAllDogStorage();
    setProfile(null);
    setWall([]);
    setToast("Local stories cleared.");
  }

  return (
    <div className="bk-site">
      <SiteNav active="home" savedDogName={profile?.name ?? null} />

      <main id="main">
        {/* ======================== HERO (filled gracefully on left like editorial art-book!) ======================== */}
        <section aria-labelledby="hero-title" className="bk-hero">
          <div className="bk-hero-inner">
            <div className="bk-hero-left-col">
              <div className="bk-hero-edition">
                <span className="bk-whisper">{copy.hero.whisper}</span>
                <span className="bk-edition-tag">{copy.hero.edition}</span>
                <span aria-hidden="true" className="bk-left-rule" />
                <p className="bk-epigraph">{copy.hero.epigraph}</p>

                <nav aria-label="Story chapters" className="bk-toc">
                  {copy.hero.chapters.map((ch) => (
                    <a href={ch.id} key={ch.id}>
                      <span>{ch.num}</span>
                      {ch.label}
                    </a>
                  ))}
                </nav>
              </div>

              <div className="bk-hero-bottom-left">
                <p>{copy.hero.note}</p>
                <div className="bk-hero-actions">
                  <Link className="bk-btn-ink" href="/meet">
                    {profile ? `Edit ${profile.name}` : copy.hero.cta}
                  </Link>
                  <Link className="bk-link-line" href="/talk">
                    {copy.hero.secondary} →
                  </Link>
                </div>
              </div>
            </div>

            <div className="bk-hero-art-col">
              <Image
                alt="Hand-painted watercolor portrait of a golden-cream puppy framed by a cerulean blue wash"
                className="bk-hero-painting"
                height={1024}
                priority
                src="/assets/art/hero-pup.webp"
                width={1024}
              />
              <h1 className="bk-hero-display" id="hero-title">
                {copy.hero.title}
              </h1>
            </div>

            <div aria-hidden="true" className="bk-hero-right-col">
              <span className="bk-vertical-type">{copy.hero.vertical}</span>
              <span className="bk-hair-slash" />
              <span className="bk-accent-rect bk-blue" />
            </div>
          </div>
        </section>

        {/* ======================== Part. 01 ======================== */}
        <section aria-labelledby="p1-title" className="bk-spread bk-spread-split" id="part-1">
          <div className="bk-art-panel">
            <Image
              alt="Hand-painted gouache illustration of a golden puppy on a sunlit rooftop overlooking cerulean sky"
              height={864}
              src="/assets/art/part-01-walk.webp"
              width={1152}
            />
          </div>

          <div className="bk-copy-panel">
            <div className="bk-part-head">
              <span className="bk-part-label">{copy.part1.label}</span>
              <span className="bk-part-num">{copy.part1.num}</span>
            </div>
            <h2 id="p1-title">{copy.part1.title}</h2>
            <div className="bk-monologue">
              {copy.part1.lines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
            <div className="bk-spread-foot">
              <span className="bk-accent-sq bk-blue" />
              <span className="bk-caption-xs">{copy.part1.caption}</span>
            </div>
          </div>
        </section>

        {/* ======================== Part. 02 ======================== */}
        <section aria-labelledby="p2-title" className="bk-spread bk-spread-split bk-flip" id="part-2">
          <div className="bk-copy-panel">
            <div className="bk-part-head">
              <span className="bk-part-label">{copy.part2.label}</span>
              <span className="bk-part-num">{copy.part2.num}</span>
            </div>
            <h2 id="p2-title">{copy.part2.title}</h2>
            <div className="bk-monologue">
              {copy.part2.lines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
            <div className="bk-spread-foot">
              <span className="bk-accent-sq bk-ochre" />
              <span className="bk-caption-xs">{copy.part2.caption}</span>
            </div>
          </div>

          <div className="bk-art-panel">
            <Image
              alt="Expressive gouache close-up of a golden puppy peeking warmly over a marigold ochre canvas"
              height={864}
              src="/assets/art/part-02-gaze.webp"
              width={1152}
            />
          </div>
        </section>

        {/* ======================== Part. 03 — Clean Whisper (Hear aloud ONLY!) ======================== */}
        <section aria-labelledby="p3-title" className="bk-spread bk-spread-bond" id="whisper">
          <div className="bk-bond-inner">
            <div className="bk-bond-copy">
              <span className="bk-accent-bar bk-green" />
              <div className="bk-part-head">
                <span className="bk-part-label">{copy.part3.label}</span>
                <span className="bk-part-num">{copy.part3.num}</span>
              </div>
              <h2 id="p3-title">{copy.part3.title}</h2>
              <p className="bk-bond-intro">{copy.part3.intro}</p>

              <div aria-label="Choose a question" className="bk-whisper-list" role="tablist">
                {copy.part3.prompts.map((item, idx) => (
                  <button
                    aria-selected={idx === activePrompt}
                    className={`bk-whisper-btn${idx === activePrompt ? " is-active" : ""}`}
                    key={item.q}
                    onClick={() => {
                      stopDogSpeech();
                      setIsSpeaking(false);
                      setActivePrompt(idx);
                    }}
                    role="tab"
                    type="button"
                  >
                    <span>0{idx + 1}</span>
                    <strong>{item.q}</strong>
                  </button>
                ))}
              </div>

              <div aria-live="polite" className="bk-whisper-reply" key={currentWhisper.q}>
                <blockquote>“{currentWhisper.a}”</blockquote>
                <button
                  aria-pressed={isSpeaking}
                  className={`bk-hear-pill${isSpeaking ? " is-speaking" : ""}`}
                  onClick={toggleSpeakWhisper}
                  type="button"
                >
                  {isSpeaking ? "■ Stop voice" : "◖ Hear aloud"}
                </button>
              </div>
            </div>

            <div className="bk-bond-art">
              <Image
                alt="Minimalist watercolor portrait of a person gently holding a sleepy golden puppy"
                className="bk-multiply-img"
                height={864}
                src="/assets/art/part-03-bond.webp"
                width={1152}
              />
              <span aria-hidden="true" className="bk-vertical-left">{copy.part3.vertical}</span>
            </div>
          </div>
        </section>

        {/* ======================== LOOPING DUSK WALK VIDEO ======================== */}
        <section aria-label="Evening walk video interlude" className="bk-dusk-band">
          <div className="bk-dusk-viewport">
            {loopsPlaying ? (
              <video
                aria-label="Animated twilight forest walk with a golden puppy trotting beside its person"
                autoPlay
                className="bk-dusk-video"
                loop
                muted
                playsInline
                poster="/assets/art/part-04-dusk.webp"
                src="/assets/art/dusk-walk.mp4"
              />
            ) : (
              <Image
                alt="Peaceful twilight forest walk with a golden puppy trotting beside its person"
                className="bk-dusk-video"
                height={756}
                src="/assets/art/part-04-dusk.webp"
                width={1344}
              />
            )}
            <div className="bk-dusk-scrim" />
            <div className="bk-dusk-overlay">
              <p className="bk-dusk-quote">{copy.dusk.caption}</p>
              <button
                aria-pressed={loopsPlaying}
                className="bk-dusk-toggle"
                onClick={() => setLoopsPlaying((p) => !p)}
                type="button"
              >
                {loopsPlaying ? "Pause scene" : "Play scene"}
              </button>
            </div>
          </div>
        </section>

        {/* ======================== Part. 04 — ELEVATED RIO'S STORY (Sacred letter, no CTAs inside!) ======================== */}
        <section aria-labelledby="rio-title" className="bk-rio" id="rio">
          <div className="bk-rio-inner">
            <div className="bk-rio-header">
              <div className="bk-part-head">
                <span className="bk-part-label">{copy.rio.label}</span>
                <span className="bk-part-num">{copy.rio.num}</span>
              </div>
              <h2 id="rio-title">{copy.rio.title}</h2>
              <p>{copy.rio.intro}</p>
            </div>

            <div className="bk-rio-timeline">
              {copy.rio.chapters.map((ch) => (
                <article className="bk-rio-row" key={ch.num}>
                  <div className="bk-rio-rail">
                    <span className="bk-rio-idx">{ch.num}</span>
                    <span className="bk-rio-tag">{ch.tag}</span>
                  </div>
                  <div className="bk-rio-content">
                    <h3>{ch.title}</h3>
                    <p>{ch.text}</p>
                  </div>
                </article>
              ))}
            </div>

            {/* Preserved stylized silent WebP loops */}
            <div className="bk-loops-block">
              <div className="bk-loops-head">
                <span className="bk-caption-xs">{copy.rio.loopsLabel}</span>
                <button
                  aria-pressed={loopsPlaying}
                  className="bk-mini-pill"
                  onClick={() => setLoopsPlaying((p) => !p)}
                  type="button"
                >
                  {loopsPlaying ? "Pause loops" : "Play loops"}
                </button>
              </div>
              <div className="bk-loops-grid">
                {copy.rio.loops.map((clip) => (
                  <figure className="bk-loop-card" key={clip.id}>
                    <div className="bk-loop-frame">
                      <Image
                        alt={clip.alt}
                        height={480}
                        src={loopsPlaying ? clip.loop : clip.poster}
                        unoptimized
                        width={640}
                      />
                    </div>
                    <figcaption>{clip.caption}</figcaption>
                  </figure>
                ))}
              </div>
            </div>

            {/* Sacred quiet letter — kept purely for reading & remembering! */}
            <div className="bk-letter">
              <div className="bk-letter-portrait">
                <Image
                  alt="Stylized illustrated portrait of Rio as a puppy"
                  height={480}
                  src="/assets/illustrated/rio-puppy-portrait.webp"
                  unoptimized
                  width={640}
                />
              </div>
              <div className="bk-letter-body">
                <span className="bk-caption-xs">{copy.rio.letterTitle}</span>
                <blockquote>“{copy.rio.letter}”</blockquote>
                <span className="bk-letter-sig">{copy.rio.letterSignature}</span>
                <p className="bk-letter-note">{copy.rio.letterNote}</p>
              </div>
            </div>

            {wall.length > 0 && (
              <div className="bk-wall">
                <span className="bk-caption-xs">Your saved dogs (private to this browser)</span>
                <div className="bk-wall-grid">
                  {wall.map((w) => (
                    <article className="bk-wall-card" key={w.id}>
                      <div className="bk-wall-pup">
                        <CustomDogAvatar appearance={w.appearance} mood="happy" name={w.name} />
                      </div>
                      <div>
                        <h3>{w.name}</h3>
                        <p>{w.note || w.tag}</p>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ======================== CLOSING ======================== */}
        <section className="bk-closing">
          <span className="bk-accent-rect bk-blue" />
          <h2>{copy.closing.title}</h2>
          <p>{copy.closing.note}</p>
          <div className="bk-hero-actions bk-center">
            <Link className="bk-btn-ink" href="/meet">
              {copy.closing.primary}
            </Link>
            <Link className="bk-link-line" href="/talk">
              {copy.closing.secondary} →
            </Link>
          </div>
        </section>
      </main>

      <footer className="bk-footer">
        <div className="bk-footer-inner">
          <span className="bk-footer-brand">
            <BrandLogo className="bk-footer-logo" />
            <span>{copy.brand}</span>
          </span>
          <p>{copy.footer.privacy}</p>
          <div className="bk-footer-links">
            <a href="#part-1">{copy.nav.story}</a>
            <Link href="/meet">{copy.nav.meet}</Link>
            <Link href="/talk">{copy.nav.talk}</Link>
            {(profile || wall.length > 0) && (
              <button onClick={clearLocal} type="button">
                Clear local data
              </button>
            )}
          </div>
        </div>
      </footer>

      {toast && <div aria-live="polite" className="dbm-toast" role="status">{toast}</div>}
    </div>
  );
}
