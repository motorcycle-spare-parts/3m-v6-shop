(function () {
  var API = 'https://lufuzurdhhqwaeoxdaks.supabase.co/rest/v1/';
  var KEY = 'sb_publishable_uOKQppKDJ4NnHxxRsd6szQ_SCgXrq1d';
  var WA = 'M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.2-.4.700-1.300.1-.2 0-.3 0-.5l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.300-.2.300-.9.900-.9 2.100s.9 2.500 1 2.700 1.800 2.700 4.300 3.800c1.600.7 2.200.7 3 .6.5-.1 1.500-.6 1.700-1.200s.2-1.100.2-1.200-.2-.2-.5-.3z';
  var S = {}, bikes = [], camps = [];
  function g(p) { return fetch(API + p, { headers: { apikey: KEY } }).then(function (r) { if (!r.ok) throw 0; return r.json(); }); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function digits(s) { return String(s || '').replace(/\D/g, ''); }
  function $(id) { return document.getElementById(id); }

  Promise.all([
    g('settings?select=key,value&key=in.(bikes_on,bike_whatsapp,bike_title,bike_btn_text,bike_back_text,bike_discount_text,bike_color_main,bike_color_accent,bike_color_bg,bike_corners,bike_cards)'),
    g('sale_bikes?select=*,bike_locations(*)&order=pinned.desc,sort_order.asc,id.desc'),
    g('bike_campaigns?select=*&order=id.desc').catch(function () { return []; })
  ]).then(function (r) {
    camps = (r[2] || []).filter(function (c) { var t = new Date().toISOString().slice(0, 10); return (!c.start_date || c.start_date <= t) && (!c.end_date || c.end_date >= t); });
    r[0].forEach(function (s) { S[s.key] = s.value; });
    bikes = r[1] || [];
    if (S.bikes_on !== 'true' || !bikes.length) return;
    build();
  }).catch(function () {});

  function price(b) {
    if (b.price == null || b.price === '') return '';
    return 'Official price: ' + Number(b.price).toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' USD';
  }

  function card(b) {
    var ph = (b.photos || []).map(function (u) { return '<img src="' + esc(u) + '" alt="' + esc(b.name) + '" loading="lazy" onerror="this.remove()">'; }).join('');
    var locs = (b.bike_locations || []).map(function (l) {
      return '<p>' + esc(l.name) + (l.map_url ? ' - <a href="' + esc(l.map_url) + '" target="_blank" rel="noopener">Map</a>' : '') + '</p>';
    }).join('');
    var num = digits(b.whatsapp || S.bike_whatsapp);
    var msg = 'Hello, I want to see my discount on this bike: ' + b.name + (price(b) ? ' (' + price(b) + ')' : '');
    var wa = num ? '<a class="bkw" data-id="' + b.id + '" href="https://wa.me/' + num + '?text=' + encodeURIComponent(msg) + '" target="_blank" rel="noopener"><b class="bkshine">' + esc(S.bike_discount_text || 'See your discount') + '</b><span class="bkfing" aria-hidden="true">\uD83D\uDC49</span><span class="bkwal"><svg viewBox="0 0 24 24" aria-label="WhatsApp"><path d="' + WA + '"/></svg></span></a>' : '';
    return '<article class="bk" id="bike-' + b.id + '">' +
      '<div class="bkg">' + (ph || '<div class="bkno">' + esc(b.name) + '</div>') + '</div>' +
      (b.photos && b.photos.length > 1 ? '<div class="bkhint">Swipe for more photos \u203A</div>' : '') +
      '<div class="bkb">' + (b.brand ? '<span class="bkbr">' + esc(b.brand) + '</span>' : '') +
      '<h3>' + esc(b.name) + '</h3>' +
      (b.description ? '<p class="bkd">' + esc(b.description) + '</p>' : '') +
      (price(b) ? '<div class="bkp">' + esc(price(b)) + '</div>' : '') +
      (locs ? '<details><summary>Bike stock nearby</summary>' + locs + '</details>' : '') +
      wa + '<button type="button" class="bks" data-share="' + b.id + '">Share this bike</button></div></article>';
  }

  function campHtml() {
    if (!camps.length) return '';
    var num = digits(S.bike_whatsapp);
    return '<div class="bkcamp">' + camps.map(function (c) {
      var b = bikes.filter(function (x) { return x.id === c.bike_id; })[0];
      var msg = 'Hello, I saw your bike campaign: ' + c.title + (b ? ' (' + b.name + ')' : '');
      var wa = (num || (b && digits(b.whatsapp))) ? '<a class="bkcw" href="https://wa.me/' + (b && digits(b.whatsapp) ? digits(b.whatsapp) : num) + '?text=' + encodeURIComponent(msg) + '" target="_blank" rel="noopener">See your discount on WhatsApp</a>' : '';
      return '<article>' + (c.image_url ? '<img src="' + esc(c.image_url) + '" alt="" loading="lazy" onerror="this.remove()">' : '') +
        '<div><span class="bktag' + (c.tag === 'COMING SOON' ? ' soon' : '') + '">' + esc(c.tag || 'NEW') + '</span><h3>' + esc(c.title) + '</h3>' +
        (c.end_date ? '<small>Until ' + esc(c.end_date) + '</small>' : '') + wa + '</div></article>';
    }).join('') + '</div>';
  }

  function build() {
    var st = document.createElement('style');
    st.textContent =
      'main.bk>:not(#bikeWin){display:none!important}' +
      '#bikeBtn{position:fixed;right:0;top:42%;z-index:19;background:var(--yellow,#f7b500);color:var(--onacc,#a9151b);border:2px solid var(--red,#d11f26);border-right:0;border-radius:14px 0 0 14px;padding:10px 12px;font:700 15px/1.1 Barlow,system-ui,sans-serif;cursor:pointer;box-shadow:0 3px 10px rgba(0,0,0,.25);animation:bkblink 1.8s ease-in-out infinite}' +
      '#bikeWin{padding-top:18px}#bikeWin[hidden]{display:none}' +
      '#bikeWin .bkh{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin-bottom:12px}' +
      '#bikeWin .bkh h2{font-size:28px}' +
      '#bikeWin .bkback{background:var(--red,#d11f26);color:var(--onmain,#fff);border:0;border-radius:var(--rad,6px);padding:10px 14px;font:600 15px Barlow,system-ui,sans-serif;cursor:pointer}' +
      '.bkcamp{display:flex;gap:12px;overflow-x:auto;padding-bottom:8px;margin-bottom:12px}.bkcamp article{flex:0 0 240px;background:var(--card,#fff);border:1px solid var(--line,#ecd9a8);border-radius:var(--rad,6px);overflow:hidden}.bkcamp img{width:100%;aspect-ratio:16/9;object-fit:cover;display:block}.bkcamp div{padding:10px;display:flex;flex-direction:column;gap:4px}.bkcamp h3{font-size:20px}.bkcamp small{color:var(--muted,#6b5a55)}.bktag{align-self:flex-start;background:var(--red,#d11f26);color:#fff;font-size:12px;font-weight:600;padding:1px 8px;border-radius:3px}.bktag.soon{background:var(--yellow,#f7b500);color:var(--onacc,#a9151b)}.bkcw{align-self:flex-start;background:var(--wa,#1f9d55);color:#fff;text-decoration:none;font-weight:600;border-radius:var(--pill,20px);padding:5px 12px;font-size:14px}' +
      '.bkgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px}' +
      '.bk{color:#2a1a17;box-shadow:var(--bkshadow,none);background:var(--card,#fff);border:1px solid var(--line,#ecd9a8);border-top:4px solid var(--red,#d11f26);border-radius:var(--rad,6px);overflow:hidden}' +
      '.bkg{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;background:#e6e8e3;aspect-ratio:4/3}' +
      '.bkg img{flex:0 0 100%;width:100%;height:100%;object-fit:cover;scroll-snap-align:center}' +
      '.bkno{flex:0 0 100%;display:flex;align-items:center;justify-content:center;font-size:24px;padding:8px;text-align:center}' +
      '.bkhint{font-size:12px;color:var(--muted,#6b5a55);text-align:right;padding:2px 10px 0}' +
      '.bkb{padding:12px;display:flex;flex-direction:column;gap:6px}' +
      '.bkbr{color:var(--muted,#6b5a55);font-size:13px}.bkb h3{font-size:24px}' +
      '.bkd{margin:0;color:var(--muted,#6b5a55)}' +
      '.bkp{font-size:20px;font-weight:700}' +
      '.bkw{display:flex;align-items:center;gap:10px;text-decoration:none;margin-top:6px}' +
      '.bkshine{font-size:20px;font-weight:800;background:linear-gradient(90deg,#d11f26,#f7b500,#d11f26);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;animation:bkshine 2s linear infinite}' +
      '.bkfing{font-size:24px}' +
      '.bkwal{width:46px;height:46px;border-radius:50%;background:var(--wa,#1f9d55);display:flex;align-items:center;justify-content:center;animation:bkblink 1.2s ease-in-out infinite}' +
      '.bkwal svg{width:28px;height:28px;fill:#fff}' +
      '.bks{align-self:flex-start;background:#fff;color:var(--redd,#a9151b);border:1.5px solid var(--red,#d11f26);border-radius:var(--pill,20px);padding:5px 14px;font:600 14px Barlow,system-ui,sans-serif;cursor:pointer}' +
      '@keyframes bkblink{0%,100%{opacity:1}50%{opacity:.35}}' +
      '@keyframes bkshine{0%{background-position:0 0}100%{background-position:200% 0}}' +
      '@media (prefers-reduced-motion:reduce){#bikeBtn,.bkwal,.bkshine{animation:none}}';
    document.head.appendChild(st);

    var main = document.querySelector('main');
    var win = document.createElement('section');
    win.id = 'bikeWin'; win.hidden = true;
    win.innerHTML = '<div class="bkh"><h2>' + esc(S.bike_title || 'New brand-bike') + '</h2><button type="button" class="bkback" id="bikeBack">' + esc(S.bike_back_text || 'Back to spare parts') + '</button></div>' + campHtml() + '<div class="bkgrid">' + bikes.map(card).join('') + '</div>';
    main.insertBefore(win, main.firstChild);

    var btn = document.createElement('button');
    btn.id = 'bikeBtn'; btn.type = 'button'; btn.textContent = S.bike_btn_text || 'New brand-bike';
    document.body.appendChild(btn);

    function open(id) {
      main.classList.add('bk'); win.hidden = false;
      var el = id && $('bike-' + id);
      if (el) el.scrollIntoView(); else window.scrollTo(0, 0);
    }
    function close() {
      main.classList.remove('bk'); win.hidden = true;
      try { history.replaceState(null, '', location.pathname); } catch (e) {}
      window.scrollTo(0, 0);
    }
    (function () {
      var hex = /^#[0-9a-f]{6}$/i, els = [win, btn];
      function sv(k, v) { els.forEach(function (el) { el.style.setProperty(k, v); }); }
      function light(h) { var n = parseInt(h.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2] > .45; }
      if (hex.test(S.bike_color_main || '')) { sv('--red', S.bike_color_main); sv('--redd', S.bike_color_main); sv('--onmain', light(S.bike_color_main) ? '#1a1a1a' : '#fff'); }
      if (hex.test(S.bike_color_accent || '')) { sv('--yellow', S.bike_color_accent); sv('--onacc', light(S.bike_color_accent) ? '#1a1a1a' : '#fff'); }
      if (hex.test(S.bike_color_bg || '')) { win.style.background = S.bike_color_bg; win.style.padding = '18px 12px'; win.style.borderRadius = '8px'; win.style.color = light(S.bike_color_bg) ? '#2a1a17' : '#fff'; }
      var rad = { square: ['0px', '0px'], soft: ['6px', '20px'], round: ['16px', '28px'] }[S.bike_corners];
      if (rad) { sv('--rad', rad[0]); sv('--pill', rad[1]); }
      if (S.bike_cards === 'shadow') sv('--bkshadow', '0 3px 10px rgba(0,0,0,.14)');
    })();
    btn.onclick = function () { open(); };
    $('bikeBack').onclick = close;

    win.addEventListener('click', function (e) {
      var a = e.target.closest('.bkw');
      if (a) {
        try { fetch(API + 'rpc/bike_tap', { method: 'POST', keepalive: true, headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_id: +a.dataset.id }) }).catch(function () {}); } catch (x) {}
        return;
      }
      var s = e.target.closest('.bks');
      if (s) {
        var b = bikes.filter(function (x) { return String(x.id) === s.dataset.share; })[0];
        var url = location.origin + location.pathname + '#bike-' + b.id;
        var text = b.name + (price(b) ? ' - ' + price(b) : '');
        if (navigator.share) { navigator.share({ title: b.name, text: text, url: url }).catch(function () {}); }
        else if (navigator.clipboard) { navigator.clipboard.writeText(text + ' ' + url).then(function () { s.textContent = 'Link copied'; }, function () { s.textContent = url; }); }
        else { s.textContent = url; }
      }
    });

    var m = /^#bike(?:-(\d+))?$/.exec(location.hash);
    if (m) open(m[1]);
  }
})();
