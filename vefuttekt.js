/* ============================================================================
   VEFÚTTEKT — tengingin við Wisdom.

   Þetta er ALLT sem reytal.is þarf að kunna: senda lén, spyrja hvort úttektin
   sé tilbúin, opna slóðina sem Wisdom skilar. Engin skýrslugerð, ekkert
   skannaraviðmót, ENGINN API-lykill — endapunktarnir eru raunverulega
   opinberir og verjast sjálfir (lénastaðfesting, netvörn, hraðamörk).

   Sjá REYTAL_INTEGRATION.md í Wisdom fyrir fullan samning.

   TVÆR REGLUR SEM MÁ EKKI BRJÓTA:
     1. Slóðin á úttektina er BÚIN TIL AF WISDOM. Hér er hún meðhöndluð sem
        ógegnsær strengur. Að setja hana saman úr auðkennum myndi brotna um
        leið og Wisdom breytir innri byggingu sinni.
     2. Framvindan er RAUNVERULEG. Hvert skref kviknar við svar frá Wisdom,
        aldrei við tímamæli. Prósentutala sem hreyfist af sjálfu sér er lygi
        sem kostar ekkert að smíða og allt að treysta á.
   ========================================================================= */
(function () {
  var API = "https://wisdom.reytal.is";
  var POLL_MS = 3000;        // hæfilegt: skönnun tekur sekúndur, ekki millisekúndur
  var MAX_WAIT_MS = 180000;  // þrjár mínútur, svo hættum við að spyrja

  var form = document.getElementById("vaForm");
  var input = document.getElementById("vaDomain");
  var hp = document.getElementById("vaHp");
  var btn = document.getElementById("vaSubmit");
  var status = document.getElementById("vaStatus");
  var steps = document.getElementById("vaSteps");
  var msg = document.getElementById("vaMsg");
  var errorBox = document.getElementById("vaError");
  var hero = document.querySelector(".va-hero");
  var mockCard = document.getElementById("mockCard");
  var mockUrl = document.getElementById("mockUrl");
  var mockBadge = document.getElementById("mockBadge");
  var scanMsg = document.getElementById("scanMsg");
  var scanElapsed = document.getElementById("scanElapsed");
  if (!form) return;

  /* ── Kortið í vinnslu ────────────────────────────────────────────────
     Textinn hér er ALLTAF sá sami og í stöðulistanum vinstra megin: hvort
     tveggja kemur frá Wisdom. Klukkan telur raunverulegar sekúndur - hún
     er þarna til að sýna að ekkert sé frosið, ekki til að gefa í skyn
     hversu langt sé eftir. Það vitum við ekki og segjumst ekki vita. */
  var elapsedTimer = null;

  function scanOn(domain) {
    if (!mockCard) return;
    if (mockUrl) mockUrl.textContent = domain || "vefurinn þinn";
    if (mockBadge) mockBadge.textContent = "Í vinnslu";
    mockCard.classList.add("is-loading");

    var t0 = Date.now();
    clearInterval(elapsedTimer);
    if (scanElapsed) scanElapsed.textContent = "0 sek";
    elapsedTimer = setInterval(function () {
      if (!scanElapsed) return;
      scanElapsed.textContent = Math.round((Date.now() - t0) / 1000) + " sek";
    }, 1000);
  }

  function scanOff() {
    clearInterval(elapsedTimer);
    elapsedTimer = null;
    if (!mockCard) return;
    mockCard.classList.remove("is-loading");
    if (mockBadge) mockBadge.textContent = "Sýnishorn";
    if (mockUrl) mockUrl.textContent = "mittfyrirtaeki.is";
  }

  var busy = false;

  function setStep(n, state) {
    var li = steps.querySelector('[data-step="' + n + '"]');
    if (li) li.setAttribute("data-state", state);
  }
  function resetSteps() {
    [1, 2, 3, 4].forEach(function (n) { setStep(n, "todo"); });
  }
  // say() skrifar á BÁÐA staði svo þeir geti ekki sagt sitt hvað
  function say(text) {
    msg.textContent = text;
    if (scanMsg) scanMsg.textContent = text;
  }
  function showError(text) {
    errorBox.textContent = text;
    errorBox.hidden = false;
    status.hidden = true;
    if (hero) hero.classList.remove("is-scanning");
    scanOff();
  }
  function clearError() {
    errorBox.hidden = true;
    errorBox.textContent = "";
  }
  function lock(on) {
    busy = on;
    btn.disabled = on;
    input.disabled = on;
    btn.querySelector(".btn-label").textContent = on ? "Augnablik…" : "Skoða vefinn";
  }

  /* Wisdom skilar tilbúnum íslenskum texta í `error`. Þessi kort eru aðeins
     öryggisnet ef svarið berst ekki (netvilla, þjónn niðri). */
  var FALLBACK = {
    // v2: úttektarvélin hleypir aðeins reytal.is að, svo prufuútgáfan segir það hreint út
    network: /(^|\.)reytal\.is$/.test(location.hostname) ? "Við náðum ekki sambandi við úttektarvélina. Reyndu aftur eftir augnablik."
      : "Við náðum ekki sambandi við úttektarvélina. Hún svarar aðeins á reytal.is, ekki í prufuútgáfunni.",
    failed: "Ekki tókst að klára úttektina að þessu sinni. Vefurinn gæti verið niðri eða svarað of hægt.",
    slow: "Þetta tekur lengri tíma en venjulega. Úttektin heldur áfram hjá okkur. Prófaðu aftur eftir smástund."
  };

  function openReport(url) {
    setStep(3, "done");
    setStep(4, "done");
    say("Úttektin er tilbúin. Opna…");
    window.location.assign(url);
  }

  function poll(auditId, startedAt) {
    if (Date.now() - startedAt > MAX_WAIT_MS) {
      setStep(3, "todo");
      say(FALLBACK.slow);
      lock(false);
      scanOff();
      return;
    }
    setTimeout(function () {
      // Ekki spyrja úr földum flipa — það hjálpar engum og telur upp í þakið.
      if (document.visibilityState === "hidden") return poll(auditId, startedAt);

      fetch(API + "/api/public/audits/" + encodeURIComponent(auditId))
        .then(function (r) {
          if (r.status === 404) throw new Error("gone");
          return r.json();
        })
        .then(function (data) {
          if (data.status === "ready" && data.reportUrl) return openReport(data.reportUrl);
          if (data.status === "failed") {
            setStep(3, "todo");
            say(FALLBACK.failed);
            lock(false);
            scanOff();
            return;
          }
          if (data.status === "scanning") {
            setStep(2, "done");
            setStep(3, "active");
            say("Wisdom er að fara yfir vefinn. Þetta tekur yfirleitt hálfa mínútu.");
          }
          poll(auditId, startedAt);
        })
        .catch(function (e) {
          if (e && e.message === "gone") {
            showError(FALLBACK.network);
            lock(false);
            return;
          }
          poll(auditId, startedAt); // stök netvilla stöðvar ekki biðina
        });
    }, POLL_MS);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (busy) return;
    var domain = (input.value || "").trim();
    if (!domain) { input.focus(); return; }

    clearError();
    resetSteps();
    lock(true);
    status.hidden = false;
    if (hero) hero.classList.add("is-scanning");
    scanOn(domain);
    setStep(1, "active");
    say("Athuga lénið…");

    if (typeof gtag === "function") {
      gtag("event", "vefuttekt_beidni");
    }

    fetch(API + "/api/public/audits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ domain: domain, website: hp ? hp.value : "" })
    })
      .then(function (r) {
        return r.json().then(function (data) { return { http: r.status, data: data }; });
      })
      .then(function (res) {
        var data = res.data || {};
        if (!data.ok) {
          // Wisdom sendir sýnanlegan texta með hverri höfnun.
          showError(data.error || FALLBACK.network);
          lock(false);
          return;
        }

        setStep(1, "done");
        if (data.domain) {
          input.value = data.domain;                 // sýnum lénið eins og það var lesið
          if (mockUrl) mockUrl.textContent = data.domain;
        }

        if (data.status === "ready" && data.reportUrl) {
          setStep(2, "done");
          return openReport(data.reportUrl);
        }

        setStep(2, "done");
        setStep(3, "active");
        say("Beiðnin er komin í röð. Þú mátt bíða hér, úttektin opnast sjálf.");
        poll(data.auditId, Date.now());
      })
      .catch(function () {
        showError(FALLBACK.network);
        lock(false);
      });
  });

  // FRÁ FORSÍÐUNNI: lénið kemur í slóðinni (/vefuttekt?domain=…). Reiturinn
  // er fylltur og greiningin ræst strax, svo gesturinn þurfi ekki að slá það
  // inn aftur. Slóðin er hreinsuð um leið, annars færi ný greining af stað
  // við hverja endurhleðslu eða þegar komið er til baka úr skýrslunni.
  (function () {
    var q = "";
    try { q = new URLSearchParams(window.location.search).get("domain") || ""; } catch (e) { return; }
    q = q.trim().slice(0, 253);
    if (!q) return;
    try { history.replaceState(null, "", window.location.pathname + window.location.hash); } catch (e) {}
    input.value = q;
    if (form.requestSubmit) form.requestSubmit();
    else form.dispatchEvent(new Event("submit", { cancelable: true }));
  })();

  // TIL BAKA ÚR SKÝRSLUNNI: þegar ýtt er á bakk-hnappinn skilar vafrinn
  // síðunni úr bfcache nákvæmlega eins og hún var þegar skýrslan opnaðist:
  // formið læst og "Úttektin er tilbúin. Opna…" í stöðulistanum. Þá er
  // síðan hreinsuð svo hægt sé að skanna annan vef strax.
  window.addEventListener("pageshow", function (e) {
    if (!e.persisted) return;
    lock(false);
    clearError();
    status.hidden = true;
    if (hero) hero.classList.remove("is-scanning");
    scanOff();
    resetSteps();
  });
})();

