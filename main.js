(() => {
  const S = window.SITE || { members: [], results: [], writeups: [] };
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safeUrl = (u) => (/^(https?:|mailto:|\/|\.\/|[\w-]+\/|#)/i.test(String(u || "")) ? esc(u) : "#");
  const $ = (id) => document.getElementById(id);

  // ── members ────────────────────────────────────────
  const initials = (h) => (h || "?").replace(/[^a-z0-9]/gi, "").slice(0, 2).toUpperCase() || "?";
  $("members-grid").innerHTML = (S.members || []).map((m) => {
    const avatar = m.avatar
      ? `<img src="${safeUrl(m.avatar)}" alt="${esc(m.handle)}" loading="lazy">`
      : m.placeholder ? "?" : esc(initials(m.handle));
    const links = Object.entries(m.links || {})
      .map(([k, v]) => `<a href="${safeUrl(v)}" target="_blank" rel="noopener">${esc(k)}</a>`).join("");
    return `<article class="member${m.placeholder ? " placeholder" : ""}">
      <div class="avatar">${avatar}</div>
      <h3>${esc(m.handle)}</h3>
      ${m.name ? `<p class="rname">${esc(m.name)}</p>` : ""}
      ${m.role ? `<span class="role">${esc(m.role)}</span>` : ""}
      ${links ? `<div class="mlinks">${links}</div>` : ""}
    </article>`;
  }).join("");

  // ── results ────────────────────────────────────────
  const empty = (big, small) => `<div class="empty"><p class="big">${big}</p><p class="small">${small}</p></div>`;
  // Results come from ctftime.json (kept fresh by the "Sync CTFtime results" GitHub Action)
  // plus any manual entries in data.js (e.g. events that aren't on CTFtime).
  const renderResults = (ct) => {
    const seen = new Set();
    const results = [...(S.results || []), ...((ct && ct.results) || [])]
      .filter((r) => { const k = String(r.event).toLowerCase(); return seen.has(k) ? false : seen.add(k); })
      .sort((a, b) => String(b.date).localeCompare(String(a.date)));

    const stats = [];
    if (results.length) stats.push([results.length, "events played"]);
    const best = results.reduce((m, r) => (Number(r.place) > 0 && (!m || Number(r.place) < m) ? Number(r.place) : m), 0);
    if (best) stats.push([`#${best}`, "best finish"]);
    if (ct && ct.rating_place) stats.push([`#${ct.rating_place}`, `world ${ct.season}`]);
    if (ct && ct.country_place) stats.push([`#${ct.country_place}`, `Romania ${ct.season}`]);
    const statsHtml = stats.length
      ? `<div class="stats">${stats.map(([v, k]) => `<div class="stat"><b>${esc(v)}</b><span>${esc(k)}</span></div>`).join("")}</div>`
      : "";
    const synced = ct && ct.updated
      ? `<p class="synced"><span class="dot"></span>synced from CTFtime · last change ${esc(ct.updated.replace("T", " ").replace("Z", " UTC"))}</p>`
      : "";

    $("results-box").innerHTML = results.length
      ? `${statsHtml}<div class="table-wrap"><table>
          <thead><tr><th>Event</th><th>Date</th><th>Place</th><th>Points</th></tr></thead>
          <tbody>${results.map((r) => `<tr>
            <td>${r.link ? `<a href="${safeUrl(r.link)}" target="_blank" rel="noopener">${esc(r.event)}</a>` : esc(r.event)}</td>
            <td class="num">${esc(r.date)}</td>
            <td class="place">#${esc(r.place)}${r.of ? `<span class="dim"> / ${esc(r.of)}</span>` : ""}</td>
            <td class="num">${esc(r.points ?? "—")}</td>
          </tr>`).join("")}</tbody></table></div>${synced}`
      : empty("$ cat results.log", "// no results yet: first competitions loading…");
  };
  renderResults(null);
  fetch("ctftime.json", { cache: "no-cache" })
    .then((r) => (r.ok ? r.json() : null))
    .then((ct) => ct && renderResults(ct))
    .catch(() => {});

  // ── writeups ───────────────────────────────────────
  const writeups = S.writeups || [];
  $("writeups-box").innerHTML = writeups.length
    ? `<div class="writeups">${writeups.map((w) => `<a class="writeup" href="${safeUrl(w.link)}">
        <div class="meta"><span class="cat">${esc(w.category)}</span><span>${esc(w.date)}</span>${w.author ? `<span>by ${esc(w.author)}</span>` : ""}</div>
        <h3>${esc(w.title)}</h3>
        <p class="ev">${esc(w.event)}</p>
      </a>`).join("")}</div>`
    : empty("$ ls writeups/", "// empty for now: writeups drop after the flags do");

  // ── typed terminal ─────────────────────────────────
  const lines = [
    "whoami",
    "cat motto.txt  # soft outside. hardcore inside.",
    "sudo -l  # (ALL) NOPASSWD: ALL",
    "./exploit --target ctf --mode hardcore",
    "cat flag.txt  # vrc{h4ck_th3_b34r}",
  ];
  const typed = $("typed");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) {
    typed.textContent = lines[1];
  } else {
    let li = 0, ci = 0, deleting = false;
    const tick = () => {
      const line = lines[li];
      if (!deleting) {
        typed.textContent = line.slice(0, ++ci);
        if (ci === line.length) { deleting = true; return setTimeout(tick, 1800); }
        setTimeout(tick, 45 + Math.random() * 60);
      } else {
        typed.textContent = line.slice(0, --ci);
        if (ci === 0) { deleting = false; li = (li + 1) % lines.length; return setTimeout(tick, 350); }
        setTimeout(tick, 18);
      }
    };
    tick();
  }

  // ── mobile nav ─────────────────────────────────────
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".nav-links");
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  nav.addEventListener("click", (e) => { if (e.target.tagName === "A") { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); } });

  // ── copy-to-clipboard ─────────────────────────────
  // Any element with class="copy" or a data-copy attribute copies on click:
  //   <button class="copy" data-copy="text to copy">label</button>
  // Without data-copy it copies its own text. data-copied="..." changes the confirmation text.
  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = Object.assign(document.createElement("textarea"), { value: text });
      ta.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
  };
  document.addEventListener("click", async (e) => {
    const el = e.target.closest(".copy, [data-copy]");
    if (!el) return;
    e.preventDefault();
    const text = el.dataset.copy ?? el.textContent.trim();
    try {
      await copyText(text);
      el.dataset.state = "copied";
      el.setAttribute("data-tip", el.dataset.copied || "copied!");
    } catch {
      el.dataset.state = "failed";
      el.setAttribute("data-tip", "copy failed");
    }
    clearTimeout(el._copyT);
    el._copyT = setTimeout(() => { delete el.dataset.state; }, 1500);
  });

  $("year").textContent = new Date().getFullYear();

  // ── background: drifting hex rain ─────────────────
  const cv = $("bg");
  if (!cv || reduce) return;
  const ctx = cv.getContext("2d");
  const chars = "0123456789abcdef{}/$#<>";
  let w, h, cols, drops;
  const size = 16;
  const resize = () => {
    w = cv.width = innerWidth; h = cv.height = innerHeight;
    cols = Math.ceil(w / size);
    drops = Array.from({ length: cols }, () => Math.random() * -h / size);
  };
  resize();
  addEventListener("resize", resize);
  ctx.font = `${size - 4}px JetBrains Mono, monospace`;
  let last = 0;
  const draw = (t) => {
    requestAnimationFrame(draw);
    if (t - last < 70) return;
    last = t;
    ctx.fillStyle = "rgba(11, 7, 22, 0.18)";
    ctx.fillRect(0, 0, w, h);
    ctx.font = `${size - 4}px JetBrains Mono, monospace`;
    for (let i = 0; i < cols; i++) {
      if (Math.random() > 0.35) continue;
      const y = drops[i] * size;
      ctx.fillStyle = Math.random() > 0.97 ? "#d9bfff" : "rgba(150, 90, 255, 0.55)";
      ctx.fillText(chars[(Math.random() * chars.length) | 0], i * size, y);
      drops[i] = y > h && Math.random() > 0.975 ? 0 : drops[i] + 1;
    }
  };
  requestAnimationFrame(draw);
})();
