"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import type { CutCopy, CutTakeKey } from "./cut-copy";
import s from "./directors-cut.module.css";

/**
 * "The Director's Cut": Nano HeadSwap Pro 1.0 next to 2.0 on the same photos (same new head, one run each, no retouching).
 * Each take is pinned while the page scrolls through it: the original, a wipe to Pro 1.0, a wipe to Pro 2.0, then a slow zoom
 * and one word. The buttons under a picture jump to a stage. Pictures: public/headswap-pro/pro2/<take>_{in,v1,v2,ref}.webp.
 * The scroll handler writes styles directly (no React state), once per animation frame and only for takes on screen.
 */

const IMG = "/headswap-pro/pro2/";
const TRY = "/headswap-pro/index.html?model=v2";
const GROUP = "/headswap-pro/group.html?model=v2";
const V1 = "Pro 1.0";
const V2 = "Pro 2.0";

/** How far each take zooms at its end, and where to. */
const ZOOM: Record<CutTakeKey, { z: number; x: string; y: string }> = {
  likeness: { z: 1.18, x: "50%", y: "42%" },
  blend1: { z: 1.45, x: "62%", y: "18%" },
  blend2: { z: 1.3, x: "50%", y: "40%" },
  skin: { z: 1.3, x: "47%", y: "30%" },
  angle: { z: 1.2, x: "55%", y: "25%" },
  light2: { z: 1.3, x: "50%", y: "38%" },
};

/** The timeline of a take, as a share of its pinned scroll: hold the original, wipe to 1.0, hold, wipe to 2.0, hold, zoom. */
const T = { w1a: 0.1, w1b: 0.38, w2a: 0.48, w2b: 0.78, z: 0.82 };
const ease = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t));
const seg = (p: number, a: number, b: number) => ease((p - a) / (b - a));

function withModels(text: string): ReactNode[] {
  return text.split(/(\{v1\}|\{v2\})/).map((part, i) =>
    part === "{v1}" ? <strong key={i}>{V1}</strong> : part === "{v2}" ? <strong key={i}>{V2}</strong> : part
  );
}