// ── TRAUST-TALAN: telur upp þegar hún kemur í sjónmál, aðeins einu sinni ──
(function () {
  var el = document.getElementById("trustCount");
  if (!el) return;
  var target = parseInt(el.getAttribute("data-target"), 10) || 0;
  var suffix = el.getAttribute("data-suffix") || "";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Handvirk þúsundapunktun í stað toLocaleString("is-IS") - sum vafraumhverfi
  // vantar full ICU-gögn fyrir íslensku og skila kommu í staðinn fyrir punkt.
  function formatIs(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }
  function render(n) { el.textContent = formatIs(n) + suffix; }

  if (reduceMotion) { render(target); return; }

  function run() {
    target = parseInt(el.getAttribute("data-target"), 10) || target;
    var start = null;
    var DUR = 1200;
    function frame(ts) {
      if (start === null) start = ts;
      var p = Math.min(1, (ts - start) / DUR);
      var eased = 1 - Math.pow(1 - p, 3);
      render(Math.round(eased * target));
      if (p < 1) requestAnimationFrame(frame); else el.setAttribute("data-lokid", "1");
    }
    requestAnimationFrame(frame);
  }

  if (!("IntersectionObserver" in window)) { render(target); return; }
  var seen = false;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting && !seen) {
        seen = true;
        run();
        io.disconnect();
      }
    });
  }, { threshold: 0.5 });
  io.observe(el);
})();

