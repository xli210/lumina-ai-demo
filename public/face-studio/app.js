/* ═══════════════════════════════════════════════════════════════
   Nano FaceStudio Online — multi-face swap frontend
   ═══════════════════════════════════════════════════════════════ */

(function () {
  "use strict";

  // ══════════════════════════════════════════════════════════════════════
  //  Wired to nanopocket.ai's own credit-metered routes.
  //
  //  Those routes hold the gateway token, check that the visitor is signed
  //  in, and reserve credits before any GPU time is spent:
  //     POST {API_BASE}/visit              warm a GPU worker (free)
  //     POST {API_BASE}/uploads            mint a presigned PUT
  //     POST {API_BASE}/detect             { input_key } -> faces (free)
  //     POST {API_BASE}/generate           { detection_id, mode, refs, … }
  //     GET  {API_BASE}/status/{jobId}     settles the reservation
  //     GET  {API_BASE}/result/{jobId}     image/png
  //     POST {API_BASE}/feedback
  //
  //  Photos are NOT posted to these routes. A Vercel function body caps out
  //  at 4.5 MB and photos run to 40 MB, so each one is normalised on a
  //  canvas here and PUT straight to storage; only its key is sent onward.
  //
  //  Virtual-face templates are fully static (face_templates.local.json).
  //  Masking + manual corrections are 100% client-side (no backend).
  // ══════════════════════════════════════════════════════════════════════
  const API_BASE = "/api/facestudio";

  /**
   * Credits per swapped FACE, not per render. Keep in step with
   * FACESTUDIO_PRICE_PER_FACE in lib/facestudio.ts. The worker runs one
   * diffusion pass per face, so a render costs this times the number of
   * reference photos supplied.
   */
  const PRICES = { face_swap: 10, head_swap: 20 };
  /** The regular rates, kept for wording ("regular 10") when this account pays a sale price. */
  const REGULAR_PRICES = { ...PRICES };
  /**
   * Black Friday: half-price face swaps for accounts that have bought credits. Filled from
   * /api/credits/balance ({ face_swap, member, until } or null); PRICES then holds this account's rates.
   * Display only: the render route prices every job from the purchase record.
   */
  let memberOffer = null;

  /** One sentence about the members' face swap price for this account, or "" when it does not apply. */
  function memberOfferLine(mode) {
    if (!memberOffer || mode !== "face_swap") return "";
    return memberOffer.member
      ? ` Black Friday members' price (regular ${REGULAR_PRICES.face_swap} per face), until ${memberOffer.until}.`
      : ` Black Friday: once you have bought credits, a face swap costs ${memberOffer.face_swap} credits instead of ${REGULAR_PRICES.face_swap}, until ${memberOffer.until}.`;
  }

  /** What this render will cost, given how many references are attached. */
  function priceFor(mode, faceCount) {
    return (PRICES[mode] || PRICES.face_swap) * Math.max(1, faceCount);
  }
  /** Keep in step with FREE_TOPUP_CREDITS and FREE_TOPUP_FREQUENCY in lib/facestudio.ts. */
  const FREE_TOPUP_CREDITS = 30;
  const FREE_TOPUP_FREQUENCY = "once the account has bought credits";
  const TOPUP_URL = "/credits?from=fs_pill";
  const SUGGESTED_TOPUP_URL = "/credits?pack=starter&from=fs_low";

  const MAX_FACES = 64; // upper bound for the refFiles array; the actual
                        // limit is whatever the backend reports per request
                        // (data.max_faces from /detect).

  // ── State ──
  let bodyFile = null;
  let bodyObjectUrl = null;
  let detectionId = null;
  let detectedFaces = [];          // [{ index, bbox_max_dim, thumb_b64, seg_panel_b64, seg_map_b64, present_classes }]
  let refFiles = new Array(MAX_FACES).fill(null);
  // Per-face set of class-ids to preserve from the original image
  // (occlusion preserve). Map<faceIdx:int -> Set<classId:int>>.
  let preserveClasses = new Map();
  // Per-face decoded panel & seg data used to redraw the highlight overlay
  // each time a chip is toggled.
  // Map<faceIdx:int -> { img:HTMLImageElement, classMap:Uint8Array, w:int, h:int, colors:Map<int, [r,g,b]> }>
  let segCache = new Map();
  let polling = null;
  let detectAbort = null;
  let selectedMode = "face_swap"; // "face_swap" | "head_swap" (only used when 1 face)

  // ── DOM refs ──
  const zoneBody = document.getElementById("zone-body");
  const inputBody = document.getElementById("input-body");
  const placeholderBody = document.getElementById("placeholder-body");
  const previewBody = document.getElementById("preview-body");
  const imgBody = document.getElementById("img-body");
  const removeBody = document.getElementById("remove-body");

  const detectStatus = document.getElementById("detect-status");
  const facesStep = document.getElementById("faces-step");
  const facesGrid = document.getElementById("faces-grid");
  const generateStep = document.getElementById("generate-step");
  const modeSection = document.getElementById("mode-section");
  const modeCards = document.querySelectorAll(".v5-mode-card");

  const btnGenerate = document.getElementById("btn-generate");
  const actionHint = document.getElementById("action-hint");

  const progressSection = document.getElementById("progress-section");
  const progressBar = document.getElementById("progress-bar");
  const progressElapsed = document.getElementById("progress-elapsed");
  // After this long, say the page can be closed: the render goes on, it is settled without the page, and it waits under My images.
  const progressLeave = document.getElementById("progress-leave");
  const LEAVE_NOTE_AFTER_S = 10;

  const resultSection = document.getElementById("result-section");
  const resultTime = document.getElementById("result-time");
  const resultWatermark = document.getElementById("result-watermark");
  const genWatermark = document.getElementById("gen-watermark");
  const wmBanner = document.getElementById("wm-banner");
  const freeBanner = document.getElementById("free-banner");
  const resultFree = document.getElementById("result-free");
  const dailyFreeNote = document.getElementById("daily-free-note");
  const btnDownload = document.getElementById("btn-download");

  // Feedback widget refs
  const feedbackBar = document.getElementById("feedback-bar");
  const feedbackUp = document.getElementById("feedback-up");
  const feedbackDown = document.getElementById("feedback-down");
  const feedbackThanks = document.getElementById("feedback-thanks");

  // Virtual face library refs (inline 3x3 picker)
  const vfaceInline = document.getElementById("vface-inline");
  const vfaceGrid = document.getElementById("vface-grid");
  const vfaceHint = document.getElementById("vface-inline-hint");

  let currentJobId = null;
  let feedbackSent = false;
  let faceTemplates = [];          // [{ id, url, name }]

  // ── Warm a GPU worker while the user picks a photo ──
  // A stopped worker takes ~45 s to come back and detection then takes ~1 s, so ask for one when the
  // page opens, and again when the file picker opens if that was over 90 s ago (a worker stops 60 s
  // after its last job). The server decides whether it is worth it: signed in, able to detect, no job
  // already starting a worker, and its own rate limits. A failure only costs the wait it would have.
  let lastWarm = 0;
  function warmGpu() {
    if (Date.now() - lastWarm < 90000) return;
    lastWarm = Date.now();
    fetch(API_BASE + "/visit", { method: "POST" }).catch(() => {});
  }
  warmGpu();

  // ══════════════════════════════════════════════════════════════════════
  //  Credits
  // ══════════════════════════════════════════════════════════════════════

  let creditsAvailable = null;
  /** Today's free face swap, from /api/credits/balance ({ available, reason } or null). Display only. */
  let dailyFree = null;
  /** Whether this account's renders come out as free ones (at most 1536 px, small mark). Display only. */
  let freeOutput = false;

  function dailyFreeCovers(mode, faceCount) {
    return Boolean(dailyFree && dailyFree.available) && mode === "face_swap" && faceCount === 1;
  }

  /** A pill in the header showing what the user has left to spend. */
  const creditPill = document.createElement("a");
  creditPill.className = "fs-credit-pill";
  creditPill.href = TOPUP_URL;
  creditPill.hidden = true;
  document.querySelector(".header-inner")?.appendChild(creditPill);

  function renderCredits() {
    if (creditsAvailable === null) {
      creditPill.hidden = true;
      return;
    }
    creditPill.hidden = false;
    const out = creditsAvailable < PRICES.face_swap;
    creditPill.textContent = out
      ? (dailyFree && dailyFree.available ? "1 free face swap today · Buy more" : "Out of credits · Buy more")
      : `${creditsAvailable.toLocaleString("en-US")} credits · Top up`;
    creditPill.classList.toggle("low", out);
  }

  function setCredits(value) {
    if (typeof value === "number") {
      creditsAvailable = value;
      renderCredits();
      updateGenButton();
    }
  }

  async function refreshCredits() {
    try {
      const res = await fetch("/api/credits/balance", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (data.facestudio_prices && typeof data.facestudio_prices.face_swap === "number") {
        PRICES.face_swap = data.facestudio_prices.face_swap;
        if (typeof data.facestudio_prices.head_swap === "number") PRICES.head_swap = data.facestudio_prices.head_swap;
      }
      memberOffer = data.facestudio_member_offer && typeof data.facestudio_member_offer.face_swap === "number" ? data.facestudio_member_offer : null;
      if (wmBanner && !wmBanner.dataset.offer && memberOffer && !memberOffer.member) {
        // Said once, before the first render: a top-up now also halves the face swap price.
        const note = document.createElement("span");
        note.className = "wm-banner-offer";
        note.textContent = ` Until ${memberOffer.until} (Black Friday), it also makes every face swap ${memberOffer.face_swap} credits instead of ${REGULAR_PRICES.face_swap}.`;
        wmBanner.querySelector(".wm-banner-text")?.appendChild(note);
        wmBanner.dataset.offer = "1";
      }
      dailyFree = data.facestudio_daily_free && typeof data.facestudio_daily_free.available === "boolean" ? data.facestudio_daily_free : null;
      if (dailyFreeNote) dailyFreeNote.hidden = !(dailyFree && dailyFree.available);
      freeOutput = Boolean(data.free_output);
      if (freeBanner) freeBanner.hidden = !freeOutput;
      setCredits(data.available);
      // Say so before the render, not only after: free accounts get a watermark.
      const wm = data.watermark_applies === true;
      if (genWatermark) genWatermark.hidden = !wm;
      if (wmBanner) wmBanner.hidden = !wm;
    } catch {
      // A missing balance only costs us the pill; the server still enforces.
    }
  }
  refreshCredits();
  // Back from the top-up tab: the warning goes away as soon as the purchase is in.
  window.addEventListener("focus", refreshCredits);

  /**
   * Turn a failed response into an Error, giving the credit case its own
   * message with a link, since "402" on its own tells the user nothing about
   * what to do next.
   */
  async function toError(res) {
    const body = await res.json().catch(() => ({}));
    // The gateway's shared error shape: error_code, error_message, error_kind,
    // retryable, field, details. Kept whole so the page can say where and what.
    const info = body && body.error_code ? body : null;
    if (res.status === 402) {
      if (typeof body.available === "number") setCredits(body.available);
      const err = new Error(body.detail || "You are out of credits.");
      err.needsTopUp = true;
      err.topUpUrl = body.topup_url;
      return err;
    }
    if (res.status === 401) {
      const err = new Error("Your session expired. Please sign in again.");
      err.needsSignIn = true;
      return err;
    }
    const err = new Error(
      (info && info.error_message) || body.detail || `HTTP ${res.status}`
    );
    if (info) err.info = info;
    return err;
  }

  // ══════════════════════════════════════════════════════════════════════
  //  Failures: say what went wrong, where, and what to do next
  // ══════════════════════════════════════════════════════════════════════

  const SERVER_FAULT = "Something went wrong on our side. Your photos are fine.";
  const TROUBLE = "We're having trouble reaching our servers. Please try again in a moment.";
  const INTERRUPTED = "Something interrupted this one. Your photos are fine; please try again.";
  const ERROR_TEXT = {
    no_face_in_body: "We couldn't find a face in this photo. Try one where the face is clear and well lit.",
    no_face_in_reference: "We couldn't find a face in this reference photo. Try a clearer, front-facing one.",
    head_swap_needs_one_face: (d) =>
      "Head swap works with one face. This photo has " +
      (d && d.faces_detected != null ? d.faces_detected : "a different number") +
      ". Use Face swap, or pick a photo with one person.",
    head_swap_no_usable_face:
      "The face here is too small, turned or covered for Head swap. Try a front-facing photo, or use Face swap.",
    unreadable_image: "This file isn't a photo we can read. Please use JPEG, PNG or WebP.",
    image_too_large: "This photo is too large (limit 40 MB). Please use a smaller one.",
    invalid_image_data: "The upload didn't come through. Please add the photo again.",
    gpu_unavailable: "All our GPUs are busy right now. Your photos are fine; please try again in a minute.",
    worker_crashed: INTERRUPTED,
    job_timed_out: INTERRUPTED,
    job_cancelled: INTERRUPTED,
    gpu_out_of_memory: "This photo was too heavy to process. Try again, or use a smaller photo.",
    output_upload_failed: "We made your image but couldn't save it. Please try again.",
    gpu_service_unreachable: TROUBLE,
    gpu_service_error: TROUBLE,
    gateway_unavailable: "Face Studio is temporarily unavailable. Please try again in a few minutes.",
    internal_error: SERVER_FAULT,
    bad_worker_response: SERVER_FAULT,
    output_too_large: SERVER_FAULT,
  };
  // Problems with a photo are shown at that photo, with the photo kept.
  const PHOTO_CODES = new Set([
    "no_face_in_body", "no_face_in_reference", "head_swap_needs_one_face",
    "head_swap_no_usable_face", "unreadable_image", "image_too_large", "invalid_image_data",
  ]);

  /** { text, atPhoto, retry } for an error object from the gateway. */
  function describeError(info) {
    let text = ERROR_TEXT[info.error_code];
    if (typeof text === "function") text = text(info.details);
    if (!text) {
      // Not in the table: a user error's own message is written to be shown;
      // anything else gets the generic server line, never an exception text.
      if (info.error_code === "image_download_failed") {
        text = info.retryable ? TROUBLE : ERROR_TEXT.invalid_image_data;
      } else {
        text = info.error_kind === "user" && info.error_message ? info.error_message : SERVER_FAULT;
      }
    }
    const atPhoto =
      PHOTO_CODES.has(info.error_code) ||
      (info.error_code === "image_download_failed" && !info.retryable);
    // Never show codes, field paths or exception text; log them instead.
    if (info.error_kind === "server" || !ERROR_TEXT[info.error_code]) {
      console.warn("[face-studio] failure", info.error_code, info.field || "", info.details || "");
    }
    return {
      text,
      atPhoto,
      retry: !!info.retryable || (info.error_kind === "server" && !atPhoto),
    };
  }

  function clearCardErrors() {
    document.querySelectorAll(".v5-face-card.has-error").forEach((c) => c.classList.remove("has-error"));
    document.querySelectorAll(".v5-card-error").forEach((n) => n.remove());
  }

  /** Outline the reference slot named by `field` ("refs.1" = Face 2) and put the text under it. */
  function markReferenceError(field, text) {
    const m = /^refs\.(\d+)$/.exec(field || "");
    const card = m && facesGrid.querySelector('.v5-face-card[data-idx="' + m[1] + '"]');
    if (!card) return false;
    card.classList.add("has-error");
    const p = document.createElement("p");
    p.className = "v5-card-error";
    p.textContent = text;
    card.append(p);
    card.scrollIntoView({ behavior: "smooth", block: "nearest" });
    return true;
  }

  /** A "Try again" button that runs `fn`; the only next step offered for a temporary problem. */
  function retryButton(fn) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "v5-retry";
    b.textContent = "Try again";
    b.addEventListener("click", fn);
    return b;
  }

  /**
   * Show a failure from the gateway where it belongs. Keeps the user's work:
   * nothing is cleared, only the slot at fault needs replacing.
   */
  function showFailure(info, opts) {
    const d = describeError(info);
    const notCharged = opts && opts.notCharged ? " You were not charged." : "";
    if (d.atPhoto && info.field === "body_image") {
      setDetectStatus(d.text, "error");
      actionHint.textContent = "Choose another photo to continue.";
      return;
    }
    if (d.atPhoto && markReferenceError(info.field, d.text)) {
      actionHint.textContent = "Replace the highlighted reference photo, then press Generate.";
      return;
    }
    actionHint.innerHTML = "";
    actionHint.append(d.text + notCharged + " ");
    if (d.retry && opts && opts.retry) actionHint.append(retryButton(opts.retry));
  }

  /** Show an error, offering the top-up link when that is the actual fix. */
  function showActionError(err) {
    if (err.info) {
      showFailure(err.info, { retry: () => btnGenerate.click(), notCharged: true });
      return;
    }
    actionHint.innerHTML = "";
    actionHint.append("Error: " + err.message + " ");
    if (err.needsTopUp) {
      const link = document.createElement("a");
      // The pack the server's message recommends, or the $5 one when the page itself found the shortfall.
      link.href = err.topUpUrl || SUGGESTED_TOPUP_URL;
      link.textContent = "Buy credits";
      actionHint.append(link);
      // What a purchase gets here, in face swaps (public/out-of-credits.js).
      if (window.npOutOfCredits) {
        const perks = [];
        if (memberOffer && !memberOffer.member) {
          perks.push(`Makes every face swap ${memberOffer.face_swap} credits instead of ${REGULAR_PRICES.face_swap} (Black Friday, until ${memberOffer.until})`);
        }
        window.npOutOfCredits(actionHint, {
          href: link.href,
          unitCredits: PRICES.face_swap,
          unitLabel: "face swaps",
          perks,
        });
      }
    } else if (err.needsSignIn) {
      const link = document.createElement("a");
      link.href = "/auth/login?next=/face-studio";
      link.textContent = "Sign in";
      actionHint.append(link);
    }
  }

  // ══════════════════════════════════════════════════════════════════════
  //  Upload: normalise on a canvas, then PUT straight to storage
  // ══════════════════════════════════════════════════════════════════════

  /**
   * Re-encode a photo so the GPU worker sees it the right way up.
   *
   * The worker ignores EXIF, and the backend no longer sees the bytes, so
   * the rotation has to be baked in here. Drawing through an ImageBitmap
   * with `imageOrientation: "from-image"` applies the EXIF transform and
   * strips the metadata, which also drops any GPS tags in a phone photo.
   *
   * PNG stays PNG to preserve transparency; everything else becomes a
   * high-quality JPEG, matching what the reference backend did with PIL.
   */
  async function normalizeImage(file) {
    const keepPng = file.type === "image/png";
    let bitmap;
    try {
      bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    } catch {
      throw new Error("That file is not a readable image.");
    }

    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext("2d");
    if (!keepPng) {
      // JPEG has no alpha; without this, transparent pixels turn black.
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(bitmap, 0, 0);
    bitmap.close?.();

    const type = keepPng ? "image/png" : "image/jpeg";
    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("Could not read that image."))),
        type,
        0.97
      );
    });
    return { blob, type };
  }

  /**
   * Normalise a photo and upload it, returning the storage key the render
   * will refer to. Nothing but that key is ever sent to our API.
   */
  async function uploadImage(file) {
    const { blob, type } = await normalizeImage(file);

    const ticketRes = await fetch(API_BASE + "/uploads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ filename: file.name || "photo.jpg", content_type: type }),
    });
    if (!ticketRes.ok) throw await toError(ticketRes);
    const ticket = await ticketRes.json();

    if (blob.size > ticket.max_bytes) {
      throw new Error(
        `That photo is ${(blob.size / 1048576).toFixed(0)} MB. The limit is ` +
          `${Math.floor(ticket.max_bytes / 1048576)} MB.`
      );
    }

    const put = await fetch(ticket.upload_url, {
      method: "PUT",
      headers: { "Content-Type": ticket.content_type || type },
      body: blob,
    });
    if (!put.ok) throw new Error("Upload failed. Check your connection and retry.");

    return ticket.input_key;
  }

  // ── Mode selector (only relevant when exactly 1 face detected) ──
  modeCards.forEach((card) => {
    card.addEventListener("click", () => {
      modeCards.forEach((c) => c.classList.remove("active"));
      card.classList.add("active");
      selectedMode = card.dataset.mode || "face_swap";
      applyOccluderVisibility();
      updateGenButton();
    });
  });

  function updateModeVisibility() {
    const showSelector = detectedFaces.length === 1;
    modeSection.hidden = !showSelector;
    if (!showSelector) {
      // >1 faces (or 0): always face_swap (multi-face pipeline)
      selectedMode = "face_swap";
      modeCards.forEach((c) => {
        c.classList.toggle("active", c.dataset.mode === "face_swap");
      });
    }
    applyOccluderVisibility();
  }

  // Occluder selection is only meaningful for the face_swap pipeline. For
  // head_swap the whole head is regenerated by FLUX + detail-transfer, so
  // pulling pixels back from the body would clash with the new head.
  function applyOccluderVisibility() {
    const hide = selectedMode === "head_swap";
    document.querySelectorAll(".v5-face-occlude").forEach((el) => {
      el.hidden = hide;
    });
  }

  // ── Load + render the inline virtual face library on page load ──
  fetch("face_templates.local.json") // REPOINT #2 — templates are static; no backend
    .then((r) => (r.ok ? r.json() : { templates: [] }))
    .then((d) => {
      faceTemplates = d.templates || [];
      renderVFaceGrid();
    })
    .catch(() => {});

  // ── Body upload zone ──
  zoneBody.addEventListener("click", (e) => {
    if (e.target.closest(".remove-btn")) return;
    warmGpu();
    inputBody.click();
  });
  zoneBody.addEventListener("dragenter", warmGpu);
  inputBody.addEventListener("change", () => {
    if (inputBody.files.length) handleBody(inputBody.files[0]);
  });
  zoneBody.addEventListener("dragover", (e) => {
    e.preventDefault();
    zoneBody.classList.add("dragover");
  });
  zoneBody.addEventListener("dragleave", () => zoneBody.classList.remove("dragover"));
  zoneBody.addEventListener("drop", (e) => {
    e.preventDefault();
    zoneBody.classList.remove("dragover");
    if (e.dataTransfer.files.length) handleBody(e.dataTransfer.files[0]);
  });
  removeBody.addEventListener("click", (e) => {
    e.stopPropagation();
    resetBody();
  });

  function resetBody() {
    bodyFile = null;
    if (bodyObjectUrl) { URL.revokeObjectURL(bodyObjectUrl); bodyObjectUrl = null; }
    detectionId = null;
    detectedFaces = [];
    refFiles = new Array(MAX_FACES).fill(null);
    imgBody.src = "";
    previewBody.hidden = true;
    placeholderBody.hidden = false;
    inputBody.value = "";
    facesStep.hidden = true;
    generateStep.hidden = true;
    vfaceInline.hidden = true;
    facesGrid.innerHTML = "";
    setDetectStatus("_Upload a photo to auto-detect faces._", "");
    resetResultUI();
    updateGenButton();
  }

  function setDetectStatus(text, kind) {
    detectStatus.textContent = text;
    detectStatus.className = "v5-detect-status" + (kind ? " " + kind : "");
  }

  function resetResultUI() {
    progressSection.hidden = true;
    resultSection.hidden = true;
    progressBar.style.width = "0%";
  }

  function handleBody(file) {
    if (!file.type.startsWith("image/")) return;
    bodyFile = file;
    if (bodyObjectUrl) URL.revokeObjectURL(bodyObjectUrl);
    bodyObjectUrl = URL.createObjectURL(file);
    imgBody.src = bodyObjectUrl;
    placeholderBody.hidden = true;
    previewBody.hidden = false;
    detectFaces();
  }

  // ── Detect faces ──

  const sleep = (ms, signal) =>
    new Promise((resolve, reject) => {
      const t = setTimeout(resolve, ms);
      if (signal) {
        signal.addEventListener("abort", () => {
          clearTimeout(t);
          reject(Object.assign(new Error("aborted"), { name: "AbortError" }));
        });
      }
    });

  function errorFromInfo(info) {
    const e = new Error(info.error_message || info.detail || "Face detection failed.");
    e.info = info;
    return e;
  }

  /** What to say while a detect job waits: nothing new at first, then why it is slow. */
  function waitingText(state, waited) {
    if (state === "processing") return "Finding faces…";
    if (waited < 5) return "Detecting faces…";
    if (waited < 60) return "Starting up a GPU for you. This usually takes under a minute.";
    const m = Math.floor(waited / 60);
    const sec = String(Math.floor(waited % 60)).padStart(2, "0");
    return (
      "Still starting up (" + m + ":" + sec + "). The first run after a quiet period can " +
      "take a few minutes. You can keep this tab open."
    );
  }

  /**
   * Queue a detect job and poll it. The gateway answers at once, so a cold GPU
   * is a visible state ("starting") rather than a timeout, and gives up on its
   * own after 15 minutes. A poll that fails is not a failed job: keep polling,
   * and only say so after several in a row.
   */
  async function runDetect(inputKey, signal) {
    const res = await fetch(API_BASE + "/detect/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ input_key: inputKey }),
      signal,
    });
    if (!res.ok) throw await toError(res);
    const job = await res.json();

    let lost = 0;
    for (;;) {
      let view = null;
      try {
        const r = await fetch(API_BASE + "/detect/status/" + encodeURIComponent(job.job_id), { signal });
        if (r.status === 200) {
          view = await r.json();
        } else if (r.status === 401 || r.status === 402 || r.status === 404) {
          throw await toError(r);
        }
      } catch (e) {
        if (e.name === "AbortError" || e.needsTopUp || e.needsSignIn || e.info) throw e;
      }

      if (!view) {
        lost += 1;
        if (lost >= 30) throw new Error("We lost the connection to the server. Please try again.");
        if (lost >= 5) setDetectStatus("We lost the connection. Checking again…", "");
        await sleep(1000, signal);
        continue;
      }
      lost = 0;

      if (view.state === "done") return view;
      if (view.state === "error") throw errorFromInfo(view);
      setDetectStatus(waitingText(view.state, view.waited_s || 0), "");
      await sleep(view.state === "processing" ? 500 : 1000, signal);
    }
  }

  async function detectFaces() {
    if (detectAbort) detectAbort.abort();
    detectAbort = new AbortController();
    const signal = detectAbort.signal;

    setDetectStatus("Detecting faces…", "");
    facesStep.hidden = true;
    generateStep.hidden = true;
    vfaceInline.hidden = true;
    facesGrid.innerHTML = "";
    detectedFaces = [];
    detectionId = null;
    refFiles = new Array(MAX_FACES).fill(null);
    clearCardErrors();
    updateGenButton();

    try {
      setDetectStatus("Uploading photo…", "");
      const inputKey = await uploadImage(bodyFile);

      setDetectStatus("Detecting faces…", "");
      let data;
      try {
        data = await runDetect(inputKey, signal);
      } catch (e) {
        // A worker that stopped mid-job lands on a healthy one next time:
        // retry once on our own before the user sees anything.
        if (e.info && e.info.retryable && e.info.error_code !== "gpu_unavailable" && e.info.error_code !== "gateway_unavailable") {
          await sleep(2000, signal);
          data = await runDetect(inputKey, signal);
        } else {
          throw e;
        }
      }
      detectionId = inputKey; // the render re-reads the same stored photo
      detectedFaces = data.faces || [];

      if (!detectedFaces.length) {
        // Not an error: the photo is fine, it just has no faces in it.
        setDetectStatus("We couldn't find any faces in this photo. Try one where a face is clearly visible.", "error");
        return;
      }

      setDetectStatus(
        `${detectedFaces.length} face(s) detected. Upload a reference for any face you want to swap.`,
        "ok"
      );
      renderFaces();
      updateModeVisibility();
      facesStep.hidden = false;
      generateStep.hidden = false;
      // Show the inline 9-face library only if we actually have faces detected.
      if (faceTemplates.length) vfaceInline.hidden = false;
    } catch (e) {
      if (e.name === "AbortError") return;
      if (e.needsTopUp || e.needsSignIn) {
        setDetectStatus("Detection failed: " + e.message, "error");
        showActionError(e);
      } else if (e.info) {
        const d = describeError(e.info);
        setDetectStatus(d.text, "error");
        if (d.retry && !d.atPhoto) detectStatus.append(" ", retryButton(detectFaces));
      } else {
        setDetectStatus("Detection failed: " + e.message, "error");
        detectStatus.append(" ", retryButton(detectFaces));
      }
    }
  }

  // ── Render face cards (each with its own ref upload) ──
  function renderFaces() {
    facesGrid.innerHTML = "";
    // Reset per-face preserved-class state so a new image starts fresh.
    preserveClasses = new Map();
    segCache = new Map();
    const banner = document.getElementById("occlude-banner");
    const anySeg = detectedFaces.some(
      (f) => !!f.seg_panel_b64 && !!f.seg_map_b64
              && Array.isArray(f.present_classes) && f.present_classes.length > 0
    );
    if (banner) banner.hidden = !anySeg;

    detectedFaces.forEach((f) => {
      const i = f.index;

      // Seed default-preserve set from server-side defaults (the Sapiens
      // wrapper marks hands/arms/hair/etc. as default_preserve=true).
      const defaults = new Set();
      (f.present_classes || []).forEach((c) => {
        if (c.default_preserve) defaults.add(c.id);
      });
      preserveClasses.set(i, defaults);

      const hasSeg =
        !!f.seg_panel_b64 &&
        !!f.seg_map_b64 &&
        Array.isArray(f.present_classes) &&
        f.present_classes.length > 0;

      let segPanelHtml = "";
      if (hasSeg) {
        const toggles = f.present_classes
          .map((c) => {
            const checked = c.default_preserve ? "checked" : "";
            const activeClass = c.default_preserve ? "active" : "";
            const rgb = `rgb(${c.color[0]},${c.color[1]},${c.color[2]})`;
            return `
              <label class="v5-cls-toggle ${activeClass}"
                     data-face-idx="${i}"
                     data-class-id="${c.id}"
                     style="--chip-color:${rgb}"
                     title="${c.area_pct}% of the face panel">
                <span class="v5-cls-swatch" style="background:${rgb}"></span>
                <span class="v5-cls-name">${c.name.replace(/_/g, " ")}</span>
                <span class="v5-cls-switch" aria-hidden="true">
                  <span class="v5-cls-switch-knob"></span>
                </span>
                <input type="checkbox" class="v5-cls-switch-input"
                       data-face-idx="${i}"
                       data-class-id="${c.id}"
                       ${checked}>
              </label>`;
          })
          .join("");
        segPanelHtml = `
          <details class="v5-face-occlude" open>
            <summary>Keep occluders</summary>
            <div class="v5-occlude-body">
              <div class="v5-occlude-overlay">
                <canvas id="seg-canvas-${i}" class="v5-seg-canvas"></canvas>
              </div>
              <div class="v5-cls-toggles" data-face-idx="${i}">${toggles}</div>
            </div>
          </details>`;
      }

      const card = document.createElement("div");
      card.className = "v5-face-card";
      card.dataset.idx = i;
      card.innerHTML = `
        <div class="v5-face-card-head">
          <span class="v5-face-title">Face ${i + 1}</span>
          <span class="v5-face-meta">~${f.bbox_max_dim}px</span>
        </div>
        <div class="v5-face-thumb">
          <img src="data:image/png;base64,${f.thumb_b64}" alt="Face ${i + 1}">
        </div>
        <div class="v5-face-ref-zone" data-idx="${i}">
          <input type="file" accept="image/*" id="ref-input-${i}" hidden>
          <div class="v5-ref-placeholder" id="ref-placeholder-${i}">
            <strong>Reference</strong>
            Click or drop image
          </div>
          <div class="v5-ref-preview" id="ref-preview-${i}" hidden>
            <img id="ref-img-${i}" alt="Ref ${i + 1}">
            <button type="button" class="v5-ref-remove" data-idx="${i}" title="Remove">&times;</button>
          </div>
        </div>
        <div class="npmf-slot" id="ref-save-${i}"></div>
        ${segPanelHtml}
      `;
      facesGrid.appendChild(card);

      // Wire up class-toggle switches for this face.
      card.querySelectorAll(".v5-cls-toggle").forEach((label) => {
        const input = label.querySelector(".v5-cls-switch-input");
        const sync = () => {
          const faceIdx = parseInt(label.dataset.faceIdx, 10);
          const classId = parseInt(label.dataset.classId, 10);
          const set = preserveClasses.get(faceIdx) || new Set();
          if (input.checked) {
            set.add(classId);
            label.classList.add("active");
          } else {
            set.delete(classId);
            label.classList.remove("active");
          }
          preserveClasses.set(faceIdx, set);
          renderSegHighlight(faceIdx);
        };
        input.addEventListener("change", sync);
      });

      // Kick off async load of the panel + seg-map images for this face,
      // then draw the initial highlight overlay (based on the
      // default-preserve chips that are already active).
      if (hasSeg) {
        loadSegForFace(f).then(() => renderSegHighlight(i)).catch((e) => {
          console.warn("Failed to load seg overlay for face", i, e);
        });
      }

      const zone = card.querySelector(".v5-face-ref-zone");
      const input = card.querySelector(`#ref-input-${i}`);
      zone.addEventListener("click", (e) => {
        if (e.target.closest(".v5-ref-remove")) return;
        input.click();
      });
      input.addEventListener("change", () => {
        if (input.files.length) setRef(i, input.files[0]);
      });
      zone.addEventListener("dragover", (e) => {
        e.preventDefault();
        zone.classList.add("dragover");
      });
      zone.addEventListener("dragleave", () => zone.classList.remove("dragover"));
      zone.addEventListener("drop", (e) => {
        e.preventDefault();
        zone.classList.remove("dragover");
        if (e.dataTransfer.files.length) setRef(i, e.dataTransfer.files[0]);
      });

      const removeBtn = card.querySelector(".v5-ref-remove");
      removeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        clearRef(i);
      });
    });
  }

  // ── Occlusion seg overlay ──
  // Decode the panel image + seg-map PNG for one face into a flat Uint8
  // class map so we can quickly recolor on every chip toggle.
  function loadSegForFace(face) {
    return new Promise((resolve, reject) => {
      const i = face.index;
      const panel = new Image();
      const segImg = new Image();
      let panelLoaded = false;
      let segLoaded = false;

      function maybeDone() {
        if (!(panelLoaded && segLoaded)) return;
        const w = face.seg_w || panel.naturalWidth;
        const h = face.seg_h || panel.naturalHeight;
        // Read pixel data from the seg-map PNG via an off-screen canvas.
        const tmp = document.createElement("canvas");
        tmp.width = w;
        tmp.height = h;
        const tctx = tmp.getContext("2d");
        tctx.imageSmoothingEnabled = false;
        tctx.drawImage(segImg, 0, 0, w, h);
        const segData = tctx.getImageData(0, 0, w, h).data; // RGBA
        const classMap = new Uint8Array(w * h);
        for (let p = 0; p < w * h; p++) classMap[p] = segData[p * 4]; // R channel

        // Build a lookup of class colors so render is O(1) per pixel.
        const colors = new Map();
        (face.present_classes || []).forEach((c) => colors.set(c.id, c.color));

        segCache.set(i, { img: panel, classMap, w, h, colors });
        resolve();
      }

      panel.onload = () => { panelLoaded = true; maybeDone(); };
      panel.onerror = () => reject(new Error("panel image failed to load"));
      segImg.onload = () => { segLoaded = true; maybeDone(); };
      segImg.onerror = () => reject(new Error("seg-map image failed to load"));

      panel.src = `data:image/png;base64,${face.seg_panel_b64}`;
      segImg.src = `data:image/png;base64,${face.seg_map_b64}`;
    });
  }

  // Re-render the canvas for face `i`: draw the panel desaturated, then
  // overlay the selected classes' regions in their native colors with a
  // crisp boundary so it's obvious what's preserved.
  function renderSegHighlight(i) {
    const cache = segCache.get(i);
    if (!cache) return;
    const canvas = document.getElementById(`seg-canvas-${i}`);
    if (!canvas) return;
    const { img, classMap, w, h, colors } = cache;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;

    // Step 1: base photo, slightly dimmed so the highlights pop.
    ctx.drawImage(img, 0, 0, w, h);
    ctx.fillStyle = "rgba(20, 20, 30, 0.30)";
    ctx.fillRect(0, 0, w, h);

    const selected = preserveClasses.get(i);
    if (!selected || selected.size === 0) return; // nothing to highlight

    // Step 2: paint selected classes in their palette color (semi-transparent
    // so the underlying photo is still visible).
    const base = ctx.getImageData(0, 0, w, h);
    const out = base.data;
    const ALPHA = 0.65;       // overlay opacity per pixel
    const INV = 1.0 - ALPHA;
    for (let p = 0; p < w * h; p++) {
      const cid = classMap[p];
      if (!selected.has(cid)) continue;
      const col = colors.get(cid);
      if (!col) continue;
      const o = p * 4;
      out[o]     = col[0] * ALPHA + out[o] * INV;
      out[o + 1] = col[1] * ALPHA + out[o + 1] * INV;
      out[o + 2] = col[2] * ALPHA + out[o + 2] * INV;
    }
    ctx.putImageData(base, 0, 0);

    // Step 3: outline each selected class for extra visibility.
    drawSelectedOutlines(ctx, classMap, w, h, selected, colors);
  }

  // Quick 1-pixel outline: for each pixel inside a selected class with
  // any neighbor that is NOT in the same class, brighten with the class
  // color. Keeps highlight regions distinguishable when the colors are
  // muted on a photo background.
  function drawSelectedOutlines(ctx, classMap, w, h, selected, colors) {
    const img = ctx.getImageData(0, 0, w, h);
    const data = img.data;
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const p = y * w + x;
        const cid = classMap[p];
        if (!selected.has(cid)) continue;
        const up = classMap[p - w];
        const dn = classMap[p + w];
        const lt = classMap[p - 1];
        const rt = classMap[p + 1];
        if (up === cid && dn === cid && lt === cid && rt === cid) continue;
        const col = colors.get(cid);
        if (!col) continue;
        const o = p * 4;
        data[o] = col[0]; data[o + 1] = col[1]; data[o + 2] = col[2];
        data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function setRef(i, file) {
    if (!file.type.startsWith("image/")) return;
    refFiles[i] = file;
    const card = facesGrid.querySelector(`.v5-face-card[data-idx="${i}"]`);
    const placeholder = document.getElementById(`ref-placeholder-${i}`);
    const preview = document.getElementById(`ref-preview-${i}`);
    const img = document.getElementById(`ref-img-${i}`);
    img.src = URL.createObjectURL(file);
    placeholder.hidden = true;
    preview.hidden = false;
    if (card) card.classList.add("has-ref");
    // A photo the person uploaded can be kept in My faces (asks first); a saved or virtual face needs no offer.
    if (window.npMyFaces) window.npMyFaces.offerSave(document.getElementById(`ref-save-${i}`), file, { source: "facestudio" });
    updateGenButton();
  }

  function clearRef(i) {
    refFiles[i] = null;
    const card = facesGrid.querySelector(`.v5-face-card[data-idx="${i}"]`);
    const placeholder = document.getElementById(`ref-placeholder-${i}`);
    const preview = document.getElementById(`ref-preview-${i}`);
    const img = document.getElementById(`ref-img-${i}`);
    const input = document.getElementById(`ref-input-${i}`);
    img.src = "";
    placeholder.hidden = false;
    preview.hidden = true;
    if (input) input.value = "";
    if (card) card.classList.remove("has-ref");
    if (window.npMyFaces) window.npMyFaces.clear(document.getElementById(`ref-save-${i}`));
    updateGenButton();
  }

  // Confirming the right to use the faces is remembered in this browser, so it is asked once.
  const RIGHTS_KEY = "nanopocket_face_rights_ok";
  const rightsOk = document.getElementById("rights-ok");
  try {
    rightsOk.checked = localStorage.getItem(RIGHTS_KEY) === "1";
  } catch (_) {}
  rightsOk.addEventListener("change", () => {
    try {
      localStorage.setItem(RIGHTS_KEY, rightsOk.checked ? "1" : "0");
    } catch (_) {}
    updateGenButton();
  });

  // ── Generate button state ──
  function updateGenButton() {
    const selectedCount = refFiles.filter(Boolean).length;
    const price = priceFor(selectedMode, selectedCount);
    // A null balance means we could not read it; leave the button enabled and
    // let the server be the one to refuse, rather than blocking on our own
    // failed request.
    const freeToday = dailyFreeCovers(selectedMode, selectedCount);
    const affordable = freeToday || creditsAvailable === null || creditsAvailable >= price;
    // Read from the page rather than the constant above, so this is safe however early it is first called.
    const rightsChecked = Boolean(document.getElementById("rights-ok")?.checked);
    const ready = bodyFile && detectionId && selectedCount > 0 && affordable && rightsChecked;
    btnGenerate.disabled = !ready;

    const perFace = PRICES[selectedMode] || PRICES.face_swap;
    const cost = freeToday
      ? "Free: today's free face swap."
      : selectedCount > 1
        ? `Costs ${price} credits — ${perFace} per face × ${selectedCount}.`
        : `Costs ${price} credits.`;
    // The Black Friday line goes in a node of its own, so the page's translation (public/i18n/tools.js,
    // which matches whole text nodes) still recognises the hint before it.
    const withMemberLine = () => {
      const line = memberOfferLine(selectedMode).trim();
      if (line) actionHint.append(" ", Object.assign(document.createElement("span"), { textContent: line }));
    };

    if (!bodyFile) {
      actionHint.textContent = "Upload a photo to begin.";
    } else if (!detectionId) {
      actionHint.textContent = "Detecting faces…";
    } else if (selectedCount === 0) {
      actionHint.textContent = "Upload a reference for at least one face to enable Generate.";
    } else if (!affordable) {
      showActionError(
        Object.assign(
          new Error(
            `Swapping ${selectedCount} face${selectedCount === 1 ? "" : "s"} ` +
              `costs ${price} credits and you have ${creditsAvailable}. Swap ` +
              `fewer faces, or buy credits. Free credits are topped up to ` +
              `${FREE_TOPUP_CREDITS} ${FREE_TOPUP_FREQUENCY}.`
          ),
          { needsTopUp: true }
        )
      );
    } else if (!rightsChecked) {
      actionHint.textContent = "Confirm you have the right to use these faces to enable Generate.";
    } else if (selectedMode === "head_swap") {
      actionHint.textContent = `Ready: head swap (whole-head replacement, slower). ${cost}`;
    } else {
      actionHint.textContent = `Ready: ${selectedCount} face(s) will be swapped. ${cost}`;
      if (!freeToday) withMemberLine();
    }
  }

  // ── Generate ──
  btnGenerate.addEventListener("click", startGeneration);

  async function startGeneration() {
    if (!detectionId) return;
    const selectedCount = refFiles.filter(Boolean).length;
    if (selectedCount === 0) return;

    setProcessing(true);
    progressSection.hidden = false;
    resultSection.hidden = true;
    progressBar.style.width = "0%";
    progressElapsed.textContent = "0s";
    if (progressLeave) progressLeave.hidden = true;
    resetFeedback();

    // Per-face occlusion-preserve picks: { "0": [1,4,15], ... }
    // Head swap regenerates the whole head, so we skip occlusion preserve
    // for that mode -- otherwise we'd paste body pixels back over the new head.
    const preserveObj = {};
    if (selectedMode !== "head_swap") {
      preserveClasses.forEach((classSet, faceIdx) => {
        if (classSet && classSet.size > 0) {
          preserveObj[String(faceIdx)] = [...classSet];
        }
      });
    }

    try {
      // Reference photos go straight to storage too. Uploaded before the
      // render is requested, so credits are only reserved once every input
      // is actually in place.
      clearCardErrors();
      actionHint.textContent = "Uploading reference photos…";
      const refs = {};
      for (let i = 0; i < refFiles.length; i++) {
        if (refFiles[i]) refs[String(i)] = await uploadImage(refFiles[i]);
      }

      actionHint.textContent = "Starting render…";
      const res = await fetch(API_BASE + "/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          detection_id: detectionId,
          mode: selectedMode,
          refs,
          preserve_classes_map: preserveObj,
        }),
      });
      if (!res.ok) throw await toError(res);
      const data = await res.json();

      // The reservation is already deducted from what is spendable, so show
      // it immediately rather than waiting for the render to settle.
      setCredits(data.available);
      rememberJob(data.job_id);
      pollStatus(data.job_id);
    } catch (err) {
      setProcessing(false);
      showActionError(err);
    }
  }

  // A render outlives the tab: its job id is kept in this browser for a day (and is in the link of "My images"), so a person who closed the page, or whose
  // GPU took a while to start, finds the picture again. Nothing here charges: /status settles the reservation, as it always did.
  const LAST_JOB_KEY = "nanopocket_facestudio_last_job";
  const JOB_ID_RE = /^[A-Za-z0-9-]{8,80}$/;
  function rememberJob(jobId) {
    try { localStorage.setItem(LAST_JOB_KEY, JSON.stringify({ job: jobId, at: Date.now() })); } catch (e) {}
  }
  function forgetJob() {
    try { localStorage.removeItem(LAST_JOB_KEY); } catch (e) {}
  }
  function jobToRecover() {
    try {
      const j = new URLSearchParams(location.search).get("job");
      if (j && JOB_ID_RE.test(j)) return j;
    } catch (e) {}
    try {
      const rec = JSON.parse(localStorage.getItem(LAST_JOB_KEY) || "null");
      if (rec && JOB_ID_RE.test(rec.job) && Date.now() - rec.at < 24 * 3600 * 1000) return rec.job;
    } catch (e) {}
    return null;
  }
  async function recoverJob(jobId) {
    if (!jobId || polling || jobId === currentJobId) return;
    const box = document.createElement("section");
    box.id = "recovered";
    box.style.cssText = "max-width:760px;margin:14px auto;padding:12px 14px;border:1px solid rgba(127,127,127,.4);border-radius:12px;background:rgba(127,127,127,.1);font-size:14px;line-height:1.5";
    const host = document.querySelector("main") || document.body;
    host.insertBefore(box, host.firstChild);
    const close = '<button type="button" id="recoveredClose" aria-label="Close" style="float:right;background:none;border:0;color:inherit;font-size:20px;line-height:1;cursor:pointer">&times;</button>';
    const show = (html) => {
      box.innerHTML = close + html;
      const b = document.getElementById("recoveredClose");
      if (b) b.onclick = () => { forgetJob(); box.remove(); };
    };
    show("<b>Your earlier picture</b><br>Looking for it…");
    for (let i = 0; i < 500; i++) {                         // about 25 minutes: a GPU may need that long to start when the queue is long
      if (polling) { box.remove(); return; }                // this page started a render of its own: it shows that one
      let res = null;
      try { res = await fetch(API_BASE + "/status/" + jobId); } catch (e) { res = null; }
      if (res && (res.status === 401 || res.status === 404)) { box.remove(); return; }    // not signed in, or not this account's: say nothing
      let data = null;
      try { data = res && res.ok ? await res.json() : null; } catch (e) { data = null; }
      if (data && typeof data.available === "number") setCredits(data.available);
      if (data && data.status === "done") {
        const url = API_BASE + "/result/" + jobId;
        show('<b>Your earlier picture</b><br><img src="' + url + '" alt="Your earlier render" style="max-width:100%;max-height:420px;border-radius:8px;margin:8px 0;display:block">' +
             '<a href="' + url + '" download="nanopocket-face-studio.png" style="font-weight:600">Download</a> &nbsp;&middot;&nbsp; <a href="/my-images">My images</a>' +
             (data.watermarked === true ? '<br><small>This image has the NanoPocket.ai watermark. Top up credits once to remove it.</small>' :
              data.free_output === true ? '<br><small>Free result: up to 1536 px with a small nanopocket.ai mark. Top up once for full resolution.</small>' : ""));
        return;
      }
      if (data && data.status === "error") {
        show("<b>Your earlier picture</b><br>It could not be made" + (data.error_code ? "" : ": " + String(data.error || "generation failed").replace(/[<>&]/g, "")) + ". You were not charged.");
        return;
      }
      show("<b>Your earlier picture</b><br>Still being made" + (data && data.state === "starting" ? ": a GPU is starting up for it" : "") + ". You can leave this page: it will be under <a href=\"/my-images\">My images</a>.");
      await new Promise((r) => setTimeout(r, 3000));
    }
  }

  function pollStatus(jobId) {
    let lost = 0;
    let waitingSince = 0;
    polling = setInterval(async () => {
      try {
        const res = await fetch(API_BASE + `/status/${jobId}`);
        if (!res.ok && res.status !== 502) {
          // 502 is a blip reaching the gateway: the job is still running. Any
          // other failure here is ours (sign-in, ownership) and will not clear.
          if (res.status === 401 || res.status === 404) throw await toError(res);
        }
        const data = await res.json();
        if (!res.ok) throw new Error("status unavailable");
        lost = 0;

        const pct = Math.max(0, Math.min(1, data.progress_pct || 0)) * 100;
        progressBar.style.width = pct.toFixed(1) + "%";
        progressElapsed.textContent = `${(data.elapsed_seconds || 0).toFixed(0)}s`;
        if (progressLeave) progressLeave.hidden = !((data.elapsed_seconds || 0) >= LEAVE_NOTE_AFTER_S);

        // This route is where the reservation settles, so its reply carries
        // the balance that resulted.
        setCredits(data.available);

        if (data.status === "done") {
          clearInterval(polling);
          polling = null;
          showResult(jobId, data.elapsed_seconds || 0, data.watermarked === true, data.free_output === true);
          setProcessing(false);
        } else if (data.status === "error") {
          clearInterval(polling);
          polling = null;
          setProcessing(false);
          if (data.error_code) {
            showFailure(data, { retry: () => btnGenerate.click(), notCharged: true });
          } else {
            actionHint.textContent =
              "Error: " + (data.error || "Generation failed") + " — you were not charged.";
          }
        } else if (data.state === "starting") {
          if (!waitingSince) waitingSince = Date.now();
          const waited = (Date.now() - waitingSince) / 1000;
          actionHint.textContent =
            waited < 5
              ? "Rendering…"
              : waited < 60
                ? "Starting up a GPU for you. This usually takes under a minute."
                : "Still starting up. The first run after a quiet period can take a few minutes. You can keep this tab open.";
        } else if (data.state === "processing") {
          actionHint.textContent = "Swapping faces…";
        }
      } catch (e) {
        if (e && (e.needsSignIn || e.info)) {
          clearInterval(polling);
          polling = null;
          setProcessing(false);
          showActionError(e);
          return;
        }
        // A failed poll is not a failed render. Keep polling, and say so after
        // five in a row rather than showing an error.
        lost += 1;
        if (lost >= 5) actionHint.textContent = "We lost the connection. Checking again…";
      }
    }, 700);
  }

  const HEAD_HANDOFF_URL = "/headswap-pro/index.html?model=v2&from=fs";
  /** The body photo and the one reference of a one-person swap, kept for HeadSwap Pro to open with. True when there was exactly one. */
  function handOffPhotos() {
    const refs = refFiles.filter(Boolean);
    if (!bodyFile || refs.length !== 1 || !window.npHandoff) return false;
    window.npHandoff.put("headswap", { photo: bodyFile, head: refs[0] });
    return true;
  }

  function showResult(jobId, elapsed, watermarked, freeResult) {
    // No cache-busting query: a job id is unique to one render, and the route sends
    // "private, max-age=86400", so re-reading the image (reload, pan, compare) reuses
    // the copy the browser already has instead of fetching ~20 MB again.
    const url = API_BASE + `/result/${jobId}`;
    currentJobId = jobId;
    resultTime.textContent = `${elapsed.toFixed(1)}s`;
    // The worker says so when it put the NanoPocket.ai mark on this render.
    if (resultWatermark) resultWatermark.hidden = !watermarked;
    // A free render: at most 1536 px with a small nanopocket.ai mark (finished by the gateway).
    if (resultFree) resultFree.hidden = !freeResult;
    // Today's free swap may just have been used: read the balance again.
    refreshCredits();
    // Point at video while the balance still covers a Fast clip (at least 25 credits since 10/26).
    const videoNudge = document.getElementById("video-nudge");
    if (videoNudge) {
      const ok = typeof creditsAvailable === "number" && creditsAvailable >= 25;
      videoNudge.hidden = !ok;
      if (ok) document.getElementById("video-nudge-credits").textContent =
        `You have ${creditsAvailable.toLocaleString("en-US")} credits, enough for a short clip in Fast mode. `;
    }
    // One person swapped: HeadSwap Pro can take the same two photos, so its links open with them in place (public/np-handoff.js).
    const one = handOffPhotos();
    const headNudge = document.getElementById("head-nudge");
    if (headNudge) headNudge.hidden = true;
    if (window.npNextTools) window.npNextTools(document.getElementById("next-tools"), "face", ["video"], one ? { head: HEAD_HANDOFF_URL } : null);
    if (window.npResultFeedback) {
      window.npResultFeedback(document.getElementById("result-rating"), {
        service: "facestudio",
        job: jobId,
        kind: "photo",
        watermark: watermarked === true,
        detail: { seconds: Math.round(elapsed || 0) },
        // The vendor still gets its like / dislike, as from the old bar.
        onRate: (r) => sendFeedback(r === "good" ? "up" : "down"),
        // "Not good" on a one-person result: offer the whole head, with these photos (shown only then; "Good" hides it again).
        onChange: (r) => {
          if (!headNudge || !one) return;
          headNudge.hidden = r !== "bad";                       // (right under the rating, where the reasons open)
        },
      });
    }
    resultSection.hidden = false;
    progressBar.style.width = "100%";
    resetFeedback();
    compareView.load(bodyObjectUrl, url).catch((err) => {
      console.warn("compare load failed:", err);
    });
    resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
    actionHint.textContent = watermarked
      ? "Done! This image has the NanoPocket.ai watermark. Top up credits once to remove it."
      : freeResult
        ? "Done! Free result: up to 1536 px with a small nanopocket.ai mark. Top up once for full resolution."
        : "Done!";
  }

  // ────────────────────────────────────────────────────────────────────────
  // Canvas-based before / after compare viewer with synced zoom-and-pan and
  // a brush tool that lets the user "bring back" pixels from the original.
  // All work is done client-side on offscreen-style canvases at the result's
  // native resolution; the visible <canvas> elements are CSS-transformed to
  // implement zoom + pan without re-rasterising.
  // ────────────────────────────────────────────────────────────────────────
  const compareView = (() => {
    let resultImg = null;
    let bodyImg = null;
    let W = 0, H = 0;                       // result resolution
    let bodyCv, maskCv, maskCvAfter, afterCv; // in-DOM canvases (= working canvases)
    let resultBackup = null;                // ImageData snapshot of pristine result
    let paneBefore, paneAfter;
    let contentBefore, contentAfter;
    let brushCursor;

    let baseScale = 1;                      // fit-to-pane scale
    let zoom = 1.0;                         // user zoom multiplier
    let panX = 0, panY = 0;

    let brushOn = false;
    let brushSize = 40;                     // CSS px

    let drag = null;                        // "pan" | "paint" | null
    let lastClientX = 0, lastClientY = 0;
    let lastImgX = 0, lastImgY = 0;

    const elZoom = document.getElementById("cmp-zoom");
    const elZoomVal = document.getElementById("cmp-zoom-val");
    const elBrushToggle = document.getElementById("cmp-brush-toggle");
    const elBrushSize = document.getElementById("cmp-brush-size");
    const elBrushSizeVal = document.getElementById("cmp-brush-size-val");
    const elFit = document.getElementById("cmp-fit");
    const elClear = document.getElementById("cmp-clear");
    const elApply = document.getElementById("cmp-apply");
    const elReset = document.getElementById("cmp-reset");

    function loadImage(url) {
      return new Promise((res, rej) => {
        const im = new Image();
        im.onload = () => res(im);
        im.onerror = (e) => rej(e);
        im.src = url;
      });
    }

    function load(bodyUrl, resultUrl) {
      if (!bodyUrl || !resultUrl) {
        return Promise.reject(new Error("missing body or result url"));
      }
      return Promise.all([loadImage(bodyUrl), loadImage(resultUrl)]).then(
        ([b, r]) => {
          bodyImg = b;
          resultImg = r;
          setup();
        },
      );
    }

    function setup() {
      W = resultImg.naturalWidth;
      H = resultImg.naturalHeight;

      bodyCv = document.getElementById("cmp-body-canvas");
      maskCv = document.getElementById("cmp-mask-canvas");
      maskCvAfter = document.getElementById("cmp-mask-canvas-after");
      afterCv = document.getElementById("cmp-after-canvas");
      paneBefore = document.getElementById("cmp-pane-before");
      paneAfter = document.getElementById("cmp-pane-after");
      contentBefore = document.getElementById("cmp-content-before");
      contentAfter = document.getElementById("cmp-content-after");
      brushCursor = document.getElementById("cmp-brush-cursor");

      [bodyCv, maskCv, maskCvAfter, afterCv].forEach((c) => {
        c.width = W;
        c.height = H;
        c.style.width = W + "px";
        c.style.height = H + "px";
      });

      // Body: scaled to result resolution.
      bodyCv.getContext("2d").drawImage(bodyImg, 0, 0, W, H);
      // After: pristine result.
      const actx = afterCv.getContext("2d");
      actx.clearRect(0, 0, W, H);
      actx.drawImage(resultImg, 0, 0, W, H);
      resultBackup = actx.getImageData(0, 0, W, H);
      // Mask: empty (both copies).
      maskCv.getContext("2d").clearRect(0, 0, W, H);
      maskCvAfter.getContext("2d").clearRect(0, 0, W, H);

      // Pane aspect ratio mirrors the image so both panes are equal-size.
      const aspect = `${W} / ${H}`;
      paneBefore.style.aspectRatio = aspect;
      paneAfter.style.aspectRatio = aspect;

      // Compute fit-scale and centre after layout settles.
      requestAnimationFrame(() => {
        fitToView();
      });

      // First-time wiring (idempotent — guard with a flag on the module).
      if (!_wired) {
        wireControls();
        wireInteractions();
        wireResize();
        _wired = true;
      }
      syncBrushButton();
      updateZoomUI();
      updateBrushUI();
    }

    let _wired = false;

    function fitToView() {
      const pw = paneBefore.clientWidth;
      const ph = paneBefore.clientHeight;
      if (!pw || !ph) return;
      baseScale = Math.min(pw / W, ph / H);
      zoom = 1.0;
      panX = (pw - W * baseScale) / 2;
      panY = (ph - H * baseScale) / 2;
      applyTransforms();
      updateZoomUI();
    }

    function applyTransforms() {
      const s = baseScale * zoom;
      const t = `translate(${panX}px, ${panY}px) scale(${s})`;
      contentBefore.style.transform = t;
      contentAfter.style.transform = t;
    }

    function updateZoomUI() {
      const pct = Math.round(zoom * 100);
      elZoom.value = String(Math.min(500, Math.max(50, pct)));
      elZoomVal.textContent = `${pct}%`;
    }

    function updateBrushUI() {
      elBrushSizeVal.textContent = `${brushSize} px`;
      brushCursor.style.width = brushSize + "px";
      brushCursor.style.height = brushSize + "px";
    }

    function syncBrushButton() {
      elBrushToggle.classList.toggle("cmp-btn-active", brushOn);
      const lab = document.getElementById("cmp-brush-toggle-label");
      if (lab) lab.textContent = brushOn ? "Brush: on" : "Brush: off";
      paneBefore.classList.toggle("cmp-brushing", brushOn);
      brushCursor.hidden = !brushOn;
    }

    function setZoom(newZoom, anchorX, anchorY) {
      newZoom = Math.max(0.5, Math.min(5.0, newZoom));
      const pw = paneBefore.clientWidth;
      const ph = paneBefore.clientHeight;
      const ax = anchorX == null ? pw / 2 : anchorX;
      const ay = anchorY == null ? ph / 2 : anchorY;
      const oldS = baseScale * zoom;
      const newS = baseScale * newZoom;
      panX = ax - (ax - panX) * (newS / oldS);
      panY = ay - (ay - panY) * (newS / oldS);
      zoom = newZoom;
      applyTransforms();
      updateZoomUI();
    }

    function clientToImage(clientX, clientY, pane) {
      const rect = pane.getBoundingClientRect();
      const px = clientX - rect.left;
      const py = clientY - rect.top;
      const s = baseScale * zoom;
      return [(px - panX) / s, (py - panY) / s];
    }

    function paintSegment(x0, y0, x1, y1) {
      const r = brushSize / (baseScale * zoom) / 2; // brush radius in image px
      for (const cv of [maskCv, maskCvAfter]) {
        const ctx = cv.getContext("2d");
        ctx.fillStyle = "rgba(80, 200, 255, 1)";
        ctx.strokeStyle = "rgba(80, 200, 255, 1)";
        ctx.lineWidth = r * 2;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x1, y1, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function clearMask() {
      maskCv.getContext("2d").clearRect(0, 0, W, H);
      maskCvAfter.getContext("2d").clearRect(0, 0, W, H);
    }

    function applyMask() {
      // 1. Build a FEATHERED copy of the painted mask so the brought-back
      //    region blends smoothly into the existing after composite,
      //    instead of pasting a hard-edged body patch on top.
      //    Feather radius scales with the brush size (a bigger brush implies
      //    the user wants a softer, wider transition).
      const featherPx = Math.max(8, Math.round(brushSize * 0.4));
      const feathered = document.createElement("canvas");
      feathered.width = W;
      feathered.height = H;
      const fctx = feathered.getContext("2d");
      fctx.filter = `blur(${featherPx}px)`;
      fctx.drawImage(maskCv, 0, 0);
      fctx.filter = "none";

      // 2. body * feathered_alpha -> tmp.
      const tmp = document.createElement("canvas");
      tmp.width = W;
      tmp.height = H;
      const tctx = tmp.getContext("2d");
      tctx.drawImage(bodyCv, 0, 0);
      tctx.globalCompositeOperation = "destination-in";
      tctx.drawImage(feathered, 0, 0);

      // 3. Composite over after canvas (source-over respects tmp's alpha,
      //    giving a soft cross-fade between the brought-back body region
      //    and the existing after pixels).
      const actx = afterCv.getContext("2d");
      actx.globalCompositeOperation = "source-over";
      actx.drawImage(tmp, 0, 0);
      clearMask();
    }

    function resetAfter() {
      const actx = afterCv.getContext("2d");
      actx.putImageData(resultBackup, 0, 0);
      clearMask();
    }

    function wireControls() {
      elZoom.addEventListener("input", () => {
        const z = parseInt(elZoom.value, 10) / 100;
        setZoom(z, null, null);
      });
      elFit.addEventListener("click", fitToView);
      elBrushToggle.addEventListener("click", () => {
        brushOn = !brushOn;
        syncBrushButton();
      });
      elBrushSize.addEventListener("input", () => {
        brushSize = parseInt(elBrushSize.value, 10);
        updateBrushUI();
      });
      elClear.addEventListener("click", clearMask);
      elApply.addEventListener("click", applyMask);
      elReset.addEventListener("click", resetAfter);
    }

    function wireInteractions() {
      let activePane = null; // pane being painted on; cursor is anchored here
      const onDown = (e, pane) => {
        e.preventDefault();
        if (brushOn) {
          const [ix, iy] = clientToImage(e.clientX, e.clientY, pane);
          drag = "paint";
          activePane = pane;
          lastImgX = ix;
          lastImgY = iy;
          paintSegment(ix, iy, ix, iy);
        } else {
          drag = "pan";
          lastClientX = e.clientX;
          lastClientY = e.clientY;
          pane.classList.add("cmp-grabbing");
        }
      };
      const onMove = (e) => {
        if (drag === "pan") {
          const dx = e.clientX - lastClientX;
          const dy = e.clientY - lastClientY;
          panX += dx;
          panY += dy;
          lastClientX = e.clientX;
          lastClientY = e.clientY;
          applyTransforms();
        } else if (drag === "paint" && activePane) {
          const [ix, iy] = clientToImage(e.clientX, e.clientY, activePane);
          paintSegment(lastImgX, lastImgY, ix, iy);
          lastImgX = ix;
          lastImgY = iy;
        }
        if (brushOn) {
          // Anchor cursor to whichever pane the mouse is over; brushCursor is
          // a child of paneBefore so we always position it relative to its
          // own rect, but move it (visually) to the pane currently hovered.
          const overPane = elementUnderPane(e.clientX, e.clientY);
          if (overPane) {
            const rect = overPane.getBoundingClientRect();
            // Re-parent brushCursor on the fly so it sits inside the hovered pane.
            if (brushCursor.parentNode !== overPane) {
              overPane.appendChild(brushCursor);
            }
            brushCursor.hidden = false;
            brushCursor.style.left = e.clientX - rect.left + "px";
            brushCursor.style.top = e.clientY - rect.top + "px";
          } else {
            brushCursor.hidden = true;
          }
        }
      };
      const onUp = () => {
        drag = null;
        activePane = null;
        paneBefore.classList.remove("cmp-grabbing");
        paneAfter.classList.remove("cmp-grabbing");
      };
      const onWheel = (e, pane) => {
        e.preventDefault();
        const rect = pane.getBoundingClientRect();
        const ax = e.clientX - rect.left;
        const ay = e.clientY - rect.top;
        const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
        setZoom(zoom * factor, ax, ay);
      };

      function elementUnderPane(cx, cy) {
        const inPane = (p) => {
          const r = p.getBoundingClientRect();
          return cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom;
        };
        if (inPane(paneBefore)) return paneBefore;
        if (inPane(paneAfter)) return paneAfter;
        return null;
      }

      paneBefore.addEventListener("pointerdown", (e) => onDown(e, paneBefore));
      paneAfter.addEventListener("pointerdown", (e) => onDown(e, paneAfter));
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
      paneBefore.addEventListener("wheel", (e) => onWheel(e, paneBefore), { passive: false });
      paneAfter.addEventListener("wheel", (e) => onWheel(e, paneAfter), { passive: false });
      [paneBefore, paneAfter].forEach((p) => {
        p.classList.add("cmp-pane-clip");
        p.addEventListener("pointerleave", () => {
          if (drag !== "paint") brushCursor.hidden = true;
        });
      });
    }

    function wireResize() {
      window.addEventListener("resize", () => {
        if (!W) return;
        const oldFitW = baseScale;
        const pw = paneBefore.clientWidth;
        const ph = paneBefore.clientHeight;
        const newFitW = Math.min(pw / W, ph / H);
        if (Math.abs(newFitW - oldFitW) < 1e-6) return;
        // Keep the same screen-centre point in image coords.
        baseScale = newFitW;
        applyTransforms();
      });
    }

    function getAfterDataUrl() {
      return afterCv ? afterCv.toDataURL("image/png") : null;
    }

    return { load, getAfterDataUrl };
  })();

  // "Fix a detail": the result as shown (with any brought-back regions) opens in SpotEdit as its photo (public/np-handoff.js).
  const SPOTEDIT_HANDOFF_URL = "/image-edit?from=fs#edit-photo/custom";    // SpotEdit 2.0
  const btnFixDetail = document.getElementById("btn-fix-detail");
  if (btnFixDetail) {
    btnFixDetail.addEventListener("click", async () => {
      if (!currentJobId || !window.npHandoff) return;
      btnFixDetail.disabled = true;
      const w = window.open("", "_blank");   // opened on the click itself, so it is not blocked while the image is read
      try {
        const dataUrl = compareView.getAfterDataUrl();
        const res = await fetch(dataUrl || API_BASE + `/result/${currentJobId}`);
        if (!res.ok) throw new Error("result " + res.status);
        const blob = await res.blob();
        const type = ["image/jpeg", "image/png", "image/webp"].includes(blob.type) ? blob.type : "image/png";
        await window.npHandoff.put("spotedit", { photo: new File([blob], "nanopocket-face-swap." + type.split("/")[1], { type }) });
        if (window.gtag) window.gtag("event", "spotedit_nudge_click", { from: "face_studio" });
        if (w) w.location.href = SPOTEDIT_HANDOFF_URL; else location.href = SPOTEDIT_HANDOFF_URL;
      } catch (e) {
        if (w) w.close();
        console.warn("fix a detail", e);
        alert("We could not open this result in SpotEdit. Download it and upload it there.");
      } finally {
        btnFixDetail.disabled = false;
      }
    });
  }

  // Wire download to export the current after composite (post-bring-back).
  if (btnDownload) {
    btnDownload.addEventListener("click", (e) => {
      const url = compareView.getAfterDataUrl();
      if (url) btnDownload.href = url;
    });
  }

  function setProcessing(on) {
    const btnText = btnGenerate.querySelector(".btn-text");
    const btnLoader = btnGenerate.querySelector(".btn-loader");
    if (on) {
      btnGenerate.classList.add("processing");
      btnText.hidden = true;
      btnLoader.hidden = false;
      btnGenerate.disabled = true;
    } else {
      btnGenerate.classList.remove("processing");
      btnText.hidden = false;
      btnLoader.hidden = true;
      updateGenButton();
    }
  }

  // ── Feedback (thumbs up / down) ──
  function resetFeedback() {
    feedbackSent = false;
    feedbackUp.classList.remove("selected");
    feedbackDown.classList.remove("selected");
    feedbackUp.disabled = false;
    feedbackDown.disabled = false;
    feedbackThanks.hidden = true;
  }

  async function sendFeedback(rating) {
    if (feedbackSent || !currentJobId) return;
    feedbackSent = true;

    if (rating === "up") {
      feedbackUp.classList.add("selected");
    } else {
      feedbackDown.classList.add("selected");
    }
    feedbackUp.disabled = true;
    feedbackDown.disabled = true;

    try {
      const res = await fetch(API_BASE + "/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ job_id: currentJobId, rating }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      feedbackThanks.hidden = false;
    } catch (e) {
      // allow retry on transient failure
      feedbackSent = false;
      feedbackUp.disabled = false;
      feedbackDown.disabled = false;
      feedbackUp.classList.remove("selected");
      feedbackDown.classList.remove("selected");
      console.warn("feedback failed", e);
    }
  }

  feedbackUp.addEventListener("click", () => sendFeedback("up"));
  feedbackDown.addEventListener("click", () => sendFeedback("down"));

  // ── Inline virtual face library (3x3 grid) ──
  function renderVFaceGrid() {
    if (!faceTemplates.length) {
      vfaceGrid.innerHTML = '<p class="vface-empty">No virtual faces available.</p>';
      return;
    }
    // No loading="lazy" — we want all 9 thumbnails visible immediately.
    vfaceGrid.innerHTML = faceTemplates
      .map(
        (t) => `
          <button type="button" class="vface-cell" data-id="${t.id}" title="${t.name}">
            <img src="${t.url}" alt="${t.name}">
          </button>
        `,
      )
      .join("");

    vfaceGrid.querySelectorAll(".vface-cell").forEach((btn) => {
      btn.addEventListener("click", () => useTemplate(btn.dataset.id, btn));
    });
  }

  async function useTemplate(id, btn) {
    const tpl = faceTemplates.find((t) => t.id === id);
    if (!tpl) return;

    // Pick target slot: first detected face whose ref is empty; if all are
    // filled, replace face 0 (so re-clicking templates lets the user iterate).
    let target = null;
    for (const f of detectedFaces) {
      if (!refFiles[f.index]) { target = f.index; break; }
    }
    if (target == null && detectedFaces.length) target = detectedFaces[0].index;
    if (target == null) {
      vfaceHint.textContent = "Upload a body photo first to detect faces.";
      return;
    }

    if (btn) btn.classList.add("loading");
    try {
      const res = await fetch(tpl.url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      const file = new File([blob], tpl.name, {
        type: blob.type || "image/png",
      });
      file.npSavedFace = "virtual"; // a virtual face is always here: nothing to save
      setRef(target, file);
      vfaceHint.textContent = `Used as reference for Face ${target + 1}.`;
    } catch (e) {
      console.warn("Failed to load template", e);
      vfaceHint.textContent = "Couldn't load that virtual face — try another.";
    } finally {
      if (btn) btn.classList.remove("loading");
    }
  }

  // ── My faces (public/my-faces.js): a saved face fills the next empty face card, like a virtual face ──
  function useSavedFace(file) {
    let target = null;
    for (const f of detectedFaces) {
      if (!refFiles[f.index]) { target = f.index; break; }
    }
    if (target == null && detectedFaces.length) target = detectedFaces[0].index;
    if (target == null) return "Upload a body photo first to detect faces.";
    setRef(target, file);
    return `Used as reference for Face ${target + 1}.`;
  }
  const myFacesSlot = document.getElementById("my-faces-slot");
  if (window.npMyFaces && myFacesSlot) {
    window.npMyFaces.panel(myFacesSlot, { source: "facestudio", onPick: useSavedFace });
  }

  // initial state
  updateGenButton();
  recoverJob(jobToRecover()).catch((e) => console.warn("recover failed:", e));
})();
