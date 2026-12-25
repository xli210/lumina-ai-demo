"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, Download, Film, Loader2, Play, RotateCcw, Square, Upload } from "lucide-react";
import {
  PRESENTER_FREE_CHARS,
  PRESENTER_FREE_CHARS_CJK,
  PRESENTER_FREE_SECONDS,
  PRESENTER_PATH,
  PRESENTER_UPLOAD,
  PRESENTER_VOICE_NAMES,
  type PresenterUploadKind,
} from "@/lib/presenter";
import { PREFILL_EVENT, type Prefill } from "./prefill-button";
import { fill, type PrLocale, type PrUi } from "./copy";

/**
 * The AI Presenter generator, on the product page itself. It does what the studio's own page does for a presenter video
 * (swap_pipelines/ui/public.html presRun), in this order:
 *   1. /api/presenter/token      -> a studio token for the signed-in person (none: a sign-in button)
 *   2. studio "presenter"        -> presenters, voices, limits (through /api/presenter/studio/*, which adds the studio's key)
 *   3. studio "quote"            -> the price of this script, shown on the button
 *   4. /api/facestudio-v/hold    -> the price reserved (not charged)
 *   5. studio "run"              -> the job, then /api/facestudio-v/job ties it to the reservation
 *   6. studio "jobs/<id>"        -> followed until it ends; /api/facestudio-v/settle charges the real length or returns it all
 *   7. /api/presenter/video      -> signed links to play and download the result
 * A job in progress is remembered in this browser, so a reload picks it up again.
 *
 * What the person may bring instead of ours (bring()): a recording instead of a script, their photo put on one of our presenters, or their
 * own video. The file goes to storage by a presigned PUT (/api/presenter/upload), the studio fetches it (/api/presenter/import, a job followed
 * like any other) and checks it; the page then deletes its upload. A photo or their own video needs their word that the face is theirs.
 */

interface Tpl { id: string; name?: string; gender?: string; orientation?: string; poster?: string; photo?: boolean }
interface Voice { id: string; gender: string; language: string }
interface Catalog { enabled: boolean; templates?: Tpl[]; voices?: Voice[]; languages?: string[]; styles?: string[]; max_chars?: number; max_seconds?: number }
interface Me { available?: number; paid?: boolean; entitlement?: string }
interface Quote { credits: number; seconds?: number; quote?: string }
type Phase = "idle" | "pricing" | "reserving" | "starting" | "queued" | "making" | "done" | "failed";
type Source = "ours" | "photo" | "own";
interface Brought { id?: string; name: string; status: "uploading" | "checking" | "ready" | "error"; error?: string; seconds?: number }
interface Saved { job: string; hold: string | null; at: number; tpl?: string; ran?: number; extra?: number }
type Step = "voice" | "lips" | "finish" | "almost";

const SAVE_KEY = "np_presenter_job";
const MY_VIDEOS = "/facestudio-v/videos";
/** Voices with a sample in public/ai-presenter/voices/<id>.mp3 (cut from videos the live studio made). */
const VOICE_SAMPLES = new Set(["serena", "vivian", "uncle_fu", "eric", "dylan", "ryan", "aiden", "ono_anna", "sohee"]);

/**
 * How long a video of `seconds` takes once a GPU has it, on the slowest of our own GPUs (measured 2026-12-24/25: 20 s in 75-176 s, 45 s in 365 s,
 * 70 s in about 7.5 min), plus a minute when a photo is put on the presenter first. The studio says only "running", so the bar is this
 * estimate (never past 95 %) until the video is there; the steps follow the same clock.
 */
function makingEstimate(seconds: number, extra: number): number {
  return 40 + 6 * seconds + extra;
}
const mmss = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
const PAGE_LANG: Record<PrLocale, string> = { en: "en", "zh-CN": "zh", ja: "ja", ko: "ko", es: "es", "pt-BR": "pt", de: "de", fr: "fr" };

function readSaved(): Saved | null {
  try {
    return JSON.parse(window.localStorage.getItem(SAVE_KEY) || "null") as Saved | null;
  } catch {
    return null;
  }
}

class ApiError extends Error {
  constructor(message: string, public status: number, public data: Record<string, unknown> = {}) {
    super(message);
  }
}

