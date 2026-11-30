/* SIA Learn — a small, dependency-free LMS (hash-routed single page app).
   Everything runs in the browser: progress, announcements, due dates and the
   gradebook are stored in localStorage. There is no server. */
(function () {
  "use strict";
  const TOPICS = (window.TOPICS || []).slice().sort((a, b) => a.id - b.id);
  const COURSE = Object.assign({
    name: "System Integration and Architecture", code: "SIA", instructorPasscode: "teacher123",
    term: "", announcements: [], dueDates: {}
  }, window.COURSE || {});
  const byId = id => TOPICS.find(t => t.id === Number(id));
  const view = document.getElementById("view");
  const KEY = "sia-lms-v2", OLD_KEY = "sia-lms-v1";
  const PASS = 0.7;
  let keyHandler = null;
  document.addEventListener("keydown", e => keyHandler && keyHandler(e));

  // ---------------------------------------------------------------- storage
  // state = { current, users: { key: {user, progress, last} }, annLocal, annOverrides, dueOverrides, gradebook }
  const userKey = u => `${String(u.name || "").trim().toLowerCase().replace(/\s+/g, " ")}|${u.role || "student"}`;
  function loadState() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { s = null; }
    s = Object.assign({ current: null, users: {}, annLocal: [], annOverrides: {}, dueOverrides: {}, gradebook: {} }, s || {});
    s.gradebook = Object.assign({ students: {}, scores: {} }, s.gradebook);
    if (!s.migrated) {
      // Migrate the old single-user format (v1) into a per-user profile.
      try {
        const old = JSON.parse(localStorage.getItem(OLD_KEY));
        if (old && old.user && old.user.name) {
          const u = Object.assign({}, old.user, { role: "student" });
          const k = userKey(u);
          if (!s.users[k]) s.users[k] = { user: u, progress: old.progress || {}, last: old.last || null };
          if (!s.current) s.current = k;
        }
      } catch (e) { /* ignore */ }
      s.migrated = true;
    }
    return s;
  }
  const state = loadState();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { toast("Could not save (browser storage full or blocked)"); } }
  const cur = () => (state.current && state.users[state.current]) || null;
  const U = () => cur().user;
  const P = () => { const c = cur(); c.progress = c.progress || {}; return c.progress; };
  const isIns = () => !!cur() && U().role === "instructor";
  function prog(id) {
    const pr = P();
    pr[id] = pr[id] || { seen: [], quiz: null, attempts: 0, acts: {} };
    pr[id].acts = pr[id].acts || {}; pr[id].seen = pr[id].seen || [];
    return pr[id];
  }

  // Weighted completion: slides 40%, quiz 40%, activities 20%.
  // A passing quiz (best >= 70%) earns the full quiz credit so modules can reach 100%.
  function pctOf(t, pr) {
    const p = pr && pr[t.id]; if (!p) return 0;
    const seen = new Set(Array.isArray(p.seen) ? p.seen : []).size;
    const s = Math.min(1, seen / (t.slides.length || 1)) * 40;
    let q = 0;
    if (p.quiz && p.quiz.total) { const r = p.quiz.best / p.quiz.total; q = r >= PASS ? 40 : r * 40; }
    const done = actsDone(p);
    const a = Math.min(1, done / (t.activities.length || 1)) * 20;
    return Math.round(s + q + a);
  }
  const actsDone = p => Object.values((p && p.acts) || {}).filter(a => a && a.submitted).length;
  const pct = t => pctOf(t, P());
  const overallOf = pr => Math.round(TOPICS.reduce((s, t) => s + pctOf(t, pr), 0) / (TOPICS.length || 1));

  // ---------------------------------------------------------------- helpers
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = n => String(n).padStart(2, "0");
  const pptxName = t => `pptx/Group-${pad(t.id)}-${t.title.replace(/[^A-Za-z0-9]+/g, "-").replace(/-+$/, "")}.pptx`;
  const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const isoDate = s => /^\d{4}-\d{2}-\d{2}$/.test(String(s || ""));
  function fmtDate(s) {
    if (!isoDate(s)) return esc(s || "");
    const [y, m, d] = s.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }
  const dueOf = id => state.dueOverrides[id] || COURSE.dueDates[id] || "";
  const isOverdue = t => { const d = dueOf(t.id); return isoDate(d) && d < todayISO() && pct(t) < 100; };
  const fileSafe = s => String(s || "").trim().replace(/[^A-Za-z0-9]+/g, "_").replace(/^_|_$/g, "") || "student";
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function download(name, text, type) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type }));
    a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  // CSV cell: quote, and neutralise spreadsheet formulas.
  const csvCell = c => { let v = String(c ?? ""); if (/^[=+\-@]/.test(v)) v = "'" + v; return `"${v.replace(/"/g, '""')}"`; };
  const toCSV = rows => rows.map(r => r.map(csvCell).join(",")).join("\r\n");
  function toast(msg) {
    let el = document.querySelector(".toast");
    if (!el) { el = document.createElement("div"); el.className = "toast"; el.setAttribute("role", "status"); document.body.appendChild(el); }
    el.textContent = msg; el.classList.add("show");
    clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("show"), 2200);
  }
  const storageNote = `<p class="small muted note">🔒 Progress is stored only in this browser (localStorage). Use the same browser, or export your progress for your instructor.</p>`;

  // ---------------------------------------------------------------- announcements
  function annList() {
    const base = (COURSE.announcements || []).map((a, i) => Object.assign({ id: "c" + i }, a));
    const merged = base.map(a => (a.id in state.annOverrides) ? (state.annOverrides[a.id] && Object.assign({}, a, state.annOverrides[a.id])) : a).filter(Boolean);
    return merged.concat(state.annLocal || []).sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(b.id).localeCompare(String(a.id)));
  }
  const annHTML = (list, editable) => list.length ? list.map(a => `<article class="ann" data-ann="${esc(a.id)}">
      <div class="ann-date">${fmtDate(a.date)}</div><h3>${esc(a.title)}</h3><p>${esc(a.body).replace(/\n/g, "<br>")}</p>
      ${editable ? `<div class="ann-actions"><button class="btn ghost sm" data-edit="${esc(a.id)}">Edit</button><button class="btn ghost sm danger" data-del="${esc(a.id)}">Delete</button></div>` : ""}
    </article>`).join("") : `<p class="muted">No announcements yet.</p>`;

  // ---------------------------------------------------------------- chrome
  const NAV = {
    student: [["home", "#/", "🏠 Dashboard"], ["modules", "#/modules", "📚 Modules"], ["syllabus", "#/syllabus", "🗂️ Group Topics"], ["grades", "#/grades", "📊 My Grades"]],
    instructor: [["home", "#/", "🏠 Dashboard"], ["announcements", "#/announcements", "📣 Announcements"], ["modules", "#/modules", "📚 Modules"], ["duedates", "#/duedates", "📅 Due dates"], ["gradebook", "#/gradebook", "📋 Gradebook"]]
  };
  function renderChrome() {
    const nav = document.getElementById("sideNav");
    nav.innerHTML = cur() ? NAV[isIns() ? "instructor" : "student"].map(([k, h, l]) => `<a href="${h}" data-nav="${k}">${l}</a>`).join("") : "";
    const el = document.getElementById("sideUser");
    if (!cur()) { el.innerHTML = ""; return; }
    const u = U();
    el.innerHTML = `<b>${esc(u.name)}</b>
      ${u.role === "instructor" ? '<span class="pill blue">Instructor</span>' : `${u.group ? "Group " + esc(u.group) + " · " : ""}${esc(u.section || "Student")}`}
      <div style="margin-top:8px"><a href="#" id="logout">Switch user</a></div>`;
    document.getElementById("logout").onclick = e => {
      e.preventDefault();
      state.current = null; save(); location.hash = "#/"; route();
    };
  }
  function setNav(name) {
    document.querySelectorAll("[data-nav]").forEach(a => a.classList.toggle("active", a.dataset.nav === name));
    document.getElementById("sidebar").classList.remove("open");
  }

  // ---------------------------------------------------------------- welcome / login
  function welcome() {
    setNav("");
    const opts = TOPICS.map(t => `<option value="${t.id}">Group ${t.id} — ${esc(t.title)}</option>`).join("");
    const returning = Object.entries(state.users).filter(([, v]) => v.user && v.user.role !== "instructor");
    view.innerHTML = `
      <div class="welcome card">
        <div class="eyebrow">Welcome to</div>
        <h1>SIA Learn</h1>
        <p class="muted">The learning space for <b>${esc(COURSE.name)}</b>${COURSE.term ? " · " + esc(COURSE.term) : ""}. ${TOPICS.length} group topics with slides, readings, quizzes and hands-on activities.</p>
        <p class="credit">Developed by Dustin Jay D. Hizon · Group 6 · BSIT 3-3 · System Integration and Architecture (SIA)</p>
        <p class="credit">Group 6 SIA: Hizon, Dustin Jay D. · Falame, Egian Ceazar G. · Esmiller, Euan Matthew P. · Manzano, Joshua Kurt M. · Panes, Lawrence L.</p>
        ${returning.length ? `<div class="returning"><div class="small muted">Continue as</div>${returning.map(([k, v]) =>
          `<button type="button" class="chip" data-user="${esc(k)}">${esc(v.user.name)}${v.user.section ? ` <span class="muted">· ${esc(v.user.section)}</span>` : ""}</button>`).join("")}</div>` : ""}
        <form id="wForm" novalidate>
          <fieldset class="roles"><legend>I am a…</legend>
            <label class="role"><input type="radio" name="role" value="student" checked><span><b>Student</b><small>Learn, take quizzes, submit activities</small></span></label>
            <label class="role"><input type="radio" name="role" value="instructor"><span><b>Instructor</b><small>Announcements, due dates, gradebook</small></span></label>
          </fieldset>
          <label for="wName">Your name</label>
          <input id="wName" required placeholder="e.g. Juan Dela Cruz" autocomplete="name">
          <div id="stuFields">
            <label for="wSection">Section <span class="muted small">(optional)</span></label>
            <input id="wSection" placeholder="e.g. BSIT 3-A">
            <label for="wGroup">Your group <span class="muted small">(optional)</span></label>
            <select id="wGroup"><option value="">— I'm not in a group / just browsing —</option>${opts}</select>
          </div>
          <div id="insFields" hidden>
            <label for="wPass">Instructor passcode</label>
            <input id="wPass" type="password" autocomplete="off" placeholder="Enter passcode">
          </div>
          <p class="err" id="wErr" role="alert"></p>
          <button class="btn" id="wGo" style="width:100%;justify-content:center;margin-top:16px;padding:12px">Start learning →</button>
          <p class="small muted hint">Instructor demo passcode: <code>${esc(COURSE.instructorPasscode)}</code> (change it in <code>content/course.js</code>).<br>
          Progress is stored only in this browser — returning users get their own progress back by entering the same name.</p>
        </form>
      </div>`;
    const form = document.getElementById("wForm");
    const syncRole = () => {
      const ins = form.role.value === "instructor";
      document.getElementById("stuFields").hidden = ins;
      document.getElementById("insFields").hidden = !ins;
      document.getElementById("wGo").textContent = ins ? "Open instructor tools →" : "Start learning →";
      document.getElementById("wName").placeholder = ins ? "e.g. Prof. Santos" : "e.g. Juan Dela Cruz";
    };
    form.querySelectorAll("[name=role]").forEach(r => r.onchange = syncRole);
    view.querySelectorAll("[data-user]").forEach(b => b.onclick = () => { state.current = b.dataset.user; save(); location.hash = "#/"; route(); });
    form.onsubmit = e => {
      e.preventDefault();
      const err = document.getElementById("wErr"); err.textContent = "";
      const role = form.role.value;
      const name = document.getElementById("wName").value.trim();
      if (!name) { err.textContent = "Please enter your name."; document.getElementById("wName").focus(); return; }
      if (role === "instructor" && document.getElementById("wPass").value !== String(COURSE.instructorPasscode)) {
        err.textContent = "Incorrect instructor passcode."; document.getElementById("wPass").focus(); return;
      }
      const u = role === "instructor" ? { name, role } :
        { name, role, section: document.getElementById("wSection").value.trim(), group: document.getElementById("wGroup").value };
      const k = userKey(u);
      if (state.users[k]) {
        const old = state.users[k].user;
        // Returning user: keep progress; update section/group only if newly given.
        if (role === "student") { if (u.section) old.section = u.section; if (u.group) old.group = u.group; }
        old.name = name;
        toast(`Welcome back, ${name.split(" ")[0]}!`);
      } else {
        state.users[k] = { user: u, progress: {}, last: null };
      }
      state.current = k; save(); location.hash = "#/"; route();
    };
  }

  // ---------------------------------------------------------------- shared views
  function dueBadge(t) {
    const d = dueOf(t.id); if (!d) return "";
    const over = !isIns() && isOverdue(t);
    return `<span class="due ${over ? "overdue" : ""}">${over ? "Overdue · " : ""}Due ${fmtDate(d)}</span>`;
  }
  function topicCard(t) {
    const p = pct(t);
    const mine = !isIns() && String(U().group) === String(t.id);
    return `<a class="card tcard ${mine ? "mygroup" : ""}" href="#/topic/${t.id}">
      <div class="num">GROUP ${t.id}${mine ? ' · <span class="pill blue">Your group</span>' : ""}</div>
      <h3>${esc(t.title)}</h3>
      <p>${esc(t.focus)}</p>
      <div class="row">${dueBadge(t)}</div>
      <div class="row"><span>${t.slides.length} slides · ${t.quiz.length}-item quiz · ${t.activities.length} activities</span>${isIns() ? "" : `<span>${p}%</span>`}</div>
      ${isIns() ? "" : `<div class="progress ${p === 100 ? "ok" : ""}"><div style="width:${p}%"></div></div>`}
    </a>`;
  }

  function home() { return isIns() ? insHome() : stuHome(); }

  function stuHome() {
    setNav("home");
    const u = U();
    const done = TOPICS.filter(t => pct(t) === 100).length;
    const overall = overallOf(P());
    const quizzes = TOPICS.map(t => P()[t.id]?.quiz).filter(Boolean);
    const avg = quizzes.length ? Math.round(quizzes.reduce((s, q) => s + q.best / q.total, 0) / quizzes.length * 100) : null;
    const last = cur().last && byId(cur().last);
    const mine = u.group && byId(u.group);
    const next = TOPICS.find(t => pct(t) < 100);
    const upcoming = TOPICS.filter(t => dueOf(t.id) && pct(t) < 100).sort((a, b) => dueOf(a.id).localeCompare(dueOf(b.id))).slice(0, 5);
    const anns = annList();
    view.innerHTML = `
      <div class="eyebrow">Dashboard</div>
      <h1>Hi, ${esc(u.name.split(" ")[0])} 👋</h1>
      <p class="muted" style="margin:0">${esc(COURSE.name)}${COURSE.term ? " · " + esc(COURSE.term) : ""} · ${TOPICS.length} modules</p>
      <div class="stats">
        <div class="stat"><b>${overall}%</b><span>Overall progress</span></div>
        <div class="stat"><b>${done}/${TOPICS.length}</b><span>Modules completed</span></div>
        <div class="stat"><b>${quizzes.length}</b><span>Quizzes taken</span></div>
        <div class="stat"><b>${avg === null ? "—" : avg + "%"}</b><span>Average quiz score</span></div>
      </div>
      <div class="two">
        <section><h2 style="margin-top:0">Announcements</h2><div class="ann-list">${annHTML(anns.slice(0, 4), false)}</div>
          ${anns.length > 4 ? `<details class="more"><summary>Show ${anns.length - 4} older</summary>${annHTML(anns.slice(4), false)}</details>` : ""}</section>
        <section><h2 style="margin-top:0">Upcoming due dates</h2>
          ${upcoming.length ? `<ul class="due-list">${upcoming.map(t => `<li><a href="#/topic/${t.id}">G${t.id} · ${esc(t.title)}</a>${dueBadge(t)}</li>`).join("")}</ul>` : '<p class="muted">Nothing due — all modules complete. 🎉</p>'}
        </section>
      </div>
      ${last || mine || next ? `<h2>Pick up where you left off</h2><div class="grid">
        ${[last, mine, next].filter((t, i, a) => t && a.indexOf(t) === i).map(topicCard).join("")}
      </div>` : ""}
      <h2>All modules</h2>
      <div class="grid">${TOPICS.map(topicCard).join("")}</div>
      ${storageNote}`;
  }

  function insHome() {
    setNav("home");
    const studs = Object.values(state.gradebook.students);
    const avg = studs.length ? Math.round(studs.reduce((s, x) => s + overallOf(x.progress), 0) / studs.length) : null;
    let toScore = 0;
    Object.entries(state.gradebook.students).forEach(([k, s]) => TOPICS.forEach(t => Object.entries((s.progress[t.id] || {}).acts || {}).forEach(([n, a]) => {
      if (a.submitted && !isScored(k, t.id, n)) toScore++;
    })));
    const slidesN = TOPICS.reduce((s, t) => s + t.slides.length, 0), quizN = TOPICS.reduce((s, t) => s + t.quiz.length, 0), actN = TOPICS.reduce((s, t) => s + t.activities.length, 0);
    const today = todayISO();
    const upcoming = TOPICS.filter(t => dueOf(t.id) >= today).sort((a, b) => dueOf(a.id).localeCompare(dueOf(b.id))).slice(0, 5);
    view.innerHTML = `
      <div class="eyebrow">Instructor dashboard</div>
      <h1>${esc(COURSE.code)} · ${esc(COURSE.name)}</h1>
      <p class="muted" style="margin:0">${esc(COURSE.term)} · Signed in as ${esc(U().name)}</p>
      <div class="stats">
        <div class="stat"><b>${TOPICS.length}</b><span>Modules (${slidesN} slides)</span></div>
        <div class="stat"><b>${quizN}</b><span>Quiz items · ${actN} activities</span></div>
        <div class="stat"><b>${studs.length}</b><span>Students in gradebook</span></div>
        <div class="stat"><b>${avg === null ? "—" : avg + "%"}</b><span>Average student progress</span></div>
        <div class="stat"><b>${toScore}</b><span>Activities waiting for a score</span></div>
      </div>
      <div class="quick">
        <a class="btn" href="#/announcements">📣 Post announcement</a>
        <a class="btn ghost" href="#/gradebook">📋 Open gradebook</a>
        <a class="btn ghost" href="#/duedates">📅 Edit due dates</a>
      </div>
      <div class="two">
        <section><h2>Announcements</h2><div class="ann-list">${annHTML(annList().slice(0, 4), false)}</div><a href="#/announcements">Manage announcements →</a></section>
        <section><h2>Next due dates</h2>
          ${upcoming.length ? `<ul class="due-list">${upcoming.map(t => `<li><a href="#/topic/${t.id}">G${t.id} · ${esc(t.title)}</a>${dueBadge(t)}</li>`).join("")}</ul>` : '<p class="muted">No upcoming due dates.</p>'}
          <a href="#/duedates">All due dates →</a></section>
      </div>
      <p class="small muted note">🔒 Announcements, due dates and gradebook data are stored only in this browser. Students send you their progress as a .json file (My Grades → Export), which you import in the Gradebook.</p>`;
  }

  function modules() {
    setNav("modules");
    view.innerHTML = `<div class="eyebrow">Course</div><h1>Modules</h1>
      <p class="muted">Each group topic is a module with an overview, slides (PPT), reading, quiz and activities${isIns() ? ", plus an <b>Answer Key</b> tab for instructors" : ""}.</p>
      <div class="grid" style="margin-top:18px">${TOPICS.map(topicCard).join("")}</div>`;
  }

  function syllabus() {
    setNav("syllabus");
    view.innerHTML = `<div class="eyebrow">Course outline</div><h1>Group Topics in ${esc(COURSE.name)}</h1>
      <p class="muted">Group assignments, suggested student focus / activity, and due dates.</p>
      <div class="table-wrap" style="margin-top:16px"><table class="t">
        <thead><tr><th style="width:60px">Grp</th><th>Topic</th><th>Suggested Student Focus / Activity</th><th>Due</th><th></th></tr></thead>
        <tbody>${TOPICS.map(t => `<tr>
          <td><b>${t.id}</b></td><td><b>${esc(t.title)}</b></td><td>${esc(t.focus)}</td><td class="nowrap">${fmtDate(dueOf(t.id))}</td>
          <td><a href="#/topic/${t.id}">Open →</a></td></tr>`).join("")}</tbody>
      </table></div>`;
  }

  // ---------------------------------------------------------------- student grades + export
  function exportPayload() {
    const u = U();
    return { student: { name: u.name, section: u.section || "", group: u.group || "" }, course: COURSE.code, exportedAt: new Date().toISOString(), progress: P() };
  }
  function grades() {
    setNav("grades");
    const u = U();
    const rows = TOPICS.map(t => {
      const p = P()[t.id] || {};
      const q = p.quiz;
      return `<tr><td><b>${t.id}</b></td><td><a href="#/topic/${t.id}">${esc(t.title)}</a></td>
        <td class="nowrap">${dueBadge(t)}</td>
        <td>${new Set(p.seen || []).size}/${t.slides.length}</td>
        <td class="nowrap">${q ? `${q.best}/${q.total} <span class="pill ${q.best / q.total >= PASS ? "ok" : ""}">${Math.round(q.best / q.total * 100)}%</span>` : '<span class="muted">—</span>'}</td>
        <td>${q ? q.attempts : 0}</td>
        <td>${actsDone(p)}/${t.activities.length}</td>
        <td><div class="progress ${pct(t) === 100 ? "ok" : ""}" style="min-width:80px"><div style="width:${pct(t)}%"></div></div><span class="small muted">${pct(t)}%</span></td></tr>`;
    }).join("");
    view.innerHTML = `<div class="eyebrow">Progress</div><h1>My Grades</h1>
      <p class="muted">${esc(u.name)}${u.section ? " · " + esc(u.section) : ""}${u.group ? " · Group " + esc(u.group) : ""}. Passing quiz score is 70% (a passing quiz counts fully toward module completion).</p>
      <div class="card export-card">
        <div><b>Submit to your instructor</b><div class="small muted">Downloads a .json file with your quiz scores, slides viewed and activity answers. Send it to your instructor, who imports it into the gradebook.</div></div>
        <button class="btn" id="exportJson">⬇ Export progress for instructor (.json)</button>
      </div>
      <div style="margin:14px 0;display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn ghost" id="csv">⬇ Export CSV</button>
        <button class="btn ghost" onclick="window.print()">🖨 Print</button>
        <button class="btn ghost" id="reset">Reset my progress</button>
      </div>
      <div class="table-wrap"><table class="t"><thead><tr><th>Grp</th><th>Module</th><th>Due</th><th>Slides</th><th>Best quiz</th><th>Attempts</th><th>Activities</th><th>Progress</th></tr></thead>
      <tbody>${rows}</tbody></table></div>
      ${storageNote}`;
    document.getElementById("exportJson").onclick = () => {
      download(`SIA-progress-${fileSafe(u.name)}.json`, JSON.stringify(exportPayload(), null, 2), "application/json");
      toast("Progress file downloaded");
    };
    document.getElementById("csv").onclick = () => {
      const lines = [["Group", "Module", "Due", "Slides viewed", "Best quiz", "Total items", "Attempts", "Activities submitted", "Progress %"]];
      TOPICS.forEach(t => {
        const p = P()[t.id] || {}; const q = p.quiz;
        lines.push([t.id, t.title, dueOf(t.id), new Set(p.seen || []).size, q ? q.best : "", q ? q.total : "", q ? q.attempts : 0, actsDone(p), pct(t)]);
      });
      download(`grades-${fileSafe(u.name)}.csv`, toCSV(lines), "text/csv");
    };
    document.getElementById("reset").onclick = () => {
      if (confirm("Reset all progress, quiz scores and activity answers?")) { cur().progress = {}; cur().last = null; save(); grades(); toast("Progress reset"); }
    };
  }

  // ---------------------------------------------------------------- instructor: announcements
  function announcements() {
    setNav("announcements");
    view.innerHTML = `<div class="eyebrow">Instructor</div><h1>Announcements</h1>
      <p class="muted">Announcements appear on every student's dashboard (latest first) in this browser. Defaults come from <code>content/course.js</code>.</p>
      <form class="card ann-form" id="aForm">
        <h3 id="aHead">Post a new announcement</h3>
        <input type="hidden" id="aId">
        <div class="form-row">
          <div style="flex:1;min-width:200px"><label for="aTitle">Title</label><input id="aTitle" required maxlength="140"></div>
          <div><label for="aDate">Date</label><input id="aDate" type="date" required value="${todayISO()}"></div>
        </div>
        <label for="aBody">Message</label><textarea id="aBody" required></textarea>
        <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">
          <button class="btn" id="aSave">Post announcement</button>
          <button type="button" class="btn ghost" id="aCancel" hidden>Cancel edit</button>
        </div>
      </form>
      <h2>All announcements</h2>
      <div class="ann-list" id="aList">${annHTML(annList(), true)}</div>`;
    const f = document.getElementById("aForm");
    const reset = () => { f.reset(); aId.value = ""; aDate.value = todayISO(); aHead.textContent = "Post a new announcement"; aSave.textContent = "Post announcement"; aCancel.hidden = true; };
    const { aId, aDate, aHead, aSave, aCancel, aTitle, aBody } = Object.fromEntries(["aId", "aDate", "aHead", "aSave", "aCancel", "aTitle", "aBody"].map(k => [k, document.getElementById(k)]));
    aCancel.onclick = reset;
    f.onsubmit = e => {
      e.preventDefault();
      const rec = { title: aTitle.value.trim(), date: aDate.value || todayISO(), body: aBody.value.trim() };
      if (!rec.title || !rec.body) { toast("Title and message are required"); return; }
      const id = aId.value;
      if (!id) state.annLocal.push(Object.assign({ id: "l" + Date.now() }, rec));
      else if (id[0] === "c") state.annOverrides[id] = rec;
      else { const a = state.annLocal.find(x => x.id === id); if (a) Object.assign(a, rec); }
      save(); toast(id ? "Announcement updated" : "Announcement posted"); announcements();
    };
    view.querySelectorAll("[data-edit]").forEach(b => b.onclick = () => {
      const a = annList().find(x => x.id === b.dataset.edit); if (!a) return;
      aId.value = a.id; aTitle.value = a.title; aDate.value = isoDate(a.date) ? a.date : todayISO(); aBody.value = a.body;
      aHead.textContent = "Edit announcement"; aSave.textContent = "Save changes"; aCancel.hidden = false;
      f.scrollIntoView({ behavior: "smooth" }); aTitle.focus();
    });
    view.querySelectorAll("[data-del]").forEach(b => b.onclick = () => {
      const id = b.dataset.del;
      if (!confirm("Delete this announcement?")) return;
      if (id[0] === "c") state.annOverrides[id] = null; else state.annLocal = state.annLocal.filter(x => x.id !== id);
      save(); toast("Announcement deleted"); announcements();
    });
  }

  // ---------------------------------------------------------------- instructor: due dates
  function duedates() {
    setNav("duedates");
    view.innerHTML = `<div class="eyebrow">Instructor</div><h1>Due dates</h1>
      <p class="muted">Set the due date of each module. Changes save automatically in this browser; defaults come from <code>content/course.js</code>.</p>
      <div style="margin:12px 0"><button class="btn ghost" id="dReset">Reset all to defaults</button></div>
      <div class="table-wrap"><table class="t"><thead><tr><th>Grp</th><th>Module</th><th>Due date</th><th>Default</th></tr></thead><tbody>
      ${TOPICS.map(t => `<tr><td><b>${t.id}</b></td><td>${esc(t.title)}</td>
        <td><input type="date" class="date-in" data-due="${t.id}" value="${esc(dueOf(t.id))}" aria-label="Due date for group ${t.id}">
          ${state.dueOverrides[t.id] ? '<span class="pill blue">changed</span>' : ""}</td>
        <td class="small muted nowrap">${fmtDate(COURSE.dueDates[t.id] || "")}</td></tr>`).join("")}
      </tbody></table></div>`;
    view.querySelectorAll("[data-due]").forEach(inp => inp.onchange = () => {
      const id = inp.dataset.due;
      if (!inp.value || inp.value === COURSE.dueDates[id]) delete state.dueOverrides[id]; else state.dueOverrides[id] = inp.value;
      save(); toast(`Group ${id} due ${fmtDate(dueOf(id)) || "date cleared"}`); duedates();
    });
    document.getElementById("dReset").onclick = () => { if (confirm("Reset every due date to the course defaults?")) { state.dueOverrides = {}; save(); duedates(); } };
  }

  // ---------------------------------------------------------------- instructor: gradebook
  const gbKey = s => `${String(s.name || "").trim().toLowerCase()}|${String(s.section || "").trim().toLowerCase()}`;
  // Rebuild imported progress into a safe, known shape (files come from students).
  function cleanProgress(raw) {
    const out = {};
    if (!raw || typeof raw !== "object") return out;
    TOPICS.forEach(t => {
      const p = raw[t.id] ?? raw[String(t.id)]; if (!p || typeof p !== "object") return;
      const q = p.quiz && typeof p.quiz === "object" ? { best: Math.max(0, Number(p.quiz.best) || 0), total: Math.max(0, Number(p.quiz.total) || 0), last: Number(p.quiz.last) || 0, attempts: Number(p.quiz.attempts) || 0 } : null;
      const acts = {};
      Object.entries(p.acts || {}).forEach(([n, a]) => {
        if (!a || typeof a !== "object" || !(Number(n) >= 0 && Number(n) < t.activities.length)) return;
        acts[n] = { text: String(a.text || ""), submitted: !!a.submitted, at: String(a.at || "") };
      });
      out[t.id] = { seen: Array.isArray(p.seen) ? p.seen.map(Number).filter(k => k >= 0 && k < t.slides.length) : [], quiz: q && q.total ? q : null, attempts: Number(p.attempts) || 0, acts };
    });
    return out;
  }
  const rubricMax = a => (a.rubric || []).reduce((s, r) => s + Number(r.points || 0), 0);
  const scoreArr = (sk, tid, n) => ((state.gradebook.scores[sk] || {})[tid] || {})[n] || [];
  const isScored = (sk, tid, n) => scoreArr(sk, tid, n).some(v => v !== null && v !== "" && !isNaN(v));
  const scoreTotal = (sk, tid, n) => scoreArr(sk, tid, n).reduce((s, v) => s + (Number(v) || 0), 0);
  function studentActPts(sk, tid) {
    const t = byId(tid); let got = 0, max = 0;
    t.activities.forEach((a, n) => { if (isScored(sk, tid, n)) { got += scoreTotal(sk, tid, n); max += rubricMax(a); } });
    return { got, max };
  }
  function studentTotals(sk) {
    let got = 0, max = 0;
    TOPICS.forEach(t => { const r = studentActPts(sk, t.id); got += r.got; max += r.max; });
    return { got, max };
  }
  const quizPct = p => p && p.quiz && p.quiz.total ? Math.round(p.quiz.best / p.quiz.total * 100) : null;

  function gradebook(sub) {
    setNav("gradebook");
    if (sub) return gradeStudent(decodeURIComponent(sub));
    const entries = Object.entries(state.gradebook.students).sort((a, b) => a[1].student.name.localeCompare(b[1].student.name));
    view.innerHTML = `<div class="eyebrow">Instructor</div><h1>Gradebook</h1>
      <p class="muted">Import the progress files students export from <b>My Grades → Export progress for instructor (.json)</b>. Select one or many files. Re-importing a student's newer file replaces their progress and keeps your rubric scores.</p>
      <div class="card import-card">
        <label class="btn" for="gbFile">📥 Import student progress (.json)</label>
        <input type="file" id="gbFile" accept=".json,application/json" multiple class="visually-hidden">
        <button class="btn ghost" id="gbCsv" ${entries.length ? "" : "disabled"}>⬇ Export gradebook CSV</button>
        <button class="btn ghost" id="gbClear" ${entries.length ? "" : "disabled"}>Clear gradebook</button>
        <span class="small muted">${entries.length} student${entries.length === 1 ? "" : "s"}</span>
      </div>
      ${entries.length ? `<p class="small muted">Each cell: <b>Q</b> best quiz % · <b>A</b> activities submitted · <b>S</b> rubric points (when scored). Click a student to view answers and score activities.</p>
      <div class="table-wrap gb-wrap"><table class="t gb"><thead><tr><th>Student</th><th>Overall</th><th>Activity pts</th>${TOPICS.map(t => `<th title="${esc(t.title)}">G${t.id}</th>`).join("")}</tr></thead><tbody>
      ${entries.map(([k, s]) => {
        const tot = studentTotals(k);
        return `<tr><td class="nowrap"><a href="#/gradebook/${encodeURIComponent(k)}"><b>${esc(s.student.name)}</b></a><div class="small muted">${esc(s.student.section || "—")}${s.student.group ? " · G" + esc(s.student.group) : ""}</div></td>
        <td><b>${overallOf(s.progress)}%</b></td>
        <td class="nowrap">${tot.max ? `${tot.got}/${tot.max}` : "—"}</td>
        ${TOPICS.map(t => {
          const p = s.progress[t.id]; const qp = quizPct(p); const d = actsDone(p); const r = studentActPts(k, t.id);
          return `<td class="gcell"><span class="${qp !== null && qp >= 70 ? "okt" : ""}">Q ${qp === null ? "—" : qp + "%"}</span><br>A ${d}/${t.activities.length}${r.max ? `<br>S ${r.got}/${r.max}` : ""}</td>`;
        }).join("")}</tr>`;
      }).join("")}</tbody></table></div>` : `<div class="empty card"><p><b>No students yet.</b></p><p class="muted small">Ask students to open <i>My Grades</i> and click <i>Export progress for instructor (.json)</i>, then import the files here.</p></div>`}
      <p class="small muted note">🔒 Gradebook data stays in this browser. Export the CSV to keep a copy or upload grades elsewhere.</p>`;
    const fileIn = document.getElementById("gbFile");
    fileIn.onchange = async () => {
      let ok = 0; const bad = [];
      for (const f of Array.from(fileIn.files)) {
        try {
          const d = JSON.parse(await f.text());
          if (!d || typeof d !== "object" || !d.student || !String(d.student.name || "").trim() || !d.progress || typeof d.progress !== "object") throw new Error("bad");
          const student = { name: String(d.student.name).trim().slice(0, 120), section: String(d.student.section || "").slice(0, 60), group: String(d.student.group || "").slice(0, 4) };
          state.gradebook.students[gbKey(student)] = { student, exportedAt: String(d.exportedAt || ""), importedAt: new Date().toISOString(), progress: cleanProgress(d.progress) };
          ok++;
        } catch (e) { bad.push(f.name); }
      }
      save(); gradebook();
      toast(`Imported ${ok} file${ok === 1 ? "" : "s"}${bad.length ? ` · skipped ${bad.length} invalid (${bad.join(", ")})` : ""}`);
    };
    document.getElementById("gbCsv").onclick = exportGradebookCSV;
    document.getElementById("gbClear").onclick = () => {
      if (confirm("Remove all imported students and rubric scores from this browser?")) { state.gradebook = { students: {}, scores: {} }; save(); gradebook(); }
    };
  }

  function exportGradebookCSV() {
    const head = ["Student", "Section", "Group", "Exported at"];
    TOPICS.forEach(t => head.push(`G${t.id} Quiz %`, `G${t.id} Activities submitted`, `G${t.id} Activity points`, `G${t.id} Module %`));
    head.push("Activity points earned", "Activity points possible (scored)", "Overall progress %");
    const rows = [head];
    Object.entries(state.gradebook.students).sort((a, b) => a[1].student.name.localeCompare(b[1].student.name)).forEach(([k, s]) => {
      const r = [s.student.name, s.student.section, s.student.group, s.exportedAt];
      TOPICS.forEach(t => {
        const p = s.progress[t.id]; const pts = studentActPts(k, t.id); const qp = quizPct(p);
        r.push(qp === null ? "" : qp, `${actsDone(p)}/${t.activities.length}`, pts.max ? `${pts.got}/${pts.max}` : "", pctOf(t, s.progress));
      });
      const tot = studentTotals(k);
      r.push(tot.got, tot.max, overallOf(s.progress));
      rows.push(r);
    });
    download(`${fileSafe(COURSE.code)}-gradebook-${todayISO()}.csv`, toCSV(rows), "text/csv");
    toast("Gradebook CSV downloaded");
  }

  function gradeStudent(k) {
    const s = state.gradebook.students[k];
    if (!s) { view.innerHTML = `<h1>Student not found</h1><p><a href="#/gradebook">← Back to gradebook</a></p>`; return; }
    const tot = studentTotals(k);
    const mods = TOPICS.map(t => {
      const p = s.progress[t.id] || { acts: {} }; const qp = quizPct(p);
      const acts = t.activities.map((a, n) => {
        const sub = p.acts[n];
        if (!sub || !(sub.submitted || sub.text)) return "";
        const sc = scoreArr(k, t.id, n);
        return `<div class="gb-act">
          <div class="gb-act-head"><b>Activity ${n + 1}: ${esc(a.title)}</b> ${sub.submitted ? '<span class="pill ok">Done</span>' : '<span class="pill">Draft</span>'} <span class="small muted">${esc(sub.at)}</span></div>
          <div class="answer">${esc(sub.text) || '<span class="muted">(no answer text)</span>'}</div>
          <table class="t rubric"><thead><tr><th>Rubric criterion</th><th style="width:130px">Score</th></tr></thead><tbody>
            ${(a.rubric || []).map((r, c) => `<tr><td>${esc(r.criteria)}</td><td class="nowrap"><input type="number" class="score-in" min="0" max="${Number(r.points) || 0}" step="0.5"
              data-t="${t.id}" data-n="${n}" data-c="${c}" value="${sc[c] ?? ""}" aria-label="${esc(r.criteria)} score"> / ${esc(r.points)}</td></tr>`).join("")}
            <tr><td style="text-align:right"><b>Total</b></td><td><b id="tot-${t.id}-${n}">${isScored(k, t.id, n) ? scoreTotal(k, t.id, n) : "—"}</b> / ${rubricMax(a)}</td></tr>
          </tbody></table></div>`;
      }).join("");
      if (!acts && qp === null) return "";
      return `<div class="card gb-mod"><h3>G${t.id} · ${esc(t.title)}</h3>
        <p class="small muted">Quiz best: ${qp === null ? "—" : `${p.quiz.best}/${p.quiz.total} (${qp}%, ${p.quiz.attempts} attempt${p.quiz.attempts === 1 ? "" : "s"})`} · Slides viewed: ${p.seen.length}/${t.slides.length} · Module progress: ${pctOf(t, s.progress)}%</p>
        ${acts || '<p class="small muted">No activity answers.</p>'}</div>`;
    }).join("");
    view.innerHTML = `<div class="crumbs"><a href="#/gradebook">Gradebook</a> / ${esc(s.student.name)}</div>
      <h1>${esc(s.student.name)}</h1>
      <p class="muted" style="margin:0">${esc(s.student.section || "No section")}${s.student.group ? " · Group " + esc(s.student.group) : ""} · exported ${esc(s.exportedAt ? new Date(s.exportedAt).toLocaleString() : "—")}</p>
      <div class="stats">
        <div class="stat"><b>${overallOf(s.progress)}%</b><span>Overall progress</span></div>
        <div class="stat"><b>${TOPICS.filter(t => pctOf(t, s.progress) === 100).length}/${TOPICS.length}</b><span>Modules completed</span></div>
        <div class="stat"><b id="ptsTot">${tot.max ? `${tot.got}/${tot.max}` : "—"}</b><span>Activity points (scored)</span></div>
      </div>
      <p class="small muted">Scores save automatically. Each activity is scored against its rubric (total 30 points).</p>
      ${mods || '<p class="muted">This student has not taken quizzes or answered activities yet.</p>'}
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:16px">
        <a class="btn ghost" href="#/gradebook">← Back to gradebook</a>
        <button class="btn ghost danger" id="gbRemove">Remove student</button>
      </div>`;
    view.querySelectorAll(".score-in").forEach(inp => inp.oninput = () => {
      const { t, n, c } = inp.dataset; const max = Number(inp.max);
      let v = inp.value === "" ? null : Number(inp.value);
      if (v !== null) { if (isNaN(v)) v = null; else v = Math.min(max, Math.max(0, v)); }
      const sc = state.gradebook.scores; sc[k] = sc[k] || {}; sc[k][t] = sc[k][t] || {};
      const arr = sc[k][t][n] = sc[k][t][n] || [];
      arr[c] = v; for (let i = 0; i < arr.length; i++) if (arr[i] === undefined) arr[i] = null;
      save();
      document.getElementById(`tot-${t}-${n}`).textContent = isScored(k, t, n) ? scoreTotal(k, t, n) : "—";
      const tt = studentTotals(k); document.getElementById("ptsTot").textContent = tt.max ? `${tt.got}/${tt.max}` : "—";
    });
    view.querySelectorAll(".score-in").forEach(inp => inp.onchange = () => { if (inp.value !== "" && Number(inp.value) > Number(inp.max)) inp.value = inp.max; });
    document.getElementById("gbRemove").onclick = () => {
      if (!confirm(`Remove ${s.student.name} and their scores from the gradebook?`)) return;
      delete state.gradebook.students[k]; delete state.gradebook.scores[k]; save(); location.hash = "#/gradebook";
    };
  }

  // ---------------------------------------------------------------- topic
  function topic(id, tab, sub) {
    keyHandler = null; // never let the slide keyboard handler leak into other tabs
    const t = byId(id);
    if (!t) {
      setNav("modules");
      view.innerHTML = `<div class="crumbs"><a href="#/modules">Modules</a></div><h1>Module not found</h1>
        <p class="muted">There is no group topic “${esc(id || "")}”.</p><a class="btn ghost" href="#/modules">← Back to modules</a>`;
      return;
    }
    setNav("modules");
    cur().last = t.id; save();
    const tabs = [["overview", "Overview"], ["slides", "Slides (PPT)"], ["lesson", "Reading"], ["quiz", "Quiz"], ["activities", "Activities"], ["glossary", "Glossary"]];
    if (isIns()) tabs.push(["answers", "Answer Key"]);
    if (!tabs.some(([k]) => k === tab)) tab = "overview";
    const prev = byId(t.id - 1), nxt = byId(t.id + 1);
    const mine = !isIns() && String(U().group) === String(t.id);
    view.innerHTML = `
      <div class="crumbs"><a href="#/modules">Modules</a> / Group ${t.id}</div>
      <div class="eyebrow">Group ${t.id} · ${esc(t.duration || "")}</div>
      <h1>${esc(t.title)}</h1>
      <p class="muted" style="margin:0">${esc(t.focus)}</p>
      <div class="topic-meta">${dueBadge(t)}${mine ? '<span class="pill blue">★ Your group</span>' : ""}</div>
      ${isIns() ? "" : `<div style="display:flex;align-items:center;gap:10px;margin-top:10px;max-width:360px">
        <div class="progress ${pct(t) === 100 ? "ok" : ""}" style="flex:1"><div style="width:${pct(t)}%"></div></div><span class="small muted">${pct(t)}% complete</span>
      </div>`}
      <div class="tabs" role="tablist">${tabs.map(([k, l]) => `<button role="tab" aria-selected="${k === tab}" data-tab="${k}" class="${k === tab ? "active" : ""}">${l}</button>`).join("")}</div>
      <section id="tabBody"></section>
      <div class="pager">
        ${prev ? `<a class="btn ghost" href="#/topic/${prev.id}">← Group ${prev.id}: ${esc(prev.title)}</a>` : "<span></span>"}
        ${nxt ? `<a class="btn ghost" href="#/topic/${nxt.id}">Group ${nxt.id}: ${esc(nxt.title)} →</a>` : ""}
      </div>`;
    view.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => { history.replaceState(null, "", `#/topic/${t.id}/${b.dataset.tab}`); topic(t.id, b.dataset.tab); });
    const body = document.getElementById("tabBody");
    ({ overview, slides, lesson, quiz, activities, glossary, answers: answerKey })[tab](t, body, sub);
  }

  function overview(t, el) {
    el.innerHTML = `<div class="two">
      <div>
        <h3>About this module</h3><p>${esc(t.summary)}</p>
        <h3 style="margin-top:20px">Learning objectives</h3>
        <ul class="clean">${t.objectives.map(o => `<li>${esc(o)}</li>`).join("")}</ul>
      </div>
      <div class="card">
        <h3>In this module</h3>
        <ul class="clean" style="list-style:none;padding:0">
          <li>📽️ ${t.slides.length} presentation slides</li>
          <li>📖 ${t.lesson.length} reading sections</li>
          <li>📝 ${t.quiz.length}-item quiz</li>
          <li>🛠️ ${t.activities.length} hands-on activities</li>
          <li>🔤 ${t.glossary.length} key terms</li>
          ${dueOf(t.id) ? `<li>📅 Due ${fmtDate(dueOf(t.id))}</li>` : ""}
        </ul>
        <button class="btn" style="width:100%;justify-content:center;margin-top:10px" data-go="slides">Start with the slides →</button>
        <a class="btn ghost" style="width:100%;justify-content:center;margin-top:8px" href="${pptxName(t)}" download>⬇ Download PPT</a>
      </div></div>`;
    el.querySelector("[data-go]").onclick = () => { location.hash = `#/topic/${t.id}/slides`; };
  }

  // Slide routes are 1-based: #/topic/6/slides/3 opens "Slide 3 of N".
  function slides(t, el, start) {
    const p = prog(t.id);
    let i = Math.min(t.slides.length - 1, Math.max(0, (parseInt(start, 10) || 1) - 1)), showNotes = false;
    el.innerHTML = `
      <div class="deck" id="deck"><div id="slideBox"></div>
        <div class="deck-bar">
          <span class="count" id="count"></span>
          <button class="btn ghost" id="notesBtn">🗒 Notes</button>
          <button class="btn ghost" id="fsBtn">⛶ Present</button>
          <a class="btn ghost" href="${pptxName(t)}" download>⬇ PPT</a>
          <button class="btn ghost" id="prevBtn" aria-label="Previous slide">←</button>
          <button class="btn" id="nextBtn">Next →</button>
        </div>
      </div>
      <div class="notes" id="notes" style="display:none"></div>
      <div class="thumbs" id="thumbs"></div>
      <p class="small muted">Tip: use ← → arrow keys to navigate, F for full-screen presentation mode.</p>`;
    const box = el.querySelector("#slideBox");
    function draw() {
      const s = t.slides[i];
      const isTitle = i === 0;
      box.innerHTML = isTitle
        ? `<div class="slide title-slide"><div class="eyebrow">Group ${t.id} · ${esc(COURSE.name)}</div><h2>${esc(s.title)}</h2>
            <div class="sub">${(s.bullets || []).map(esc).join("<br>")}</div><span class="tag">${i + 1} / ${t.slides.length}</span></div>`
        : `<div class="slide"><h2>${esc(s.title)}</h2><ul>${(s.bullets || []).map(b => `<li>${esc(b)}</li>`).join("")}</ul>
            ${s.example ? `<pre>${esc(s.example)}</pre>` : ""}<span class="tag">Group ${t.id} · ${i + 1} / ${t.slides.length}</span></div>`;
      el.querySelector("#count").textContent = `Slide ${i + 1} of ${t.slides.length}`;
      el.querySelector("#prevBtn").disabled = i === 0;
      el.querySelector("#nextBtn").textContent = i === t.slides.length - 1 ? "Take the quiz →" : "Next →";
      const n = el.querySelector("#notes");
      n.style.display = showNotes ? "" : "none";
      n.innerHTML = `<b>Speaker notes:</b> ${esc(s.notes || "—")}`;
      if (!p.seen.includes(i)) { p.seen.push(i); save(); }
      el.querySelector("#thumbs").innerHTML = t.slides.map((s2, k) =>
        `<button data-k="${k}" class="${k === i ? "on" : ""} ${p.seen.includes(k) ? "seen" : ""}" title="${esc(s2.title)}">${k + 1}</button>`).join("");
      el.querySelectorAll("#thumbs button").forEach(b => b.onclick = () => { i = +b.dataset.k; draw(); });
      history.replaceState(null, "", `#/topic/${t.id}/slides/${i + 1}`);
    }
    const go = d => {
      if (i + d >= t.slides.length) { location.hash = `#/topic/${t.id}/quiz`; return; }
      i = Math.max(0, i + d); draw();
    };
    el.querySelector("#prevBtn").onclick = () => go(-1);
    el.querySelector("#nextBtn").onclick = () => go(1);
    el.querySelector("#notesBtn").onclick = () => { showNotes = !showNotes; draw(); };
    const fs = () => { const d = el.querySelector("#deck"); document.fullscreenElement ? document.exitFullscreen() : d.requestFullscreen?.(); };
    el.querySelector("#fsBtn").onclick = fs;
    keyHandler = e => {
      if (/input|textarea|select|button/i.test((document.activeElement || {}).tagName || "") && e.key === " ") return;
      if (/input|textarea|select/i.test((document.activeElement || {}).tagName || "")) return;
      if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") { e.preventDefault(); if (i < t.slides.length - 1) go(1); }
      if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); go(-1); }
      if (e.key === "f" || e.key === "F") fs();
    };
    draw();
  }

  function lesson(t, el) {
    const refs = Array.isArray(t.references) ? t.references.filter(Boolean) : [];
    el.innerHTML = `<div class="lesson" style="max-width:760px">
      ${t.lesson.map(s => `<h3>${esc(s.heading)}</h3>${String(s.body).split(/\n\n+/).map(par => `<p>${esc(par)}</p>`).join("")}`).join("")}
      ${refs.length ? `<h3 class="refs-h">References</h3><ul class="refs">${refs.map(r => `<li>${esc(r)}</li>`).join("")}</ul>` : ""}
      <div class="card" style="margin-top:28px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
        <span>Ready to check your understanding?</span><a class="btn" href="#/topic/${t.id}/quiz">Take the quiz →</a>
      </div></div>`;
  }

  function quiz(t, el) {
    const p = prog(t.id);
    const total = t.quiz.length;
    // Choice order is shuffled on every attempt; each radio's value is the ORIGINAL choice index.
    el.innerHTML = `
      ${p.quiz ? `<p class="muted small">Best score: <b>${p.quiz.best}/${p.quiz.total}</b> · Attempts: ${p.quiz.attempts}</p>` : ""}
      <div id="scoreBox"></div>
      <form id="qForm">${t.quiz.map((q, n) => `
        <div class="q" id="q${n}"><div class="qn">${n + 1}. ${esc(q.q)}</div>
          ${shuffle(q.choices.map((_, k) => k)).map(k => `<label class="choice"><input type="radio" name="q${n}" value="${k}"><span>${esc(q.choices[k])}</span></label>`).join("")}
          <div class="explain" style="display:none"></div>
        </div>`).join("")}
        <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
          <button class="btn" type="submit">Submit answers</button>
          <span class="small muted" id="answered">0 of ${total} answered</span>
        </div>
      </form>`;
    const form = el.querySelector("#qForm");
    form.onchange = () => { el.querySelector("#answered").textContent = `${[...new FormData(form).keys()].length} of ${total} answered`; };
    form.onsubmit = e => {
      e.preventDefault();
      const fd = new FormData(form);
      const missing = t.quiz.findIndex((_, n) => !fd.has("q" + n));
      if (missing !== -1 && !confirm(`You have unanswered questions (first: #${missing + 1}). Submit anyway?`)) {
        document.getElementById("q" + missing).scrollIntoView({ behavior: "smooth", block: "center" }); return;
      }
      let score = 0;
      t.quiz.forEach((q, n) => {
        const box = document.getElementById("q" + n);
        const pick = fd.has("q" + n) ? Number(fd.get("q" + n)) : -1;
        if (pick === q.answer) score++;
        box.querySelectorAll(".choice").forEach(c => {
          const inp = c.querySelector("input"), v = Number(inp.value);
          c.classList.toggle("correct", v === q.answer);
          c.classList.toggle("wrong", v === pick && pick !== q.answer);
          inp.disabled = true;
        });
        const ex = box.querySelector(".explain");
        ex.style.display = ""; ex.innerHTML = `${pick === q.answer ? "✅ Correct." : "❌ " + (pick === -1 ? "Not answered." : "Incorrect.")} ${esc(q.explain || "")}`;
      });
      p.attempts = (p.attempts || 0) + 1;
      p.quiz = { last: score, best: Math.max(score, p.quiz ? p.quiz.best : 0), total, attempts: p.attempts };
      save();
      const pass = score / total >= PASS;
      el.querySelector("#scoreBox").innerHTML = `<div class="score ${pass ? "pass" : "fail"}"><b>${score}/${total}</b>
        <div><div style="font-weight:600">${pass ? "Great job — you passed!" : "Keep going — review the slides and try again."}</div>
        <div class="small">${Math.round(score / total * 100)}% · Passing is 70%</div></div>
        <button class="btn ghost" style="margin-left:auto" id="retry">Retry</button></div>`;
      el.querySelector("#retry").onclick = () => quiz(t, el);
      form.querySelector("button[type=submit]").disabled = true;
      el.querySelector("#scoreBox").scrollIntoView({ behavior: "smooth" });
    };
  }

  function activities(t, el) {
    const p = prog(t.id);
    el.innerHTML = t.activities.map((a, n) => {
      const saved = p.acts[n] || {};
      return `<div class="card act">
        <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap">
          <h3>Activity ${n + 1}: ${esc(a.title)}</h3>
          <div><span class="pill">${esc(a.type)}</span> <span class="pill">${esc(a.minutes)} min</span> <span class="pill">${rubricMax(a)} pts</span>
          ${saved.submitted ? '<span class="pill ok">Done ✓</span>' : ""}</div>
        </div>
        <ol>${a.instructions.map(s => `<li>${esc(s)}</li>`).join("")}</ol>
        <p><b>Deliverable:</b> ${esc(a.deliverable)}</p>
        ${a.rubric && a.rubric.length ? `<div class="table-wrap" style="margin:10px 0 14px"><table class="t"><thead><tr><th>Criteria</th><th style="width:80px">Points</th></tr></thead>
          <tbody>${a.rubric.map(r => `<tr><td>${esc(r.criteria)}</td><td>${esc(r.points)}</td></tr>`).join("")}</tbody></table></div>` : ""}
        <label class="small" for="ans${n}" style="font-weight:600">Your answer / notes</label>
        <textarea id="ans${n}" placeholder="Type your work here. It is saved automatically in this browser and included when you export your progress for the instructor.">${esc(saved.text || "")}</textarea>
        <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;align-items:center">
          <button class="btn" data-submit="${n}">Save &amp; mark done</button>
          <button class="btn ghost" data-dl="${n}">⬇ Download as .txt</button>
          <span class="small muted" id="st${n}">${saved.at ? (saved.submitted ? "Marked done · " : "Draft saved · ") + esc(saved.at) : ""}</span>
        </div>
      </div>`;
    }).join("") + (isIns() ? "" : `<p class="small muted">Your answers are part of the .json file you export from <a href="#/grades">My Grades</a> for your instructor.</p>`);
    t.activities.forEach((a, n) => {
      const ta = el.querySelector("#ans" + n);
      ta.oninput = () => {
        p.acts[n] = Object.assign(p.acts[n] || {}, { text: ta.value, at: new Date().toLocaleString() });
        save(); el.querySelector("#st" + n).textContent = "Saved";
      };
    });
    el.querySelectorAll("[data-submit]").forEach(b => b.onclick = () => {
      const n = b.dataset.submit, ta = el.querySelector("#ans" + n);
      if (!ta.value.trim()) { toast("Write your answer first"); ta.focus(); return; }
      p.acts[n] = { text: ta.value, submitted: true, at: new Date().toLocaleString() };
      save(); toast("Saved and marked done ✓"); activities(t, el);
    });
    el.querySelectorAll("[data-dl]").forEach(b => b.onclick = () => {
      const n = b.dataset.dl, a = t.activities[n], u = U();
      const txt = `Group ${t.id}: ${t.title}\nActivity ${+n + 1}: ${a.title}\nStudent: ${u.name}${u.section ? " (" + u.section + ")" : ""}\nDate: ${new Date().toLocaleString()}\n\n${el.querySelector("#ans" + n).value}`;
      download(`G${pad(t.id)}-Activity${+n + 1}-${fileSafe(u.name)}.txt`, txt, "text/plain");
    });
  }

  function glossary(t, el) {
    el.innerHTML = `<dl class="gloss">${t.glossary.map(g => `<div><dt>${esc(g.term)}</dt><dd>${esc(g.definition)}</dd></div>`).join("")}</dl>`;
  }

  function answerKey(t, el) {
    const L = k => String.fromCharCode(65 + k);
    el.innerHTML = `<div class="notice">🔑 Instructor only — this tab is hidden from students. Letters refer to the original choice order (students see choices shuffled).</div>
      <h3 style="margin-top:16px">Quiz answer key (${t.quiz.length} items)</h3>
      <ol class="akey">${t.quiz.map(q => `<li><div class="qn">${esc(q.q)}</div>
        <div class="ans">✔ ${L(q.answer)}. ${esc(q.choices[q.answer])}</div>
        ${q.explain ? `<div class="small muted">${esc(q.explain)}</div>` : ""}</li>`).join("")}</ol>
      <h3 style="margin-top:24px">Activity rubrics</h3>
      ${t.activities.map((a, n) => `<div class="card act"><h3>Activity ${n + 1}: ${esc(a.title)} <span class="pill">${rubricMax(a)} pts</span></h3>
        <p class="small"><b>Deliverable:</b> ${esc(a.deliverable)}</p>
        <div class="table-wrap"><table class="t"><thead><tr><th>Criteria</th><th style="width:80px">Points</th></tr></thead>
        <tbody>${(a.rubric || []).map(r => `<tr><td>${esc(r.criteria)}</td><td>${esc(r.points)}</td></tr>`).join("")}</tbody></table></div></div>`).join("")}`;
  }

  // ---------------------------------------------------------------- search
  const sInput = document.getElementById("search"), sRes = document.getElementById("searchResults");
  const snippet = (text, q) => {
    const s = String(text), i = s.toLowerCase().indexOf(q);
    if (i < 0) return s.slice(0, 90);
    const a = Math.max(0, i - 40);
    return (a ? "…" : "") + s.slice(a, i + q.length + 50) + (i + q.length + 50 < s.length ? "…" : "");
  };
  sInput.addEventListener("input", () => {
    const q = sInput.value.trim().toLowerCase();
    if (q.length < 2 || !cur()) { sRes.style.display = "none"; return; }
    const hits = [];
    TOPICS.forEach(t => {
      if ((t.title + " " + t.focus).toLowerCase().includes(q)) hits.push({ href: `#/topic/${t.id}`, title: `Group ${t.id}: ${t.title}`, sub: t.focus, w: 0 });
      t.glossary.forEach(g => { if (g.term.toLowerCase().includes(q)) hits.push({ href: `#/topic/${t.id}/glossary`, title: g.term, sub: `Glossary · Group ${t.id}`, w: 1 }); });
      t.slides.forEach((s, k) => {
        const inTitle = s.title.toLowerCase().includes(q);
        const b = (s.bullets || []).find(x => String(x).toLowerCase().includes(q));
        if (inTitle || b) hits.push({ href: `#/topic/${t.id}/slides/${k + 1}`, title: s.title, sub: `Slide ${k + 1} · Group ${t.id}${b ? " — " + snippet(b, q) : ""}`, w: inTitle ? 2 : 3 });
      });
      t.lesson.forEach(s => {
        const inHead = String(s.heading).toLowerCase().includes(q);
        if (inHead || String(s.body).toLowerCase().includes(q)) hits.push({ href: `#/topic/${t.id}/lesson`, title: s.heading, sub: `Reading · Group ${t.id} — ${snippet(inHead ? s.body : s.body, q)}`, w: inHead ? 2 : 4 });
      });
    });
    hits.sort((a, b) => a.w - b.w);
    sRes.innerHTML = hits.slice(0, 15).map(h => `<a href="${h.href}">${esc(h.title)}<small>${esc(h.sub)}</small></a>`).join("") || '<a class="muted">No results</a>';
    sRes.style.display = "block";
  });
  sRes.addEventListener("click", () => { sRes.style.display = "none"; sInput.value = ""; });
  document.addEventListener("click", e => { if (!e.target.closest(".search")) sRes.style.display = "none"; });
  document.getElementById("menuBtn").onclick = () => document.getElementById("sidebar").classList.toggle("open");

  // ---------------------------------------------------------------- router
  function route() {
    keyHandler = null;
    renderChrome();
    if (!cur()) return welcome();
    const parts = location.hash.replace(/^#\/?/, "").split("/");
    const ins = isIns();
    switch (parts[0]) {
      case "topic": topic(parts[1], parts[2], parts[3]); break;
      case "modules": modules(); break;
      case "syllabus": syllabus(); break;
      case "grades": ins ? gradebook() : grades(); break;
      case "announcements": ins ? announcements() : home(); break;
      case "duedates": ins ? duedates() : home(); break;
      case "gradebook": ins ? gradebook(parts[1]) : home(); break;
      default: home();
    }
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);
  route();
})();
