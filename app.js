(function () {
  "use strict";
  var C = window.QUIZ_CONFIG, Q = window.QUESTIONS || [], CATS = C.categories;
  var app = document.getElementById("app");
  var KEY = "assalam_adult_quiz_v1";
  var LAB = [["أ", "A"], ["ب", "B"], ["ج", "C"], ["د", "D"]];
  var byId = {}; Q.forEach(function (q) { byId[q.id] = q; });
  var timerHandle = null;

  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  var S = load();
  S.name = S.name || ""; S.best = S.best || {}; S.theme = S.theme || "light"; S.timer = !!S.timer;
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function catOf(id) { return CATS.filter(function (c) { return c.id === id; })[0]; }
  function inCat(id) { return Q.filter(function (q) { return q.category === id; }); }
  function setTheme() { document.documentElement.setAttribute("data-theme", S.theme); }
  function stopTimer() { if (timerHandle) { clearInterval(timerHandle); timerHandle = null; } }
  function go(view) { S.view = view; save(); render(); window.scrollTo(0, 0); }

  /* ---------- quiz state ---------- */
  function startQuiz(ids, catId, label) {
    var perm = {};
    ids.forEach(function (id) { perm[id] = C.shuffleOptions ? shuffle([0, 1, 2]) : [0, 1, 2]; });
    S.quiz = { ids: ids, idx: 0, ans: {}, perm: perm, cat: catId || null, label: label || "" };
    go("quiz");
  }
  function score() {
    var s = 0; S.quiz.ids.forEach(function (id) { if (S.quiz.ans[id] === byId[id].correctIndex) s++; });
    return s;
  }

  /* ---------- views ---------- */
  function home() {
    var inprog = S.quiz && S.quiz.idx < S.quiz.ids.length && Object.keys(S.quiz.ans).length > 0 && S.view !== "results";
    app.innerHTML =
      '<section class="card hero">' +
      '<h1>' + esc(C.titleAr) + '</h1><h2 dir="ltr">' + esc(C.titleIt) + '</h2>' +
      '<div class="badge">' + esc(C.subtitleAr) + ' / ' + esc(C.subtitleIt) + '</div>' +
      '<p class="tag">' + esc(C.taglineAr) + '</p><p class="tagit" dir="ltr">' + esc(C.taglineIt) + '</p></section>' +
      '<div class="stats"><div class="stat"><b>' + Q.length + '</b>الأسئلة / Domande</div><div class="stat"><b>' + CATS.length + '</b>الأقسام / Categorie</div></div>' +
      '<section class="card"><label class="f" for="nm">اسم المشارك / Nome del partecipante</label>' +
      '<input id="nm" type="text" maxlength="60" autocomplete="name" value="' + esc(S.name) + '" placeholder="الاسم الكامل / Nome e cognome">' +
      '<label class="chk"><input id="tm" type="checkbox"' + (S.timer ? " checked" : "") + '><span>مؤقت ' + C.timerSeconds + ' ثانية لكل سؤال / Timer di ' + C.timerSeconds + ' s per domanda</span></label></section>' +
      (inprog ? '<button class="btn gold" id="resume">متابعة المسابقة / Continua il quiz<small>' + (S.quiz.idx + 1) + ' / ' + S.quiz.ids.length + '</small></button>' : "") +
      '<button class="btn" id="startAll">ابدأ المسابقة / Inizia il Quiz</button>' +
      '<button class="btn alt" id="toCats">تصفح الأقسام / Esplora le Categorie</button>' +
      '<button class="btn alt" id="rand">اختبار عشوائي / Quiz Casuale</button>';
    document.getElementById("nm").addEventListener("input", function (e) { S.name = e.target.value; save(); });
    document.getElementById("tm").addEventListener("change", function (e) { S.timer = e.target.checked; save(); });
    document.getElementById("startAll").onclick = function () { startQuiz(Q.map(function (q) { return q.id; }), null, "كل الأقسام / Tutte le categorie"); };
    document.getElementById("toCats").onclick = function () { go("cats"); };
    document.getElementById("rand").onclick = function () { startQuiz(shuffle(Q.map(function (q) { return q.id; })), null, "عشوائي / Casuale"); };
    var r = document.getElementById("resume"); if (r) r.onclick = function () { go("quiz"); };
  }

  function cats() {
    var h = '<button class="back" id="bk">→ الرئيسية / Home</button>';
    CATS.forEach(function (c) {
      var n = inCat(c.id).length, best = S.best[c.id];
      h += '<section class="card cat"><div class="ic" aria-hidden="true">' + c.icon + '</div><div class="info"><h3>' + esc(c.ar) + '</h3><p dir="ltr">' + esc(c.it) + '</p>' +
        '<div class="meta">' + n + ' سؤال / domande' + (best != null ? ' · أفضل نتيجة / Migliore: ' + best + '%' : "") + '</div>' +
        '<div class="bar" style="margin-top:6px"><i style="width:' + (best || 0) + '%"></i></div></div>' +
        '<button class="btn" style="width:auto;min-width:92px;margin:0" data-c="' + c.id + '"' + (n ? "" : " disabled") + '>ابدأ<small>Inizia</small></button></section>';
    });
    app.innerHTML = h;
    document.getElementById("bk").onclick = function () { go("home"); };
    app.querySelectorAll("[data-c]").forEach(function (b) {
      b.onclick = function () { var c = catOf(b.getAttribute("data-c")); startQuiz(inCat(c.id).map(function (q) { return q.id; }), c.id, c.ar + " / " + c.it); };
    });
  }

  function quiz() {
    stopTimer();
    var z = S.quiz;
    if (!z || !z.ids.length) return go("home");
    if (z.idx >= z.ids.length) return go("results");
    var q = byId[z.ids[z.idx]], ans = z.ans[q.id], done = ans !== undefined, perm = z.perm[q.id] || [0, 1, 2];
    var c = catOf(q.category);
    var h = '<div class="qhead"><span>السؤال ' + (z.idx + 1) + ' من ' + z.ids.length + '</span><span>Domanda ' + (z.idx + 1) + ' di ' + z.ids.length + '</span></div>' +
      '<div class="bar"><i style="width:' + Math.round(z.idx / z.ids.length * 100) + '%"></i></div>' +
      '<div class="qhead" style="margin-top:8px"><span>' + (c ? c.icon + " " + esc(c.ar) : "") + '</span><span>' + (c ? esc(c.it) : "") + '</span></div>' +
      (S.timer && !done ? '<div class="timer" id="tm" aria-live="off"></div>' : "") +
      '<section class="card"><div class="q-ar ar">' + esc(q.questionAr) + '</div><div class="q-it it">' + esc(q.questionIt) + '</div>';
    perm.forEach(function (oi, pos) {
      var o = q.options[oi], cls = "";
      if (done) { if (oi === q.correctIndex) cls = " ok"; else if (oi === ans) cls = " bad"; }
      h += '<button class="opt' + cls + '" data-o="' + oi + '"' + (done ? " disabled" : "") + ' aria-label="' + LAB[pos][1] + '">' +
        '<span class="lab">' + LAB[pos][0] + '<small>' + LAB[pos][1] + '</small></span>' +
        '<span class="tx"><div class="oa">' + esc(o.ar) + '</div><div class="oi">' + esc(o.it) + '</div></span></button>';
    });
    if (done && ans === -1) h += '<p class="ar" style="color:var(--bad);font-weight:700">انتهى الوقت / Tempo scaduto</p>';
    h += '</section><div class="nav"><button class="btn alt" id="prev"' + (z.idx === 0 ? " disabled" : "") + '>السابق<small>Indietro</small></button>' +
      '<button class="btn" id="next"' + (done ? "" : " disabled") + '>' + (z.idx === z.ids.length - 1 ? 'إنهاء<small>Termina</small>' : 'التالي<small>Avanti</small>') + '</button></div>' +
      '<button class="back" id="quit">← الأقسام / Categorie</button>';
    app.innerHTML = h;
    app.querySelectorAll(".opt").forEach(function (b) {
      b.onclick = function () { if (z.ans[q.id] !== undefined) return; z.ans[q.id] = +b.getAttribute("data-o"); save(); quiz(); };
    });
    document.getElementById("prev").onclick = function () { if (z.idx > 0) { z.idx--; save(); quiz(); } };
    document.getElementById("next").onclick = function () { z.idx++; save(); quiz(); window.scrollTo(0, 0); };
    document.getElementById("quit").onclick = function () { stopTimer(); go("cats"); };
    if (S.timer && !done) {
      var left = C.timerSeconds, el = document.getElementById("tm");
      var tick = function () {
        el.textContent = "⏱ " + left + " s"; el.className = "timer" + (left <= 5 ? " low" : "");
        if (left <= 0) { stopTimer(); z.ans[q.id] = -1; save(); quiz(); return; }
        left--;
      };
      tick(); timerHandle = setInterval(tick, 1000);
    }
  }

  function results() {
    stopTimer();
    var z = S.quiz; if (!z) return go("home");
    var total = z.ids.length, s = score(), pct = Math.round(s / total * 100);
    if (z.cat && (S.best[z.cat] == null || pct > S.best[z.cat])) { S.best[z.cat] = pct; save(); }
    var wrong = z.ids.filter(function (id) { return z.ans[id] !== byId[id].correctIndex; });
    var msgAr = pct >= 90 ? "ممتاز! بارك الله فيك" : pct >= 70 ? "جيد جداً" : pct >= 50 ? "جيد، واصل المراجعة" : "حاول مرة أخرى";
    var msgIt = pct >= 90 ? "Eccellente! Che Allah ti benedica" : pct >= 70 ? "Molto bene" : pct >= 50 ? "Bene, continua a ripassare" : "Riprova";
    var h = '<section class="card score"><div>النتيجة / Risultato</div><div class="big">' + s + ' / ' + total + '</div>' +
      '<div style="font-size:1.4rem;font-weight:800">' + pct + '%</div><div class="bar" style="margin:10px 0"><i style="width:' + pct + '%"></i></div>' +
      '<div style="font-weight:700">' + msgAr + '</div><div class="it" style="text-align:center;color:var(--mut)">' + msgIt + '</div></section>';
    h += '<button class="btn" id="retryW"' + (wrong.length ? "" : " disabled") + '>إعادة الأسئلة الخاطئة / Riprova gli errori (' + wrong.length + ')</button>' +
      '<button class="btn alt" id="again">إعادة الاختبار / Ricomincia</button>' +
      '<button class="btn alt" id="toC">الأقسام / Categorie</button>';
    h += '<section class="card"><label class="f" for="nm2">اسم المشارك للشهادة / Nome per l\'attestato</label><input id="nm2" type="text" maxlength="60" value="' + esc(S.name) + '" placeholder="الاسم الكامل / Nome e cognome"></section>' +
      '<div class="certificate" id="cert"></div><button class="btn gold" id="print">طباعة الشهادة / Stampa attestato</button>';
    if (wrong.length) {
      h += '<h3>مراجعة الأخطاء / Revisione errori</h3>';
      wrong.forEach(function (id) {
        var q = byId[id], a = z.ans[id], co = q.options[q.correctIndex];
        h += '<div class="rev"><div class="ar"><b>' + esc(q.questionAr) + '</b></div><div class="it" style="color:var(--mut)">' + esc(q.questionIt) + '</div>' +
          '<div class="l ar"><span class="w">اخترت / Hai scelto:</span> ' + (a >= 0 ? esc(q.options[a].ar) + ' <span class="it" style="display:inline">/ ' + esc(q.options[a].it) + '</span>' : "— (انتهى الوقت / tempo scaduto)") + '</div>' +
          '<div class="l ar"><span class="c">الصحيح / Corretta:</span> ' + esc(co.ar) + ' <span class="it" style="display:inline">/ ' + esc(co.it) + '</span></div></div>';
      });
    }
    app.innerHTML = h;
    function cert() {
      var nm = S.name.trim();
      document.getElementById("cert").innerHTML = '<div class="certificate-in"><div style="font-size:2rem">✦</div><h2>شهادة مشاركة</h2><div class="itl">Attestato di partecipazione</div>' +
        '<p>' + esc(C.titleAr) + ' — ' + esc(C.subtitleAr) + '</p><p class="itl">' + esc(C.titleIt) + ' — ' + esc(C.subtitleIt) + '</p>' +
        '<div class="nm">' + (nm ? esc(nm) : "………………………") + '</div>' +
        '<p>النتيجة / Risultato: <b>' + s + ' / ' + total + ' (' + pct + '%)</b></p>' +
        '<p class="itl">' + new Date().toLocaleDateString("it-IT") + '</p><p>جمعية السلام ميزاغو · <span class="itl">Associazione Assalam Mezzago</span></p></div>';
    }
    cert();
    document.getElementById("nm2").addEventListener("input", function (e) { S.name = e.target.value; save(); cert(); });
    document.getElementById("print").onclick = function () { try { window.print(); } catch (e) {} };
    document.getElementById("retryW").onclick = function () { startQuiz(wrong.slice(), null, "الأخطاء / Errori"); };
    document.getElementById("again").onclick = function () { startQuiz(shuffle(z.ids), z.cat, z.label); };
    document.getElementById("toC").onclick = function () { go("cats"); };
  }

  function render() {
    stopTimer(); setTheme();
    var v = S.view || "home";
    if (v === "cats") cats(); else if (v === "quiz") quiz(); else if (v === "results") results(); else home();
  }

  document.getElementById("brand").onclick = function () { go("home"); };
  document.getElementById("brand").onkeydown = function (e) { if (e.key === "Enter") go("home"); };
  document.getElementById("themeBtn").onclick = function () { S.theme = S.theme === "dark" ? "light" : "dark"; save(); setTheme(); };
  render();
})();