async function call(path: string, token: string | null, body?: unknown): Promise<Record<string, unknown>> {
  let r: Response;
  try {
    r = await fetch(path, {
      method: body === undefined ? "GET" : "POST",
      headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    throw new ApiError("Could not reach nanopocket.ai. Check your connection and try again.", 0);
  }
  let j: Record<string, unknown> = {};
  try {
    j = (await r.json()) as Record<string, unknown>;
  } catch {
    /* empty body */
  }
  if (!r.ok && r.status !== 202) throw new ApiError(String(j.error || `Something went wrong (${r.status}).`), r.status, j);
  return j;
}

const studio = (path: string, token: string | null, body?: unknown) => call(`/api/presenter/studio/${path}`, token, body);

const EXT_TYPES: Record<string, string> = {
  mp4: "video/mp4", mov: "video/quicktime", webm: "video/webm", m4v: "video/x-m4v", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png",
  webp: "image/webp", heic: "image/heic", heif: "image/heif", mp3: "audio/mpeg", m4a: "audio/x-m4a", aac: "audio/aac", wav: "audio/wav", ogg: "audio/ogg",
};
const ACCEPT: Record<PresenterUploadKind, string> = {
  video: "video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm,.m4v",
  image: "image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif",
  audio: "audio/*,.mp3,.m4a,.wav,.aac,.ogg,video/mp4,video/quicktime",
};

/** The file's type as the upload route knows it: what the browser says, else from its ending (Windows gives no type for .heic or .m4a). */
function fileType(kind: PresenterUploadKind, f: File): string | null {
  const types = PRESENTER_UPLOAD[kind].types;
  const t = (f.type || "").toLowerCase();
  if (types[t]) return t;
  const guess = EXT_TYPES[(f.name.split(".").pop() || "").toLowerCase()];
  return guess && types[guess] ? guess : null;
}

export function PresenterGenerator({ locale, ui }: { locale: PrLocale; ui: PrUi }) {
  const [token, setToken] = useState<string | null>(null);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [cat, setCat] = useState<Catalog | null>(null);
  const [catErr, setCatErr] = useState(false);
  const [me, setMe] = useState<Me | null>(null);
  const [tpl, setTpl] = useState<string>("");
  const [text, setText] = useState("");
  const [voice, setVoice] = useState("");
  const [lang, setLang] = useState(PAGE_LANG[locale]);
  const [style, setStyle] = useState("calm");
  const [quote, setQuote] = useState<Quote | null>(null);
  const [quoteKey, setQuoteKey] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [pct, setPct] = useState(0);
  const [step, setStep] = useState<Step>("voice");
  const [clock, setClock] = useState<{ elapsed: number; left: number } | null>(null);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [msg, setMsg] = useState("");
  const [needTopUp, setNeedTopUp] = useState(false);
  const [result, setResult] = useState<{ play: string; download: string } | null>(null);
  const [job, setJob] = useState<string | null>(null);
  const [source, setSource] = useState<Source>("ours");
  const busyRef = useRef(false);
  const [byRecording, setByRecording] = useState(false);
  const [photo, setPhoto] = useState<Brought | null>(null);
  const [own, setOwn] = useState<Brought | null>(null);
  const [rec, setRec] = useState<Brought | null>(null);
  const [consent, setConsent] = useState(false);
  const stopRef = useRef(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [picking, setPicking] = useState<PresenterUploadKind>("image");

  const body = useMemo(() => {
    const b: Record<string, unknown> = { pipeline: "presenter", target: "1080p" };
    if (source === "own") b.video = own?.id;
    else b.template = tpl;
    if (source === "photo") b.photo = photo?.id;
    if (source !== "ours") b.consent = consent;
    if (byRecording) b.audio = rec?.id;
    else b.say = { text: text.trim(), voice, language: lang, style };
    return b;
  }, [source, own?.id, tpl, photo?.id, consent, byRecording, rec?.id, text, voice, lang, style]);
  const key = JSON.stringify(body);
  const maxChars = cat?.max_chars || 3000;
  const busy = phase !== "idle" && phase !== "done" && phase !== "failed";
  busyRef.current = busy;
  const ok = (x: Brought | null) => !!(x && x.status === "ready" && x.id);
  const ready = !!(
    cat?.enabled &&
    token &&
    (source === "own" ? ok(own) : !!tpl) &&
    (source !== "photo" || ok(photo)) &&
    (source === "ours" || consent) &&
    (byRecording ? ok(rec) : !!(text.trim() && voice))
  );

  // a file the person brings: put in storage, fetched and checked by the studio, the upload then deleted
  const bring = async (kind: PresenterUploadKind, f: File) => {
    const set = kind === "image" ? setPhoto : kind === "video" ? setOwn : setRec;
    const t = fileType(kind, f);
    if (!t) return set({ name: f.name, status: "error", error: ui.badType });
    if (f.size > PRESENTER_UPLOAD[kind].maxBytes) {
      return set({ name: f.name, status: "error", error: fill(ui.tooBig, { mb: Math.round(PRESENTER_UPLOAD[kind].maxBytes / 1048576) }) });
    }
    set({ name: f.name, status: "uploading" });
    let key: string | null = null;
    try {
      const u = await call("/api/presenter/upload", token, { kind, content_type: t, size: f.size });
      key = String(u.key);
      let put: Response;
      try {
        put = await fetch(String(u.url), { method: "PUT", headers: (u.headers || {}) as Record<string, string>, body: f });
      } catch {
        throw new ApiError(ui.uploadFailed, 0);
      }
      if (!put.ok) throw new ApiError(ui.uploadFailed, put.status);
      set({ name: f.name, status: "checking" });
      const imp = await call("/api/presenter/import", token, { key, kind, name: f.name });
      let s: Record<string, unknown> = {};
      for (let i = 0; i < 600; i++) {
        s = await studio(`jobs/${imp.job}`, token);
        if (s.state !== "running") break;
        await new Promise((res) => setTimeout(res, 1500));
      }
      if (s.state !== "done") throw new ApiError(String(s.error || ui.uploadFailed), 400);
      const r = (s.result || {}) as { id?: string; seconds?: number; problem?: string | null; face?: boolean };
      if (kind === "image" && r.face === false) return set({ name: f.name, status: "error", error: ui.noFace });
      if (kind === "video" && r.problem) return set({ name: f.name, status: "error", error: r.problem, id: r.id });
      set({ name: f.name, status: "ready", id: r.id, seconds: kind === "audio" ? r.seconds : undefined });   // (only a recording shows its length)
    } catch (e) {
      set({ name: f.name, status: "error", error: (e as Error).message || ui.uploadFailed });
    } finally {
      if (key) {
        void fetch("/api/presenter/upload", {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          body: JSON.stringify({ key }),
        }).catch(() => undefined);
      }
    }
  };
  const pick = (kind: PresenterUploadKind) => {
    setPicking(kind);
    if (fileRef.current) {
      fileRef.current.accept = ACCEPT[kind];
      fileRef.current.value = "";
      fileRef.current.click();
    }
  };

  // 1 + 2: sign-in, catalogue, balance
  useEffect(() => {
    let gone = false;
    (async () => {
      try {
        const t = await call("/api/presenter/token", null);
        if (gone) return;
        setSignedIn(t.signed_in === true);
        if (typeof t.token === "string") setToken(t.token);
      } catch {
        if (!gone) setSignedIn(false);
      }
      try {
        const c = (await studio("presenter", null)) as unknown as Catalog;
        if (!gone) setCat(c);
      } catch {
        if (!gone) setCatErr(true);
      }
    })();
    return () => {
      gone = true;
      stopRef.current = true;
    };
  }, []);

  useEffect(() => {
    if (!token) return;
    call("/api/facestudio-v/me", token).then((m) => setMe(m as Me)).catch(() => undefined);
  }, [token]);

  // a presenter chosen: a voice that suits them and the page's language, unless one was picked already
  const pickTpl = (t: Tpl) => {
    setTpl(t.id);
    const voices = cat?.voices || [];
    const g = (t.gender || "").toLowerCase().startsWith("m") ? "m" : "f";
    const cur = voices.find((v) => v.id === voice);
    if (cur && cur.gender === g) return;
    const v = voices.find((x) => x.gender === g && x.language === PAGE_LANG[locale]) || voices.find((x) => x.gender === g) || voices[0];
    if (v) {
      setVoice(v.id);
      setLang((cat?.languages || []).includes(PAGE_LANG[locale]) ? PAGE_LANG[locale] : v.language);
    }
  };

  // a button on the page (a way of using it, an example's script): set the generator up the same way, unless a video is being made
  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<Prefill>).detail || {};
      if (busyRef.current) return;
      if (d.source) {
        setSource(d.source);
        setConsent(false);
      }
      if (d.byRecording !== undefined) setByRecording(d.byRecording);
      if (d.tpl && (cat?.templates || []).some((t) => t.id === d.tpl)) setTpl(d.tpl);
      if (d.text !== undefined) {
        setByRecording(false);
        setText(d.text.slice(0, maxChars));
      }
      if (d.voice && (cat?.voices || []).some((v) => v.id === d.voice)) setVoice(d.voice);
      if (d.lang) setLang(d.lang);
      if (d.style) setStyle(d.style);
    };
    window.addEventListener(PREFILL_EVENT, on);
    return () => window.removeEventListener(PREFILL_EVENT, on);
  }, [cat, maxChars]);

  // 3: the price of what is written, a moment after typing stops
  useEffect(() => {
    if (!ready || busy) return;
    const k = key;
    const timer = setTimeout(async () => {
      try {
        const q = (await studio("quote", token, { ...body, ...(me?.entitlement ? { entitlement: me.entitlement } : {}) })) as unknown as Quote;
        setQuote(q);
        setQuoteKey(k);
        setMsg("");
      } catch (e) {
        setQuote(null);
        setQuoteKey("");
        const err = e as ApiError;
        setNeedTopUp(err.data?.code === "paid_only" || err.data?.code === "free_limit");
        setMsg(errorText(err, ui));
      }
    }, 700);
    return () => clearTimeout(timer);
  }, [key, ready, busy, token, me?.entitlement]); // eslint-disable-line react-hooks/exhaustive-deps

  const settle = useCallback(
    async (hold: string | null, jobId: string | null): Promise<string | null> => {
      for (let i = 0; i < 5; i++) {
        try {
          const r = await call("/api/facestudio-v/settle", token, jobId ? { job: jobId } : { hold_id: hold });
          if (typeof r.available === "number") setMe((m) => ({ ...(m || {}), available: r.available as number }));
          if (r.status !== "held") return String(r.status || "");
        } catch {
          /* tried again */
        }
        await new Promise((res) => setTimeout(res, 3000));
      }
      return null;
    },
    [token]
  );

  // 6 + 7: follow a job to its end
  const follow = useCallback(
    async (jobId: string, hold: string | null) => {
      setJob(jobId);
      setPhase("queued");
      for (;;) {
        if (stopRef.current) return;
        let s: Record<string, unknown>;
        try {
          s = await studio(`jobs/${jobId}`, token);
        } catch (e) {
          if ((e as ApiError).status === 404) {
            setPhase("failed");
            setMsg(ui.failed);
            break;
          }
          await new Promise((res) => setTimeout(res, 5000));
          continue;
        }
        const pr = (s.progress || {}) as { stage?: string; frame?: number; total?: number };
        if (s.state === "running") {
          if (pr.stage === "queued") {
            setPhase("queued");
            setClock(null);
          } else {
            setPhase("making");
            const saved = readSaved();
            let ran = saved && saved.job === jobId ? saved.ran : undefined;
            if (!ran) {
              ran = Date.now();
              if (saved && saved.job === jobId) window.localStorage.setItem(SAVE_KEY, JSON.stringify({ ...saved, ran }));
            }
            const est = makingEstimate((pr.total || 0) / 25, saved?.extra || 0);
            const elapsed = (Date.now() - ran) / 1000;
            const f = elapsed / est;
            const real = pr.total && pr.frame ? pr.frame / pr.total : 0;           // a studio that counts frames wins over the clock
            setPct(Math.min(0.95, Math.max(real, f)));
            setStep(f >= 1 ? "almost" : f < 0.2 ? "voice" : f < 0.85 ? "lips" : "finish");
            setClock({ elapsed, left: Math.max(0, est - elapsed) });
          }
        } else {
          setClock(null);
          const ok = s.state === "done";
          const st = await settle(hold, jobId);
          window.localStorage.removeItem(SAVE_KEY);
          if (ok) {
            try {
              const v = await call(`/api/presenter/video?job=${jobId}`, token);
              setResult({ play: String(v.play), download: String(v.download) });
              setPhase("done");
              setMsg("");
            } catch (e) {
              setPhase("failed");
              setMsg((e as Error).message);
            }
          } else {
            setPhase("failed");
            setMsg([s.error ? String(s.error) : ui.failed, st === "refunded" || st === "released" ? ui.refunded : ""].filter(Boolean).join(" "));
          }
          return;
        }
        await new Promise((res) => setTimeout(res, 3000));
      }
    },
    [token, settle, ui]
  );

  // a job left running when the page was closed: followed again
  useEffect(() => {
    if (!token) return;
    try {
      const s = readSaved();
      if (s && s.job && Date.now() - s.at < 3 * 3600 * 1000) {
        if (s.tpl) setTpl(s.tpl);
        void follow(s.job, s.hold);
      }
    } catch {
      /* nothing saved */
    }
  }, [token, follow]);

  // 4 + 5: reserve and start
  const create = async () => {
    if (!ready || busy) return;
    setMsg("");
    setNeedTopUp(false);
    setResult(null);
    let hold: string | null = null;
    let jobId: string | null = null;
    try {
      setPhase("pricing");
      const m = (await call("/api/facestudio-v/me", token)) as Me;
      setMe(m);
      const q = (await studio("quote", token, { ...body, ...(m.entitlement ? { entitlement: m.entitlement } : {}) })) as unknown as Quote;
      if (typeof m.available === "number" && m.available < q.credits) {
        setPhase("failed");
        setNeedTopUp(true);
        setMsg(fill(ui.notEnough, { n: q.credits, have: m.available }));
        return;
      }
      const shown = quoteKey === key && quote?.credits === q.credits;
      if (!shown && !window.confirm(fill(ui.confirmPrice, { n: q.credits }))) {
        setPhase("idle");
        return;
      }
      setPhase("reserving");
      const hr = await call("/api/facestudio-v/hold", token, { credits: q.credits, mode: "presenter" });
      hold = String(hr.hold_id);
      if (typeof hr.available === "number") setMe((x) => ({ ...(x || {}), available: hr.available as number }));
      setPhase("starting");
      const j = await studio("run", token, { ...body, quote: q.quote, entitlement: hr.entitlement || null });
      jobId = String(j.job);
      window.localStorage.setItem(SAVE_KEY, JSON.stringify({ job: jobId, hold, at: Date.now(), tpl, extra: source === "photo" ? 60 : 0 } satisfies Saved));
      await call("/api/facestudio-v/job", token, { hold_id: hold, job: jobId });
    } catch (e) {
      const err = e as ApiError;
      let text = errorText(err, ui);
      if (err.status === 402 || err.data?.code === "paid_only" || err.data?.code === "free_limit") setNeedTopUp(true);
      if (hold && !jobId) {
        const st = await settle(hold, null);
        if (st === "released" || st === "refunded") text += ` ${ui.refunded}`;
      }
      if (!jobId) {
        setPhase("failed");
        setMsg(text);
        return;
      }
    }
    if (jobId) void follow(jobId, hold);
  };

  const stop = async () => {
    if (!job) return;
    try {
      await studio(`jobs/${job}/cancel`, token, {});
    } catch {
      /* the next poll says how it ended */
    }
  };

  const reset = () => {
    setPhase("idle");
    setResult(null);
    setMsg("");
    setJob(null);
    setPct(0);
    setClock(null);
  };

  // a voice's sample, played on the page (one at a time)
  const listen = () => {
    const a = audioRef.current;
    if (!a) return;
    if (playing) {
      a.pause();
      setPlaying(false);
      return;
    }
    a.src = `/ai-presenter/voices/${voice}.mp3`;
    a.currentTime = 0;
    void a.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  };
  useEffect(() => {
    audioRef.current?.pause();
    setPlaying(false);
  }, [voice]);

  const templates = (cat?.templates || []).filter((t) => source !== "photo" || t.photo !== false);
  const voices = cat?.voices || [];
  const stepLabel = step === "voice" ? ui.stepVoice : step === "lips" ? ui.stepLips : step === "finish" ? ui.stepFinish : ui.almost;
  const label =
    phase === "pricing" ? ui.checkingPrice : phase === "reserving" ? ui.reserving : phase === "starting" ? ui.starting : phase === "queued" ? ui.queued : phase === "making" ? stepLabel : "";

  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 text-left text-white shadow-2xl backdrop-blur sm:p-8">
      {/* 1. presenters */}
      <div className="mb-2 flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold uppercase tracking-widest text-white/70">{ui.step1}</h3>
        <span className="flex items-center gap-3 text-xs text-white/50">
          {me?.available != null && <span>{fill(ui.balance, { n: me.available })}</span>}
          {signedIn && (
            <a href={MY_VIDEOS} className="inline-flex items-center gap-1 font-medium text-white/80 underline-offset-4 hover:text-white hover:underline">
              <Film className="h-3.5 w-3.5" /> {ui.myVideos}
            </a>
          )}
        </span>
      </div>
      {!cat && !catErr && <p className="py-8 text-center text-sm text-white/60">{ui.loading}</p>}
      {catErr && <p className="py-8 text-center text-sm text-white/60">{ui.unavailable}</p>}
      {cat && (!cat.enabled || templates.length === 0) && <p className="py-8 text-center text-sm text-white/60">{ui.noPresenters}</p>}
      <audio ref={audioRef} preload="none" onEnded={() => setPlaying(false)} className="hidden" />
      <input
        ref={fileRef}
        type="file"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void bring(picking, f);
        }}
      />
      {cat?.enabled && (
        <Tabs
          value={source}
          disabled={busy}
          options={[
            ["ours", ui.srcOurs],
            ["photo", ui.srcPhoto],
            ["own", ui.srcOwn],
          ]}
          onChange={(v) => {
            setSource(v as Source);
            setConsent(false);
            if (v === "photo" && (cat?.templates || []).find((t) => t.id === tpl)?.photo === false) setTpl("");
          }}
        />
      )}
      {source === "photo" && <p className="mb-3 text-xs text-white/50">{ui.pickPresenterForPhoto}</p>}
      {source === "own" && (
        <div className="mb-6">
          <BringButton item={own} label={ui.ownPick} button={ui.upVideo} ui={ui} disabled={busy || !token} onPick={() => pick("video")} />
          <Consent checked={consent} disabled={busy} label={ui.consentOwn} onChange={setConsent} />
        </div>
      )}
      {source !== "own" && templates.length > 0 && (
        <div className="mb-6 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6" role="radiogroup" aria-label={ui.step1}>
          {templates.map((t) => (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={tpl === t.id}
              disabled={busy}
              onClick={() => pickTpl(t)}
              className={`group relative overflow-hidden rounded-2xl border text-left transition ${tpl === t.id ? "border-white ring-2 ring-white" : "border-white/10 hover:border-white/40"}`}
            >
              <div className={`${t.orientation === "landscape" ? "aspect-video" : "aspect-[3/4]"} w-full bg-white/5`}>
                {t.poster && <img src={t.poster} alt={t.name || ""} loading="lazy" className="h-full w-full object-cover" />}
              </div>
              <span className="block truncate px-2 py-1.5 text-xs text-white/80">{t.name}</span>
              {tpl === t.id && (
                <span className="absolute right-1.5 top-1.5 rounded-full bg-white p-0.5 text-black">
                  <Check className="h-3 w-3" />
                </span>
              )}
            </button>
          ))}
        </div>
      )}
      {source === "photo" && (
        <div className="mb-6">
          <BringButton item={photo} label={ui.photoPick} button={ui.upPhoto} ui={ui} disabled={busy || !token} onPick={() => pick("image")} />
          <Consent checked={consent} disabled={busy} label={ui.consentPhoto} onChange={setConsent} />
        </div>
      )}

      {/* 2. script */}
      <h3 className="mb-2 text-sm font-semibold uppercase tracking-widest text-white/70">{ui.step2}</h3>
      <Tabs
        value={byRecording ? "audio" : "text"}
        disabled={busy}
        options={[
          ["text", ui.scriptText],
          ["audio", ui.scriptAudio],
        ]}
        onChange={(v) => setByRecording(v === "audio")}
      />
      {byRecording ? (
        <div className="mb-6">
          <BringButton
            item={rec}
            label={fill(ui.audioPick, { max: Math.round(cat?.max_seconds || 120) })}
            button={ui.upAudio}
            ui={ui}
            disabled={busy || !token}
            onPick={() => pick("audio")}
          />
        </div>
      ) : (
        <>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value.slice(0, maxChars))}
        disabled={busy}
        rows={5}
        placeholder={ui.scriptPlaceholder}
        className="mb-1 w-full resize-y rounded-2xl border border-white/10 bg-black/40 p-4 text-base leading-relaxed sm:text-sm text-white placeholder:text-white/30 focus:border-white/40 focus:outline-none"
      />
      <div className="mb-6 flex justify-between text-xs text-white/40">
        <span>{fill(ui.chars, { n: text.length, max: maxChars })}</span>
        {quote && quoteKey === key && quote.seconds ? <span>{fill(ui.estimate, { s: Math.round(quote.seconds) })}</span> : null}
      </div>
      <p className="-mt-4 mb-6 text-xs text-white/40">{freeNote(ui)}</p>

      {/* 3. voice */}
      <h3 className="mb-2 text-sm font-semibold uppercase tracking-widest text-white/70">{ui.step3}</h3>
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <label className="text-xs text-white/50">
          {ui.voice}
          <select value={voice} onChange={(e) => setVoice(e.target.value)} disabled={busy} className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 p-2.5 text-base text-white sm:text-sm">
            <option value="" disabled>
              —
            </option>
            {voices.map((v) => (
              <option key={v.id} value={v.id}>
                {PRESENTER_VOICE_NAMES[v.id] || v.id} · {ui.languages[v.language] || v.language}
              </option>
            ))}
          </select>
          {voice && VOICE_SAMPLES.has(voice) && (
            <button type="button" onClick={listen} className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-white/70 hover:text-white">
              {playing ? <Square className="h-3 w-3" /> : <Play className="h-3 w-3" />} {playing ? ui.stopListen : ui.listen}
            </button>
          )}
        </label>
        <label className="text-xs text-white/50">
          {ui.language}
          <select value={lang} onChange={(e) => setLang(e.target.value)} disabled={busy} className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 p-2.5 text-base text-white sm:text-sm">
            {(cat?.languages || Object.keys(ui.languages)).map((l) => (
              <option key={l} value={l}>
                {ui.languages[l] || l}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs text-white/50">
          {ui.style}
          <select value={style} onChange={(e) => setStyle(e.target.value)} disabled={busy} className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 p-2.5 text-base text-white sm:text-sm">
            {(cat?.styles || ["calm", "energetic", "serious", "none"]).map((s) => (
              <option key={s} value={s}>
                {ui.styles[s] || s}
              </option>
            ))}
          </select>
        </label>
      </div>
        </>
      )}

      {/* the button, progress, result */}
      {signedIn === false ? (
        <div className="text-center">
          <a
            href={`/auth/login?next=${encodeURIComponent(locale === "en" ? PRESENTER_PATH : `/${locale}${PRESENTER_PATH}`)}`}
            className="inline-flex items-center gap-2 rounded-full bg-white px-8 py-3.5 text-sm font-semibold uppercase tracking-widest text-black transition hover:bg-white/90"
          >
            {ui.signIn}
          </a>
          <p className="mt-3 text-xs text-white/50">{ui.signInLine}</p>
        </div>
      ) : phase === "done" && result ? (
        <div>
          <p className="mb-3 text-sm font-medium text-white">{ui.done}</p>
          <video src={result.play} controls playsInline className="mb-3 max-h-[70vh] w-full rounded-2xl bg-black" />
          <div className="flex flex-wrap items-center gap-3">
            <a href={result.download} className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-black hover:bg-white/90">
              <Download className="h-4 w-4" /> {ui.download}
            </a>
            <button type="button" onClick={reset} className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3 text-sm font-semibold text-white hover:border-white/60">
              <RotateCcw className="h-4 w-4" /> {ui.another}
            </button>
            <a href={MY_VIDEOS} className="text-xs text-white/50 underline-offset-4 hover:text-white hover:underline">
              {ui.keptFor}
            </a>
          </div>
        </div>
      ) : busy ? (
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-white/80">
            <Loader2 className="h-4 w-4 animate-spin" /> {label}
            {phase === "making" && pct > 0 ? <span className="text-white/50">{Math.round(pct * 100)}%</span> : null}
          </div>
          {phase === "making" && clock && (
            <p className="mb-2 text-xs text-white/50">
              {fill(ui.elapsed, { t: mmss(clock.elapsed) })}
              {clock.left > 20 ? ` · ${fill(ui.left, { m: Math.max(1, Math.round(clock.left / 60)) })}` : ""}
            </p>
          )}
          <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-white transition-all" style={{ width: `${Math.max(4, Math.round(pct * 100))}%` }} />
          </div>
          {job && (phase === "queued" || phase === "making") && (
            <>
              <p className="mb-2 text-xs text-white/60">
                {ui.leaveNote}{" "}
                <a href={MY_VIDEOS} className="font-medium text-white underline underline-offset-4">
                  {ui.myVideos}
                </a>
              </p>
              <button type="button" onClick={stop} className="text-xs text-white/50 underline-offset-4 hover:underline">
                {ui.cancel}
              </button>
            </>
          )}
        </div>
      ) : (
        <div>
          <button
            type="button"
            onClick={create}
            disabled={!ready}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-8 py-3.5 text-sm font-semibold uppercase tracking-widest text-black transition hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
          >
            {ui.create}
            {quote && quoteKey === key ? ` · ${fill(ui.credits, { n: quote.credits })}` : ""}
          </button>
          {phase === "failed" && !msg && <p className="mt-3 text-sm text-red-300">{ui.failed}</p>}
        </div>
      )}
      {msg && phase !== "done" && (
        <p className="mt-3 text-sm text-white/70">
          {msg}{" "}
          {needTopUp && (
            <a href="/credits" className="font-semibold text-white underline underline-offset-4">
              {ui.topUp}
            </a>
          )}
        </p>
      )}
    </div>
  );
}

