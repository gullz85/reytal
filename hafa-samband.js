/* ============================================================================
   SAMBANDSFERLIÐ (v2): ein spurning í einu, beint í Innhólf Wisdom.
   Sama rökfræði og á reytal.is (samband.js); útlitið er skrifað upp á nýtt svo
   formið opnist í sama glugga og stóra spjallið (Spyrðu REYTAL).

   Skriftan tekur yfir smelli á "hallo@reytal.is" hlekkina og opnar formið í
   staðinn. Sé JavaScript slökkt, eða bregðist þessi skrá, opnast póstforritið
   eins og áður. Eitt POST á /api/public/lead hjá Wisdom, sem svarar aðeins
   reytal.is, svo sending virkar ekki af localhost.
   ========================================================================= */
(function () {
  "use strict";

  var API = "https://wisdom.reytal.is/api/public/lead";

  /* ── Spurningarnar ────────────────────────────────────────────────────
     Röðin er ekki tilviljun. Nafnið fyrst því það er auðveldasta svarið og
     það sem opnar samtalið. Netfangið SÍÐAST því það er það eina sem fólk
     hikar við - og sá sem er kominn í gegnum fjórar spurningar gefur það
     upp, en sá sem er beðinn um það fyrst fer.                            */
  var STEPS = [
    {
      // Nafn og netfang saman í fyrsta skrefi: hvort tveggja er nauðsynlegt
      // til að hægt sé að svara, svo það er engin ástæða til að dreifa því
      // á sitt hvorn endann á ferlinu.
      key: "name",
      type: "fields",
      q: "Hver ert þú?",
      hint: "Nafn og netfang, svo við vitum við hvern við erum að tala.",
      required: true,
      fields: [
        { key: "name",  type: "text",  placeholder: "Nafnið þitt", required: true, autocomplete: "name" },
        { key: "email", type: "email", placeholder: "nafn@mittfyrirtaeki.is", required: true, autocomplete: "email" },
      ],
    },
    {
      key: "topics",
      type: "choice",
      q: "Hvað getum við gert fyrir þig?",
      hint: "Veldu þá þjónustuþætti sem eiga við",
      // hintKeys sést aðeins á tækjum með bendil/lyklaborð - sjá .sb-kbd-only
      hintKeys: " eða ýttu á tölurnar á lyklaborðinu",
      required: true,
      options: [
        "Nýr vefur",
        "Endurhönnun",
        "Viðhald og rekstur",
        "Hraði og leitarvélar",
        "Gervigreind og sjálfvirkni",
        "Annað",
      ],
    },
    {
      key: "domain",
      type: "text",
      q: "Ertu með vef í dag?",
      hint: "Við kíkjum á hann áður en við heyrum í þér",
      placeholder: "mittfyrirtaeki.is",
      skip: "Ég er ekki með vef",
      inputmode: "url",
      autocomplete: "url",
    },
    {
      key: "message",
      type: "textarea",
      q: "Segðu okkur aðeins meira",
      hint: "Ef þú ert með frekari upplýsingar sem þú vilt koma á framfæri, annars slepptu þessu.",
      placeholder: "Hvað stendur til?",
      skip: "Sleppa",
    },
  ];

  var CSS = [
    /* glugginn: sami grunnur, sama spjald og sama innkoma og í stóra spjallinu */
    ".sb-root{position:fixed;inset:0;z-index:2147483640;display:none;color:var(--krem,#F3F0EA);font-family:'DM Sans',sans-serif;}",
    ".sb-root.is-open{display:block;}",
    ".sb-root::before{content:'';position:absolute;inset:0;opacity:0;transition:opacity .45s cubic-bezier(.6,0,.2,1);",
    "  background:radial-gradient(120% 120% at 80% 0%,#0d4a5e 0%,#062C38 60%,#031820 100%);}",
    ".sb-root.is-in::before{opacity:1;}",
    ".sb-sheet{position:absolute;inset:14px;border-radius:clamp(26px,3vw,44px);overflow:hidden;display:flex;flex-direction:column;",
    "  background:radial-gradient(90% 120% at 100% 30%,rgba(156,199,212,.55) 0%,transparent 60%),",
    "             radial-gradient(80% 90% at 0% 100%,rgba(6,44,56,.9) 0%,transparent 70%),",
    "             linear-gradient(110deg,#0a3f52 0%,#145f78 45%,#4f8297 80%,#7fb0c2 100%);",
    "  box-shadow:0 40px 120px -40px rgba(0,0,0,.7);",
    "  translate:0 100dvh;transition:translate .45s cubic-bezier(.6,0,.2,1);}",
    ".sb-root.is-in .sb-sheet{translate:0 0;}",
    ".sb-sheet::after{content:'';position:absolute;inset:0;pointer-events:none;opacity:.18;mix-blend-mode:overlay;",
    "  background:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\");}",

    ".sb-top{position:relative;z-index:2;display:flex;align-items:center;justify-content:space-between;padding:clamp(16px,2.2vw,30px);}",
    ".sb-merki{padding:6px 16px;border-radius:999px;background:rgba(243,240,234,.88);color:var(--navy,#0D4659);font-size:17px;font-weight:500;}",
    ".sb-x{width:52px;height:52px;border:0;border-radius:50%;cursor:pointer;display:grid;place-items:center;",
    "  background:var(--krem,#F3F0EA);color:var(--navy,#0D4659);transition:transform .3s cubic-bezier(0,.6,.48,1.3);}",
    ".sb-x:hover{transform:rotate(90deg) scale(1.06);}",
    ".sb-x svg{width:22px;height:22px;stroke-width:2.4;stroke-linecap:round;}",

    /* spurningin vinstra megin, fígúran hægra megin eins og í spjallinu */
    ".sb-body{position:relative;z-index:1;flex:1;display:flex;align-items:center;overflow-y:auto;overscroll-behavior:contain;",
    "  padding:10px clamp(20px,9vw,170px) 20px;gap:clamp(24px,5vw,90px);}",
    ".sb-inner{flex:1 1 auto;min-width:0;max-width:760px;}",
    ".sb-fig{flex:0 0 auto;width:clamp(170px,20vw,300px);aspect-ratio:1;margin-left:auto;}",
    ".sb-fig svg{display:block;width:100%;height:100%;overflow:visible;}",
    ".sb-fig .lk{transform-box:fill-box;transform-origin:50% 100%;animation:sb-svif 3.4s ease-in-out infinite;}",
    ".sb-fig .sk{transform-box:fill-box;transform-origin:50% 50%;animation:sb-skuggi 3.4s ease-in-out infinite;}",
    ".sb-fig .au{transform-box:fill-box;transform-origin:50% 50%;animation:sb-blikk 4.6s infinite;}",
    ".sb-fig .hf{transition:transform .25s ease-out;}",
    "@keyframes sb-svif{0%,100%{transform:translateY(0) rotate(-1.5deg);}50%{transform:translateY(-9px) rotate(1.5deg);}}",
    "@keyframes sb-skuggi{0%,100%{transform:scaleX(1);opacity:.6;}50%{transform:scaleX(.86);opacity:.42;}}",
    "@keyframes sb-blikk{0%,92%,100%{transform:scaleY(1);}95%{transform:scaleY(.1);}}",
    "@media (max-width:900px){.sb-fig{display:none;}}",

    ".sb-q{text-wrap:balance;font-weight:500;font-size:clamp(34px,4.6vw,76px);line-height:1.04;letter-spacing:-.03em;}",
    ".sb-hint{margin-top:clamp(12px,1.4vw,20px);font-size:clamp(17px,1.5vw,22px);line-height:1.45;font-weight:300;color:rgba(243,240,234,.88);max-width:44ch;text-wrap:pretty;}",
    /* reiturinn er <label>, sem er inline: án display:block hverfa bilin fyrir ofan hann */
    ".sb-field{display:block;}",
    ".sb-field,.sb-choices{margin-top:clamp(26px,3vw,40px);}",
    ".sb-field + .sb-field{margin-top:16px;}",

    /* reitirnir: sama stika og í spjallinu */
    ".sb-field input,.sb-field textarea{display:block;width:100%;max-width:620px;border:0;outline:0;font:inherit;font-size:clamp(17px,1.5vw,21px);color:var(--krem,#F3F0EA);",
    "  background:rgba(6,44,56,.5);box-shadow:inset 0 0 0 1px rgba(243,240,234,.3);border-radius:999px;height:64px;padding:0 28px;",
    "  transition:box-shadow .35s ease,background .35s ease;}",
    ".sb-field textarea{height:auto;min-height:132px;border-radius:28px;padding:20px 28px;resize:none;line-height:1.5;}",
    ".sb-field input::placeholder,.sb-field textarea::placeholder{color:rgba(243,240,234,.55);}",
    ".sb-field input:focus,.sb-field textarea:focus{background:rgba(6,44,56,.66);box-shadow:inset 0 0 0 1.5px var(--himinn,#9CC7D4),0 0 0 6px rgba(156,199,212,.16);}",
    /* sjálfútfylling vafrans má ekki mála reitinn ljósan */
    ".sb-field input:-webkit-autofill,.sb-field input:-webkit-autofill:hover,.sb-field input:-webkit-autofill:focus{",
    "  -webkit-text-fill-color:var(--krem,#F3F0EA);caret-color:var(--krem,#F3F0EA);transition:background-color 600000s 0s,color 600000s 0s;}",

    /* valkostir: sömu pillur og tillögurnar í spjallinu, tölusettar */
    ".sb-choices{display:flex;flex-wrap:wrap;gap:10px;max-width:700px;}",
    ".sb-choice{display:inline-flex;align-items:center;gap:10px;cursor:pointer;border:0;font:inherit;font-size:16px;color:var(--krem,#F3F0EA);",
    "  background:rgba(243,240,234,.1);box-shadow:inset 0 0 0 1px rgba(243,240,234,.3);border-radius:999px;padding:11px 20px 11px 11px;",
    "  transition:background .25s ease,color .25s ease,box-shadow .25s ease;}",
    ".sb-choice:hover{background:rgba(243,240,234,.2);}",
    ".sb-choice .n{font-family:'DM Mono',monospace;font-size:11px;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;",
    "  background:rgba(243,240,234,.14);color:rgba(243,240,234,.85);transition:background .25s ease,color .25s ease;}",
    ".sb-choice.is-on{background:var(--krem,#F3F0EA);color:var(--navy,#0D4659);box-shadow:none;}",
    ".sb-choice.is-on .n{background:var(--navy,#0D4659);color:var(--krem,#F3F0EA);}",

    ".sb-actions{display:flex;align-items:center;gap:20px;margin-top:clamp(26px,3vw,40px);flex-wrap:wrap;max-width:620px;}",
    ".sb-next{border:0;cursor:pointer;border-radius:999px;padding:17px 30px;background:var(--krem,#F3F0EA);color:var(--navy,#0D4659);",
    "  font-family:'DM Mono',monospace;font-size:12.5px;letter-spacing:.1em;text-transform:uppercase;font-weight:500;",
    "  transition:background .3s ease,transform .3s cubic-bezier(0,.6,.48,1.3),opacity .3s ease;}",
    ".sb-next:hover{background:var(--himinn,#9CC7D4);transform:translateY(-2px);}",
    ".sb-next[disabled]{opacity:.38;cursor:default;transform:none;background:var(--krem,#F3F0EA);}",
    ".sb-ghost{background:none;border:0;cursor:pointer;padding:6px 0;font:inherit;font-size:15px;color:rgba(243,240,234,.82);",
    "  text-decoration:underline;text-underline-offset:4px;transition:color .25s ease;}",
    ".sb-ghost:hover{color:var(--krem,#F3F0EA);}",
    ".sb-keys{display:flex;align-items:center;gap:16px;margin-left:auto;}",
    ".sb-key{display:inline-flex;align-items:center;gap:7px;font-family:'DM Mono',monospace;font-size:11px;letter-spacing:.07em;",
    "  text-transform:uppercase;color:rgba(243,240,234,.75);white-space:nowrap;}",
    ".sb-key kbd{font-family:'DM Mono',monospace;font-size:10.5px;line-height:1;border-radius:6px;padding:6px 8px;",
    "  background:rgba(243,240,234,.12);box-shadow:inset 0 0 0 1px rgba(243,240,234,.3);color:var(--krem,#F3F0EA);}",
    "@media (hover:none){.sb-keys,.sb-kbd-only{display:none;}}",
    "@media (max-width:560px){.sb-keys{display:none;}}",

    ".sb-err{margin-top:18px;font-size:15px;line-height:1.5;color:#FFC9BD;max-width:44ch;}",
    ".sb-hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0;}",

    ".sb-done p{margin-top:clamp(12px,1.4vw,20px);font-size:clamp(17px,1.5vw,22px);line-height:1.5;font-weight:300;color:rgba(243,240,234,.9);max-width:40ch;}",
    ".sb-tick{width:56px;height:56px;border-radius:50%;background:var(--krem,#F3F0EA);color:var(--navy,#0D4659);display:grid;place-items:center;margin-bottom:26px;}",

    /* framvindan neðst: strik fyrir hvert skref og teljari undir */
    ".sb-foot{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;gap:12px;padding:0 20px clamp(22px,3.4vh,36px);}",
    ".sb-marks{display:flex;gap:6px;width:100%;max-width:300px;}",
    ".sb-mark{height:3px;flex:1;border-radius:999px;background:rgba(243,240,234,.22);transition:background .35s ease;}",
    ".sb-mark.is-done{background:var(--krem,#F3F0EA);}",
    ".sb-mark.is-now{background:var(--himinn,#9CC7D4);}",
    ".sb-count{font-family:'DM Mono',monospace;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:rgba(243,240,234,.75);white-space:nowrap;}",

    ".sb-step > *{animation:sb-ris .45s cubic-bezier(0,0,0,1) both;}",
    ".sb-step > *:nth-child(2){animation-delay:.05s;}.sb-step > *:nth-child(3){animation-delay:.1s;}",
    ".sb-step > *:nth-child(4){animation-delay:.15s;}.sb-step > *:nth-child(n+5){animation-delay:.2s;}",
    "@keyframes sb-ris{from{opacity:0;filter:blur(14px);transform:translateY(10px);}}",
    "@media (max-width:760px){.sb-sheet{inset:8px;}.sb-body{padding-inline:20px;align-items:flex-start;padding-top:6vh;}",
    "  .sb-field input{height:58px;padding:0 22px;}.sb-field textarea{padding:16px 22px;}}",
    "@media (prefers-reduced-motion:reduce){",
    "  .sb-sheet,.sb-root::before{transition:none;} .sb-step > *,.sb-fig *{animation:none !important;} .sb-next:hover,.sb-x:hover{transform:none;}}",
  ].join("\n");

  /* ── Staða ──────────────────────────────────────────────────────────── */
  var data = { name: "", topics: [], domain: "", message: "", email: "", phone: "" };
  var idx = 0;
  var open = false;
  var sending = false;
  // satt eftir að fyrirspurn hefur verið send: þá er ekkert skref til baka
  var sent = false;
  var root, sheet, body, marks, count, fig;
  // lyklaborðsstýring valkosta-skrefsins; hangir á document og VERÐUR að
  // fjarlægjast þegar skipt er um skref, annars safnast hlustarar upp
  var keyHandler = null;

  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  }

  function build() {
    root = el("div", "sb-root");
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-label", "Hafa samband");

    var style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);

    sheet = el("div", "sb-sheet");

    // Efst situr aðeins lokunarhnappurinn. Framvindan (strikin + teljarinn)
    // færðist neðst og miðjusett: hún er staðfesting, ekki fyrirsögn, og á
    // ekki að keppa við spurninguna sem verið er að svara.
    var top = el("div", "sb-top");
    var x = el("button", "sb-x");
    x.setAttribute("aria-label", "Loka");
    x.innerHTML =
      '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 5l10 10M15 5L5 15"/></svg>';
    x.addEventListener("click", close);
    top.appendChild(el("span", "sb-merki", "Hafa samband"));
    top.appendChild(x);

    body = el("div", "sb-body");

    // Fígúran úr spjallinu situr hægra megin við spurninguna. Skrefin tæma
    // body, svo hún er geymd hér og sett aftur inn í hverju skrefi.
    fig = el("div", "sb-fig");
    fig.setAttribute("aria-hidden", "true");
    fig.innerHTML =
      '<svg viewBox="0 0 200 200"><defs>' +
      '<radialGradient id="sbl" cx="34%" cy="28%" r="78%"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#F3F0EA"/><stop offset="1" stop-color="#BDB6A6"/></radialGradient>' +
      '<radialGradient id="sbr" cx="78%" cy="82%" r="40%"><stop offset="0" stop-color="#BEBFA6" stop-opacity=".55"/><stop offset="1" stop-color="#BEBFA6" stop-opacity="0"/></radialGradient>' +
      '<filter id="sbb" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>' +
      '<filter id="sbs" filterUnits="userSpaceOnUse" x="0" y="130" width="200" height="110"><feGaussianBlur stdDeviation="7"/></filter></defs>' +
      '<ellipse class="sk" cx="100" cy="186" rx="52" ry="8" fill="#031820" opacity=".6" filter="url(#sbs)"/>' +
      '<g class="lk"><path d="M100 38c22-2 41 8 52 24 13 6 22 22 18 40 6 20-4 40-22 48-12 16-34 22-52 16-20 6-42-2-52-18-16-8-22-28-14-44-4-20 8-38 26-46 10-14 26-20 44-20z" fill="url(#sbl)"/><path d="M100 38c22-2 41 8 52 24 13 6 22 22 18 40 6 20-4 40-22 48-12 16-34 22-52 16-20 6-42-2-52-18-16-8-22-28-14-44-4-20 8-38 26-46 10-14 26-20 44-20z" fill="url(#sbr)"/>' +
      '<ellipse cx="68" cy="66" rx="20" ry="11" transform="rotate(-32 68 66)" fill="#fff" opacity=".5" filter="url(#sbb)"/>' +
      '<ellipse cx="62" cy="62" rx="6" ry="3.5" transform="rotate(-32 62 62)" fill="#fff" opacity=".85"/>' +
      '<g class="hf"><g class="au"><ellipse cx="84" cy="104" rx="8" ry="13" fill="#0B0C0D"/><ellipse cx="118" cy="104" rx="8" ry="13" fill="#0B0C0D"/>' +
      '<ellipse cx="86" cy="98" rx="2.4" ry="3.4" fill="#fff" opacity=".85"/><ellipse cx="120" cy="98" rx="2.4" ry="3.4" fill="#fff" opacity=".85"/></g></g></g></svg>';
    // Sami búningur og fígúran í spjallinu fékk (jól, hrekkjavaka); hreyfing.js velur hann.
    var bun = window.reytalBuningur, lk = fig.querySelector(".lk");
    if (bun && lk) {
      if (bun.bak) lk.insertAdjacentHTML("afterbegin", bun.bak);
      if (bun.klipp) lk.insertAdjacentHTML("beforeend", '<clipPath id="sbc"><path d="' + bun.d + '"/></clipPath><g clip-path="url(#sbc)">' + bun.klipp + "</g>");
      if (bun.fram) lk.insertAdjacentHTML("beforeend", bun.fram);
    }
    body.appendChild(fig);
    var horf = fig.querySelector(".hf");
    root.addEventListener("pointermove", function (e) {
      var r = fig.getBoundingClientRect();
      if (!r.width) return;
      var dx = (e.clientX - (r.left + r.width / 2)) / innerWidth, dy = (e.clientY - (r.top + r.height / 2)) / innerHeight;
      horf.style.transform = "translate(" + (Math.max(-1, Math.min(1, dx * 2.2)) * 7).toFixed(2) + "px," + (Math.max(-1, Math.min(1, dy * 2.2)) * 6).toFixed(2) + "px)";
    });

    var foot = el("div", "sb-foot");
    marks = el("div", "sb-marks");
    for (var i = 0; i < STEPS.length; i++) marks.appendChild(el("span", "sb-mark"));
    count = el("span", "sb-count");
    foot.appendChild(marks);
    foot.appendChild(count);

    sheet.appendChild(top);
    sheet.appendChild(body);
    sheet.appendChild(foot);
    root.appendChild(sheet);
    document.body.appendChild(root);

    // ESC bakkar eitt skref í einu og lokar fyrst þegar lengra verður ekki
    // farið til baka. Þannig er alltaf hægt að komast út með því að halda
    // áfram að ýta - Escape þýðir enn "út", það tekur bara fleiri en eitt
    // högg. Eftir sendingu er ekkert til baka, þá lokar hann strax.
    document.addEventListener("keydown", function (e) {
      if (!open || e.key !== "Escape") return;
      e.preventDefault();
      if (sent || idx === 0) { close(); return; }
      idx--;
      render();
    });
  }

  function progress() {
    var m = marks.children;
    for (var i = 0; i < m.length; i++) {
      m[i].className =
        "sb-mark" + (i < idx ? " is-done" : i === idx ? " is-now" : "");
    }
    count.textContent = "Skref " + (idx + 1) + " af " + STEPS.length;
  }

  var EMAIL_RE = /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i;

  function validField(f) {
    if (!f.required) return true;
    var v = String(data[f.key] || "").trim();
    if (f.type === "email") return EMAIL_RE.test(v);
    return v.length > 0;
  }

  function valid(step) {
    if (step.type === "choice") return !step.required || data.topics.length > 0;
    // fjölreita-skref gildir aðeins ef ALLIR skyldureitir standast
    if (step.type === "fields") return step.fields.every(validField);
    if (!step.required) return true;
    if (step.type === "email") return EMAIL_RE.test(String(data[step.key] || "").trim());
    return String(data[step.key] || "").trim().length > 0;
  }

  function detachKeys() {
    if (!keyHandler) return;
    document.removeEventListener("keydown", keyHandler);
    keyHandler = null;
  }

  function render() {
    var step = STEPS[idx];
    detachKeys();          // fyrra skref má ekki halda lyklaborðinu
    progress();
    var gamalt = body.querySelector(".sb-inner");
    if (gamalt) body.removeChild(gamalt);

    var inner = el("div", "sb-inner sb-step");
    inner.appendChild(el("h2", "sb-q", step.q));
    if (step.hint) {
      var hintEl = el("p", "sb-hint", step.hint);
      // lyklaborðshlutinn er í eigin span svo CSS geti falið hann á
      // snertitækjum án þess að skilja eftir hálfa setningu
      if (step.hintKeys) hintEl.appendChild(el("span", "sb-kbd-only", step.hintKeys));
      inner.appendChild(hintEl);
    }

    var first = null;

    if (step.type === "choice") {
      var wrap = el("div", "sb-choices");
      var buttons = [];
      function toggle(i) {
        var opt = step.options[i];
        var b = buttons[i];
        if (!b) return;
        var at = data.topics.indexOf(opt);
        if (at >= 0) data.topics.splice(at, 1);
        else data.topics.push(opt);
        b.classList.toggle("is-on");
        next.disabled = !valid(step);
      }
      step.options.forEach(function (opt, i) {
        var b = el("button", "sb-choice");
        b.type = "button";
        b.appendChild(el("span", "n", String(i + 1)));
        b.appendChild(el("span", null, opt));
        if (data.topics.indexOf(opt) >= 0) b.classList.add("is-on");
        b.setAttribute("aria-pressed", data.topics.indexOf(opt) >= 0 ? "true" : "false");
        b.addEventListener("click", function () {
          toggle(i);
          b.setAttribute("aria-pressed", b.classList.contains("is-on") ? "true" : "false");
        });
        buttons.push(b);
        wrap.appendChild(b);
      });
      inner.appendChild(wrap);

      // Tölurnar á valkostunum eru ekki bara skraut: 1-9 velja og afvelja.
      // Hlustarinn hangir á document (valkostirnir eru hnappar, svo það er
      // enginn einn reitur sem heldur fókus) og er tekinn af um leið og
      // skipt er um skref - sjá keyHandler-hreinsunina efst í render().
      keyHandler = function (e) {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        var t = e.target;
        // ekki grípa innslátt í reit
        if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;

        // Enter heldur ferlinu gangandi: þetta er eina skrefið án textareits,
        // svo án þessa slitnaði lyklaborðsleiðin hér og notandinn þurfti mús.
        if (e.key === "Enter") {
          if (!valid(step)) return;
          e.preventDefault();
          advance();
          return;
        }

        var n = parseInt(e.key, 10);
        if (isNaN(n) || n < 1 || n > step.options.length) return;
        e.preventDefault();
        toggle(n - 1);
        var b = buttons[n - 1];
        if (b) b.setAttribute("aria-pressed", b.classList.contains("is-on") ? "true" : "false");
      };
      document.addEventListener("keydown", keyHandler);
    } else if (step.type === "fields") {
      // Nokkrir reitir í einu skrefi. Enter fer í næsta reit sem er tómur,
      // eða áfram ef allt stenst - það er hraðara en að þvinga tab.
      var inputs = [];
      step.fields.forEach(function (fd) {
        var lab = el("label", "sb-field");
        var inp = document.createElement("input");
        inp.type = fd.type === "email" ? "email" : fd.type === "tel" ? "tel" : "text";
        inp.placeholder = fd.placeholder || "";
        inp.value = data[fd.key] || "";
        inp.setAttribute("aria-label", fd.placeholder || fd.key);
        if (fd.autocomplete) inp.autocomplete = fd.autocomplete;
        if (fd.required) inp.required = true;
        inp.addEventListener("input", function () {
          data[fd.key] = inp.value;
          next.disabled = !valid(step);
        });
        inp.addEventListener("keydown", function (e) {
          if (e.key !== "Enter") return;
          e.preventDefault();
          if (valid(step)) { advance(); return; }
          for (var k = 0; k < inputs.length; k++) {
            if (!validField(inputs[k].fd)) { inputs[k].inp.focus(); break; }
          }
        });
        lab.appendChild(inp);
        inner.appendChild(lab);
        inputs.push({ inp: inp, fd: fd });
      });
      first = inputs.length ? inputs[0].inp : null;
    } else {
      var f = el("label", "sb-field");
      var input =
        step.type === "textarea" ? document.createElement("textarea") : document.createElement("input");
      if (step.type !== "textarea") input.type = step.type === "email" ? "email" : "text";
      input.placeholder = step.placeholder || "";
      input.value = data[step.key] || "";
      input.setAttribute("aria-label", step.q);
      if (step.autocomplete) input.autocomplete = step.autocomplete;
      if (step.inputmode) input.inputMode = step.inputmode;
      if (step.type === "textarea") input.rows = 3;
      input.addEventListener("input", function () {
        data[step.key] = input.value;
        next.disabled = !valid(step);
      });
      input.addEventListener("keydown", function (e) {
        if (e.key !== "Enter") return;
        if (step.type === "textarea" && e.shiftKey) return;
        e.preventDefault();
        if (valid(step)) advance();
      });
      f.appendChild(input);
      inner.appendChild(f);
      first = input;

    }

    var actions = el("div", "sb-actions");
    var next = el("button", "sb-next", idx === STEPS.length - 1 ? "Senda" : "Áfram");
    next.type = "button";
    next.disabled = !valid(step);
    next.addEventListener("click", function () {
      if (valid(step)) advance();
    });
    actions.appendChild(next);

    if (step.skip) {
      var skip = el("button", "sb-ghost", step.skip);
      skip.type = "button";
      skip.addEventListener("click", function () {
        data[step.key] = "";
        advance();
      });
      actions.appendChild(skip);
    }

    if (idx > 0) {
      var back = el("button", "sb-ghost", "Til baka");
      back.type = "button";
      back.addEventListener("click", function () {
        idx--;
        render();
      });
      actions.appendChild(back);
    }

    // Lyklaborðsvísbendingin. Merkingin er breytileg eftir skrefi: á síðasta
    // skrefi sendir Enter (ekki "áfram"), og á því fyrsta lokar Esc (það er
    // ekkert skref til baka). Röng merking væri verri en engin.
    function keyHint(label, meaning) {
      var s = el("span", "sb-key");
      var k = document.createElement("kbd");
      k.textContent = label;
      s.appendChild(k);
      s.appendChild(el("span", null, meaning));
      return s;
    }
    var keys = el("div", "sb-keys");
    keys.appendChild(keyHint("Enter", idx === STEPS.length - 1 ? "senda" : "áfram"));
    keys.appendChild(keyHint("Esc", idx > 0 ? "til baka" : "loka"));
    actions.appendChild(keys);

    inner.appendChild(actions);

    var err = el("p", "sb-err");
    err.id = "sbErr";
    err.style.display = "none";
    inner.appendChild(err);

    // Hunangsgildran lifir í hverju skrefi - bot sem fyllir út allt fyllir
    // hana út líka, og manneskja sér hana aldrei.
    var hp = document.createElement("input");
    hp.className = "sb-hp";
    hp.tabIndex = -1;
    hp.setAttribute("aria-hidden", "true");
    hp.autocomplete = "off";
    hp.id = "sbHp";
    hp.value = data._hp || "";
    hp.addEventListener("input", function () {
      data._hp = hp.value;
    });
    inner.appendChild(hp);

    body.insertBefore(inner, fig);
    if (first) setTimeout(function () { first.focus(); }, 60);
  }

  function advance() {
    if (idx < STEPS.length - 1) {
      idx++;
      render();
      return;
    }
    send();
  }

  function fail(text) {
    var err = document.getElementById("sbErr");
    if (!err) return;
    err.textContent = text;
    err.style.display = "";
  }

  function send() {
    if (sending) return;
    sending = true;
    var next = body.querySelector(".sb-next");
    if (next) {
      next.disabled = true;
      next.textContent = "Sendi…";
    }

    fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: data.name,
        email: data.email,
        phone: data.phone,
        message: data.message,
        topics: data.topics,
        domain: data.domain,
        website: data._hp || "",
      }),
    })
      .then(function (r) {
        return r.json().then(function (j) { return { http: r.status, data: j }; });
      })
      .then(function (res) {
        sending = false;
        if (res.data && res.data.ok) {
          if (typeof gtag === "function") gtag("event", "samband_sent");
          done();
          return;
        }
        if (next) {
          next.disabled = false;
          next.textContent = "Senda";
        }
        fail((res.data && res.data.error) || "Eitthvað fór úrskeiðis. Reyndu aftur eða sendu okkur línu á hallo@reytal.is.");
      })
      .catch(function () {
        sending = false;
        if (next) {
          next.disabled = false;
          next.textContent = "Senda";
        }
        fail("Við náðum ekki sambandi. Reyndu aftur eða sendu okkur línu á hallo@reytal.is.");
      });
  }

  function done() {
    sent = true;
    detachKeys();
    for (var i = 0; i < marks.children.length; i++) {
      marks.children[i].className = "sb-mark is-done";
    }
    count.textContent = "Sent";
    var gamalt = body.querySelector(".sb-inner");
    if (gamalt) body.removeChild(gamalt);

    var inner = el("div", "sb-inner sb-step sb-done");
    var tick = el("div", "sb-tick");
    tick.innerHTML =
      '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 10.5l4 4 8-9"/></svg>';
    inner.appendChild(tick);
    inner.appendChild(el("h2", "sb-q", "Takk, " + (data.name.split(" ")[0] || "") + "."));
    inner.appendChild(
      el(
        "p",
        null,
        data.domain
          ? "Fyrirspurnin er komin til okkar og við erum þegar farin að skoða vefinn þinn. Þú heyrir í okkur innan skamms."
          : "Fyrirspurnin er komin til okkar. Þú heyrir í okkur innan skamms.",
      ),
    );

    var actions = el("div", "sb-actions");
    var b = el("button", "sb-next", "Loka");
    b.type = "button";
    b.addEventListener("click", close);
    actions.appendChild(b);
    inner.appendChild(actions);
    body.insertBefore(inner, fig);
    // Fókus á lokahnappinn svo Enter loki forminu - lokahlekkurinn í
    // lyklaborðsleiðinni, annars sæti notandinn fastur á takkskjánum.
    setTimeout(function () { b.focus(); }, 60);
  }

  /* ── Opna og loka ───────────────────────────────────────────────────── */
  function start(topic) {
    if (!root) build();
    // Ný lota: hreinsum allt nema það sem gestur valdi með hlekknum sem
    // hann smellti á.
    data = { name: "", topics: topic ? [topic] : [], domain: "", message: "", email: "", phone: "" };
    idx = 0;
    sent = false;
    open = true;
    root.classList.add("is-open");
    document.body.style.overflow = "hidden";
    render();
    requestAnimationFrame(function () { root.classList.add("is-in"); });
  }

  function close() {
    if (!root) return;
    open = false;
    detachKeys();          // annars grípa tölutakkar áfram eftir lokun
    root.classList.remove("is-in");
    document.body.style.overflow = "";
    setTimeout(function () { if (!open) root.classList.remove("is-open"); }, 470);
  }

  /* ── Tengingin við síðuna ───────────────────────────────────────────────
     Allt sem vísar á hallo@reytal.is opnar formið í staðinn. Efnið úr
     subject-hlutanum (t.d. "SEO") er notað til að merkja við réttan
     valkost, svo sá sem smellti á SEO-línuna þurfi ekki að segja það aftur. */
  var SUBJECT_MAP = {
    "vefþróun": "Nýr vefur",
    "vefuttekt": "Hraði og leitarvélar",
    "vefúttekt": "Hraði og leitarvélar",
    "hönnun": "Endurhönnun",
    "seo": "Hraði og leitarvélar",
    "hýsing og rekstur": "Viðhald og rekstur",
    "gervigreind og sjálfvirkni": "Gervigreind og sjálfvirkni",
  };

  function topicFrom(href) {
    var m = /[?&]subject=([^&]*)/i.exec(href || "");
    if (!m) return "";
    var subject = "";
    try {
      subject = decodeURIComponent(m[1].replace(/\+/g, " ")).toLowerCase();
    } catch (e) {
      return "";
    }
    return SUBJECT_MAP[subject] || "";
  }

  function wire() {
    document.addEventListener("click", function (e) {
      var a = e.target && e.target.closest ? e.target.closest("a,button") : null;
      if (!a) return;

      // Beinar merkingar hafa forgang: data-samband="Nýr vefur"
      if (a.hasAttribute && a.hasAttribute("data-samband")) {
        e.preventDefault();
        start(a.getAttribute("data-samband") || "");
        return;
      }

      var href = a.getAttribute && a.getAttribute("href");
      // Vefurinn notar TVÖ netföng á sömu hnöppum (reytal.is og eldra
      // reykjavikdigital.is). Sýnilegi „Hafa samband" hnappurinn er á því
      // eldra - svo formið verður að grípa bæði, annars sleppur aðalhnappurinn.
      if (
        !href ||
        (href.indexOf("mailto:hallo@reytal.is") !== 0 &&
          href.indexOf("mailto:hallo@reykjavikdigital.is") !== 0)
      )
        return;
      // Meta/Ctrl-smellur og miðjusmellur fá að haga sér eins og venjulega.
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      start(topicFrom(href));
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", wire);
  } else {
    wire();
  }

  // Opinbert viðmót ef þú vilt ræsa formið úr eigin kóða.
  window.reytalSamband = { open: start, close: close };
})();