// ── SÝNISHORN-HRINGIRNIR: hlaðast upp í raungildi þegar spjaldið kemur í sjónmál ──
(function () {
  var rings = document.querySelectorAll(".ring[data-p]");
  if (!rings.length) return;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function animateRing(el, target, delay) {
    var label = el.querySelector("span");
    if (reduceMotion) {
      el.style.setProperty("--p", target);
      if (label) label.textContent = target;
      return;
    }
    setTimeout(function () {
      var start = null;
      var DUR = 1100;
      function frame(ts) {
        if (start === null) start = ts;
        var p = Math.min(1, (ts - start) / DUR);
        var eased = 1 - Math.pow(1 - p, 3);
        var val = eased * target;
        el.style.setProperty("--p", val.toFixed(1));
        if (label) label.textContent = Math.round(val);
        if (p < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }, delay);
  }

  function run() {
    rings.forEach(function (el, i) {
      var target = parseFloat(el.getAttribute("data-p")) || 0;
      animateRing(el, target, i * 110);
    });
  }

  var mock = document.querySelector(".va-mock");
  if (!mock) return;

  // Kortið rennur inn fyrst, hringirnir byrja að telja rétt á eftir - svo
  // hreyfingarnar tvær renni saman í eina í stað þess að keppa.
  function enter() {
    mock.classList.add("is-in");
    setTimeout(run, reduceMotion ? 0 : 260);
  }

  if (!("IntersectionObserver" in window)) { enter(); return; }
  var seen = false;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting && !seen) {
        seen = true;
        // næsti rammi: tryggir að byrjunarstaðan hafi verið teiknuð svo
        // vafrinn hafi eitthvað til að animera FRÁ
        requestAnimationFrame(enter);
        io.disconnect();
      }
    });
  }, { threshold: 0.2 });
  io.observe(mock);
})();