/** The free tier's limits in words (the studio's numbers when it sent them with a refusal). */
function freeNote(ui: PrUi, d?: Record<string, unknown>): string {
  const n = (v: unknown, dflt: number) => (typeof v === "number" && Number.isFinite(v) ? Math.round(v) : dflt);
  return fill(ui.freeNote, {
    chars: n(d?.chars, PRESENTER_FREE_CHARS),
    cjk: n(d?.chars_cjk, PRESENTER_FREE_CHARS_CJK),
    s: n(d?.seconds, PRESENTER_FREE_SECONDS),
  });
}

function errorText(err: ApiError, ui: PrUi): string {
  if (err.data?.code === "paid_only") return ui.paidOnly;
  if (err.data?.code === "free_limit") return freeNote(ui, err.data as Record<string, unknown>);
  return err.message;
}

function Tabs({ value, options, onChange, disabled }: { value: string; options: [string, string][]; onChange: (v: string) => void; disabled?: boolean }) {
  return (
    <div className="mb-4 flex flex-wrap gap-2" role="tablist">
      {options.map(([v, label]) => (
        <button
          key={v}
          type="button"
          role="tab"
          aria-selected={value === v}
          disabled={disabled}
          onClick={() => onChange(v)}
          className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${value === v ? "border-white bg-white text-black" : "border-white/20 text-white/70 hover:border-white/50"}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function BringButton({ item, label, button, ui, disabled, onPick }: { item: Brought | null; label: string; button: string; ui: PrUi; disabled?: boolean; onPick: () => void }) {
  const working = item?.status === "uploading" || item?.status === "checking";
  return (
    <div className="mb-3">
      <p className="mb-2 text-xs text-white/50">{label}</p>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onPick}
          disabled={disabled || working}
          className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold text-white hover:border-white/60 disabled:opacity-40"
        >
          {working ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          {item ? ui.replace : button}
        </button>
        {item && (
          <span className={`text-xs ${item.status === "error" ? "text-red-300" : "text-white/60"}`}>
            {item.name} ·{" "}
            {item.status === "uploading"
              ? ui.uploading
              : item.status === "checking"
                ? ui.checking
                : item.status === "error"
                  ? item.error
                  : item.seconds
                    ? fill(ui.audioReady, { s: Math.round(item.seconds) })
                    : ui.ready}
          </span>
        )}
      </div>
    </div>
  );
}

function Consent({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <label className="flex items-start gap-2 text-xs text-white/70">
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} className="mt-0.5" />
      <span>{label}</span>
    </label>
  );
}
