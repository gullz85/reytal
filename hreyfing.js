/* REYTAL v2: hreyfingar forsíðunnar
   Ein skrunlykkja (requestAnimationFrame) reiknar framvindu og setur CSS
   breytur; CSS sér um sjálfa hreyfinguna. Ekkert hreyfisafn. */
(function () {
  "use strict";
  var rolegt = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var klemma = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var bil = function (p, fra, til) { return klemma((p - fra) / (til - fra)); };
  var mjukt = function (x) { return x * x * (3 - 2 * x); };

  /* ── hetjan ─────────────────────────────────────────────────────────── */
  var svid = document.getElementById("hetja");
  var sest = svid && svid.querySelector(".sest");
  var sestHlekkir = sest ? sest.querySelectorAll("a,button") : [];
  var sestVirk = null;
  var flipp = document.getElementById("flipp"), flippAtt = -1;
  function hetja() {
    if (!svid) return;
    var r = svid.getBoundingClientRect(), h = innerHeight;
    var p = klemma(-r.top / (r.height - h));
    var b = mjukt(bil(p, .32, .54));
    var s = svid.style;
    s.setProperty("--a", mjukt(bil(p, .17, .36)).toFixed(4));
    s.setProperty("--a2", mjukt(bil(p, .2, .39)).toFixed(4));
    s.setProperty("--f", mjukt(bil(p, .1, .46)).toFixed(4));
    if (flipp && !rolegt) {
      var fp = mjukt(bil(p, 0, .16));
      if (fp < .46) flippAtt = -1; else if (fp > .54) flippAtt = 1;
      flipp.style.transform = "scaleX(" + flippAtt + ") scaleY(" + (-1 + 2 * fp).toFixed(4) + ")";
    }
    s.setProperty("--b", b.toFixed(4));
    s.setProperty("--c", mjukt(bil(p, .64, 1)).toFixed(4));
    sest.classList.toggle("virk", b > .02);
    var virk = b > .6;
    if (virk !== sestVirk) {
      sestVirk = virk;
      sest.setAttribute("aria-hidden", virk ? "false" : "true");
      sestHlekkir.forEach(function (el) { el.tabIndex = virk ? 0 : -1; });
    }
  }


  /* ── 2025 senan: afrit af efninu fer í svarta lagið svo tölurnar þar
     liggi nákvæmlega ofan á staðsetningunni í efninu ─────────────────── */
  var artal = document.querySelector(".artal-svid"), artalSkjar, artalEfni;
  if (artal) {
    artalSkjar = artal.querySelector(".artal-skjar");
    artalEfni = document.getElementById("artal-efni");
    var afrit = artalEfni.cloneNode(true);
    afrit.removeAttribute("id"); afrit.setAttribute("aria-hidden", "true"); afrit.inert = true;
    afrit.querySelectorAll("[id]").forEach(function (el) { el.removeAttribute("id"); });
    document.getElementById("artal-svart").appendChild(afrit);
    if (rolegt) artal.classList.add("lesanlegt");
  }
  /* tölustafirnir elta músina, hver á sínu dýpi (--dy) */
  if (artal && !rolegt && matchMedia("(pointer:fine)").matches) {
    var amx = 0, amy = 0, atx = 0, aty = 0, alifir = false;
    function aTeikna() {
      amx += (atx - amx) * .08; amy += (aty - amy) * .08;
      artal.style.setProperty("--mx", amx.toFixed(4)); artal.style.setProperty("--my", amy.toFixed(4));
      if (Math.abs(atx - amx) + Math.abs(aty - amy) > .001) requestAnimationFrame(aTeikna); else alifir = false;
    }
    function aRas() { if (!alifir) { alifir = true; requestAnimationFrame(aTeikna); } }
    artalSkjar.addEventListener("pointermove", function (e) {
      var r = artalSkjar.getBoundingClientRect();
      atx = ((e.clientX - r.left) / r.width - .5) * 2; aty = ((e.clientY - r.top) / r.height - .5) * 2; aRas();
    });
    artalSkjar.addEventListener("pointerleave", function () { atx = 0; aty = 0; aRas(); });
  }
  function artalStaerd() {
    if (!artal) return;
    // lóðrétt innfelling kortsins: nógu mikil til að kortið faðmi efnið
    var inni = artalEfni.firstElementChild, sidast = artalEfni.querySelector(".artal-nedri");
    var h = sidast.getBoundingClientRect().bottom - inni.getBoundingClientRect().top;
    var innf = Math.max(14, (artalSkjar.clientHeight - h) / 2 - 44);
    artal.style.setProperty("--iy", innf.toFixed(1) + "px");
  }
  function artalSkrun() {
    if (!artal) return;
    var r = artal.getBoundingClientRect(), h = innerHeight;
    var p = klemma(-r.top / (r.height - h));
    var st = artal.style;
    st.setProperty("--m", mjukt(bil(p, .12, .5)).toFixed(4));
    st.setProperty("--z", mjukt(bil(p, .08, .58)).toFixed(4));
    var rr = mjukt(bil(p, .55, .72));
    st.setProperty("--r", rr.toFixed(4));
    artal.classList.toggle("lesanlegt", rr > .6);
  }

  /* ── kort sem rísa inn eftir skrunstöðu (--e frá 0 upp í 1) ──────────── */
  var inn = [].slice.call(document.querySelectorAll("[data-inn]"));
  function innKort() {
    var h = innerHeight;
    inn.forEach(function (el) {
      var t = el.getBoundingClientRect().top;
      el.style.setProperty("--e", mjukt(bil(h - t, 0, h * .75)).toFixed(4));
    });
  }

  /* ── orð sem lýsast upp eftir því sem skrunað er ─────────────────────── */
  var ordHlutar = [].slice.call(document.querySelectorAll("[data-ord]")).map(function (el) {
    var ord = el.textContent.trim().split(/\s+/);
    el.innerHTML = ord.map(function (o) { return '<span class="ord">' + o + "</span>"; }).join(" ");
    return { el: el, ord: [].slice.call(el.querySelectorAll(".ord")) };
  });
  function ordLysa() {
    var h = innerHeight;
    ordHlutar.forEach(function (x) {
      var r = x.el.getBoundingClientRect();
      var p = bil(h * .85 - r.top, 0, r.height + h * .3);
      var n = Math.round(p * x.ord.length);
      x.ord.forEach(function (o, i) { o.classList.toggle("lyst", i < n); });
    });
  }

  /* ── hausinn fer við skrun niður, kemur við skrun upp ────────────────── */
  var haus = document.getElementById("haus"), fyrra = scrollY, valmyndOpin = false;
  function hausinn() {
    var y = scrollY, nidur = y > fyrra + 2, upp = y < fyrra - 2;
    if (valmyndOpin || y < 160 || upp) haus.classList.remove("falinn");
    else if (nidur) haus.classList.add("falinn");
    fyrra = y;
  }

  var bidur = false;
  /* undirsíður: orðið á hvolfi réttist á fyrsta skjánum */
  var siduForm = document.querySelector(".sidu-form");
  var siduFotur = document.querySelector(".fotur");
  function siduFlipp() {
    if (siduForm) {
      siduForm.style.setProperty("--sk", (scrollY / innerHeight).toFixed(4));
      /* formin dofna alveg út áður en fóturinn kemur inn á skjáinn */
      if (siduFotur) siduForm.style.setProperty("--fo", klemma((siduFotur.getBoundingClientRect().top - innerHeight) / (innerHeight * .6)).toFixed(4));
    }
    if (svid || !flipp) return;
    var fp = mjukt(bil(scrollY / innerHeight, 0, .4));
    if (fp < .46) flippAtt = -1; else if (fp > .54) flippAtt = 1;
    flipp.style.transform = "scaleX(" + flippAtt + ") scaleY(" + (-1 + 2 * fp).toFixed(4) + ")";
  }
  /* teymisspjöld: tveir litir af handahófi á rammann, halli og ljósblettur eftir mús */
  var RAMMALITIR = ["#E07A45", "#D9A441", "#C76B8A", "#6E9FB8", "#9CC7D4", "#BEBFA6", "#7FB3C4"];
  document.querySelectorAll(".manneskja-kort").forEach(function (k) {
    var a = Math.floor(Math.random() * RAMMALITIR.length), b = (a + 1 + Math.floor(Math.random() * (RAMMALITIR.length - 1))) % RAMMALITIR.length;
    k.style.setProperty("--rak", RAMMALITIR[a]); k.style.setProperty("--rak2", RAMMALITIR[b]);
    if (rolegt || !matchMedia("(hover:hover) and (pointer:fine)").matches) return;
    k.addEventListener("pointermove", function (e) {
      var r = k.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      k.style.setProperty("--rx", (x * 2 - 1).toFixed(3)); k.style.setProperty("--ry", (y * 2 - 1).toFixed(3));
      k.style.setProperty("--gx", (x * 100).toFixed(1) + "%"); k.style.setProperty("--gy", (y * 100).toFixed(1) + "%");
    });
    k.addEventListener("pointerleave", function () { k.style.setProperty("--rx", 0); k.style.setProperty("--ry", 0); });
  });

  /* þjónustusíður: þættirnir í "Þetta felst í" lýsast upp þegar þeir nálgast miðjan skjá */
  var thaettir = rolegt ? [] : [].slice.call(document.querySelectorAll(".thattur"));
  function thaettirLysa() {
    if (!thaettir.length) return;
    var h = innerHeight;
    thaettir.forEach(function (el) {
      var r = el.getBoundingClientRect(), fjar = Math.abs(r.top + r.height / 2 - h * .5);
      el.style.setProperty("--ljos", klemma(1 - (fjar - h * .2) / (h * .3)).toFixed(3));
    });
  }

  /* forsíðan: spurnarstikan birtist fyrst þegar Orkureitskaflinn er kominn inn á skjáinn og fylgir svo skruninu */
  var fostStika = document.getElementById("spurnarstika"), stjarnaEl = document.getElementById("stjarna"), stikaSynd = false;
  function stikanFylgir() {
    if (!fostStika) return;
    /* forsíðan: við Orkureitskaflann. Undirsíður: þegar skrunað er niður fyrir toppinn. */
    var syna = stjarnaEl ? stjarnaEl.getBoundingClientRect().top < innerHeight * .35 : scrollY > innerHeight * .5;
    if (syna === stikaSynd) return;
    stikaSynd = syna;
    fostStika.classList.toggle("synd-stika", syna); fostStika.tabIndex = syna ? 0 : -1;
  }
  function teikna() {
    bidur = false;
    hausinn(); stikanFylgir();
    if (rolegt) return;
    hetja(); innKort(); ordLysa(); artalSkrun(); siduFlipp(); thaettirLysa();
  }
  function aSkrun() { if (!bidur) { bidur = true; requestAnimationFrame(teikna); } }
  addEventListener("scroll", aSkrun, { passive: true });
  addEventListener("resize", function () { artalStaerd(); aSkrun(); });
  artalStaerd();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(artalStaerd);
  teikna();

  if (rolegt) {
    if (sest) { sest.classList.add("virk"); sest.setAttribute("aria-hidden", "false"); sestHlekkir.forEach(function (el) { el.tabIndex = 0; }); }
  }

  /* ── birting þegar hlutir koma inn á skjáinn ─────────────────────────── */
  var synir = document.querySelectorAll(".synd,.klippt,[data-hurd],.verk,.fotmerki,.manneskja");
  if ("IntersectionObserver" in window && !rolegt) {
    var io = new IntersectionObserver(function (f) {
      f.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("synt"); io.unobserve(x.target); } });
    }, { rootMargin: "0px 0px -12% 0px", threshold: .08 });
    /* Fótmerkið er lágt í síma (um 95px) og situr neðst á síðunni, svo það nær aldrei upp
       fyrir 12% spássíuna hér að ofan. Það fær því eigin vakt án spássíu, og allt sem enn
       er óbirt þegar komið er á botninn birtist þá. */
    var ioBotn = new IntersectionObserver(function (f) {
      f.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("synt"); ioBotn.unobserve(x.target); } });
    }, { threshold: .05 });
    synir.forEach(function (el) { (el.classList.contains("fotmerki") ? ioBotn : io).observe(el); });
    addEventListener("scroll", function () {
      if (scrollY + innerHeight < document.documentElement.scrollHeight - 4) return;
      synir.forEach(function (el) { el.classList.add("synt"); });
    }, { passive: true });
  } else {
    synir.forEach(function (el) { el.classList.add("synt"); });
  }

  /* ── myndbönd spila aðeins þegar þau sjást ───────────────────────────── */
  var myndbond = document.querySelectorAll("video[data-sjalfvirkt]");
  if ("IntersectionObserver" in window) {
    var vio = new IntersectionObserver(function (f) {
      f.forEach(function (x) {
        var v = x.target;
        if (x.isIntersecting && !v.dataset.stopp) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else v.pause();
      });
    }, { threshold: .2 });
    myndbond.forEach(function (v) { vio.observe(v); });
  }
  document.querySelectorAll("[data-spilun]").forEach(function (takki) {
    var v = takki.parentElement.querySelector("video");
    takki.addEventListener("click", function () {
      var stopp = !takki.classList.contains("stopp");
      takki.classList.toggle("stopp", stopp);
      takki.setAttribute("aria-label", stopp ? "Spila myndband" : "Stöðva myndband");
      if (stopp) { v.dataset.stopp = "1"; v.pause(); } else { delete v.dataset.stopp; v.play().catch(function () {}); }
    });
  });

  /* ── valmynd í síma ──────────────────────────────────────────────────── */
  var vHnappur = document.getElementById("valmyndarhnappur"), valmynd = document.getElementById("valmynd");
  function setjaValmynd(opin) {
    valmyndOpin = opin;
    vHnappur.setAttribute("aria-expanded", opin);
    vHnappur.setAttribute("aria-label", opin ? "Loka valmynd" : "Opna valmynd");
    valmynd.hidden = !opin;
    document.documentElement.style.overflow = opin ? "hidden" : "";
    if (opin) haus.classList.remove("falinn");
  }
  vHnappur.addEventListener("click", function () { setjaValmynd(!valmyndOpin); });
  valmynd.addEventListener("click", function (e) { if (e.target === valmynd || e.target.closest("a")) setjaValmynd(false); });
  addEventListener("keydown", function (e) { if (e.key === "Escape" && valmyndOpin) { setjaValmynd(false); vHnappur.focus(); } });

  /* ── viðskiptavinir: lógóbandið (tvöfalt svo það rúlli endalaust) ────── */
  var rod = document.getElementById("vinirRod");
  if (rod) {
    var logo = ["arnarlax", "verkis", "olis", "sjova", "olgerdin", "safir", "klasi", "nox", "samgongustofa", "stolpi",
                "kjarkur", "thjodkirkjan", "lbhi", "regla", "vefold", "ki", "vikingheli"];
    var html = logo.map(function (n) { return '<img src="/logo-' + n + '.svg" alt="" loading="lazy">'; }).join("");
    rod.innerHTML = html + html;
    rod.setAttribute("aria-hidden", "true");
  }

  /* ── ljósblettur sem eltir músina ────────────────────────────────────── */
  var blettur = document.querySelector(".ljosblettur");
  if (blettur && matchMedia("(pointer:fine)").matches && !rolegt) {
    var mx = innerWidth / 2, my = innerHeight * .4, tx = mx, ty = my, lifandi = false;
    addEventListener("pointermove", function (e) {
      tx = e.clientX; ty = e.clientY;
      if (!lifandi) { lifandi = true; blettur.classList.add("virkur"); requestAnimationFrame(elta); }
    }, { passive: true });
    var elta = function () {
      mx += (tx - mx) * .08; my += (ty - my) * .08;
      blettur.style.setProperty("--mx", mx.toFixed(1) + "px");
      blettur.style.setProperty("--my", my.toFixed(1) + "px");
      if (Math.abs(tx - mx) + Math.abs(ty - my) > .5) requestAnimationFrame(elta); else lifandi = false;
    };
  }

  /* ── ljós í spurnarstikunum: bylgja og neistar á canvas ──────────────── */
  function ljos(cv) {
    if (!cv || rolegt) return;
    var cx = cv.getContext("2d"), w = 0, h = 0, dpr = Math.min(2, devicePixelRatio || 1), t = 0, synilegt = false, lifir = false;
    var neistar = [];
    function staerd() {
      var r = cv.getBoundingClientRect(); w = r.width; h = r.height;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function nyrNeisti() {
      return { x: Math.random() * w, y: h * (.25 + Math.random() * .5), r: .6 + Math.random() * 1.8, v: .15 + Math.random() * .35, a: 0, l: 0, L: 120 + Math.random() * 160, k: Math.random() < .25 };
    }
    for (var i = 0; i < 34; i++) neistar.push(null);
    function rammi() {
      if (!synilegt) { lifir = false; return; }
      t += 1;
      cx.clearRect(0, 0, w, h);
      // pillan sjálf: innan hennar liggur bylgja sem hreyfist hægt
      var px = 90, py = 70, pw = w - 180, ph = h - 140, rr = ph / 2;
      cx.save();
      cx.beginPath(); cx.roundRect ? cx.roundRect(px, py, pw, ph, rr) : cx.rect(px, py, pw, ph); cx.clip();
      for (var b = 0; b < 2; b++) {
        var g = cx.createLinearGradient(px, 0, px + pw, 0);
        g.addColorStop(0, "rgba(156,199,212,0)");
        g.addColorStop(.35 + .1 * Math.sin(t / 140 + b), b ? "rgba(156,199,212,.36)" : "rgba(243,240,234,.26)");
        g.addColorStop(1, "rgba(156,199,212,.05)");
        cx.fillStyle = g; cx.beginPath();
        var base = py + ph * (b ? .62 : .78);
        cx.moveTo(px, py + ph);
        for (var x = 0; x <= pw; x += 8) {
          var y = base + Math.sin(x / (pw * .22) + t / (b ? 70 : 95) + b * 2) * ph * .16 + Math.sin(x / (pw * .09) - t / 60) * ph * .05;
          cx.lineTo(px + x, y);
        }
        cx.lineTo(px + pw, py + ph); cx.closePath(); cx.fill();
      }
      cx.restore();
      // neistar sem svífa upp í kringum stikuna
      for (var n = 0; n < neistar.length; n++) {
        var p = neistar[n];
        if (!p) { if (Math.random() < .03) neistar[n] = nyrNeisti(); continue; }
        p.l++; p.y -= p.v; p.x += Math.sin((p.l + n * 20) / 30) * .2;
        p.a = Math.sin(Math.PI * p.l / p.L);
        cx.globalAlpha = Math.max(0, p.a) * .85;
        cx.fillStyle = "#f3f0ea";
        if (p.k) { cx.save(); cx.translate(p.x, p.y); cx.rotate(p.l / 40); cx.fillRect(-p.r * 1.6, -.4, p.r * 3.2, .8); cx.fillRect(-.4, -p.r * 1.6, .8, p.r * 3.2); cx.restore(); }
        else { cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.283); cx.fill(); }
        if (p.l >= p.L) neistar[n] = null;
      }
      cx.globalAlpha = 1;
      requestAnimationFrame(rammi);
    }
    staerd(); addEventListener("resize", staerd);
    new IntersectionObserver(function (f) {
      synilegt = f[0].isIntersecting && cv.offsetParent !== null;
      if (synilegt) { staerd(); if (!lifir) { lifir = true; requestAnimationFrame(rammi); } }
    }).observe(cv);
  }
  ljos(document.querySelector(".spurnarstika-ljos"));

  /* ── SPYRÐU REYTAL: glugginn og samtalið ──────────────────────────────── */
  var spurt = document.getElementById("spurt");
  if (spurt) {
    var API = "https://reytal-spjall-n8uzv.sevalla.app";
    var form = document.getElementById("spurt-form"), reitur = document.getElementById("spurt-reitur");
    var senda = form.querySelector(".spurt-senda"), log = document.getElementById("spurt-log");
    var svaedi = document.getElementById("spurt-svaedi"), tillogur = document.getElementById("spurt-tillogur");
    var saga = [], ivinnslu = null, opid = false, kveikja = null, ovirk = [];
    var TILLOGUR = ["Hvað gerir REYTAL?", "Hvaða verkefni hafið þið unnið?", "Hverjir eru í teyminu?", "Hvað gerir vefúttektin?", "Á hverju keyrir íslenski vefurinn?", "Hvernig hef ég samband?"];
    TILLOGUR.forEach(function (q, i) {
      var b = document.createElement("button"); b.type = "button"; b.textContent = q; b.style.setProperty("--n", i);
      b.addEventListener("click", function () { spyrja(q); });
      tillogur.appendChild(b);
    });
    // lýsingin rís inn orð fyrir orð
    var lys = spurt.querySelector("[data-ord-ris]");
    lys.innerHTML = lys.textContent.split(" ").map(function (o, i) { return '<span class="o" style="--l:' + Math.floor(i / 7) + '">' + o + "</span>"; }).join(" ");
    var stikuLjos = false;

    function opna(e) {
      if (opid) return;
      opid = true; kveikja = e && e.currentTarget;
      spurt.hidden = false; spurt.classList.remove("lokar");
      ovirk = [].slice.call(document.body.children).filter(function (el) { return el !== spurt && el.tagName !== "SCRIPT" && !el.inert; });
      ovirk.forEach(function (el) { el.inert = true; });
      document.documentElement.style.overflow = "hidden";
      if (!stikuLjos) { stikuLjos = true; ljos(form.querySelector(".spurt-stika-ljos")); }
      setTimeout(function () { reitur.focus({ preventScroll: true }); }, rolegt ? 0 : 520);
    }
    function loka() {
      if (!opid) return;
      opid = false;
      if (ivinnslu) ivinnslu.abort();
      ovirk.forEach(function (el) { el.inert = false; }); ovirk = [];
      document.documentElement.style.overflow = "";
      if (rolegt) { spurt.hidden = true; }
      else { spurt.classList.add("lokar"); setTimeout(function () { if (!opid) spurt.hidden = true; }, 420); }
      if (kveikja) kveikja.focus({ preventScroll: true });
    }
    document.querySelectorAll("[data-spurt]").forEach(function (b) { b.addEventListener("click", opna); });

    /* Búningar á fígúrunni í glugganum, sömu og voru á kúlunni í horninu: jól 1. desember til
       6. janúar, hrekkjavaka 25. til 31. október. Einn dreginn af handahófi í hvert sinn sem
       síðan er opnuð. ?buningur=jol eða ?buningur=hrekkjavaka sýnir þá utan tímabils. */
    (function () {
      var fig = document.getElementById("spurt-figura"), likami = fig && fig.querySelector(".sf-likami");
      if (!likami) return;
      var G = ' stroke="#BDB8AE" stroke-width="1.6"';
      var JOL = [
        { fram: '<g><path d="M60 46C62 12 96-4 130 2c18 4 30 16 34 30-12-6-24-6-32 0 2 4 4 9 4 14z" fill="#B8243A"/>' +   // jólasveinahúfa
            '<path d="M66 40C72 18 96 6 120 6" stroke="#D84A5C" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6"/>' +
            '<rect x="52" y="34" width="96" height="20" rx="10" fill="#F6F2EA"' + G + ' transform="rotate(-4 100 44)"/>' +
            '<g class="dusk"><circle cx="166" cy="36" r="11" fill="#F6F2EA"' + G + '/></g></g>' },
        { bak: '<g stroke="#7A4E2D" stroke-width="7" stroke-linecap="round" fill="none">' +   // hreindýr
            '<path d="M74 52C66 34 58 22 46 8"/><path d="M62 32L44 30"/><path d="M54 18L58 2"/>' +
            '<path d="M126 52c8-18 16-30 28-44"/><path d="M138 32l18-2"/><path d="M146 18l-4-16"/></g>',
          fram: '<circle class="nef" cx="101" cy="126" r="10" fill="#D7263D"/><ellipse cx="98" cy="122" rx="3" ry="2" fill="#fff" opacity=".8"/>' },
        { klipp: '<path d="M20 120c40 22 110-6 170 10" stroke="#1E2A22" stroke-width="2" fill="none"/>',   // jólasería
          fram: '<g><ellipse class="pera" cx="46" cy="133" rx="5" ry="7" fill="#E5484D"/><ellipse class="pera" cx="68" cy="138" rx="5" ry="7" fill="#F2C14E"/>' +
            '<ellipse class="pera" cx="91" cy="136" rx="5" ry="7" fill="#3FA66B"/><ellipse class="pera" cx="114" cy="130" rx="5" ry="7" fill="#4C9BE8"/>' +
            '<ellipse class="pera" cx="137" cy="126" rx="5" ry="7" fill="#E5484D"/><ellipse class="pera" cx="158" cy="128" rx="5" ry="7" fill="#F2C14E"/></g>' }
      ];
      var HREKKJAVAKA = [
        { fram: '<g><path d="M66 44C74 8 98-16 132-30c-10 26-10 48-2 72z" fill="#1B1726"/><ellipse cx="100" cy="46" rx="58" ry="13" fill="#231E31"/>' +   // norn
            '<path d="M70 38c18 7 38 7 58-1l-4-13c-18 7-36 7-52 1z" fill="#5B3A7E"/><rect x="92" y="23" width="17" height="14" rx="3" fill="#D9A04A"/>' +
            '<rect x="97" y="28" width="7" height="5" rx="1.5" fill="#1B1726"/></g>' },
        { klipp: '<g fill="#EFE9DC" stroke="#CFC5B0" stroke-width="1.2"><path d="M18 52h164v18H18z" transform="rotate(-9 100 61)"/>' +   // múmía
            '<path d="M18 86h164v16H18z" transform="rotate(6 100 94)"/><path d="M18 118h164v18H18z" transform="rotate(-5 100 127)"/>' +
            '<path d="M18 150h164v18H18z" transform="rotate(8 100 159)"/></g>' +
            '<g><ellipse cx="84" cy="104" rx="8" ry="11" fill="#1B1726"/><ellipse cx="118" cy="104" rx="8" ry="11" fill="#1B1726"/>' +
            '<ellipse cx="86" cy="99" rx="2.2" ry="3" fill="#fff" opacity=".9"/><ellipse cx="120" cy="99" rx="2.2" ry="3" fill="#fff" opacity=".9"/></g>',
          fram: '<path class="lausbindi" d="M163 120c10 6 16 16 14 30l-11-2c2-10-1-18-9-22z" fill="#EFE9DC" stroke="#CFC5B0" stroke-width="1.2"/>' },
        { bak: '<g fill="#1B1726"><path class="vaengur" d="M58 70C30 62 8 76 2 100c14-6 22-4 26 4-10 10-12 22-6 34 10-14 20-18 30-12z"/>' +   // leðurblaka
            '<path class="vaengur h" d="M142 70c28-8 50 6 56 30-14-6-22-4-26 4 10 10 12 22 6 34-10-14-20-18-30-12z"/></g>',
          fram: '<g fill="#1B1726"><path d="M64 46L58 14l26 20z"/><path d="M136 46l6-32-26 20z"/>' +
            '<path d="M92 126l5 11 5-11z" fill="#fff"/><path d="M106 126l5 11 5-11z" fill="#fff"/></g>' }
      ];
      var nu = new Date(), m = nu.getMonth(), d = nu.getDate();
      var listi = m === 9 && d >= 25 ? HREKKJAVAKA : (m === 11 || (m === 0 && d <= 6)) ? JOL : null;
      try {
        var q = new URLSearchParams(location.search).get("buningur");
        if (q === "jol") listi = JOL; else if (q === "hrekkjavaka") listi = HREKKJAVAKA; else if (q === "enginn") listi = null;
      } catch (e) {}
      if (!listi) return;
      var b = listi[Math.floor(Math.random() * listi.length)];
      var D = likami.querySelector("path").getAttribute("d");
      if (b.bak) likami.insertAdjacentHTML("afterbegin", b.bak);
      if (b.klipp) likami.insertAdjacentHTML("beforeend", '<clipPath id="sfc"><path d="' + D + '"/></clipPath><g clip-path="url(#sfc)">' + b.klipp + "</g>");
      if (b.fram) likami.insertAdjacentHTML("beforeend", b.fram);
      fig.classList.add("i-buningi");
    })();
    var figura = document.getElementById("spurt-figura"), horf = figura && figura.querySelector(".sf-horf");
    if (horf && !rolegt) addEventListener("pointermove", function (e) {
      if (!opid) return;
      var r = figura.getBoundingClientRect(); if (!r.width) return;
      var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1, m = Math.min(1, d / 420);
      horf.style.transform = "translate(" + (dx / d * 7 * m).toFixed(2) + "px," + (dy / d * 6 * m).toFixed(2) + "px)";
    }, { passive: true });
    spurt.querySelectorAll("[data-loka]").forEach(function (b) { b.addEventListener("click", loka); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && opid) loka(); });

    function stada() { senda.disabled = !ivinnslu && !reitur.value.trim(); senda.setAttribute("aria-label", ivinnslu ? "Stöðva svar" : "Senda"); }
    reitur.addEventListener("input", function () { reitur.style.height = "auto"; reitur.style.height = Math.min(reitur.scrollHeight, 170) + "px"; stada(); });
    reitur.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } });
    form.addEventListener("submit", function (e) { e.preventDefault(); if (ivinnslu) { ivinnslu.abort(); return; } spyrja(reitur.value); });

    // einföld markdown-birting: málsgreinar, listar, feitletrun og hlekkir
    function linur(el, txt) {
      var re = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g, i = 0, m;
      while ((m = re.exec(txt))) {
        if (m.index > i) el.appendChild(document.createTextNode(txt.slice(i, m.index)));
        if (m[1]) { var b = document.createElement("strong"); b.textContent = m[1]; el.appendChild(b); }
        else {
          var u = m[3]; if (u.charAt(0) === "/") u = "https://reytal.is" + u;
          if (/^https?:\/\//.test(u)) { var a = document.createElement("a"); a.href = u; a.textContent = m[2]; if (u.indexOf("https://reytal.is") !== 0) { a.target = "_blank"; a.rel = "noopener"; } el.appendChild(a); }
          else el.appendChild(document.createTextNode(m[2]));
        }
        i = re.lastIndex;
      }
      if (i < txt.length) el.appendChild(document.createTextNode(txt.slice(i)));
    }
    function birta(el, texti) {
      el.textContent = "";
      texti.replace(/\[\[[^\]]*\]\]/g, "").trim().split(/\n{2,}/).forEach(function (bl) {
        var ls = bl.split("\n").filter(function (l) { return l.trim(); });
        if (!ls.length) return;
        if (ls.every(function (l) { return /^\s*[-•–*]\s+/.test(l); })) {
          var ul = document.createElement("ul");
          ls.forEach(function (l) { var li = document.createElement("li"); linur(li, l.replace(/^\s*[-•–*]\s+/, "")); ul.appendChild(li); });
          el.appendChild(ul);
        } else { var p = document.createElement("p"); linur(p, ls.join(" ").replace(/^#+\s*/, "")); el.appendChild(p); }
      });
    }
    function nidur() { svaedi.scrollTop = svaedi.scrollHeight; }

    function spyrja(texti) {
      texti = String(texti || "").trim().slice(0, 1000);
      if (!texti || ivinnslu) return;
      spurt.classList.add("spjallar");
      saga.push({ role: "user", content: texti });
      var g = document.createElement("div"); g.className = "sp-gestur"; g.textContent = texti; log.appendChild(g);
      var h = document.createElement("div"); h.className = "sp-hugsar"; h.innerHTML = "<i></i><i></i><i></i>"; log.appendChild(h);
      reitur.value = ""; reitur.style.height = "auto";
      var ctl = new AbortController(), allt = "", svar = null, lokid = false;
      ivinnslu = ctl; stada(); nidur();
      function synaSvar() { if (!svar) { h.remove(); svar = document.createElement("div"); svar.className = "sp-svar"; log.appendChild(svar); } birta(svar, allt); nidur(); }
      fetch(API + "/api/spjall", { method: "POST", headers: { "content-type": "application/json" }, credentials: "omit", signal: ctl.signal, body: JSON.stringify({ messages: saga }) })
        .then(function (r) {
          if (!r.ok || !r.body) throw new Error("Tenging við spjallið brást.");
          var les = r.body.getReader(), dec = new TextDecoder(), buf = "";
          function lesa() {
            return les.read().then(function (x) {
              if (x.done) return;
              buf += dec.decode(x.value, { stream: true });
              var i;
              while ((i = buf.indexOf("\n\n")) >= 0) {
                var ev = buf.slice(0, i); buf = buf.slice(i + 2);
                if (ev.indexOf("data:") !== 0) continue;
                var d; try { d = JSON.parse(ev.slice(5)); } catch (er) { continue; }
                if (d.t) { allt += d.t; synaSvar(); }
                if (d.done) lokid = true;
                if (d.villa) throw new Error(d.villa);
              }
              return lesa();
            });
          }
          return lesa();
        })
        .then(function () {
          if (!allt.trim() || !lokid) throw new Error("Svarið barst ekki allt. Reyndu aftur.");
          saga.push({ role: "assistant", content: allt });
        })
        .catch(function (e) {
          if (ctl.signal.aborted) { if (allt.trim()) saga.push({ role: "assistant", content: allt }); else { h.remove(); saga.pop(); } return; }
          h.remove();
          if (allt.trim()) { saga.push({ role: "assistant", content: allt }); return; }
          saga.pop();
          var v = document.createElement("div"); v.className = "sp-villa";
          v.textContent = (e instanceof TypeError || !e || !e.message) ? "Tenging við spjallið brást." : e.message;
          if (location.hostname !== "reytal.is" && location.hostname !== "www.reytal.is") v.textContent += " Spjallið svarar aðeins á reytal.is, ekki í prufuútgáfunni.";
          log.appendChild(v); nidur();
        })
        .then(function () { ivinnslu = null; stada(); });
    }
  }

  /* ── fótur: stafurinn næst músinni lyftist og nágrannarnir minna ──────── */
  var fm = document.querySelector(".fotmerki");
  if (fm && matchMedia("(pointer:fine)").matches && !rolegt) {
    var fstafir = [].slice.call(fm.querySelectorAll(".fs"));
    var fh = fstafir.map(function () { return 0; }), fmark = fh.slice(), flifir = false, fmx = null;
    function fReikna() {
      fstafir.forEach(function (st, i) {
        if (fmx === null) { fmark[i] = 0; return; }
        var r = st.getBoundingClientRect(), mid = r.left + r.width / 2;
        var d = Math.abs(fmx - mid) / (r.width * 1.7);
        fmark[i] = d >= 1 ? 0 : Math.pow(Math.cos(d * Math.PI / 2), 2);
      });
    }
    function fTeikna() {
      var hreyfing = false;
      fstafir.forEach(function (st, i) {
        fh[i] += (fmark[i] - fh[i]) * .13;
        if (Math.abs(fmark[i] - fh[i]) > .002) hreyfing = true; else fh[i] = fmark[i];
        st.style.setProperty("--h", fh[i].toFixed(4));
      });
      if (hreyfing) requestAnimationFrame(fTeikna); else flifir = false;
    }
    function fRas() { if (!flifir) { flifir = true; requestAnimationFrame(fTeikna); } }
    fm.addEventListener("pointermove", function (e) { fmx = e.clientX; fReikna(); fRas(); });
    fm.addEventListener("pointerleave", function () { fmx = null; fReikna(); fRas(); });
  }

  /* ── fótur: skálínan á bak við merkið bylgjast hægt og réttir úr sér þegar skrunað er inn í fótinn ── */
  var bylgja = document.querySelector(".fot-bylgja path");
  if (bylgja && fm && !rolegt && "IntersectionObserver" in window) {
    var bSest = false, bLifir = false;
    function bTeikna(nu) {
      if (!bSest) { bLifir = false; return; }
      var t = nu / 1000, r = fm.getBoundingClientRect();
      var inn = klemma((innerHeight - r.top) / (r.height || 1)), halli = (1 - inn) * 80;
      var y0 = 262 + Math.sin(t * .62) * 24 + halli * .25;
      var y1 = 176 + Math.sin(t * .47 + 1.2) * 46 + halli;
      var y2 = 96 + Math.sin(t * .39 + 2.6) * 42 - halli * .45;
      var y3 = 22 + Math.sin(t * .55 + 4) * 20;
      bylgja.setAttribute("d", "M0 " + y0.toFixed(1) + "C420 " + y1.toFixed(1) + " 940 " + y2.toFixed(1) + " 1440 " + y3.toFixed(1) + "V420H0Z");
      requestAnimationFrame(bTeikna);
    }
    new IntersectionObserver(function (f) {
      bSest = f[0].isIntersecting;
      if (bSest && !bLifir) { bLifir = true; requestAnimationFrame(bTeikna); }
    }).observe(fm);
  }
  /* ── Síðuskipti: dökkt spjald dofnar inn yfir síðuna og svo er flakkað ──
     Þrjár útgáfur, valdar af handahófi og aldrei sú sama tvisvar í röð. Allt er
     smíðað hér úr slóðunum í merkinu í hausnum, svo ekkert bætist við HTML-ið.
     ?skipti=1|2|3 sýnir eina útgáfu í nokkrar sekúndur án þess að flakka. */
  (function () {
    var slodir = document.querySelectorAll(".haus-merki svg path");
    if (rolegt || slodir.length < 6) return;
    function d(a, b) { var u = ""; for (var k = a; k < b; k++) u += '<path d="' + slodir[k].getAttribute("d") + '"/>'; return u; }
    var REY = d(0, 3), TAL = d(3, 6), XM = 'xmlns="http://www.w3.org/2000/svg"';
    function merki(litid) {
      return '<div class="sk-merki' + (litid ? " litid" : "") + '"><svg viewBox="0 0 23.19 8.54">' + REY + '</svg><svg viewBox="0 10.35 23.19 8.54">' + TAL + "</svg></div>";
    }
    function flis(stroke) {   // breiða merkið sem bakgrunnsflís, með bili á eftir
      var still = stroke ? 'fill="none" stroke="#F3F0EA" stroke-width=".1"' : 'fill="#F3F0EA"';
      return "url('data:image/svg+xml," + encodeURIComponent('<svg ' + XM + ' width="530" height="85.4" viewBox="0 0 53 8.54" ' + still + "><g>" + REY + '</g><g transform="translate(23.19,-10.35)">' + TAL + "</g></svg>") + "')";
    }
    var SMIDIR = [
      function () {           // 1: merkið og baugur sem teiknast utan um það
        return '<svg class="sk-baugur" viewBox="0 0 100 100"><circle cx="50" cy="50" r="49.5" pathLength="1"/></svg>' + merki(false);
      },
      function () {           // 2: stafahringir. [orð í hring, gráður milli stafa, fjarlægð frá brún, leturstærð, sýnileiki, sek]
        var H = [[13, 3.956, 28, 34, .95, 70], [12, 4.286, 100, 28, .6, 56], [12, 4.286, 170, 22, .4, 44], [12, 4.286, 236, 16, .26, 34]], u = '<div class="sk-hringir">';
        H.forEach(function (h, n) {
          var t = "", per = 360 / h[0];
          for (var w = 0; w < h[0]; w++) for (var k = 0; k < 6; k++)
            t += '<text transform="rotate(' + (w * per + k * h[1]).toFixed(3) + " 400 400) translate(400 " + h[2] + ")" + (k >= 3 ? " rotate(180)" : "") + '">' + "REYTAL".charAt(k) + "</text>";
          u += '<div class="sk-hringur" style="--n:' + n + ";--att:" + (n % 2 ? -1 : 1) + ";--o:" + h[4] + ";--s:" + h[5] + 's"><svg viewBox="0 0 800 800" style="font-size:' + h[3] + 'px">' + t + "</svg></div>";
        });
        return u + "</div>" + merki(true);
      },
      function () {           // 3: orðaraðir. [hæð í vh, sýnileiki, sek á flís, útlína]
        var R = [[8, .16, 7, 0], [3.4, .5, 5, 1], [13, .12, 9, 0], [4.6, .34, 6, 1], [19, .95, 10, 0], [3.4, .5, 5, 1], [10, .14, 8, 0], [5.4, .34, 6, 1], [15, .1, 9, 0], [3.4, .5, 5, 1], [8, .16, 7, 0]];
        var u = '<div class="sk-radir" style="--fyllt:' + flis(false) + ";--lina:" + flis(true) + '">';
        R.forEach(function (r, n) {
          u += '<div class="sk-rod' + (n % 2 ? " ofugt" : "") + '" style="--n:' + n + ";--h:" + r[0] + "vh;--o:" + r[1] + ";--s:" + r[2] + "s;--att:" + (n % 2 ? -1 : 1) + ";--mynd:var(--" + (r[3] ? "lina" : "fyllt") + ')"><i></i></div>';
        });
        return u + "</div>";
      }
    ];
    var spjold = [];
    function syna(n) {
      if (!spjold[n]) {
        var el = document.createElement("div");
        el.className = "skipti"; el.setAttribute("aria-hidden", "true"); el.innerHTML = SMIDIR[n]();
        document.body.appendChild(el); spjold[n] = el;
        el.getBoundingClientRect();        // upphafsstaðan verður að vera til áður en hreyfingin byrjar
      }
      spjold[n].classList.add("a");
      return spjold[n];
    }
    function velja() {
      var sidast = -1, n;
      try { sidast = parseInt(sessionStorage.getItem("reytal-skipti-sidast"), 10); } catch (e) {}
      do { n = Math.floor(Math.random() * SMIDIR.length); } while (n === sidast);
      try { sessionStorage.setItem("reytal-skipti-sidast", n); } catch (e) {}
      return n;
    }
    var aLeid = false;
    document.addEventListener("click", function (e) {
      if (aLeid || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest ? e.target.closest("a[href]") : null;
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      var h = a.getAttribute("href"), u;
      if (!h || h.charAt(0) === "#" || /^(mailto:|tel:|javascript:)/i.test(h)) return;
      try { u = new URL(a.href, location.href); } catch (x) { return; }
      if (u.origin !== location.origin) return;
      if (u.pathname === location.pathname && u.search === location.search) return;   // akkeri á sömu síðu
      if (/\.(?!html?$)[a-z0-9]+$/i.test(u.pathname)) return;                          // skrár til niðurhals
      e.preventDefault(); aLeid = true;
      syna(velja());
      setTimeout(function () { location.href = u.href; }, 640);
    });
    // til baka úr skyndiminni vafrans: spjaldið má ekki sitja eftir yfir síðunni
    addEventListener("pageshow", function (e) {
      if (!e.persisted) return;
      aLeid = false;
      spjold.forEach(function (el) { if (el) el.classList.remove("a"); });
    });
    var skoda = parseInt(new URLSearchParams(location.search).get("skipti"), 10);
    if (skoda >= 1 && skoda <= SMIDIR.length) {
      var syni = syna(skoda - 1);
      setTimeout(function () { syni.classList.remove("a"); }, 3200);
    }
  })();
})();
