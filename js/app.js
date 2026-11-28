/*
 * app.js
 * State, rendering, and navigation for the conference edition.
 *
 * Flow (DESIGN.md, section 4):
 *   welcome -> role -> goal 1 -> outcome 1 -> ... -> goal 5 -> outcome 5
 *           -> bonus (lens question) -> bonusOutcome -> profile
 *
 * How it works
 *   - One plain `state` object holds everything. Each screen is a function that
 *     returns an HTML string from `state` and PRG.content; `render()` swaps it in.
 *   - All visible words live in js/content.js. Change content there, not here.
 *   - The artwork is one painting (assets/valley.webp). Each screen frames a
 *     different part of it; the frames are defined in ART below.
 *   - The four measures sit on a frosted glass panel laid over the painting.
 *   - Progress is saved to localStorage after every step, inside try/catch, so the
 *     game still works in private windows where storage is blocked.
 *   - Nothing is sent anywhere. There is no analytics and no network call.
 */
(function () {
  "use strict";

  const C = window.PRG.content;
  const STORE_KEY = "prg-conference-v1";
  const SHARE_URL = "https://kmashraful.github.io/participatoryresearchgame/";
  const STAT_KEYS = C.stats.map((s) => s.key);
  const SCREENS = ["welcome", "role", "goal", "outcome", "bonus", "bonusOutcome", "profile"];
  const SAVED_SCREENS = ["goal", "outcome", "bonus", "bonusOutcome", "profile"];
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Artwork framing ----------
   * The painting is 1608 x 818 px. Each frame names a focal point (fx, fy as a
   * fraction of the painting) and a zoom relative to "cover". The focal point is
   * centered and then clamped so the frame never runs past the painting's edge.
   */
  const IMG = { src: "assets/valley.webp", aspect: 1608 / 818 };
  const ART = {
    welcome: { fx: 0.5, fy: 0.5, zoom: 1 },        // the whole valley
    village: { fx: 0.24, fy: 0.64, zoom: 1.55 },   // Goal 1: the community
    hills: { fx: 0.46, fy: 0.36, zoom: 1.35 },     // Goal 2: misty hills, the big picture
    river: { fx: 0.56, fy: 0.76, zoom: 1.6 },      // Goal 3: the water itself
    factory: { fx: 0.72, fy: 0.44, zoom: 1.9 },    // Goal 4: the source of the problem
    wide: { fx: 0.5, fy: 0.5, zoom: 1.05 },        // Goal 5: looking back over everything
    forest: { fx: 0.84, fy: 0.62, zoom: 1.6 },     // Bonus: the far bank
    profile: { fx: 0.5, fy: 0.42, zoom: 1 }        // Ending
  };

  function art(frame, aspect, inner, extraClass) {
    const a = ART[frame] || ART.welcome;
    const z = Math.max(1, IMG.aspect / aspect) * a.zoom;   // image width, in container widths
    const h = (z * aspect) / IMG.aspect;                     // image height, in container heights
    const left = Math.min(0, Math.max(1 - z, 0.5 - a.fx * z));
    const top = Math.min(0, Math.max(1 - h, 0.5 - a.fy * h));
    const pct = (n) => (n * 100).toFixed(2) + "%";
    return `<div class="art${extraClass ? " " + extraClass : ""}" style="aspect-ratio:${aspect.toFixed(3)}">` +
      `<img class="art-img" src="${IMG.src}" alt="" decoding="async" style="width:${pct(z)};left:${pct(left)};top:${pct(top)}">` +
      `${inner || ""}</div>`;
  }

  /* ---------- Icons (Lucide-style, 24px grid, 2px stroke) ---------- */
  const ICONS = {
    check: '<path d="M20 6 9 17l-5-5"/>',
    up: '<path d="M12 19V5"/><path d="m5 12 7-7 7 7"/>',
    down: '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
    chevron: '<path d="m9 18 6-6-6-6"/>',
    back: '<path d="m15 18-6-6 6-6"/>',
    warn: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    critical: '<circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    share: '<path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><path d="m16 6-4-4-4 4"/><path d="M12 2v13"/>',
    again: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
    map: '<path d="M14.1 4.1 9.9 2.1a2 2 0 0 0-1.8 0L3.6 4.3A1 1 0 0 0 3 5.2v14.2a1 1 0 0 0 1.4.9l3.7-1.9a2 2 0 0 1 1.8 0l4.2 2.1a2 2 0 0 0 1.8 0l4.5-2.2a1 1 0 0 0 .6-.9V4.6a1 1 0 0 0-1.4-.9l-3.7 1.9a2 2 0 0 1-1.8 0z"/><path d="M15 5.8v15"/><path d="M9 3.2v15"/>',
    pine: '<path d="m17 14 3 3.3a1 1 0 0 1-.7 1.7H4.7a1 1 0 0 1-.7-1.7L7 14h-.3a1 1 0 0 1-.7-1.7L9 9h-.2A1 1 0 0 1 8 7.3L12 3l4 4.3a1 1 0 0 1-.8 1.7H15l3 3.3a1 1 0 0 1-.7 1.7H17Z"/><path d="M12 22v-3"/>',
    wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>'
  };

  function icon(name) {
    return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[name] || ""}</svg>`;
  }

  /** Escape text before it goes into HTML. Content is static today; this keeps it safe if that changes. */
  function esc(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  const clamp = (v) => Math.max(0, Math.min(100, v));
  const letter = (i) => "ABC".charAt(i);
  const roleByKey = (key) => C.roles.find((r) => r.key === key);
  const statLabel = (key) => C.stats.find((s) => s.key === key).label;
  const bonusQuestion = (roleKey) => C.bonus.questions[roleKey];

  /** The weakest measure. Ties go to the first measure in content order. */
  function weakest(stats) {
    return STAT_KEYS.reduce((low, k) => (stats[k] < stats[low] ? k : low), STAT_KEYS[0]);
  }

  /* ---------- State ---------- */
  function freshState() {
    const stats = {};
    STAT_KEYS.forEach((k) => (stats[k] = C.start));
    return { v: 2, screen: "welcome", role: null, goal: 0, stats, history: [], bonus: null, pending: null };
  }

  let state = freshState();
  let saved = loadSaved();
  let firstRender = true;

  /** Read a saved game and check its shape. Anything unexpected is discarded. */
  function loadSaved() {
    let data = null;
    try {
      data = JSON.parse(window.localStorage.getItem(STORE_KEY));
    } catch (e) {
      return null;
    }
    if (!data || data.v !== 2 || !roleByKey(data.role)) return null;
    if (!Array.isArray(data.history) || data.history.length > C.goals.length) return null;
    if (typeof data.goal !== "number" || data.goal < 0 || data.goal >= C.goals.length) return null;
    if (!SAVED_SCREENS.includes(data.screen)) return null;
    if (!data.stats || !STAT_KEYS.every((k) => typeof data.stats[k] === "number")) return null;
    if (["bonusOutcome", "profile"].includes(data.screen) && !data.bonus) return null;
    data.pending = null;
    return data;
  }

  function save() {
    try {
      if (SAVED_SCREENS.includes(state.screen)) {
        window.localStorage.setItem(STORE_KEY, JSON.stringify(state));
      }
    } catch (e) {
      /* Storage blocked or full: the game continues without saving. */
    }
  }

  function clearSaved() {
    saved = null;
    try {
      window.localStorage.removeItem(STORE_KEY);
    } catch (e) {
      /* ignore */
    }
  }

  function profileFor(stats) {
    return C.profiles.find((p) => p.rule(stats));
  }

  function scoreFor(stats) {
    return Math.round(STAT_KEYS.reduce((sum, k) => sum + stats[k], 0) / STAT_KEYS.length);
  }

  /* ---------- Shared pieces ---------- */
  function progress(goalIndex, label) {
    const steps = C.goals.map((_, i) => {
      const cls = i < goalIndex ? "is-done" : i === goalIndex ? "is-current" : "";
      return `<li class="progress-step ${cls}"></li>`;
    }).join("");
    return `<div class="progress"><ol class="progress-track" aria-hidden="true">${steps}</ol>` +
      `<p class="progress-label">${label || `Goal ${goalIndex + 1} of ${C.goals.length}`}</p></div>`;
  }

  /**
   * The four measures, drawn on a glass panel over the painting.
   * opts.from: earlier values; fills animate from them and each meter shows its change.
   * opts.mark: a measure key to flag as the weakest (bonus round).
   * Bars are hidden from screen readers; the printed label and value carry the data.
   */
  function glassMeters(to, opts) {
    const o = opts || {};
    const items = C.stats.map((s) => {
      const start = o.from ? o.from[s.key] : to[s.key];
      let delta = "";
      if (o.from) {
        const d = to[s.key] - o.from[s.key];
        if (d > 0) delta = `<span class="delta delta--up">${icon("up")}<span>+${d}</span></span>`;
        else if (d < 0) delta = `<span class="delta delta--down">${icon("down")}<span>−${Math.abs(d)}</span></span>`;
        else delta = `<span class="delta delta--none">No change</span>`;
      }
      const marked = o.mark === s.key;
      const tag = marked ? `<span class="weak-tag">${icon("target")}Weakest</span>` : "";
      return `<li class="meter${marked ? " is-weakest" : ""}">` +
        `<span class="meter-head"><span class="meter-label">${esc(s.label)}</span><span class="meter-value">${to[s.key]}</span></span>` +
        `<span class="meter-bar" aria-hidden="true">` +
        `<span class="meter-fill" style="transform:scaleX(${start / 100})" data-to="${to[s.key] / 100}"></span></span>` +
        `${delta}${tag}</li>`;
    }).join("");
    return `<div class="glass"><ul class="meters" aria-label="${o.label || "Your measures"}">${items}</ul></div>`;
  }

  function disclosure(title, body) {
    return `<details><summary>${esc(title)}${icon("chevron")}</summary><div class="details-body">${body}</div></details>`;
  }

  function radioCards(name, choices, selected) {
    return choices.map((c, i) => `
        <label class="option${selected === c.id ? " is-selected" : ""}">
          <input type="radio" name="${name}" value="${esc(c.id)}" ${selected === c.id ? "checked" : ""}>
          <span class="option-body"><span class="option-letter">Choice ${letter(i)}</span><span class="option-text">${esc(c.text)}</span></span>
          <span class="option-mark">${icon("check")}</span>
        </label>`).join("");
  }

  /* ---------- Screens ---------- */
  const screens = {
    welcome() {
      const resume = saved;
      let banner = "";
      let primary = `<button class="btn btn-primary" type="button" data-action="begin">Choose your discipline</button>`;
      if (resume) {
        const role = roleByKey(resume.role);
        let where = `You reached Goal ${resume.goal + 1} of ${C.goals.length}, playing ${esc(role.name)}.`;
        let label = `Continue at Goal ${resume.goal + 1}`;
        if (resume.screen === "bonus" || resume.screen === "bonusOutcome") {
          where = `You reached the bonus round, playing ${esc(role.name)}.`;
          label = "Continue to the bonus round";
        } else if (resume.screen === "profile") {
          where = `You finished with a score of <strong>${scoreFor(resume.stats)}</strong>, playing ${esc(role.name)}.`;
          label = "See your score";
        }
        banner = `<div class="banner"><p>${where}</p>` +
          `<button class="btn-text" type="button" data-action="new">Start a new game instead</button></div>`;
        primary = `<button class="btn btn-primary" type="button" data-action="resume">${label}</button>`;
      }
      return `<div class="screen"><div class="screen-body">
        ${art("welcome", 1.5, "", "art--welcome")}
        <div class="stack-md">
          <h1 class="display display--accent heading-anchor" tabindex="-1">Participatory Research Simulator</h1>
          <p class="lede">Lead a community water-quality project through five decisions. Each choice shifts trust, impact, resources, and alignment.</p>
        </div>
        ${banner}
        ${disclosure("How it works", `
          <ol>
            <li>Pick a discipline. It sets the lens you read each situation through.</li>
            <li>Make five decisions, one for each goal of a participatory project.</li>
            <li>Watch four measures respond: Trust, Impact, Resources, and Alignment.</li>
            <li>Answer one bonus question from your discipline’s point of view. A strong answer lifts your weakest measure.</li>
            <li>See your overall score and your partnership profile.</li>
          </ol>`)}
      </div>
      <div class="actionbar">${primary}</div></div>`;
    },

    role() {
      const options = C.roles.map((r) => `
        <label class="option option--role${state.role === r.key ? " is-selected" : ""}">
          <input type="radio" name="role" value="${esc(r.key)}" ${state.role === r.key ? "checked" : ""}>
          <span class="option-icon">${icon(r.icon)}</span>
          <span class="option-body"><span class="option-title">${esc(r.name)}</span><span class="option-sub">${esc(r.lens)}</span></span>
          <span class="option-mark">${icon("check")}</span>
        </label>`).join("");
      const defs = C.stats.map((s) => `<div><dt>${esc(s.label)}</dt><dd>${esc(s.definition)}</dd></div>`).join("");
      return `<div class="screen"><div class="screen-body">
        <button class="btn-text" type="button" data-action="home">${icon("back")}Back</button>
        <div class="stack-sm">
          <p class="eyebrow">Before you begin</p>
          <h1 class="display display--sm heading-anchor" tabindex="-1">Choose your discipline</h1>
          <p class="muted">Your discipline sets the lens you read each situation through, and it decides your bonus question at the end.</p>
        </div>
        <fieldset class="options"><legend class="visually-hidden">Discipline</legend>${options}</fieldset>
        <section class="card stack-md" aria-labelledby="measures-h">
          <h2 id="measures-h" class="section-title">You start at ${C.start} on four measures</h2>
          <dl class="defs">${defs}</dl>
        </section>
      </div>
      <div class="actionbar"><button class="btn btn-primary" type="button" data-action="start" data-ready="Start Goal 1" ${state.role ? "" : "disabled"}>${state.role ? "Start Goal 1" : "Pick a discipline to start"}</button></div></div>`;
    },

    goal() {
      const g = C.goals[state.goal];
      const role = roleByKey(state.role);
      return `<div class="screen"><div class="screen-body">
        ${progress(state.goal)}
        ${art(g.scene, 4 / 3, glassMeters(state.stats))}
        <div class="stack-sm">
          <p class="eyebrow">Goal ${state.goal + 1} · ${esc(g.domain)}</p>
          <h1 class="scene-title heading-anchor" tabindex="-1">${esc(g.title)}</h1>
        </div>
        <div class="stack-md">
          <p class="muted">${esc(g.context)}</p>
          <p class="lede">${esc(g.situation)}</p>
        </div>
        <div class="card lens">
          <span class="option-icon">${icon(role.icon)}</span>
          <div><span class="lens-label">Your lens: ${esc(role.name)}</span><p>${esc(g.perspectives[role.key])}</p></div>
        </div>
        <fieldset class="options"><legend class="section-title options-legend">What do you do?</legend>${radioCards("choice", g.choices, state.pending)}</fieldset>
      </div>
      <div class="actionbar"><button class="btn btn-primary" type="button" data-action="commit" data-ready="Commit to this choice" ${state.pending ? "" : "disabled"}>${state.pending ? "Commit to this choice" : "Pick a choice to continue"}</button></div></div>`;
    },

    outcome() {
      const g = C.goals[state.goal];
      const h = state.history[state.history.length - 1];
      const choice = g.choices.find((c) => c.id === h.choiceId);
      const isLast = state.goal === C.goals.length - 1;

      const alerts = STAT_KEYS.filter((k) => h.after[k] <= C.lowThreshold && h.after[k] < h.before[k]).map((k) => {
        const critical = h.after[k] <= 10;
        const msg = ALERTS[k][critical ? 1 : 0];
        return `<div class="alert alert--${critical ? "critical" : "warn"}" role="note">${icon(critical ? "critical" : "warn")}<p><span class="visually-hidden">${critical ? "Critical" : "Warning"}: </span>${esc(statLabel(k))} at ${h.after[k]}. ${esc(msg)}</p></div>`;
      }).join("");

      const chips = g.methods.map((m) => {
        const match = choice.method.chips.includes(m);
        return `<li class="chip${match ? " is-match" : ""}">${match ? icon("check") + '<span class="visually-hidden">Your choice: </span>' : ""}${esc(m)}</li>`;
      }).join("");

      const next = isLast
        ? `<button class="btn btn-primary" type="button" data-action="next">Next: your bonus question</button>`
        : `<button class="btn btn-primary" type="button" data-action="next">Next: Goal ${state.goal + 2} of ${C.goals.length}</button>`;

      return `<div class="screen"><div class="screen-body">
        ${progress(state.goal)}
        ${art(g.scene, 6 / 5, glassMeters(h.after, { from: h.before, label: "Your measures after this choice" }))}
        <div class="stack-sm">
          <p class="eyebrow">Goal ${state.goal + 1} · What happened</p>
          <h1 class="scene-title heading-anchor" tabindex="-1">${esc(g.title)}</h1>
        </div>
        <p class="recap">${icon("check")}<span>You chose ${letter(h.index)}: ${esc(choice.text)}</span></p>
        <p class="outcome-text">${esc(choice.outcome)}</p>
        ${alerts}
        <section class="card stack-md" aria-labelledby="concept-h">
          <h2 id="concept-h" class="eyebrow">Main concept</h2>
          <p>${esc(choice.method.note)}</p>
          <p class="muted">Methods for ${esc(g.domain)}:</p>
          <ul class="chips">${chips}</ul>
        </section>
      </div>
      <div class="actionbar">${next}</div></div>`;
    },

    bonus() {
      const role = roleByKey(state.role);
      const q = bonusQuestion(role.key);
      const low = weakest(state.stats);
      return `<div class="screen"><div class="screen-body">
        ${progress(C.goals.length, "Bonus round")}
        ${art("forest", 4 / 3, glassMeters(state.stats, { mark: low }))}
        <div class="stack-sm">
          <p class="eyebrow">Bonus round · Your lens: ${esc(role.name)}</p>
          <h1 class="scene-title heading-anchor" tabindex="-1">${esc(q.title)}</h1>
        </div>
        <p class="lede">${esc(q.situation)}</p>
        <div class="card lens">
          <span class="option-icon">${icon("target")}</span>
          <p>Your weakest measure is <strong>${esc(statLabel(low))}</strong>, at ${state.stats[low]}. A strong answer adds up to ${C.bonus.maxPoints} points to it. Think before you pick the answer that sounds best.</p>
        </div>
        <fieldset class="options"><legend class="section-title options-legend">What do you do?</legend>${radioCards("bonus", q.choices, state.pending)}</fieldset>
      </div>
      <div class="actionbar"><button class="btn btn-primary" type="button" data-action="commitBonus" data-ready="Lock in this answer" ${state.pending ? "" : "disabled"}>${state.pending ? "Lock in this answer" : "Pick an answer to continue"}</button></div></div>`;
    },

    bonusOutcome() {
      const role = roleByKey(state.role);
      const q = bonusQuestion(role.key);
      const b = state.bonus;
      const idx = q.choices.findIndex((c) => c.id === b.choiceId);
      const choice = q.choices[idx];
      const gained = b.after[b.target] - b.before[b.target];
      const result = b.points === 0
        ? "No bonus points"
        : `+${gained} to ${statLabel(b.target)}${gained < b.points ? " (capped at 100)" : ""}`;
      const others = q.choices.map((c, i) => c.id === choice.id ? "" :
        `<li><strong>${letter(i)}. ${c.points} points.</strong> ${esc(c.feedback)}</li>`).join("");

      return `<div class="screen"><div class="screen-body">
        ${progress(C.goals.length, "Bonus round")}
        ${art("forest", 6 / 5, glassMeters(b.after, { from: b.before, label: "Your measures after the bonus" }))}
        <div class="stack-sm">
          <p class="eyebrow">Bonus round · Result</p>
          <h1 class="scene-title heading-anchor" tabindex="-1">${esc(q.title)}</h1>
        </div>
        <p class="recap">${icon("check")}<span>You chose ${letter(idx)}: ${esc(choice.text)}</span></p>
        <p class="points-badge points-badge--${b.points}">${icon(b.points ? "up" : "target")}<span>${b.points} of ${C.bonus.maxPoints} points · ${esc(result)}</span></p>
        <p class="outcome-text">${esc(choice.feedback)}</p>
        ${disclosure("Why the other answers scored differently", `<ul>${others}</ul>`)}
      </div>
      <div class="actionbar"><button class="btn btn-primary" type="button" data-action="toProfile">See your score</button></div></div>`;
    },

    profile() {
      const role = roleByKey(state.role);
      const prof = profileFor(state.stats);
      const score = scoreFor(state.stats);
      const b = state.bonus;
      const q = bonusQuestion(role.key);

      const sparks = C.stats.map((s) => {
        const series = [C.start].concat(state.history.map((h) => h.after[s.key]));
        if (b) series.push(b.after[s.key]);
        const end = series[series.length - 1];
        const change = end - C.start;
        const sign = change > 0 ? "+" : change < 0 ? "−" : "";
        const bonusNote = b && b.target === s.key && b.after[s.key] > b.before[s.key] ? ` · bonus +${b.after[s.key] - b.before[s.key]}` : "";
        return `<li class="card spark">
          <div class="spark-head"><span class="spark-label">${esc(s.label)}</span><span class="spark-value">${end}</span></div>
          ${sparkline(series, s.label)}
          <p class="spark-foot">Started at ${C.start} · ${change === 0 ? "no change" : sign + Math.abs(change)}${bonusNote}</p>
        </li>`;
      }).join("");

      const path = state.history.map((h) => {
        const g = C.goals[h.goal];
        const c = g.choices.find((x) => x.id === h.choiceId);
        const tag = c.approach === "conventional"
          ? "Conventional option"
          : c.method.chips.length ? `Participatory · ${c.method.chips.join(", ")}` : "Participatory";
        return `<li><span class="path-num" aria-hidden="true">${h.goal + 1}</span><div>
          <span class="path-goal">Goal ${h.goal + 1} · ${esc(g.domain)}</span>
          <span class="path-choice">${letter(h.index)}. ${esc(c.text)}</span>
          <span class="path-tag">${esc(tag)}</span></div></li>`;
      }).join("");
      let bonusRow = "";
      if (b) {
        const bi = q.choices.findIndex((c) => c.id === b.choiceId);
        bonusRow = `<li><span class="path-num" aria-hidden="true">+</span><div>
          <span class="path-goal">Bonus · ${esc(q.title)}</span>
          <span class="path-choice">${letter(bi)}. ${esc(q.choices[bi].text)}</span>
          <span class="path-tag">${b.points} of ${C.bonus.maxPoints} points${b.points ? ` to ${esc(statLabel(b.target))}` : ""}</span></div></li>`;
      }

      const rules = `<p>Your overall score is the average of the four measures.</p>
        <p>The bonus question adds 0, 5, or 10 points to whichever measure is lowest after Goal 5.</p>
        <p>Your profile comes from your final measures. The first rule that fits wins.</p>
        <ul>
          <li><strong>Co-creator:</strong> Trust and Alignment at least 80, and Resources at least 15.</li>
          <li><strong>All-in partner:</strong> Trust and Alignment at least 80, and Resources below 15.</li>
          <li><strong>Pragmatist:</strong> Trust at least 45, and not one of the two above.</li>
          <li><strong>Outside expert:</strong> Trust below 45.</li>
        </ul>
        <p>Your discipline changes the perspective you read at each goal and your bonus question. It does not change any goal’s outcome.</p>`;

      const more = `<ol>${C.questions.map((q2) => `<li>${esc(q2)}</li>`).join("")}</ol>`;
      const domains = C.goals.map((g) => `<li>${esc(g.domain)}</li>`).join("");

      const scorePanel = `<div class="glass glass--score">
          <h1 class="score heading-anchor" tabindex="-1" aria-label="Overall score ${score} out of 100">
            <span class="score-label" aria-hidden="true">Overall score</span>
            <span class="score-num" aria-hidden="true" data-to="${score}">${reduceMotion ? score : 0}</span>
            <span class="score-of" aria-hidden="true">out of 100</span>
          </h1>
        </div>`;

      return `<div class="screen"><div class="screen-body">
        ${art("profile", 1, scorePanel, "art--score")}
        <section class="stack-sm" aria-labelledby="profile-h">
          <p class="eyebrow">Your partnership profile</p>
          <h2 id="profile-h" class="profile-name">${esc(prof.name)}</h2>
          <p class="lede">${esc(prof.summary)}</p>
          <ul class="pills" aria-label="Summary">
            <li class="pill">${icon(role.icon)}${esc(role.name)}</li>
            ${b ? `<li class="pill">Bonus ${b.points} of ${C.bonus.maxPoints}</li>` : ""}
          </ul>
        </section>
        <section class="stack-md" aria-labelledby="moved-h">
          <h2 id="moved-h" class="section-title">How your measures moved</h2>
          <ul class="sparks">${sparks}</ul>
        </section>
        <section class="talk" aria-labelledby="talk-h">
          <h2 id="talk-h" class="talk-label">${icon("users")}Turn to someone near you</h2>
          <p class="talk-question">${esc(prof.question)}</p>
        </section>
        <section class="card stack-md" aria-labelledby="path-h">
          <h2 id="path-h" class="section-title">Your path</h2>
          <ol class="path">${path}${bonusRow}</ol>
        </section>
        ${disclosure("More questions to discuss", more)}
        ${disclosure("How your score and profile work", rules)}
        <section class="card reveal stack-md" aria-labelledby="reveal-h">
          <h2 id="reveal-h" class="talk-label reveal-label">${icon("book")}Where the five goals come from</h2>
          <p>The five goals you just worked through come from a guide that matches participatory research methods to the goals of a project and its partnership:</p>
          <ol>${domains}</ol>
          <p>Every “main concept” you saw is a method from that guide. The guide groups methods by goal, not by project stage, so a real project can return to any goal at any time.</p>
          <p class="citation">${esc(C.paper.citation)} <a href="${esc(C.paper.url)}" target="_blank" rel="noopener">${esc(C.paper.url.replace("https://", ""))}</a></p>
        </section>
      </div>
      <div class="actionbar">
        <button class="btn btn-secondary" type="button" data-action="share">${icon("share")}Share</button>
        <button class="btn btn-primary" type="button" data-action="again">${icon("again")}Play again</button>
      </div></div>`;
    }
  };

  /** Messages for measures that drop to 25 or below: [warning, critical]. */
  const ALERTS = {
    trust: ["Community members are holding back.", "The community has stopped engaging."],
    impact: ["Little has changed for the community yet.", "Nothing has changed for the community."],
    resources: ["Your team is stretched.", "The project cannot take on anything more."],
    alignment: ["The project is drifting from community priorities.", "The community no longer sees its priorities in the work."]
  };

  /**
   * One small line chart per measure (single series, so no legend).
   * Scale is fixed at 0..100 for every measure so the four charts compare directly.
   * Reference lines mark 0 and the starting value.
   */
  function sparkline(series, label) {
    const w = 120;
    const h = 44;
    const pad = 5;
    const x = (i) => pad + (i * (w - 2 * pad)) / (series.length - 1);
    const y = (v) => pad + (1 - v / 100) * (h - 2 * pad);
    const pts = series.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
    const last = series.length - 1;
    return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)} across the game: ${series.join(", ")}">
      <line x1="${pad}" y1="${y(0)}" x2="${w - pad}" y2="${y(0)}" stroke="var(--line-soft)" stroke-width="1"/>
      <line x1="${pad}" y1="${y(C.start)}" x2="${w - pad}" y2="${y(C.start)}" stroke="var(--line-soft)" stroke-width="1"/>
      <polyline points="${pts}" fill="none" stroke="var(--chart-fill)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
      <circle cx="${x(last).toFixed(1)}" cy="${y(series[last]).toFixed(1)}" r="4" fill="var(--chart-fill)" stroke="var(--surface)" stroke-width="2"/>
    </svg>`;
  }

  /* ---------- Rendering ---------- */
  const app = document.getElementById("app");
  const live = document.getElementById("live");
  const toastEl = document.getElementById("toast");

  function render() {
    app.innerHTML = screens[state.screen]();
    bind();
    if (!firstRender) {
      window.scrollTo(0, 0);
      const heading = app.querySelector(".heading-anchor");
      if (heading) heading.focus({ preventScroll: true });
    }
    firstRender = false;
    animateMeters();
    if (state.screen === "profile") countUpScore();
  }

  /** Let the browser paint the old values, then move the fills to the new ones. */
  function animateMeters() {
    const fills = app.querySelectorAll(".meter-fill[data-to]");
    requestAnimationFrame(() => requestAnimationFrame(() => {
      fills.forEach((el) => (el.style.transform = `scaleX(${el.dataset.to})`));
    }));
  }

  /** Count the overall score up from 0. Skipped when the person prefers reduced motion. */
  function countUpScore() {
    const el = app.querySelector(".score-num");
    if (!el || reduceMotion) return;
    const target = Number(el.dataset.to);
    const duration = 1100;
    const t0 = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(target * eased);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function announce(text) {
    live.textContent = "";
    window.setTimeout(() => (live.textContent = text), 50);
  }

  function describeChanges(before, after) {
    return STAT_KEYS.map((k) => {
      const d = after[k] - before[k];
      return d === 0 ? `${statLabel(k)} unchanged at ${after[k]}.` : `${statLabel(k)} ${d > 0 ? "up" : "down"} ${Math.abs(d)}, now ${after[k]}.`;
    }).join(" ");
  }

  let toastTimer = 0;
  function toast(text) {
    toastEl.textContent = text;
    toastEl.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove("is-visible"), 2400);
    announce(text);
  }

  function go(screen) {
    state.screen = SCREENS.includes(screen) ? screen : "welcome";
    save();
    render();
  }

  /* ---------- Actions ---------- */
  const actions = {
    begin() {
      state = freshState();
      go("role");
    },
    new() {
      clearSaved();
      state = freshState();
      go("role");
    },
    resume() {
      state = saved;
      render();
    },
    home() {
      saved = loadSaved();
      go("welcome");
    },
    start() {
      if (!state.role) return;
      state.goal = 0;
      go("goal");
    },
    commit() {
      const g = C.goals[state.goal];
      const index = g.choices.findIndex((c) => c.id === state.pending);
      if (index < 0) return;
      const choice = g.choices[index];
      const before = Object.assign({}, state.stats);
      const after = {};
      STAT_KEYS.forEach((k) => (after[k] = clamp(before[k] + (choice.effects[k] || 0))));
      state.history.push({ goal: state.goal, choiceId: choice.id, index, before, after });
      state.stats = after;
      state.pending = null;
      go("outcome");
      announce(describeChanges(before, after));
    },
    next() {
      if (state.goal < C.goals.length - 1) {
        state.goal += 1;
        go("goal");
      } else {
        go("bonus");
      }
    },
    commitBonus() {
      const q = bonusQuestion(state.role);
      const choice = q.choices.find((c) => c.id === state.pending);
      if (!choice) return;
      const target = weakest(state.stats);
      const before = Object.assign({}, state.stats);
      const after = Object.assign({}, before);
      after[target] = clamp(before[target] + choice.points);
      state.bonus = { choiceId: choice.id, points: choice.points, target, before, after };
      state.stats = after;
      state.pending = null;
      go("bonusOutcome");
      announce(`${choice.points} bonus points. ${describeChanges(before, after)}`);
    },
    toProfile() {
      go("profile");
    },
    again() {
      clearSaved();
      state = freshState();
      go("role");
    },
    share() {
      const role = roleByKey(state.role);
      const prof = profileFor(state.stats);
      const s = state.stats;
      const text = `I played the Participatory Research Simulator as ${role.name}, scored ${scoreFor(s)}, and finished as ${prof.name} ` +
        `(Trust ${s.trust}, Impact ${s.impact}, Resources ${s.resources}, Alignment ${s.alignment}).`;
      // Always share the public game, even when playing from a local copy or a preview server.
      const url = SHARE_URL;
      const payload = { title: "Participatory Research Simulator", text, url };
      if (navigator.share) {
        navigator.share(payload).catch(() => { /* the person closed the share sheet */ });
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(`${text} ${url}`)
          .then(() => toast("Copied to your clipboard"))
          .catch(() => toast("Copying is not available here"));
      } else {
        toast("Sharing is not available here");
      }
    }
  };

  function bind() {
    app.querySelectorAll("[data-action]").forEach((el) => {
      el.addEventListener("click", () => {
        const fn = actions[el.dataset.action];
        if (fn && !el.disabled) fn();
      });
    });
    bindRadios("role", "start", (value) => (state.role = value));
    bindRadios("choice", "commit", (value) => (state.pending = value));
    bindRadios("bonus", "commitBonus", (value) => (state.pending = value));
  }

  /**
   * Radio cards: record the value, mark the selected card (for browsers without :has()),
   * and enable the action button with its ready label.
   */
  function bindRadios(name, action, setValue) {
    const inputs = app.querySelectorAll(`input[name="${name}"]`);
    inputs.forEach((el) => {
      el.addEventListener("change", () => {
        setValue(el.value);
        inputs.forEach((other) => other.closest(".option").classList.toggle("is-selected", other === el));
        const btn = app.querySelector(`[data-action="${action}"]`);
        btn.disabled = false;
        btn.textContent = btn.dataset.ready;
      });
    });
  }

  render();
})();
