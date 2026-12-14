/* REYTAL jólakveðja: opnunarskjár á forsíðunni yfir jólin (1. des til 6. jan).
   Greni teiknast upp eins og blýantsskissa (canvas), stjarnan kviknar, ljós birtast
   og „Gleðilega hátíð“ skrifast í skrautskrift. Birtist einu sinni í hverri lotu.
   Prófun: ?jolakvedja=1 sýnir hana alltaf (?jolakvedja=halda lokar henni ekki), ?kvedja=jol sýnir „Gleðileg jól“, ?tre=rikt línutréð með ljósaseríu, ?tre=einfalt fyrsta tréð.
   Haus forsíðunnar setur html.jk áður en síðan teiknast, svo hún sést ekki á undan. */
(function () {
  "use strict";
  var html = document.documentElement;
  if (!html.classList.contains("jk")) return;

  var q = new URLSearchParams(location.search);
  var halda = q.get("jolakvedja") === "halda";
  var TEXTI = q.get("kvedja") === "jol" ? "Gleðileg jól" : "Gleðilega hátíð";
  var gerd = q.get("tre") || "teiknad";
  var rikt = gerd === "rikt", teiknad = gerd !== "rikt" && gerd !== "einfalt";
  var simi = matchMedia("(max-width:640px),(hover:none) and (pointer:coarse)").matches;
  var NS = "http://www.w3.org/2000/svg";
  try { sessionStorage.setItem("reytal-jolakvedja", "1"); } catch (e) {}

  /* skrautletrið: Great Vibes frá Google Fonts (CSP leyfir fonts.googleapis og gstatic) */
  var letur = document.createElement("link");
  letur.rel = "stylesheet";
  letur.href = "https://fonts.googleapis.com/css2?family=Great+Vibes&display=block";
  document.head.appendChild(letur);

  /* ── jólatréð: sveiflulína frá stjörnunni niður, breikkar í hverri umferð ── */
  var CX = 120, N = rikt ? 9 : 8, punktar = [], leidir = [], ferlar = [];
  for (var k = 0; k < N; k++) {
    var w = 14 + k * 11, y = 62 + k * (rikt ? 24 : 25), hlid = k % 2 ? 1 : -1;
    punktar.push([CX + hlid * w, y]);
  }
  var fyrri = [CX, 47];
  punktar.forEach(function (p, k) {
    var sig = 9 + k * 1.6, my = Math.max(fyrri[1], p[1]) + sig, mx = (fyrri[0] + p[0]) / 2;
    if (k === 0) { mx = (fyrri[0] + p[0]) / 2 + 4; my = (fyrri[1] + p[1]) / 2 + 4; }
    ferlar.push([fyrri, [mx, my], p]);
    leidir.push("M" + fyrri[0] + "," + fyrri[1] + " Q" + mx.toFixed(1) + "," + my.toFixed(1) + " " + p[0] + "," + p[1]);
    fyrri = p;
  });
  var botn = punktar[N - 1][1];
  var NID = rikt ? 16 : 0;
  var stofn = "M113," + (botn + 12 + NID * .6) + " L113," + (botn + 32 + NID) + " M127," + (botn + 12 + NID * .6) + " L127," + (botn + 32 + NID);
  var jord = "M58," + (botn + 35 + NID) + " Q120," + (botn + 41 + NID) + " 182," + (botn + 35 + NID);
  var STJARNA = (function () {
    var s = "", cx = CX, cy = 33;
    for (var i = 0; i < 10; i++) {
      var r = i % 2 ? 4.6 : 11, a = -Math.PI / 2 + i * Math.PI / 5;
      s += (i ? " L" : "M") + (cx + r * Math.cos(a)).toFixed(2) + "," + (cy + r * Math.sin(a)).toFixed(2);
    }
    return s + " Z";
  })();
  var LITIR = ["#9CC7D4", "#F3F0EA", "#BEBFA6", "#4C7C93"];

  /* ríkara tréð: ljósasería meðfram sveiflunum, geislar um stjörnuna og pakkar undir */
  var ljos = "", geislar = "", pakkar = "", G = botn + 35 + NID;
  if (rikt) {
    ferlar.forEach(function (f, k) {
      var fj = 2 + Math.round(k * .75);
      for (var j = 0; j < fj; j++) {
        var u = (j + .5) / fj, a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, c = u * u;
        var x = a * f[0][0] + b * f[1][0] + c * f[2][0], y = a * f[0][1] + b * f[1][1] + c * f[2][1] + 2.4;
        ljos += '<g class="jk-ljos" data-k="' + k + '" data-u="' + u.toFixed(3) + '" style="--b:' + (Math.random() * -2.4).toFixed(2) + 's">' +
          '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="5" fill="url(#jk-gloa)"/>' +
          '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="1.5" fill="' + (j % 2 ? "#F6E7C1" : "#CFE6EE") + '"/></g>';
      }
    });
    for (var g = 0; g < 8; g++) {
      var h = g * Math.PI / 4, r1 = g % 2 ? 15 : 14, r2 = g % 2 ? 19 : 24;
      geislar += '<line x1="' + (CX + r1 * Math.cos(h)).toFixed(1) + '" y1="' + (33 + r1 * Math.sin(h)).toFixed(1) + '" x2="' + (CX + r2 * Math.cos(h)).toFixed(1) + '" y2="' + (33 + r2 * Math.sin(h)).toFixed(1) + '"/>';
    }
    var pakki = function (x0, br, ha) {
      var x1 = x0 + br, m = x0 + br / 2, lok = G - ha, s2 = "";
      s2 += "M" + x0 + "," + G + " L" + x0 + "," + lok + " L" + x1 + "," + lok + " L" + x1 + "," + G;
      s2 += " M" + (x0 - 2) + "," + lok + " L" + (x0 - 2) + "," + (lok - 5) + " L" + (x1 + 2) + "," + (lok - 5) + " L" + (x1 + 2) + "," + lok + " Z";
      s2 += " M" + m + "," + G + " L" + m + "," + (lok - 5);
      return '<path class="jk-lina jk-pakki" pathLength="1" d="' + s2 + '"/>' +
        '<path class="jk-lina jk-slaufa" pathLength="1" d="M' + m + "," + (lok - 5) + " C" + (m - 6) + "," + (lok - 13) + " " + (m - 11) + "," + (lok - 6) + " " + m + "," + (lok - 5) +
        " C" + (m + 11) + "," + (lok - 6) + " " + (m + 6) + "," + (lok - 13) + " " + m + "," + (lok - 5) + '"/>';
    };
    pakkar = pakki(72, 27, 18) + pakki(140, 20, 13) + pakki(164, 13, 9);
  }

  var tre = '<svg class="jk-tre" viewBox="0 0 240 ' + (botn + 46 + NID) + '" aria-hidden="true">' +
    '<defs><radialGradient id="jk-ljomi"><stop offset="0" stop-color="#F3F0EA" stop-opacity=".55"/><stop offset=".35" stop-color="#9CC7D4" stop-opacity=".18"/><stop offset="1" stop-color="#9CC7D4" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="jk-gloa"><stop offset="0" stop-color="#F6E7C1" stop-opacity=".6"/><stop offset="1" stop-color="#F6E7C1" stop-opacity="0"/></radialGradient></defs>' +
    '<circle class="jk-ljomi" cx="' + CX + '" cy="33" r="44" fill="url(#jk-ljomi)"/>' +
    leidir.map(function (d) { return '<path class="jk-lina" pathLength="1" d="' + d + '"/>'; }).join("") +
    '<path class="jk-lina jk-stofn" pathLength="1" d="' + stofn + '"/>' +
    '<path class="jk-lina jk-jord" pathLength="1" d="' + jord + '"/>' + pakkar + ljos +
    (geislar ? '<g class="jk-geislar">' + geislar + "</g>" : "") +
    punktar.map(function (p, k) {
      return '<g class="jk-kula" style="--lit:' + LITIR[k % LITIR.length] + '"><line x1="' + p[0] + '" y1="' + p[1] + '" x2="' + p[0] + '" y2="' + (p[1] + 5) + '"/><circle cx="' + p[0] + '" cy="' + (p[1] + 9.5) + '" r="' + (4.2 + k * .2).toFixed(1) + '"/></g>';
    }).join("") +
    '<path class="jk-stjarna" pathLength="1" d="' + STJARNA + '"/>' +
    "</svg>";

  /* ── teiknaða grenið: stuttar blýantsstrokur myndaðar með föstu fræi, svo tréð
     er alltaf eins; teiknað á canvas í tímaröð, ofan frá og niður ── */
  var TW = 400, TH = 500, LOK = 2.75, strik = [], ljosStadir = [];
  if (teiknad) {
    var fraeid = 1225;
    var R = function () {
      fraeid = fraeid + 0x6D2B79F5 | 0;
      var a = Math.imul(fraeid ^ fraeid >>> 15, 1 | fraeid);
      a = a + Math.imul(a ^ a >>> 7, 61 | a) ^ a;
      return ((a ^ a >>> 14) >>> 0) / 4294967296;
    };
    var st = function (x0, y0, x1, y1, bog, w, a, t) {
      var mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
      strik.push([x0, y0, mx - (y1 - y0) * bog, my + (x1 - x0) * bog, x1, y1, w, a, t]);
    };
    var BYRJA_T = .35, T_LAG = 30, TOPP = 40, NEDST = 430, MIDJA = 200;
    /* toppsprotinn */
    for (var v = 0; v < 6; v++) st(MIDJA + (R() - .5) * 3, 46 + R() * 6, MIDJA + (R() - .5) * 2, 33 + R() * 4, (R() - .5) * .2, .7, .35 + R() * .3, BYRJA_T + v * .02);
    for (var i = 0; i < T_LAG; i++) {
      var f = i / (T_LAG - 1);
      var y = TOPP + Math.pow(f, 1.02) * (NEDST - TOPP) + (R() - .5) * 7;
      var tLag = BYRJA_T + f * (LOK - .55 - BYRJA_T), lengdLag = .36;
      var bylgja = 1 + .16 * Math.sin(i * 1.7 + .5) + .1 * Math.sin(i * 3.3 + 1.2);
      [-1, 1].forEach(function (hl) {
        var fjGreina = f < .15 ? 1 : 2 + (R() < .45 ? 1 : 0) + (f > .3 ? 1 : 0);
        for (var gi = 0; gi < fjGreina; gi++) {
          var fram = gi > 1;
          var nad = (10 + f * 156) * bylgja * (.82 + R() * .3) * (fram ? .22 + R() * .25 : gi ? .5 + R() * .3 : 1);
          if (!gi && R() < .12) nad *= 1.18;
          var x0 = MIDJA + hl * (fram ? -(3 + R() * 10) : R() * 3 + (gi ? nad * .12 : 0)), y0 = y + gi * (3 + R() * 5) + (R() - .5) * 4;
          var sig = nad * (.2 + .22 * f) * (.8 + R() * .4);
          /* greinin rís út frá stofninum, sígur aðeins um miðjuna neðarlega og endinn sveigist upp */
          var p1 = [x0 + hl * nad * .34, y0 - nad * (.05 + R() * .06)], p2 = [x0 + hl * nad * .7, y0 + sig * (.15 + f * .45)];
          var p3 = [x0 + hl * nad, y0 - nad * (.06 + .12 * (1 - f)) - R() * 4];
          var B = function (u) {
            var a = Math.pow(1 - u, 3), b = 3 * Math.pow(1 - u, 2) * u, c = 3 * (1 - u) * u * u, d = u * u * u;
            return [a * x0 + b * p1[0] + c * p2[0] + d * p3[0], a * y0 + b * p1[1] + c * p2[1] + d * p3[1]];
          };
          var tG = tLag + gi * .05;
          /* greinin: dauf lína í bútum */
          for (var k = 0; k < 6; k++) {
            var A = B(k / 6), C = B((k + 1) / 6);
            st(A[0], A[1], C[0], C[1], (R() - .5) * .08, .8, .28, tG + k * .022);
          }
          var fj = Math.round(nad / 1.5);
          for (var j = 0; j < fj; j++) {
            var u = Math.min(1, j / fj + R() * .02), P = B(u), Q = B(Math.min(1, u + .02));
            var tx = Q[0] - P[0], ty = Q[1] - P[1], tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
            var tN = tG + lengdLag * (.12 + u * .88);
            /* hangandi sprotar undir greininni */
            /* nálar og sprotar vísa fram og upp eftir greininni */
            var L = (2.5 + 7.5 * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (.4 + f * .7)) * (.5 + R() * .8);
            var stefna = Math.atan2(ty, tx), horn = stefna - hl * (.3 + R() * .8);
            st(P[0], P[1], P[0] + Math.cos(horn) * L, P[1] + Math.sin(horn) * L, (R() - .5) * .4, .4 + R() * .45, .14 + R() * .36, tN);
            if (R() < .4) {
              var hn = stefna + hl * (.45 + R() * .7), Ln = L * (.4 + R() * .3);
              st(P[0], P[1], P[0] + Math.cos(hn) * Ln, P[1] + Math.sin(hn) * Ln, (R() - .5) * .3, .4, .1 + R() * .22, tN + .005);
            }
            /* snjór/ljós ofan á greininni: stuttar strokur meðfram henni */
            if (R() < .55) {
              var Ls = 3 + R() * 6, ox = P[0] + ty * hl * -1.5, oy = P[1] - Math.abs(tx) * 1.6 - R() * 2;
              st(ox, oy, ox + tx * Ls, oy + ty * Ls - R() * 1.2, (R() - .5) * .3, .55 + R() * .45, .3 + R() * .4, tN + .01);
            }
            if (R() < .25) {
              var h2 = -Math.PI / 2 + hl * (.25 + R() * .5), L2 = 2 + R() * 4;
              st(P[0], P[1], P[0] + Math.cos(h2) * L2, P[1] + Math.sin(h2) * L2, 0, .4, .15 + R() * .25, tN + .01);
            }
            if (!gi && u > .3 && u < .85 && R() < .03 && f > .12) ljosStadir.push([P[0] + (R() - .5) * 5, P[1] + 5 + R() * 6]);
          }
          /* oddurinn: sprotar sem standa út í blævæng */
          var E = B(1), D = B(.96), hornE = Math.atan2(E[1] - D[1], E[0] - D[0]);
          for (var m = 0; m < 5; m++) {
            var hm = hornE + (R() - .45) * 1.3, Lm = 3 + R() * 9;
            st(E[0], E[1], E[0] + Math.cos(hm) * Lm, E[1] + Math.sin(hm) * Lm, (R() - .5) * .4, .45, .2 + R() * .35, tG + lengdLag + .02);
          }
        }
      });
    }
    /* stofninn og jörðin */
    for (var k2 = 0; k2 < 7; k2++) {
      var xs = 191 + R() * 18;
      st(xs, 446 + R() * 8, xs + (R() - .5) * 4, 471, (R() - .5) * .06, .9, .3 + R() * .35, LOK - .4 + k2 * .03);
    }
    for (var k3 = 0; k3 < 26; k3++) {
      var xg = 200 + (R() - .5) * 300 * (k3 < 12 ? .5 : 1), lg = 14 + R() * 50, yg = 470 + R() * 7 * (k3 < 12 ? .5 : 1);
      st(xg - lg / 2, yg, xg + lg / 2, yg + (R() - .5) * 2, (R() - .5) * .04, .6, (k3 < 12 ? .3 : .14) + R() * .15, LOK - .3 + k3 * .012);
    }
    strik.sort(function (a, b) { return a[8] - b[8]; });

    var STJ2 = (function () {
      var s3 = "";
      for (var i2 = 0; i2 < 10; i2++) {
        var r2 = i2 % 2 ? 5.6 : 13.5, a2 = -Math.PI / 2 + i2 * Math.PI / 5;
        s3 += (i2 ? " L" : "M") + (MIDJA + r2 * Math.cos(a2)).toFixed(2) + "," + (24 + r2 * Math.sin(a2)).toFixed(2);
      }
      return s3 + " Z";
    })();
    var geislar2 = "";
    for (var g2 = 0; g2 < 8; g2++) {
      var hg = g2 * Math.PI / 4, ra = g2 % 2 ? 18 : 17, rb = g2 % 2 ? 23 : 30;
      geislar2 += '<line x1="' + (MIDJA + ra * Math.cos(hg)).toFixed(1) + '" y1="' + (24 + ra * Math.sin(hg)).toFixed(1) + '" x2="' + (MIDJA + rb * Math.cos(hg)).toFixed(1) + '" y2="' + (24 + rb * Math.sin(hg)).toFixed(1) + '"/>';
    }
    tre = '<div class="jk-tre jk-teikning"><canvas></canvas>' +
      '<svg viewBox="0 0 ' + TW + " " + TH + '" aria-hidden="true">' +
      '<defs><radialGradient id="jk-ljomi"><stop offset="0" stop-color="#F3F0EA" stop-opacity=".55"/><stop offset=".35" stop-color="#9CC7D4" stop-opacity=".18"/><stop offset="1" stop-color="#9CC7D4" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="jk-gloa"><stop offset="0" stop-color="#F6E7C1" stop-opacity=".7"/><stop offset="1" stop-color="#F6E7C1" stop-opacity="0"/></radialGradient></defs>' +
      '<circle class="jk-ljomi" cx="' + MIDJA + '" cy="24" r="58" fill="url(#jk-ljomi)"/>' +
      ljosStadir.map(function (p2, i3) {
        return '<g class="jk-ljos" style="--b:' + (R() * -2.4).toFixed(2) + "s;transition-delay:" + (LOK + .45 + i3 * .045).toFixed(2) + 's">' +
          '<circle cx="' + p2[0].toFixed(1) + '" cy="' + p2[1].toFixed(1) + '" r="7" fill="url(#jk-gloa)"/>' +
          '<circle cx="' + p2[0].toFixed(1) + '" cy="' + p2[1].toFixed(1) + '" r="1.9" fill="' + (i3 % 3 ? "#F6E7C1" : "#CFE6EE") + '"/></g>';
      }).join("") +
      '<g class="jk-geislar" style="transform-origin:' + MIDJA + 'px 24px">' + geislar2 + "</g>" +
      '<path class="jk-stjarna" pathLength="1" d="' + STJ2 + '"/>' +
      "</svg></div>";
  }

  var snjor = "";
  for (var s = 0, fj = simi ? 14 : 34; s < fj; s++) {
    snjor += '<i style="--x:' + (Math.random() * 100).toFixed(1) + "%;--s:" + (1.5 + Math.random() * 3.2).toFixed(1) +
      "px;--t:" + (7 + Math.random() * 7).toFixed(1) + "s;--d:-" + (Math.random() * 12).toFixed(1) + "s;--o:" + (.25 + Math.random() * .5).toFixed(2) +
      ";--r:" + (Math.random() * 40 - 20).toFixed(0) + 'px"></i>';
  }

  /* REYTAL merkið undir kveðjunni, sömu slóðir og í hausnum: teiknast og fyllist */
  var merki = "", hausMerki = document.querySelector(".haus-merki svg");
  if (hausMerki) {
    merki = '<svg class="jk-merki" viewBox="-.6 -.6 24.4 20.1" aria-hidden="true">' +
      [].map.call(hausMerki.querySelectorAll("path"), function (p4, i4) {
        return '<path pathLength="1" style="--i:' + i4 + '" d="' + p4.getAttribute("d") + '"/>';
      }).join("") + "</svg>";
  }

  var el = document.createElement("div");
  el.className = "jolakvedja";
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = '<div class="jk-snjor">' + snjor + "</div>" +
    '<div class="jk-grind">' + tre +
    '<div class="jk-ordin"><svg class="jk-skrift" aria-hidden="true"><defs><linearGradient id="jk-halli"><stop offset="0" stop-color="#fff"/><stop offset=".86" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
    '<mask id="jk-maski" maskUnits="userSpaceOnUse" x="-4000" y="-4000" width="8000" height="8000"><rect class="jk-sopur" fill="url(#jk-halli)"/></mask></defs>' +
    '<text class="jk-texti" mask="url(#jk-maski)">' + TEXTI + "</text></svg>" +
    '<p class="jk-undir">og farsælt komandi ár</p>' + merki + "</div></div>";
  document.body.appendChild(el);

  var hladid = false, buid = false;
  function loka(fljott) {
    if (buid) return; buid = true;
    /* lokin: litla merkið stækkar og lendir á stóra merkinu í bakgrunni forsíðunnar
       á meðan allt annað dofnar út; sleppi gesturinn kveðjunni dofnar hún bara */
    var risi = document.querySelector(".risamerki"), litid = el.querySelector(".jk-merki");
    if (!fljott && risi && litid && litid.getBoundingClientRect().width) {
      var r0 = litid.getBoundingClientRect(), flug = litid.cloneNode(true);
      flug.classList.add("jk-flug");
      flug.style.left = r0.left + "px"; flug.style.top = r0.top + "px"; flug.style.width = r0.width + "px";
      document.body.appendChild(flug);
      litid.style.visibility = "hidden";
      html.classList.add("jk-lent", "jk-flyg");
      html.classList.remove("jk");
      var r1 = risi.getBoundingClientRect();
      flug.getBoundingClientRect();
      flug.classList.add("jk-af-stad");
      flug.style.left = r1.left + "px"; flug.style.top = r1.top + "px"; flug.style.width = r1.width + "px";
      el.classList.add("jk-burt");
      var lent = false;
      var lenda = function () {
        if (lent) return; lent = true;
        html.classList.remove("jk-flyg"); flug.classList.add("jk-flug-burt");
        setTimeout(function () { flug.remove(); el.remove(); letur.remove(); }, 800);
      };
      flug.addEventListener("transitionend", function (e) { if (e.target === flug && e.propertyName === "width") lenda(); });
      setTimeout(lenda, 2200);
      ["wheel", "touchmove", "keydown", "pointerdown"].forEach(function (t) { removeEventListener(t, sleppa, true); });
      return;
    }
    el.classList.add("jk-burt");
    if (fljott) el.classList.add("jk-fljott");
    html.classList.remove("jk");
    setTimeout(function () { el.remove(); letur.remove(); }, fljott ? 600 : 1100);
    ["wheel", "touchmove", "keydown", "pointerdown"].forEach(function (t) { removeEventListener(t, sleppa, true); });
  }
  function sleppa() { if (hladid && !halda) loka(true); }
  ["wheel", "touchmove", "keydown", "pointerdown"].forEach(function (t) { addEventListener(t, sleppa, { capture: true, passive: true }); });

  /* tímalína trésins: hver sveifla tekur tíma eftir lengd sinni */
  var t;
  if (teiknad) {
    t = LOK + .2;
    el.style.setProperty("--stjarna", (LOK - .05).toFixed(2) + "s");
  } else {
  var linur = el.querySelectorAll(".jk-lina"), kulur = el.querySelectorAll(".jk-kula");
  var lengdir = [].map.call(linur, function (p) { return p.getTotalLength(); });
  var sveiflur = lengdir.slice(0, N), alls = sveiflur.reduce(function (a, b) { return a + b; }, 0);
  var BYRJA = .25, TRE = rikt ? 2.3 : 2.1, t = BYRJA, upphaf = [], timar = [];
  sveiflur.forEach(function (L, i) {
    var lengd = TRE * L / alls;
    linur[i].style.transitionDuration = lengd.toFixed(3) + "s";
    linur[i].style.transitionDelay = t.toFixed(3) + "s";
    upphaf.push(t); timar.push(lengd);
    t += lengd;
    kulur[i].style.transitionDelay = (t - .05).toFixed(3) + "s";
  });
  linur[N].style.transitionDelay = (t - .2).toFixed(2) + "s";
  linur[N + 1].style.transitionDelay = (t - .1).toFixed(2) + "s";
  el.style.setProperty("--stjarna", (t + .05).toFixed(2) + "s");
  [].forEach.call(el.querySelectorAll(".jk-ljos"), function (l) {
    var k = +l.getAttribute("data-k");
    l.style.transitionDelay = (upphaf[k] + timar[k] * l.getAttribute("data-u") + .05).toFixed(3) + "s";
  });
  [].forEach.call(el.querySelectorAll(".jk-pakki,.jk-slaufa"), function (p, i) {
    p.style.transitionDelay = (t + .1 + Math.floor(i / 2) * .22 + (i % 2) * .45).toFixed(2) + "s";
  });
  }

  /* blýantsteikningin: strokurnar dregnar á canvas eftir því sem tíminn líður */
  function teikna() {
    var cv = el.querySelector(".jk-teikning canvas"), box = cv.getBoundingClientRect();
    var dpr = Math.min(devicePixelRatio || 1, 2), sk = box.width / TW;
    cv.width = Math.round(box.width * dpr); cv.height = Math.round(box.height * dpr);
    var c = cv.getContext("2d");
    c.setTransform(dpr * sk, 0, 0, dpr * sk, 0, 0);
    c.lineCap = "round";
    var n = 0, byrjun = null;
    function rammi(nu) {
      if (byrjun === null) byrjun = nu;
      var sek = (nu - byrjun) / 1000;
      while (n < strik.length && strik[n][8] <= sek) {
        var d = strik[n++];
        c.strokeStyle = "rgba(243,240,234," + d[7].toFixed(2) + ")";
        c.lineWidth = d[6];
        c.beginPath(); c.moveTo(d[0], d[1]); c.quadraticCurveTo(d[2], d[3], d[4], d[5]); c.stroke();
      }
      if (n < strik.length && !buid) requestAnimationFrame(rammi);
    }
    requestAnimationFrame(rammi);
  }

  /* skriftin: mælt eftir að letrið er komið, svo skrifuð frá vinstri með sóp í grímunni */
  var skrift = el.querySelector(".jk-skrift"), texti = el.querySelector(".jk-texti"), sopur = el.querySelector(".jk-sopur");
  function skrifa() {
    var b = texti.getBBox(), p = 14;
    skrift.setAttribute("viewBox", (b.x - p) + " " + (b.y - p) + " " + (b.width + 2 * p) + " " + (b.height + 2 * p));
    var breidd = b.width + 2 * p, kantur = breidd * .16;
    sopur.setAttribute("y", b.y - p); sopur.setAttribute("height", b.height + 2 * p);
    sopur.setAttribute("width", breidd + kantur);
    var fra = b.x - p - breidd - kantur, til = b.x - p;
    sopur.setAttribute("x", fra);
    var byrjun = null, LENGD = 2600, TOF = (t - .9) * 1000;
    el.style.setProperty("--tskrift", (TOF / 1000).toFixed(2) + "s");
    el.classList.add("jk-skrifar");
    function ramm(nu) {
      if (byrjun === null) byrjun = nu;
      var f = Math.min(1, Math.max(0, (nu - byrjun - TOF) / LENGD));
      f = f < .5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
      sopur.setAttribute("x", (fra + (til - fra) * f).toFixed(1));
      if (f < 1 && !buid) requestAnimationFrame(ramm);
    }
    requestAnimationFrame(ramm);
  }

  function af_stad() {
    hladid = true;
    requestAnimationFrame(function () { el.classList.add("jk-af-stad"); });
    if (teiknad) teikna();
    /* bíða eftir letrinu: fyrst CSS-skránni frá Google, svo letrinu sjálfu */
    var bida = new Promise(function (r) {
      function hlada() { (document.fonts && document.fonts.load ? document.fonts.load('100px "Great Vibes"', TEXTI) : Promise.resolve()).then(r, r); }
      if (letur.sheet) hlada(); else { letur.onload = hlada; letur.onerror = r; }
    });
    var timi = new Promise(function (r) { setTimeout(r, 1800); });
    Promise.race([bida, timi]).then(function () { requestAnimationFrame(skrifa); });
    if (!halda) setTimeout(function () { loka(false); }, teiknad ? 8200 : rikt ? 7200 : 6400);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", af_stad); else af_stad();
})();
