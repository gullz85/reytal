/* ÍSLENSKI VEFURINN (v2): skriftan af reytal.is/islenski-vefurinn. Eina breytingin er litir
   punktasviðsins, sem eru ljósir hér því grunnurinn er dökkur. */
  /* ═══ Hreyfingarnar ═══════════════════════════════════════════════
     Allt er stýrt af skrollinu sjálfu (ekki IntersectionObserver) svo það
     virki líka í földum flipum og forskoðun. Ef notandinn hefur slökkt á
     hreyfingum er allt sýnt í lokastöðu strax. */
  (function(){
    var rolegt = matchMedia('(prefers-reduced-motion:reduce)').matches;
    function snid(v, dec){ return v.toFixed(dec || 0).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }

    /* ═══ Gögnin: beint úr Wisdom ═════════════════════════════════════
       Síðan spyr greiningarvélina (wisdom.reytal.is/api/public/market) um
       stöðuna. Svarið er aðeins talningar, engin lén. Svari vélin ekki
       standa geymdu tölurnar frá 7. október 2026 (GEYMT hér að neðan),
       hluti fyrir hluta: vanti t.d. innsýnirnar en ekki kerfin eru kerfin
       lifandi og innsýnirnar úr geymslunni. */
    var GEYMT = {
      live: false, computedAt: '2026-10-07T12:00:00Z',
      sites: { total: 35720, measured: 26849, notMeasured: 0, notResponding: 8871, classified: 20574 },
      platforms: { base: 26849, unknown: 1188, rows: [
        { platform: 'wordpress', count: 11228 }, { platform: 'custom', count: 7952 }, { platform: 'wix', count: 1520 },
        { platform: 'shopify', count: 1421 }, { platform: 'squarespace', count: 787 }, { platform: 'moya', count: 628 },
        { platform: '_annad', count: 2125 } ] },
      signals: { wordpress: 11228, measured: 26849, wpOutdated: 3827, phpUnsupported: 1314, sslAtRisk: 1054, noAnalytics: 15081 },
      industries: { classified: 20574, rows: [
        { industry: 'retail_ecommerce', count: 5144 }, { industry: 'technology', count: 2675 }, { industry: 'nonprofit_association', count: 2469 } ] },
      insights: [
        { key: 'industry_lift', facts: { platform: 'shopify', industry: 'retail_ecommerce', lift: 5.6, share: 0.30, overall: 0.053 } },
        { key: 'speed', facts: { fast: 'wix', slow: 'wordpress', fastMedian: 0.17, slowMedian: 0.65, ratio: 3.7 } },
        { key: 'php_eol', facts: { industry: 'food_hospitality', share: 0.58, overall: 0.45 } },
        { key: 'ssl_soon', facts: { n: 1844, shops: 203 } },
        { key: 'migration', facts: { from: 'custom', to: 'wordpress', n: 274, total: 518 } }
      ]
    };
    var KERFI = { wordpress: 'WordPress', custom: 'Sérsmíðað', wix: 'Wix', shopify: 'Shopify', squarespace: 'Squarespace',
      moya: 'Moya', webflow: 'Webflow', framer: 'Framer', drupal: 'Drupal', joomla: 'Joomla', magento: 'Magento',
      ghost: 'Ghost', craft: 'Craft CMS', umbraco: 'Umbraco', hubspot: 'HubSpot CMS', contentful: 'Contentful',
      sanity: 'Sanity', storyblok: 'Storyblok', datocms: 'DatoCMS', prismic: 'Prismic', strapi: 'Strapi',
      payload: 'Payload', directus: 'Directus', _annad: 'Önnur kerfi' };
    // sérsmíðað beygist; hin kerfin eru sérnöfn sem standa óbreytt
    var SERSMIDAD = { nf: 'Sérsmíðuð kerfi', en: 'sérsmíðuð kerfi', hja: 'sérsmíðuðum kerfum', ur: 'sérsmíðuðu kerfi', i: 'sérsmíðað kerfi' };
    function kerfi(p, form){ return p === 'custom' ? SERSMIDAD[form || 'nf'] : (KERFI[p] || p); }
    // atvinnugreinar: nefnifall og orðið á eftir „í" (þágufall)
    var GREIN = {
      food_hospitality: ['Veitingar og gisting', 'veitingum og gistingu'], travel_tourism: ['Ferðaþjónusta', 'ferðaþjónustu'],
      retail_ecommerce: ['Verslun og netverslun', 'verslun og netverslun'], marketing_creative: ['Markaðsmál og hönnun', 'markaðsmálum og hönnun'],
      technology: ['Tækni og hugbúnaður', 'tækni og hugbúnaði'], construction_property: ['Byggingar og fasteignir', 'byggingum og fasteignum'],
      professional_services: ['Sérfræðiþjónusta', 'sérfræðiþjónustu'], finance: ['Fjármál', 'fjármálum'],
      healthcare: ['Heilbrigðisþjónusta', 'heilbrigðisþjónustu'], education: ['Menntun', 'menntun'],
      public_sector: ['Opinberi geirinn', 'opinbera geiranum'], nonprofit_association: ['Félagasamtök', 'félagasamtökum'],
      media_culture: ['Fjölmiðlar og menning', 'fjölmiðlum og menningu'], industry_manufacturing: ['Iðnaður og orka', 'iðnaði og orku'],
      seafood_agriculture: ['Sjávarútvegur og landbúnaður', 'sjávarútvegi og landbúnaði'], automotive: ['Bílgreinin', 'bílgreininni']
    };
    var MAN = ['janúar','febrúar','mars','apríl','maí','júní','júlí','ágúst','september','október','nóvember','desember'];
    function dags(iso){ var d = new Date(iso); return isNaN(d) ? '' : d.getDate() + '. ' + MAN[d.getMonth()] + ' ' + d.getFullYear(); }
    function klukka(iso){ var d = new Date(iso); return isNaN(d) ? '' : ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
    function hlut(a, b){ return b > 0 ? a / b : 0; }
    function pst(x){ var v = x * 100; return v > 0 && v < 10 ? snid(v, 1) + '%' : snid(Math.round(v)) + '%'; }
    function sek(x){ return snid(x, x < 1 ? 2 : 1); }
    function $(id){ return document.getElementById(id); }
    function texti(id, t){ var el = $(id); if (el) el.textContent = t; }

    // teljari fær nýtt markgildi; hafi hann þegar talið fer talan beint á sinn stað
    function setjaTolu(el, to, dec, suf){
      if (!el) return;
      el.dataset.to = String(to); if (dec) el.dataset.dec = dec; else delete el.dataset.dec;
      if (suf) el.dataset.suffix = suf; else delete el.dataset.suffix;
      el.textContent = snid(to, dec || 0) + (suf || '');
    }

    // stærstu-leifar-aðferðin: hlutföllin verða nákvæmlega 100 reitir
    function hundrad(gildi){
      var alls = gildi.reduce(function(a, b){ return a + b; }, 0) || 1;
      var hrátt = gildi.map(function(v){ return v / alls * 100; });
      var heilt = hrátt.map(Math.floor), afg = 100 - heilt.reduce(function(a, b){ return a + b; }, 0);
      hrátt.map(function(v, i){ return [v - heilt[i], i]; }).sort(function(a, b){ return b[0] - a[0]; })
        .slice(0, afg).forEach(function(x){ heilt[x[1]]++; });
      return heilt;
    }

    // hraðamunurinn skýrist að mestu af hýsingunni: Wix, Shopify og félagar
    // hýsa alla sína vefi sjálf, en WordPress og sérsmíðaðir vefir eru á
    // alls konar hýsingum, frá öflugum netþjónum niður í ódýrustu deildu pakkana.
    var HYST = { wix: 1, shopify: 1, squarespace: 1, webflow: 1, framer: 1, hubspot: 1 };
    function hysing(hradur, haegur){
      var sersm = haegur === 'custom';
      var sjalf = sersm ? 'Sérsmíðaðir vefir eru' : kerfi(haegur) + ' vefir eru';
      var midja = sersm ? 'sérsmíðaðir vefir eru' : sjalf;
      if (HYST[hradur] && !HYST[haegur])
        return kerfi(hradur) + ' hýsir alla sína vefi sjálft en ' + midja + ' á alls konar hýsingum, misöflugum. Það skýrir muninn að mestu.';
      if (!HYST[haegur]) return sjalf + ' á alls konar hýsingum, misöflugum, sem skýrir muninn að hluta.';
      return '';
    }
    function innsynGrein(f){ return GREIN[f.industry]; }
    function smidaInnsyn(i){
      var f = i.facts || {}, g;
      if (i.key === 'industry_lift' && (g = innsynGrein(f)) && KERFI[f.platform])
        return { to: f.lift, dec: 1, suf: '×', h: kerfi(f.platform) + ' sker sig úr í ' + g[1],
          p: pst(f.share) + ' vefja í ' + g[1] + ' keyra á ' + kerfi(f.platform) + ', á móti ' + pst(f.overall) + ' allra íslenskra vefja.' };
      if (i.key === 'speed' && f.fast && f.slow)
        return { to: f.ratio, dec: 1, suf: '×', h: kerfi(f.fast) + (f.fast === 'custom' ? ' svara' : ' svarar') + ' hraðar en ' + kerfi(f.slow, 'en'),
          p: 'Miðgildi svartíma er ' + sek(f.fastMedian) + ' sekúndur hjá ' + kerfi(f.fast, 'hja') + ' en ' + sek(f.slowMedian) + ' hjá ' + kerfi(f.slow, 'hja') + '.' + (hysing(f.fast, f.slow) ? ' ' + hysing(f.fast, f.slow) : '') };
      if (i.key === 'speed' && f.platform) return null;   // linsusvar, á ekki heima hér
      if (i.key === 'php_eol' && (g = innsynGrein(f)))
        return { to: Math.round(f.share * 100), suf: '%', h: 'Mest úrelt PHP í ' + g[1],
          p: pst(f.share) + ' vefja í ' + g[1] + ' keyra PHP sem fær ekki öryggisuppfærslur, á móti ' + pst(f.overall) + ' að meðaltali.' };
      if (i.key === 'ssl_soon' && f.n)
        return { to: f.n, h: 'Skírteini að renna út',
          p: 'SSL skírteini sem renna út á næstu 30 dögum.' + (f.shops > 0 ? ' ' + snid(f.shops) + ' þeirra eru hjá netverslunum.' : '') };
      if (i.key === 'migration' && f.from && f.to && f.total)
        return { to: f.total, h: 'Vefir sem skiptu um kerfi',
          p: 'Á síðustu 30 dögum. ' + snid(f.n) + ' þeirra fóru úr ' + kerfi(f.from, 'ur') + ' yfir í ' + kerfi(f.to, 'i') + '.' };
      return null;
    }

    var D = GEYMT;
    function nota(d){
      D = d;
      var s = d.sites, pl = d.platforms, sg = d.signals;
      var raðir = pl.rows.slice().sort(function(a, b){ return b.count - a.count; });
      function fjoldi(p){ var r = raðir.filter(function(x){ return x.platform === p; })[0]; return r ? r.count : 0; }
      var wp = fjoldi('wordpress'), cu = fjoldi('custom');
      var litil = raðir.filter(function(r){ return r.platform !== 'wordpress' && r.platform !== 'custom' && r.platform !== '_annad'; }).slice(0, 4);
      var litilN = litil.reduce(function(a, r){ return a + r.count; }, 0);
      var annadKerfi = Math.max(0, pl.base - wp - cu - litilN - pl.unknown);

      // haus og lykiltölur
      texti('ivLedeTala', snid(s.total));
      texti('ivStada', 'Staðan ' + dags(d.computedAt));
      var uppf = $('ivUppf'); if (uppf){ uppf.textContent = d.live ? 'Beint úr Wisdom' : 'Uppfært mánaðarlega'; uppf.classList.toggle('lifandi', !!d.live); }
      var fig = $('svidFig'); if (fig) fig.setAttribute('aria-label', snid(s.total) + ' íslenskir vefir sem punktar. ' + pst(hlut(s.measured, s.total)) + ' svara mælingu.');
      setjaTolu($('kpiTotal'), s.total);
      setjaTolu($('kpiMaeldir'), Math.round(hlut(s.measured, s.total) * 100), 0, '%');
      texti('kpiMaeldirL', 'svara og eru mældir, ' + snid(s.measured) + ' vefir');
      setjaTolu($('kpiWp'), Math.round(hlut(wp, pl.base) * 100), 0, '%');
      setjaTolu($('kpiMaela'), Math.round(hlut(sg.noAnalytics, sg.measured) * 100), 0, '%');

      // vaflan: 100 reitir í fjórum hópum
      var reitir = hundrad([wp, cu, litilN, annadKerfi + pl.unknown]), hopar = ['wp', 'sersmidad', 'litil', 'annad'], n = 0;
      [].slice.call(document.querySelectorAll('#vaffla i')).forEach(function(c){
        while (n < 3 && reitir[n] <= 0) n++;
        c.setAttribute('data-k', hopar[n]); reitir[n]--;
      });
      texti('vafflaSkyring', 'Hver reitur er 1% af ' + snid(pl.base) + ' vefjum');

      // skrefin
      var wpH = hlut(wp, pl.base), cuH = hlut(cu, pl.base);
      texti('stWp', pst(wpH));
      texti('stWpT', snid(wp) + ' vefir. ' + (wpH >= .45 && wpH < .55 ? 'Annar hver íslenskur vefur keyrir á sama kerfi.'
        : wpH >= .37 && wpH < .45 ? 'Tveir af hverjum fimm íslenskum vefjum keyra á sama kerfi.'
        : wpH >= .3 && wpH < .37 ? 'Þriðji hver íslenskur vefur keyrir á sama kerfi.'
        : wpH >= .55 ? 'Meirihluti íslenska vefsins keyrir á sama kerfi.' : 'Algengasta kerfið á íslenska vefnum.'));
      texti('stCu', pst(cuH));
      texti('stCuT', snid(cu) + ' vefir byggðir án tilbúins vefumsjónarkerfis.' + (cuH >= .28 && cuH < .334 ? ' Næstum þriðjungur.' : ''));
      texti('stLi', pst(hlut(litilN, pl.base)));
      var ul = $('stLiL');
      if (ul){
        ul.textContent = '';
        litil.forEach(function(r){ var li = document.createElement('li'), sp = document.createElement('span');
          li.textContent = kerfi(r.platform); sp.textContent = snid(hlut(r.count, pl.base) * 100, 1) + '%'; li.appendChild(sp); ul.appendChild(li); });
      }
      texti('stAn', pst(hlut(annadKerfi + pl.unknown, pl.base)));
      texti('stAnT', 'Önnur kerfi eru ' + snid(hlut(annadKerfi, pl.base) * 100, 1) + '% og á ' + snid(hlut(pl.unknown, pl.base) * 100, 1) + '% vefja þekkist kerfið ekki.');

      // hringirnir
      var NEFNARI = { wpOutdated: sg.wordpress, phpUnsupported: sg.wordpress, noAnalytics: sg.measured, sslAtRisk: sg.measured };
      [].slice.call(document.querySelectorAll('.hringur[data-lykill]')).forEach(function(f){
        var k = f.dataset.lykill, a = sg[k] || 0, b = NEFNARI[k] || 0, p = Math.max(a > 0 ? 1 : 0, Math.round(hlut(a, b) * 100));
        f.dataset.p = p;
        setjaTolu(f.querySelector('.tala'), p, 0, '%');
        var sm = f.querySelector('small'); if (sm) sm.textContent = snid(a) + ' af ' + snid(b);
        if (f.classList.contains('inn')) f.querySelector('.fylla').style.strokeDashoffset = (326.73 * (1 - p / 100)).toFixed(2);
      });

      // innsýnirnar: aðeins þær sem vélin fann í þetta skipti
      var listi = $('innsyn');
      if (listi){
        var kort = (d.insights || []).map(smidaInnsyn).filter(Boolean);
        listi.closest('section').hidden = !kort.length;
        listi.textContent = '';
        kort.forEach(function(k){
          var a = document.createElement('article'), t = document.createElement('div'), m = document.createElement('div'),
              h = document.createElement('h3'), p = document.createElement('p');
          a.className = 'birta'; t.className = 'tala';
          setjaTolu(t, k.to, k.dec, k.suf);
          h.textContent = k.h; p.textContent = k.p;
          m.appendChild(h); m.appendChild(p); a.appendChild(t); a.appendChild(m); listi.appendChild(a);
        });
      }

      // atvinnugreinarnar: þrjár stærstu af flokkuðum vefjum
      var gr = $('greinar'), ind = d.industries;
      if (gr && ind && ind.rows.length){
        texti('greinarIntro', 'Algengustu greinarnar, af þeim ' + snid(ind.classified) + ' vefjum sem vélin hefur flokkað.');
        var efst = ind.rows.filter(function(r){ return GREIN[r.industry]; }).slice(0, 3), max = efst.length ? efst[0].count : 1;
        var inni = gr.classList.contains('inn');
        gr.textContent = '';
        efst.forEach(function(r){
          var g = document.createElement('div'), topp = document.createElement('div'), nafn = document.createElement('span'),
              b = document.createElement('b'), lina = document.createElement('div'), i = document.createElement('i');
          g.className = 'grein'; topp.className = 'topp'; lina.className = 'lina';
          nafn.textContent = GREIN[r.industry][0]; b.textContent = pst(hlut(r.count, ind.classified));
          i.dataset.b = Math.round(r.count / max * 100); if (inni) i.style.width = i.dataset.b + '%';
          topp.appendChild(nafn); topp.appendChild(b); lina.appendChild(i); g.appendChild(topp); g.appendChild(lina); gr.appendChild(g);
        });
      }

      // aðferðin og taflan
      texti('adferdTexti', (d.live
        ? 'Tölurnar eru sóttar beint í greiningarvélina og uppfærast sjálfkrafa. Síðast reiknaðar ' + dags(d.computedAt) + ' kl. ' + klukka(d.computedAt) + '.'
        : 'Tölurnar hér eru staðan ' + dags(d.computedAt) + '.')
        + ' Hlutföll eru reiknuð af þeim ' + snid(pl.base) + ' vefjum sem svöruðu mælingu nema annað sé tekið fram.');
      var tb = $('kerfiTafla');
      if (tb){
        var syna = raðir.filter(function(r){ return r.platform !== '_annad'; }).slice(0, 6);
        var tRadir = syna.map(function(r){ return [kerfi(r.platform), r.count]; });
        tRadir.push(['Önnur kerfi', pl.base - pl.unknown - syna.reduce(function(a, r){ return a + r.count; }, 0)]);
        tRadir.push(['Kerfi óþekkt', pl.unknown]);
        tb.textContent = '';
        tRadir.forEach(function(r){
          var tr = document.createElement('tr');
          [r[0], snid(r[1]), snid(hlut(r[1], pl.base) * 100, 1) + '%'].forEach(function(v, j){
            var td = document.createElement('td'); td.textContent = v; if (j) td.className = 'n'; tr.appendChild(td); });
          tb.appendChild(tr);
        });
      }
      var pk = Math.max(1, Math.round(s.total / (47 * 38)));
      texti('ivPunktur', '1 punktur = ' + pk + ' vefir');
      if (window.ivDaufir) window.ivDaufir(hlut(s.notResponding, s.total));
    }

    // svar vélarinnar lagt yfir geymdu tölurnar, hluti fyrir hluta
    function sameina(svar){
      var ut = { live: true, computedAt: svar.computedAt || GEYMT.computedAt };
      ['sites', 'platforms', 'signals', 'industries'].forEach(function(k){ ut[k] = svar[k] && typeof svar[k] === 'object' ? svar[k] : GEYMT[k]; });
      if (!svar.sites || !svar.platforms || !svar.signals) ut.live = false;
      ut.insights = svar.insights && svar.insights.length ? svar.insights : GEYMT.insights;
      if (ut.live === false && svar.sites) ut.computedAt = svar.computedAt || GEYMT.computedAt;
      return ut;
    }

    var API = 'https://wisdom.reytal.is', GEYMSLA = 'reytal-iv-v1';
    try {   // á localhost má benda á staðbundna Wisdom: ?wisdom=http://127.0.0.1:3001
      var stadb = new URLSearchParams(location.search).get('wisdom');
      if (stadb && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(stadb)) API = stadb;
    } catch (e) {}
    GEYMSLA += ':' + API;
    var nyGogn = null;
    try { var g = JSON.parse(localStorage.getItem(GEYMSLA) || 'null'); if (g && Date.now() - g.t < 30 * 60000 && g.d && g.d.sites) nyGogn = g.d; } catch (e) {}
    function saekja(){
      var ctl = window.AbortController ? new AbortController() : null;
      if (ctl) setTimeout(function(){ ctl.abort(); }, 8000);
      return fetch(API + '/api/public/market?market=is', { credentials: 'omit', signal: ctl ? ctl.signal : undefined })
        .then(function(r){ return r.ok ? r.json() : null; })
        .then(function(j){
          if (!j || !j.ok || !j.sites) return null;
          try { localStorage.setItem(GEYMSLA, JSON.stringify({ t: Date.now(), d: j })); } catch (e) {}
          return j;
        })
        .catch(function(){ return null; });
    }


    // teljarar: telja upp úr núlli þegar þeir birtast
    function telja(el){
      if (el.dataset.talid) return; el.dataset.talid = 1;
      var to = parseFloat(el.dataset.to), dec = parseInt(el.dataset.dec || 0, 10), suf = el.dataset.suffix || '';
      if (rolegt){ el.textContent = snid(to, dec) + suf; return; }
      var t0 = performance.now(), lengd = 1600;
      (function skref(nu){
        var p = Math.min(1, (nu - t0) / lengd), e = 1 - Math.pow(1 - p, 3);
        el.textContent = snid(to * e, dec) + suf;
        if (p < 1) requestAnimationFrame(skref); else el.textContent = snid(to, dec) + suf;
      })(t0);
      setTimeout(function(){ el.textContent = snid(to, dec) + suf; }, lengd + 400);   // ef rAF er í dvala
    }

    // .birta, teljarar, hringir og línur kvikna þegar þau koma inn á skjá
    function athuga(){
      var h = innerHeight;
      [].slice.call(document.querySelectorAll('.birta')).forEach(function(el){
        if (el.classList.contains('inn')) return;
        if (el.getBoundingClientRect().top < h * 0.86){
          el.classList.add('inn');
          el.querySelectorAll('[data-to]').forEach(telja);
          if (el.matches('[data-to]')) telja(el);
          el.querySelectorAll('.fylla').forEach(function(c){ c.style.strokeDashoffset = (326.73 * (1 - el.dataset.p / 100)).toFixed(2); });
          el.querySelectorAll('[data-b]').forEach(function(i){ i.style.width = i.dataset.b + '%'; });
        }
      });
    }

    // vaflan: það skref sem er næst miðju skjásins ræður litnum
    var vaffla = document.getElementById('vaffla');
    var skref = [].slice.call(document.querySelectorAll('#skref .skref'));
    function saga(){
      // í síma er vaflan efst, svo textinn er lesinn í neðri hlutanum
      var midja = innerHeight * (innerWidth <= 900 ? 0.68 : 0.5), best = skref[0], minst = 1e9;
      skref.forEach(function(s){
        var a = s.firstElementChild.getBoundingClientRect(), z = s.lastElementChild.getBoundingClientRect();
        var d = Math.abs((a.top + z.bottom) / 2 - midja);
        if (d < minst){ minst = d; best = s; }
      });
      skref.forEach(function(s){ s.classList.toggle('virkt', s === best); });
      vaffla.setAttribute('data-virk', best.dataset.syna);
    }

    var bidur = false;
    function allt(){ bidur = false; athuga(); saga(); }
    addEventListener('scroll', function(){ if (!bidur){ bidur = true; requestAnimationFrame(allt); setTimeout(function(){ if (bidur) allt(); }, 120); } }, {passive:true});
    addEventListener('resize', allt);

    // byrjað þegar tölurnar eru komnar, eða eftir sekúndu með geymdu tölunum
    var byrjad = false;
    function byrja(){ if (byrjad) return; byrjad = true; allt(); }
    nota(nyGogn ? sameina(nyGogn) : GEYMT);
    if (nyGogn) byrja();
    setTimeout(byrja, 1000);
    saekja().then(function(j){ if (j){ nota(sameina(j)); } byrja(); athuga(); });

    // ── punktasviðið í hausnum: 1.786 punktar, hver = 20 vefir. Fjórðungur
    //    (vefir sem svara ekki) er daufur. Punktarnir kvikna í handahófsröð
    //    og svo fer skannlína hægt yfir sviðið, eins og vélin að lesa vefinn.
    var cv = document.getElementById('svid');
    if (!cv) return;
    var cx = cv.getContext('2d'), DALKAR = 47, RADIR = 38, N = DALKAR * RADIR;
    var rod = [], dauf = new Uint8Array(N), birtist = new Float32Array(N);
    for (var k = 0; k < N; k++) rod.push(k);
    for (k = N - 1; k > 0; k--){ var j = Math.floor(Math.random() * (k + 1)), tmp = rod[k]; rod[k] = rod[j]; rod[j] = tmp; }
    // daufu punktarnir (vefir sem svara ekki) fylgja nýjustu tölunum
    window.ivDaufir = function(hlutfall){
      var fj = Math.round(N * hlutfall);
      for (var q = 0; q < N; q++) dauf[rod[q]] = q < fj ? 1 : 0;
    };
    window.ivDaufir(hlut(D.sites.notResponding, D.sites.total));
    for (k = 0; k < N; k++) birtist[rod[k]] = k / N;          // hvenær hver punktur kviknar (0..1)
    var W, H, bil, rad, dpr = Math.min(devicePixelRatio || 1, 2), t0 = performance.now();
    function staerd(){
      var r = cv.getBoundingClientRect(); W = r.width; H = r.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bil = W / DALKAR; rad = Math.max(1.2, bil * 0.3);
    }
    function teikna(nu){
      var t = (nu - t0) / 1000;
      var kveikt = rolegt ? 1 : Math.min(1, t / 2.2);                       // innkoman tekur 2,2 sek
      var skann = rolegt ? -1 : ((t - 2.4) / 5.5) % 1.25;                   // skannlína ofan frá og niður
      cx.clearRect(0, 0, W, H);
      for (var i = 0; i < N; i++){
        if (birtist[i] > kveikt) continue;
        var x = (i % DALKAR + .5) * bil, y = (Math.floor(i / DALKAR) + .5) * bil;
        var nalaegd = skann >= 0 ? Math.max(0, 1 - Math.abs(y / H - skann) * 9) : 0;
        if (dauf[i]){ cx.fillStyle = 'rgba(243,240,234,' + (0.13 + nalaegd * 0.14).toFixed(3) + ')'; }   // v2: daufir punktar í kremuðu á dökkum grunni
        else if (nalaegd > 0.02){ cx.fillStyle = 'rgb(' + Math.round(156 + nalaegd * 87) + ',' + Math.round(199 + nalaegd * 41) + ',' + Math.round(212 + nalaegd * 22) + ')'; }   // v2: skannlínan lýsir úr himinbláu í kremað
        else cx.fillStyle = '#9CC7D4';
        cx.beginPath(); cx.arc(x, y, rad * (1 + nalaegd * 0.35), 0, 6.2832); cx.fill();
      }
      if (!rolegt) requestAnimationFrame(teikna);
    }
    staerd(); addEventListener('resize', staerd);
    requestAnimationFrame(teikna);
    if (rolegt) teikna(performance.now());

    // lénareiturinn skiptir um dæmi á meðan hann er tómur
    var len = document.getElementById('prufaLen'), daemi = ['kirkjan.is', 'verkis.is', 'lbhi.is', 'takkkronur.is', 'vefurinn.is'], d = 0;
    if (len && !rolegt) setInterval(function(){ if (!len.value && document.activeElement !== len){ d = (d + 1) % daemi.length; len.placeholder = daemi[d]; } }, 2200);
  })();