export function DirectorsCut({ copy: c, open }: { copy: CutCopy; open: boolean }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = <E extends Element>(t: Element, sel: string) => t.querySelector(sel) as E;
    const takes = Array.from(el.querySelectorAll<HTMLElement>("[data-take]")).map((t) => ({
      el: t,
      zoom: q<HTMLElement>(t, "[data-zoom]"),
      l1: q<HTMLElement>(t, "[data-l1]"),
      l2: q<HTMLElement>(t, "[data-l2]"),
      div: q<HTMLElement>(t, "[data-divider]"),
      tl: q<HTMLElement>(t, "[data-tl]"),
      tr: q<HTMLElement>(t, "[data-tr]"),
      word: q<HTMLElement>(t, "[data-word]"),
      bar: q<HTMLElement>(t, "[data-bar]"),
      steps: Array.from(t.querySelectorAll<HTMLElement>("[data-step]")),
      btns: Array.from(t.querySelectorAll<HTMLButtonElement>("[data-to]")),
      cta: t.querySelector<HTMLElement>("[data-cta]"),
      zmax: Number(t.dataset.zmax || "1.2"),
    }));
    const label = (node: HTMLElement, text: string, p2 = false) => {
      if (node.textContent !== text) node.textContent = text;
      node.classList.toggle(s.p2, p2);
    };

    function render() {
      for (const t of takes) {
        const r = t.el.getBoundingClientRect();
        if (r.bottom < -50 || r.top > innerHeight + 50) continue;
        const span = Math.max(1, t.el.offsetHeight - innerHeight);
        const p = Math.min(1, Math.max(0, -r.top / span));
        const a = seg(p, T.w1a, T.w1b), b = seg(p, T.w2a, T.w2b), z = seg(p, T.z, 0.97);
        // the newer picture comes in from the right; the divider travels right to left
        t.l1.style.clipPath = `inset(0 0 0 ${100 - a * 100}%)`;
        t.l2.style.clipPath = `inset(0 0 0 ${100 - b * 100}%)`;
        const wiping1 = a > 0 && a < 1, wiping2 = b > 0 && b < 1;
        t.div.style.left = `calc(${wiping2 ? 100 - b * 100 : 100 - a * 100}% - 1px)`;
        t.div.style.opacity = wiping1 || wiping2 ? "1" : "0";
        // before on the left, after on the right
        if (wiping2) {
          label(t.tl, V1);
          label(t.tr, V2, true);
          t.tr.style.opacity = "1";
        } else if (wiping1) {
          label(t.tl, c.original);
          label(t.tr, V1);
          t.tr.style.opacity = "1";
        } else {
          label(t.tl, b >= 1 ? V2 : a >= 1 ? V1 : c.original, b >= 1);
          t.tr.style.opacity = "0";
        }
        const phase = b > 0 ? 2 : a > 0 ? 1 : 0;
        t.zoom.style.transform = `scale(${1 + (t.zmax - 1) * z})`;
        t.word.style.opacity = String(z);
        t.word.style.transform = `translateY(${18 - 18 * z}px)`;
        t.bar.style.width = `${p * 100}%`;
        t.steps.forEach((n, i) => n.classList.toggle(s.on, i === phase));
        t.btns.forEach((n, i) => n.classList.toggle(s.on, i === phase));
        t.cta?.classList.toggle(s.hot, b >= 1);
      }
    }

    let raf = 0;
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; render(); });
    };
    const offs = takes.map((t) => {
      const onClick = (e: Event) => {
        const to = (e.target as HTMLElement).closest<HTMLElement>("[data-to]")?.dataset.to;
        if (to === undefined) return;
        const p = [0.03, (T.w1b + T.w2a) / 2, 0.9][Number(to)];
        const top = t.el.getBoundingClientRect().top + scrollY + p * (t.el.offsetHeight - innerHeight);
        scrollTo({ top, behavior: "smooth" });
      };
      t.el.addEventListener("click", onClick);
      return () => t.el.removeEventListener("click", onClick);
    });
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    render();
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      offs.forEach((off) => off());
      if (raf) cancelAnimationFrame(raf);
    };
  }, [c.original]);

  return (
    <section id="pro2" ref={root} className={s.root} aria-label={`Nano HeadSwap Pro 2.0 · ${c.cut}`}>
      <header className={s.intro}>
        <p className={s.eyebrow}>
          <span className={s.dot} />
          {c.eyebrow}
        </p>
        <h2 className={s.wordmark}>
          HeadSwap
          <br />
          Pro <span className={s.two}>2.0</span>
        </h2>
        <p className={s.cut}>{c.cut}</p>
        <p className={s.lede}>{withModels(c.lede)}</p>
        <nav className={s.chips}>
          {c.chapters.map((ch, i) => (
            <a key={ch.chip} className={s.chip} href={`#pro2-ch${i + 1}`}>
              <i>{String(i + 1).padStart(2, "0")}</i>
              {ch.chip}
            </a>
          ))}
        </nav>
        {open && (
          <a className={`${s.try} ${s.tryIntro}`} href={TRY}>
            {c.tryIntro} <span>→</span>
          </a>
        )}
        <div className={s.legend}>
          <span className={s.l0}>{c.original}</span>
          <span className={s.l1}>{V1}</span>
          <span className={s.l2}>{V2}</span>
        </div>
        <p className={s.scrollCue}>{c.scroll}</p>
      </header>

      {c.chapters.map((ch, i) => (
        <div key={ch.num}>
          <div className={s.chapter} id={`pro2-ch${i + 1}`}>
            <p className={s.num}>{ch.num}</p>
            <h2>
              {ch.titleA}
              <br />
              <span>{ch.titleB}</span>
            </h2>
            <p>{ch.body}</p>
          </div>
          {ch.takes.map((t) => {
            const zoom = ZOOM[t.key];
            const names = [c.original, V1, V2];
            return (
              <div key={t.key} className={s.take} data-take data-zmax={zoom.z}>
                <div className={s.pin}>
                  <div className={s.copy}>
                    <p className={s.takeNo}>{t.no}</p>
                    <h3>{t.title}</h3>
                    <div className={s.steps}>
                      {names.map((n, k) => (
                        <div key={k} className={`${s.step} ${k === 1 ? s.s1 : ""}`} data-step>
                          <b>{n}</b>
                          <span>{t.steps[k]}</span>
                        </div>
                      ))}
                    </div>
                    <div className={s.refCard}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`${IMG}${t.key}_ref.webp`} alt="" loading="lazy" decoding="async" />
                      <div>
                        <small>{c.newHead}</small>
                        <em>{t.refNote}</em>
                      </div>
                    </div>
                    {open && (
                      <a className={s.try} href={TRY} data-cta>
                        {c.tryTake} <span>→</span>
                      </a>
                    )}
                  </div>
                  <div className={s.stageWrap}>
                    <div className={s.stage}>
                      <div className={s.zoom} data-zoom style={{ "--zx": zoom.x, "--zy": zoom.y } as CSSProperties}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={`${IMG}${t.key}_in.webp`} alt={`${t.title} · ${c.originalAlt}`} loading="lazy" decoding="async" />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img className={s.lay1} data-l1 src={`${IMG}${t.key}_v1.webp`} alt={c.resultAlt.replace("{model}", V1)} loading="lazy" decoding="async" />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img className={s.lay2} data-l2 src={`${IMG}${t.key}_v2.webp`} alt={c.resultAlt.replace("{model}", V2)} loading="lazy" decoding="async" />
                      </div>
                      <div className={s.divider} data-divider />
                      <div className={`${s.tag} ${s.left}`} data-tl>
                        {c.original}
                      </div>
                      <div className={`${s.tag} ${s.right}`} data-tr style={{ opacity: 0 }}>
                        {V1}
                      </div>
                      <div className={s.bigWord} data-word aria-hidden="true">
                        {t.word}
                      </div>
                      <div className={s.progress}>
                        <i data-bar />
                      </div>
                    </div>
                    <div className={s.switch} role="group" aria-label={`${c.switchLabel} · ${t.no}`}>
                      {names.map((n, k) => (
                        <button key={k} type="button" data-to={k}>
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ))}

      <div className={s.outro}>
        <h2>
          Nano HeadSwap Pro 2.0
          <br />
          <span>{c.outroB}</span>
        </h2>
        <p>{c.outroBody}</p>
        {open && (
          <>
            <a className={s.cta} href={TRY}>
              {c.outroCta} →
            </a>
            <a className={s.cta2} href={GROUP}>
              {c.groupCta} →
            </a>
          </>
        )}
        <p className={s.fine}>{c.fine}</p>
      </div>
    </section>
  );
}