// ── ÍSLENSKI VEFURINN: tölurnar beint úr Wisdom (sama slóð og markaðssíðan) ──
// Svari vélin ekki standa geymdu tölurnar frá 7. október 2026.
(function () {
  var API = "https://wisdom.reytal.is";
  try {
    var stadb = new URLSearchParams(location.search).get("wisdom");
    if (stadb && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(stadb)) API = stadb;
  } catch (e) {}
  var KEY = "reytal-iv-v1:" + API;
  var GEYMT = { total: 35720, base: 26849, wp: 11228, custom: 7952, litil: 4356, noAnalytics: 15081, measured: 26849 };
  var rolegt = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function snid(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }

  function ur(j) {
    if (!j || !j.sites || !j.platforms || !j.signals) return null;
    var rows = (j.platforms.rows || []).slice().sort(function (a, b) { return b.count - a.count; });
    function f(p) { var r = rows.filter(function (x) { return x.platform === p; })[0]; return r ? r.count : 0; }
    var litil = rows.filter(function (r) { return r.platform !== "wordpress" && r.platform !== "custom"; })
      .slice(0, 4).reduce(function (a, r) { return a + r.count; }, 0);
    return { total: j.sites.total, base: j.platforms.base, wp: f("wordpress"), custom: f("custom"), litil: litil,
      noAnalytics: j.signals.noAnalytics, measured: j.signals.measured, live: true };
  }

  var kort = document.getElementById("ivk"), vaffla = document.getElementById("ivkVaffla");
  if (vaffla && !vaffla.children.length) for (var k = 0; k < 100; k++) {
    var c = document.createElement("i"); c.style.setProperty("--i", k); vaffla.appendChild(c);
  }

  function nota(d) {
    var pc = function (a, b) { return b > 0 ? Math.round(a / b * 100) : 0; };
    var set = function (k, v) { var el = document.querySelector('[data-iv="' + k + '"]'); if (el) el.textContent = v; };
    set("total", snid(d.total));
    set("wp", pc(d.wp, d.base) + "%");
    set("maela", pc(d.noAnalytics, d.measured) + "%");
    // vaflan: stærstu leifar svo reitirnir verði nákvæmlega 100
    var g = [d.wp, d.custom, d.litil, Math.max(0, d.base - d.wp - d.custom - d.litil)], alls = d.base || 1;
    var h = g.map(function (v) { return v / alls * 100; }), n = h.map(Math.floor), afg = 100 - n.reduce(function (a, b) { return a + b; }, 0);
    h.map(function (v, i) { return [v - n[i], i]; }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, afg).forEach(function (x) { n[x[1]]++; });
    var hopar = ["wp", "sersmidad", "litil", "annad"], hi = 0;
    [].forEach.call(vaffla ? vaffla.children : [], function (c) {
      while (hi < 3 && n[hi] <= 0) hi++;
      c.setAttribute("data-k", hopar[hi]); n[hi]--;
    });
    if (kort) kort.classList.toggle("lifandi", !!d.live);
    // traust-spjaldið: heildartalan og „yfir X.000"
    var tc = document.getElementById("trustCount");
    if (tc) {
      tc.setAttribute("data-target", d.total);
      if (tc.getAttribute("data-lokid")) tc.textContent = snid(d.total);
    }
    var yfir = document.getElementById("trustYfir");
    if (yfir) yfir.textContent = snid(Math.floor(d.total / 1000) * 1000);
  }

  var d0 = GEYMT;
  try { var g = JSON.parse(localStorage.getItem(KEY) || "null"); if (g && Date.now() - g.t < 30 * 60000) d0 = ur(g.d) || GEYMT; } catch (e) {}
  nota(d0);

  var ctl = window.AbortController ? new AbortController() : null;
  if (ctl) setTimeout(function () { ctl.abort(); }, 8000);
  fetch(API + "/api/public/market?market=is", { credentials: "omit", signal: ctl ? ctl.signal : undefined })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) {
      var d = j && j.ok ? ur(j) : null;
      if (!d) return;
      try { localStorage.setItem(KEY, JSON.stringify({ t: Date.now(), d: j })); } catch (e) {}
      nota(d);
    })
    .catch(function () {});

  // birtist þegar spjaldið kemur inn á skjá (skrollstýrt, virkar líka í földum flipa)
  function athuga() {
    if (!kort || kort.classList.contains("inn")) return;
    if (rolegt || kort.getBoundingClientRect().top < innerHeight * 0.8) kort.classList.add("inn");
  }
  addEventListener("scroll", athuga, { passive: true });
  athuga();
  // ljóminn fylgir músinni (í px, svo hann færist sem lag en málist ekki aftur)
  function ljomi(x, y) { kort.style.setProperty("--mx", x.toFixed(0) + "px"); kort.style.setProperty("--my", y.toFixed(0) + "px"); }
  if (kort) {
    var upphaf = function () { var r = kort.getBoundingClientRect(); ljomi(r.width * .86, r.height * .32); };
    upphaf(); addEventListener("resize", upphaf);
  }
  if (kort && !rolegt) kort.addEventListener("pointermove", function (e) {
    var r = kort.getBoundingClientRect();
    ljomi(e.clientX - r.left, e.clientY - r.top);
  });
})();

// ── v2: sýnishornið hallar sér lítillega eftir músinni í hetjunni ──
(function () {
  var kort = document.getElementById("mockCard"), svid = document.querySelector(".vu-hetja");
  if (!kort || !svid || matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(hover:hover) and (pointer:fine)").matches) return;
  svid.addEventListener("pointermove", function (e) {
    kort.style.setProperty("--tx", (e.clientX / innerWidth * 2 - 1).toFixed(3));
    kort.style.setProperty("--ty", (e.clientY / innerHeight * 2 - 1).toFixed(3));
  });
  svid.addEventListener("pointerleave", function () { kort.style.setProperty("--tx", 0); kort.style.setProperty("--ty", 0); });
})();
