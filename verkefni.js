// VERKEFNIN: fljótandi spjöld. Efnið kemur úr gömlu línunum (template).
(function(){
  var gogn = document.getElementById("vgGogn"), dalkar = document.getElementById("vgDalkar");
  if (!gogn || !dalkar) return;
  var B = "/"; // v2 sækir lógó, myndefni og hreyfimyndir af lifandi vefnum
  var LOGO = {"Lögum vegina":"logo-logumvegina-colas.svg","Orkureiturinn":"logo-safir.svg","Regla":"logo-regla.svg","Kirkjan":"logo-thjodkirkjan.svg","LBHÍ":"logo-lbhi.svg","Verkís":"logo-verkis.svg",
    "Klasi":"logo-klasi.svg","Stólpi Gámar":"logo-stolpi.svg","Kjarkur endurhæfing":"logo-kjarkur.svg","Nox Medical":"logo-nox.svg",
    "Takk":"logo-takk.svg","Sigur Rós":"logo-sigurros.svg","Óskaskrín":"logo-oskaskrin.svg","March Forward 2025":"logo-unwomen.svg",
    "Skjáhætta":"logo-skjahaetta.svg","Veföld":"logo-vefold.svg","FLE":"logo-fle.png","Million Dollar Facial":"logo-mdf.png","Mótum framtíðina saman":"logo-ki.svg","Viking Heliskiing":"logo-vikingheli.svg","Aurora Seafood":"logo-aurora-hreyfdur.svg?v=2","Hotel Lotus":"logo-lotus.svg","Líttupp":"logo-littupp.png","Arnarlax":"logo-arnarlax.svg","Colas":"logo-colas.svg","Holuleikurinn":"logo-holuleikur.svg"};
  // lógó sem halda eigin litum (merki í hring o.þ.h.) og undirtexti þar sem lógóið segir ekki nafn verkefnisins
  var LITAD = {"Holuleikurinn":1,"Lögum vegina":1};
  // INNI: lógóið er fellt inn sem SVG svo hægt sé að hreyfa einstaka hluta þess við hover
  var INNI = {"Lögum vegina":1};
  // lógó sem haldast við hover og lyftast upp ofan á myndefninu (eins og í haus viðskiptavinarins)
  var LYFTA = {"Aurora Seafood":1,"Lögum vegina":1};
  // hreyfð lógó (Lottie af vefjum viðskiptavinanna). ord = lógóið án þess hluta sem hreyfist,
  // hreyfing = hvar hreyfimyndin situr ofan á því (í % af breidd lógósins)
  var LOTTIE = {
    "Kirkjan": { skra: "lottie/kross.json", ord: "logo-thjodkirkjan-ord.svg", hlutfall: "283/56", hreyfing: "left:0;width:14.84%" },
    "Líttupp": { skra: "lottie/littupp.json", hlutfall: "758/660", breidd: "42%" }
  };
  var UNDIR = {"Skjáhætta":"Skjáhætta","Orkureiturinn":"Orkureiturinn","Óskaskrín":"Óskaskrín","March Forward 2025":"March Forward 2025","Mótum framtíðina saman":"Mótum framtíðina saman"};
  // myndir af vefjum viðskiptavinanna sjálfra (aðalmyndin þeirra, ekki skjáskot) og myndböndin okkar
  var MYND = {"Orkureiturinn":"orkureiturinn-kort.mp4","Verkís":"verkis-web.mp4","Líttupp":"littupp-web.mp4","Skjáhætta":"skjahaetta-web.mp4",
    "March Forward 2025":"march-forward-web.mp4","Kirkjan":"verk-kirkjan.jpg","Klasi":"verk-klasi.jpg","LBHÍ":"verk-lbhi.jpg",
    "Óskaskrín":"verk-oskaskrin.jpg","Sigur Rós":"verk-sigurros.jpg","Takk":"verk-takk.jpg","Kjarkur endurhæfing":"verk-kjarkur.jpg",
    "Regla":"verk-regla-pos.jpg","Stólpi Gámar":"verk-stolpi.jpg","Arnarlax":"arnarlax-web.mp4?v=2","Colas":"verk-colas.jpg","Veföld":"#rist","FLE":"fle-web.mp4","Million Dollar Facial":"mdf-web.mp4","Mótum framtíðina saman":"verk-ki.jpg","Viking Heliskiing":"viking-heli-web.mp4","Aurora Seafood":"aurora-web.mp4","Hotel Lotus":"verk-lotus.jpg","Holuleikurinn":"holuleikur-web.mp4","Lögum vegina":"verk-logumvegina-malbik.jpg"};
  // [nafn, hlutfall, tegund]: m = mynd/myndband, s = svart lógóspjald, k = kremað, b = navy (blátt)
  // [nafn, hlutfall, tegund]: m = myndband sem fyllir spjaldið, s/k/b = svart/kremað/navy lógóspjald.
  // Lógóspjöld með skjáskoti sýna vefinn í litlum vafraglugga við hover.
  // fjórði reiturinn festir spjald efst í tilteknum dálki (0, 1 eða 2); hin raðast áfram eins og áður
  var VALIN = [
    ["Holuleikurinn","4/5","s",0], ["Lögum vegina","5/4","s",2],
    ["Orkureiturinn","4/5","s"], ["Kirkjan","1/1","k"], ["Verkís","3/4","b"],
    ["LBHÍ","4/5","s"], ["Sigur Rós","4/5","s"], ["Líttupp","3/4","b"],
    ["FLE","5/4","b"], ["Nox Medical","1/1","s"], ["Skjáhætta","4/5","k"],
    ["Klasi","1/1","k"], ["March Forward 2025","4/5","s"], ["Arnarlax","5/4","b"],
    ["Regla","5/4","k"], ["Million Dollar Facial","1/1","k"], ["Óskaskrín","4/5","b"],
    ["Veföld","1/1","b"], ["Mótum framtíðina saman","4/5","k"], ["Viking Heliskiing","5/4","s"],
    ["Aurora Seafood","4/5","b"], ["Takk","5/4","b"], ["Hotel Lotus","1/1","k"], ["Colas","1/1","k"]
  ];
  // örstutt: hvað við gerðum, stytt úr lýsingunum á verkefnasíðunni
  var STUTT = {
    "Orkureiturinn":"Söluvefur ársins 2025. Vefþróun og leitarvélabestun.",
    "Takk":"Vildarsamfélag Bónus, Hagkaups og Eldum rétt. Við forrituðum vefinn.",
    "Verkís":"Full vefþróun og leitarvélabestun fyrir eina stærstu verkfræðistofu landsins.",
    "Regla":"Bókhaldskerfi í skýinu, með reiknivél og á tveimur tungumálum.",
    "Sigur Rós":"Forritun og tæknileg uppsetning.",
    "Kirkjan":"Miðlægur vefur Þjóðkirkjunnar, frá veftré til forritunar.",
    "Líttupp":"Vitundarvakning um skjánotkun. Vefþróun og leitarvélabestun.",
    "Nox Medical":"Tæki og lausnir til svefnmælinga. Hönnun og forritun.",
    "Skjáhætta":"Fræðsluvefur um skjánotkun undir stýri.",
    "Klasi":"Fasteignaþróun. Hönnun og forritun.",
    "March Forward 2025":"Vefur fyrir alþjóðlegt átak UN Women, tilnefndur til PHNX-verðlaunanna. Við sáum um alla forritun.",
    "Stólpi Gámar":"Gámaþjónusta. Hönnun, þróun og leitarvélabestun.",
    "LBHÍ":"Vefur Landbúnaðarháskóla Íslands. Við forrituðum vefinn.",
    "Kjarkur endurhæfing":"Endurhæfing fyrir hreyfihamlaða. Hönnun og forritun.",
    "Óskaskrín":"Netverslun með gjafaöskjur og gjafakort beint í símann.",
    "Arnarlax":"Sjálfbært laxeldi á Vestfjörðum. Vefþróun.",
    "Colas":"Malbikun og vegagerð. Forritun og leitarvélabestun.",
    "Million Dollar Facial":"Vefverslun með verðlaunaðar húðvörur. Hönnun og forritun.",
    "FLE":"Félag löggiltra endurskoðenda. Hönnun og forritun.",
    "Veföld":"Vefhýsing og umsjón fyrir vefi fyrirtækja. Hönnun og forritun.",
    "Mótum framtíðina saman":"Tillögur Kennarasambands Íslands í menntamálum. Hönnun og forritun.",
    "Viking Heliskiing":"Hönnun, vefþróun og leitarvélabestun.",
    "Aurora Seafood":"Villt íslensk sæbjúgu úr Norður-Atlantshafi. Hönnun, forritun og leitarvélabestun.",
    "Hotel Lotus":"Fjölskyldurekið hótel í Reykjavík. Hönnun, forritun og leitarvélabestun.",
    "Holuleikurinn":"Vefleikur fyrir ¡Hola! herferð Colas. Hönnun og forritun.",
    "Lögum vegina":"Vefur fagráðstefnu Colas um vegagerð og innviði. Hönnun og forritun."
  };
  var litir = ['#C46A78','#D9A04A','#E07A45','#8FA36A','#6E9FB8','#BEBFA6'], fyrri = '', fyrri2 = '';
  function einn(utan){ var v = litir.filter(function(l){ return utan.indexOf(l) < 0; }); return v[Math.floor(Math.random() * v.length)]; }
  var radir = Array.prototype.slice.call(gogn.content.querySelectorAll(".work-row"));
  // verkefni sem eru ekki (enn) á verkefnalistanum en eiga heima í ristinni
  var AUKA = [["Arnarlax","https://arnarlax.is",["Vefþróun"]], ["Holuleikurinn","https://holuleikur.is",["Hönnun","Forritun"]],
    ["Lögum vegina","https://logumvegina.is",["Hönnun","Forritun"]]];
  AUKA.forEach(function(x){
    var el = document.createElement("a"); el.className = "work-row"; el.setAttribute("href", x[1]);
    el.innerHTML = "<h3>" + x[0] + "</h3>" + x[2].map(function(t){ return '<span class="work-tag">' + t + "</span>"; }).join("");
    radir.push(el);
  });
  var nafnRadar = function(r){ return (r.querySelector("h3").childNodes[0].textContent || "").trim(); };
  var valinNofn = VALIN.map(function(v){ return v[0]; });
  var fremst = VALIN.filter(function(v){ return v.length > 3; }).length;
  var dalkur = dalkar.querySelectorAll(".vg-dalkur");
  VALIN.forEach(function(v, i){
    var r = radir.filter(function(x){ return nafnRadar(x) === v[0]; })[0];
    if (!r) return;
    var nafn = v[0], merki = Array.prototype.map.call(r.querySelectorAll(".work-tag"), function(t){ return t.textContent.trim(); });
    var midill = MYND[nafn], logo = LOGO[nafn] ? B + LOGO[nafn] : "", teg = v[2], LITUR = {s:"svart", k:"krem", b:"blar"};
    if (midill && midill !== "#rist") midill = B + midill;
    var erSkot = false, lenid = (r.getAttribute("href") || "").replace(/^https?:\/\//, "").replace(/\/$/, "");
    var a = document.createElement("a");
    a.className = "vg-kort synd" + (teg === "m" ? "" : " logo " + LITUR[teg] + (erSkot ? " medskot" : midill === "#rist" ? " medrist" : midill ? " medmynd" : ""));
    if (LYFTA[nafn]) a.className += " lyfta";
    a.href = r.getAttribute("href"); a.target = "_blank"; a.rel = "noopener";
    var x = einn([fyrri, fyrri2]), y = einn([x, fyrri, fyrri2]); fyrri = x; fyrri2 = y;
    a.style.setProperty("--rak", x); a.style.setProperty("--rak2", y); a.style.setProperty("--hlutfall", v[1]); a.style.setProperty("--n", i % 3); a.style.setProperty("--rod", i);
    var midillHtml = !midill ? "" : midill === "#rist"
      ? '<div class="vg-midill vg-rist" aria-hidden="true">' + Array.apply(null, Array(49)).map(function(){
          return Math.random() < .26 ? '<i class="p" style="--pd:' + (3 + Math.random() * 3).toFixed(1) + 's;--pt:-' + (Math.random() * 6).toFixed(1) + 's"></i>' : '<i></i>';
        }).join("") + '</div>'
      : erSkot
      ? '<div class="vg-vafri" aria-hidden="true"><div class="vg-vafri-bar"><i></i><i></i><i></i><span>' + lenid + '</span></div><img src="' + midill + '" alt="" loading="lazy"></div>'
      : /\.mp4(\?|$)/.test(midill) ? '<video class="vg-midill" src="' + midill + '" muted loop playsinline preload="metadata"></video>'
      : '<img class="vg-midill" src="' + midill + '" alt="" loading="lazy">';
    var lt = LOTTIE[nafn];
    var merkid = teg === "m" ? "" : lt
      ? '<span class="vg-merkjahopur"><span class="vg-logo vg-lottie" style="aspect-ratio:' + lt.hlutfall + (lt.breidd ? ';width:' + lt.breidd : '') + '">' +
          // kyrra lógóið sést þar til hreyfimyndin er tilbúin; svo tekur orðmerkið við (eða það hverfur)
          '<img class="vg-lottie-grunnur' + (lt.ord ? '' : ' laust') + '" src="' + logo + '" alt=""' + (lt.ord ? ' data-ord="' + B + lt.ord + '"' : '') + '>' +
          '<span class="vg-lottie-svid" data-lottie="' + B + lt.skra + '" style="' + (lt.hreyfing || 'left:0;width:100%') + '"></span></span>' +
          (UNDIR[nafn] ? '<span class="vg-undir">' + UNDIR[nafn] + '</span>' : '') + '</span>'
      : logo
      ? '<span class="vg-merkjahopur"><img class="vg-logo' + (LITAD[nafn] ? ' litad' : '') + '" src="' + logo + '" alt="">' + (UNDIR[nafn] ? '<span class="vg-undir">' + UNDIR[nafn] + '</span>' : '') + '</span>'
      : '<span class="vg-ord">' + nafn + '</span>';
    a.innerHTML = '<div class="vg-flotur">' + midillHtml + merkid +
      '<span class="vg-or" aria-hidden="true">↗</span>' +
      '<div class="vg-info"><h3>' + nafn + '</h3>' + (STUTT[nafn] ? '<div class="vg-lysing"><span>' + STUTT[nafn] + '</span></div>' : '') +
      '<div class="vg-pillur">' + merki.map(function(m){ return '<span class="vg-pilla">' + m + '</span>'; }).join("") + '</div></div></div>';
    if (INNI[nafn] && window.fetch && window.DOMParser) fetch(logo).then(function(sv){ return sv.ok ? sv.text() : ""; }).then(function(t){
      var img = a.querySelector(".vg-logo"), sv = t && new DOMParser().parseFromString(t, "image/svg+xml").documentElement;
      if (!img || !sv || sv.nodeName !== "svg") return;
      sv.setAttribute("class", img.className + " " + (sv.getAttribute("class") || "")); sv.setAttribute("aria-hidden", "true");
      img.parentNode.replaceChild(document.importNode(sv, true), img);
    }).catch(function(){});
    var rist = a.querySelector(".vg-rist");
    if (rist) {
      // kassarnir næst músinni lýsast upp og sá undir henni logar, eins og á vefold.is
      var kassar = Array.prototype.slice.call(rist.children), heitur = null;
      a.addEventListener("pointermove", function(e){
        if (e.pointerType !== "mouse") return;
        var naestur = null;
        kassar.forEach(function(k){
          var r = k.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
          var d = Math.sqrt(dx * dx + dy * dy) / r.width;
          k.style.setProperty("--g", Math.max(0, 1 - d / 2.2).toFixed(2));
          if (d < .55) naestur = k;
        });
        if (naestur !== heitur) { if (heitur) heitur.classList.remove("h"); heitur = naestur; if (heitur) heitur.classList.add("h"); }
      });
      a.addEventListener("pointerleave", function(){
        kassar.forEach(function(k){ k.style.removeProperty("--g"); });
        if (heitur) { heitur.classList.remove("h"); heitur = null; }
      });
    }
    a.addEventListener("pointerenter", function(){ var vd = a.querySelector("video"); if (vd) vd.play().catch(function(){}); });
    a.addEventListener("pointerleave", function(){ var vd = a.querySelector(".logo video"); if (a.classList.contains("logo") && vd) vd.pause(); });
    var hl = v[1].split("/"); a._h = hl[1] / hl[0];
    if (v.length > 3) dalkur[v[3]].insertBefore(a, dalkur[v[3]].firstChild); else dalkur[(i - fremst) % 3].appendChild(a);
  });
  // jafna dálkana: neðsta spjaldið í hæsta dálkinum færist í þann lægsta ef botninn verður jafnari við það
  // (hæð í spjaldbreiddum, bil og hliðrun dálkanna talin með), svo ekkert spjald hangi eitt neðst
  var BIL = .11, OFS = [0, .3, .15];
  var haed = function(d){ var s = OFS[d]; Array.prototype.forEach.call(dalkur[d].children, function(k){ s += k._h + BIL; }); return s; };
  for (var umf = 0; umf < 6; umf++) {
    var h = [haed(0), haed(1), haed(2)], mest = h.indexOf(Math.max.apply(null, h)), minnst = h.indexOf(Math.min.apply(null, h));
    var sidast = dalkur[mest].lastElementChild;
    if (!sidast || mest === minnst) break;
    var ny = h.slice(); ny[mest] -= sidast._h + BIL; ny[minnst] += sidast._h + BIL;
    if (Math.max.apply(null, ny) - Math.min.apply(null, ny) >= h[mest] - h[minnst] - .01) break;
    sidast.style.setProperty("--n", minnst); dalkur[minnst].appendChild(sidast);
  }
  // myndbönd á myndaspjöldum spilast hljóðlaust þegar þau sjást (fyrsti rammi er oft svartur)
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion:reduce)").matches) {
    var io = new IntersectionObserver(function(f){ f.forEach(function(e){ if (e.isIntersecting) e.target.play().catch(function(){}); else e.target.pause(); }); }, { threshold: .2 });
    dalkar.querySelectorAll(".vg-kort:not(.logo) video").forEach(function(v){ io.observe(v); });
  }
  // dálkarnir renna á mismunandi hraða við skrun, eins og teymið
  if (!matchMedia("(prefers-reduced-motion:reduce)").matches) {
    var bidur = false;
    var teikna = function(){ bidur = false; var b = dalkar.getBoundingClientRect(), h = innerHeight;
      var p = ((h / 2) - (b.top + b.height / 2)) / ((h + b.height) / 2); dalkar.style.setProperty("--p", Math.max(-1, Math.min(1, p)).toFixed(3)); };
    addEventListener("scroll", function(){ if (!bidur){ bidur = true; requestAnimationFrame(teikna); } }, {passive:true});
    addEventListener("resize", teikna); teikna();
  }
  // hreyfðu lógóin: lottie.min.js er sótt fyrst þegar slíkt spjald nálgast skjáinn,
  // og hver hreyfimynd spilar aðeins á meðan hún sést (kyrr í lokastöðu ef hreyfing er minnkuð)
  (function(){
    var svid = [].slice.call(document.querySelectorAll(".vg-lottie-svid"));
    if (!svid.length || !("IntersectionObserver" in window)) return;
    var rolegt = matchMedia("(prefers-reduced-motion: reduce)").matches, saekir = null;
    function saekjaLottie(){
      return saekir || (saekir = new Promise(function(ok, villa){
        if (window.lottie) return ok(window.lottie);
        var sk = document.createElement("script"); sk.src = B + "lottie.min.js?v=1";
        sk.onload = function(){ ok(window.lottie); }; sk.onerror = villa; document.head.appendChild(sk);
      }));
    }
    var io = new IntersectionObserver(function(faersl){
      faersl.forEach(function(f){
        var el = f.target;
        if (!el._anim && f.isIntersecting) {
          el._anim = true;
          saekjaLottie().then(function(L){
            var an = L.loadAnimation({ container: el, renderer: "svg", loop: true, autoplay: false, path: el.getAttribute("data-lottie"),
              rendererSettings: { preserveAspectRatio: "xMidYMid meet" } });
            el._anim = an;
            an.addEventListener("DOMLoaded", function(){
              var g = el.parentNode.querySelector(".vg-lottie-grunnur");
              if (g) { if (g.getAttribute("data-ord")) g.src = g.getAttribute("data-ord"); else g.style.visibility = "hidden"; }
              if (rolegt) an.goToAndStop(an.totalFrames - 1, true); else if (el._synilegt) an.play();
            });
          }).catch(function(){});
        }
        el._synilegt = f.isIntersecting;
        if (el._anim && el._anim.play && !rolegt) { if (f.isIntersecting) el._anim.play(); else el._anim.pause(); }
      });
    }, { rootMargin: "200px 0px" });
    svid.forEach(function(el){ io.observe(el); });
  })();

  // hin verkefnin: sömu línur og á verkefnasíðunni (afrit úr template), minni útgáfa
  var fl = document.getElementById("vgFleiri"), adrir = radir.filter(function(r){ return valinNofn.indexOf(nafnRadar(r)) < 0 && r.parentNode; });
  var listi = fl.querySelector(".vg-litil");
  adrir.forEach(function(r, i){ var k = document.importNode(r, true); k.classList.add("synd"); k.style.setProperty("--n", i % 2); listi.appendChild(k); });
})();
