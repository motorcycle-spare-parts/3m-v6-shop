(function () {
  var ONLY = !!window.BIKE_ONLY;
  if (!ONLY && /^#bike(-\d+)?$/.test(location.hash)) { location.replace('bike.html' + location.hash); return; }
  var API = 'https://lufuzurdhhqwaeoxdaks.supabase.co/rest/v1/';
  var KEY = 'sb_publishable_uOKQppKDJ4NnHxxRsd6szQ_SCgXrq1d';
  var WA = 'M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.2-.4.700-1.300.1-.2 0-.3 0-.5l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.300-.2.300-.9.900-.9 2.100s.9 2.500 1 2.700 1.800 2.700 4.300 3.800c1.600.7 2.200.7 3 .6.5-.1 1.500-.6 1.700-1.200s.2-1.100.2-1.200-.2-.2-.5-.3z';
  var S = {}, bikes = [], camps = [];
  function g(p) { return fetch(API + p, { headers: { apikey: KEY } }).then(function (r) { if (!r.ok) throw 0; return r.json(); }); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function digits(s) { return String(s || '').replace(/\D/g, ''); }
  function $(id) { return document.getElementById(id); }

  function login(kind) {
    var old = $('agDlg'); if (old) old.remove();
    var bike = kind === 'bike';
    var d = document.createElement('div');
    d.id = 'agDlg';
    d.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:50;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px';
    var inp = 'display:block;width:100%;margin:6px 0 10px;padding:11px;font:inherit;border:2px solid #d11f26;border-radius:8px;background:#fff;color:#2a1a17;box-sizing:border-box';
    var btn = 'font:600 15px Barlow,system-ui,sans-serif;border-radius:8px;padding:10px 14px;cursor:pointer;border:2px solid #d11f26;';
    d.innerHTML = '<div style="background:#fff;color:#2a1a17;border-radius:12px;padding:18px;width:100%;max-width:340px;font:16px/1.4 Barlow,system-ui,sans-serif"><b style="font-size:20px">' + (bike ? 'Bike agent login' : 'Agent login') + '</b><div style="height:8px"></div>' +
      (bike ? '<label>Agent ID<input id="agA" autocapitalize="characters" autocomplete="off" style="' + inp + '"></label><label>Password<input id="agB" type="password" maxlength="6" autocomplete="current-password" style="' + inp + '"></label><p style="margin:0 0 10px"><button type="button" id="agChg" style="background:none;border:0;padding:0;color:#6b5a55;font:14px Barlow,system-ui,sans-serif;text-decoration:underline;cursor:pointer">Change my password</button></p>' :
        '<label>Staff ID<input id="agA" autocapitalize="characters" autocomplete="username" style="' + inp + '"></label><label>6-digit code<input id="agB" type="password" inputmode="numeric" maxlength="6" autocomplete="current-password" style="' + inp + '"></label>') +
      '<div style="display:flex;gap:8px"><button type="button" id="agGo" style="' + btn + 'background:#d11f26;color:#fff">Log in</button><button type="button" id="agX" style="' + btn + 'background:#fff;color:#d11f26">Cancel</button></div><p id="agM" style="color:#d11f26;font-weight:600;margin:8px 0 0"></p></div>';
    document.body.appendChild(d);
    var a = $('agA'); a.focus();
    $('agX').onclick = function () { d.remove(); };
    if (bike) $('agChg').onclick = function () { d.remove(); changePass(); };
    d.addEventListener('keydown', function (e) { if (e.key === 'Enter') $('agGo').click(); });
    $('agGo').onclick = function () {
      var m = $('agM'), fn, body;
      if (bike) {
        if (!a.value.trim() || !$('agB').value) { m.textContent = 'Enter your agent ID and password.'; return; }
        fn = 'bike_agent_login2'; body = { p_id: a.value.trim().toUpperCase(), p_pass: $('agB').value };
      } else {
        if (!a.value.trim() || !$('agB').value.trim()) { m.textContent = 'Enter your staff ID and 6-digit code.'; return; }
        fn = 'staff_login'; body = { p_staff_code: a.value.trim().toUpperCase(), p_pin: $('agB').value.trim() };
      }
      m.textContent = 'Logging in...';
      fetch(API + 'rpc/' + fn, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
        .then(function (r) { return r.json(); })
        .then(function (r) {
          if (!r || !r.ok) { m.textContent = (r && r.error) || 'Login failed.'; return; }
          try { sessionStorage.setItem(bike ? 'btok' : 'tok', r.token); sessionStorage.removeItem(bike ? 'tok' : 'btok'); } catch (e) {}
          location.href = bike ? 'bikes.html' : 'dashboard.html';
        }).catch(function () { m.textContent = 'Connection problem. Try again.'; });
    };
  }

  function changePass() {
    var old = $('agDlg'); if (old) old.remove();
    var d = document.createElement('div');
    d.id = 'agDlg';
    d.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:50;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px';
    var inp = 'display:block;width:100%;margin:6px 0 10px;padding:11px;font:inherit;border:2px solid #d11f26;border-radius:8px;background:#fff;color:#2a1a17;box-sizing:border-box';
    var btn = 'font:600 15px Barlow,system-ui,sans-serif;border-radius:8px;padding:10px 14px;cursor:pointer;border:2px solid #d11f26;';
    d.innerHTML = '<div style="background:#fff;color:#2a1a17;border-radius:12px;padding:18px;width:100%;max-width:340px;font:16px/1.4 Barlow,system-ui,sans-serif"><b style="font-size:20px">Change my password</b><div style="height:8px"></div>' +
      '<label>Agent ID<input id="cpI" autocapitalize="characters" autocomplete="username" style="' + inp + '"></label>' +
      '<label>Old password<input id="cpO" type="password" maxlength="6" style="' + inp + '"></label>' +
      '<label>New password (4 to 6 letters or digits)<input id="cpN" type="password" maxlength="6" style="' + inp + '"></label>' +
      '<div style="display:flex;gap:8px"><button type="button" id="cpGo" style="' + btn + 'background:#d11f26;color:#fff">Save password</button><button type="button" id="cpX" style="' + btn + 'background:#fff;color:#d11f26">Cancel</button></div><p id="cpM" style="color:#d11f26;font-weight:600;margin:8px 0 0"></p></div>';
    document.body.appendChild(d);
    $('cpI').focus();
    $('cpX').onclick = function () { d.remove(); };
    $('cpGo').onclick = function () {
      var m = $('cpM');
      if (!$('cpI').value.trim() || !$('cpO').value || !$('cpN').value) { m.textContent = 'Fill in all three boxes.'; return; }
      m.style.color = '#d11f26'; m.textContent = 'Saving...';
      fetch(API + 'rpc/bike_agent_change_pass', { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_id: $('cpI').value.trim().toUpperCase(), p_old: $('cpO').value, p_new: $('cpN').value }) })
        .then(function (r) { return r.json(); })
        .then(function (r) {
          if (!r || !r.ok) { m.textContent = (r && r.error) || 'Could not save.'; return; }
          m.style.color = '#0a7a3b'; m.textContent = 'Password saved. You can log in now.';
          setTimeout(function () { login('bike'); }, 1200);
        }).catch(function () { m.textContent = 'Connection problem. Try again.'; });
    };
  }

  if (!ONLY && $('foot')) {
    var fl = document.createElement('p');
    fl.style.cssText = 'margin:10px 0 0';
    fl.innerHTML = '<button type="button" style="background:none;border:0;color:inherit;opacity:.8;font:14px Barlow,system-ui,sans-serif;text-decoration:underline;cursor:pointer">Agent login</button>';
    fl.firstChild.onclick = function () { login('staff'); };
    $('foot').appendChild(fl);
  }

  Promise.all([
    g('settings?select=key,value&key=in.(bikes_on,bike_whatsapp,bike_title,bike_btn_text,bike_back_text,bike_discount_text,bike_color_main,bike_color_accent,bike_color_bg,bike_corners,bike_cards,bike_sponsor,bike_logo_url,bike_parts_access,bike_agents_share_parts,parts_agents_share_bike)'),
    g('sale_bikes?select=*,bike_locations(*)&order=pinned.desc,sort_order.asc,id.desc'),
    g('bike_campaigns?select=*&order=id.desc').catch(function () { return []; })
  ]).then(function (r) {
    camps = (r[2] || []).filter(function (c) { var t = new Date().toISOString().slice(0, 10); return (!c.start_date || c.start_date <= t) && (!c.end_date || c.end_date >= t); });
    r[0].forEach(function (s) { S[s.key] = s.value; });
    bikes = r[1] || [];
    shareBar();
    if (S.bikes_on !== 'true' || !bikes.length) { if (ONLY) off(); return; }
    build();
  }).catch(function () { if (ONLY) off(); });

  function shareBar() {
    var bt = '', st = '';
    try { bt = sessionStorage.getItem('btok') || ''; st = sessionStorage.getItem('tok') || ''; } catch (e) {}
    if (!bt && !st) return;
    var base = location.origin + location.pathname.replace(/[^\/]*$/, '');
    var bikeOk = S.bikes_on === 'true', items = [];
    if (st) {
      items.push(['Share spare parts', base, '3M & V6 Shop for Liberia - motorcycle spare parts']);
      if (bikeOk && S.parts_agents_share_bike === 'true') items.push(['Share bike window', base + 'bike.html', 'New brand motorcycles']);
    } else {
      if (bikeOk) items.push(['Share bike window', base + 'bike.html', 'New brand motorcycles']);
      if (S.bike_agents_share_parts === 'true') items.push(['Share spare parts', base, '3M & V6 Shop for Liberia - motorcycle spare parts']);
    }
    if (!items.length) return;
    var bar = document.createElement('div');
    bar.style.cssText = 'position:fixed;left:12px;bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:40;display:flex;flex-direction:column;gap:8px';
    items.forEach(function (it) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = it[0];
      b.style.cssText = 'background:#1b1b1b;color:#fff;border:0;border-radius:20px;padding:10px 16px;font:600 15px Barlow,system-ui,sans-serif;cursor:pointer;box-shadow:0 3px 10px rgba(0,0,0,.3)';
      b.onclick = function () {
        if (navigator.share) { navigator.share({ title: it[2], text: it[2], url: it[1] }).catch(function () {}); }
        else window.open('https://wa.me/?text=' + encodeURIComponent(it[2] + ' ' + it[1]), '_blank', 'noopener');
      };
      bar.appendChild(b);
    });
    document.body.appendChild(bar);
  }

  function waChoice(a) {
    var old = $('waDlg'); if (old) old.remove();
    var url = a.getAttribute('href'), plain = url.split('?')[0];
    var d = document.createElement('div');
    d.id = 'waDlg';
    d.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:50;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px';
    var b = 'display:block;text-align:center;text-decoration:none;font:700 16px Barlow,system-ui,sans-serif;border-radius:10px;padding:13px;margin-bottom:10px;border:2px solid #1f9d55;';
    d.innerHTML = '<div style="background:#fff;color:#2a1a17;border-radius:12px;padding:18px;width:100%;max-width:340px;font:16px/1.4 Barlow,system-ui,sans-serif"><b style="font-size:20px">Contact us on WhatsApp</b><div style="height:12px"></div>' +
      '<a id="waMsg" href="' + esc(url) + '" target="_blank" rel="noopener" style="' + b + 'background:#1f9d55;color:#fff">Send WhatsApp message</a>' +
      '<a id="waCall" href="' + esc(plain) + '" target="_blank" rel="noopener" style="' + b + 'background:#fff;color:#1f9d55">Call on WhatsApp</a>' +
      '<p style="margin:0 0 10px;font-size:14px;color:#6b5a55">For a WhatsApp call: the chat opens, then tap the phone icon at the top of the chat.</p>' +
      '<button type="button" id="waX" style="background:none;border:0;padding:0;color:#6b5a55;font:14px Barlow,system-ui,sans-serif;text-decoration:underline;cursor:pointer">Cancel</button></div>';
    document.body.appendChild(d);
    function close() { setTimeout(function () { d.remove(); }, 300); }
    $('waMsg').onclick = close; $('waCall').onclick = close;
    $('waX').onclick = function () { d.remove(); };
  }

  function off() {
    var m = document.querySelector('main');
    m.innerHTML = '<p style="padding:30px 0;text-align:center">The bike window is not available right now.</p>' +
      (S.bike_parts_access === 'true' ? '<p style="text-align:center"><a href="index.html" style="font-weight:600">Go to spare parts</a></p>' : '');
  }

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
    var cn = String(b.call_phone || b.whatsapp || S.bike_whatsapp || '').replace(/[^\d+]/g, '');
    var call = cn ? '<a class="bkc" href="tel:' + (cn.charAt(0) === '+' ? '' : '+') + esc(cn) + '">Call now</a>' : '';
    return '<article class="bk" id="bike-' + b.id + '">' +
      '<div class="bkg">' + (ph || '<div class="bkno">' + esc(b.name) + '</div>') + '</div>' +
      (b.photos && b.photos.length > 1 ? '<div class="bkhint">Swipe for more photos \u203A</div>' : '') +
      '<div class="bkb">' + (b.brand ? '<span class="bkbr">' + esc(b.brand) + '</span>' : '') +
      '<h3>' + esc(b.name) + '</h3>' +
      (b.description ? '<p class="bkd">' + esc(b.description) + '</p>' : '') +
      (price(b) ? '<div class="bkp">' + esc(price(b)) + '</div>' : '') +
      (locs ? '<details><summary>Bike stock nearby</summary>' + locs + '</details>' : '') +
      wa + call + '<button type="button" class="bks" data-share="' + b.id + '">Share this bike</button></div></article>';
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
      'body.bkmode>header,body.bkmode>footer,body.bkmode>#waFloat,body.bkmode>#sharePanel,body.bkmode>#bikeSplit{display:none!important}' +
      'main.bk>:not(#bikeWin){display:none!important}' +
      '#bikeSplit{display:grid;grid-template-columns:1fr 1fr}' +
      '#bikeSplit button{border:0;padding:16px 8px;min-height:58px;font:700 18px/1.15 Barlow,system-ui,sans-serif;cursor:pointer}' +
      '#bikeSplit .bsl{background:var(--red,#d11f26);color:var(--onmain,#fff);border-bottom:5px solid var(--yellow,#f7b500)}' +
      '#bikeSplit .bsr{background:var(--yellow,#f7b500);color:var(--onacc,#a9151b);border-bottom:5px solid var(--red,#d11f26);animation:bkblink 1.8s ease-in-out infinite}' +
      '#bikeWin{padding-top:18px}#bikeWin[hidden]{display:none}' +
      '#bikeWin .bkh{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin-bottom:12px}' +
      '#bikeWin .bkh h2{font-size:28px}' +
      '.bkbrand{display:flex;gap:10px;align-items:center}.bklogo{width:56px;height:56px;border-radius:50%;object-fit:contain;background:#fff;flex:none}.bkspon{display:block;font-weight:700;color:var(--muted,#6b5a55)}' +
      '#bikeWin .bkback{background:var(--red,#d11f26);color:var(--onmain,#fff);border:0;border-radius:var(--rad,6px);padding:10px 14px;font:600 15px Barlow,system-ui,sans-serif;cursor:pointer}' +
      '.bkcamp{display:flex;gap:12px;overflow-x:auto;padding-bottom:8px;margin-bottom:12px}.bkcamp article{flex:0 0 240px;background:var(--card,#fff);border:1px solid var(--line,#ecd9a8);border-radius:var(--rad,6px);overflow:hidden}.bkcamp img{width:100%;aspect-ratio:16/9;object-fit:cover;display:block}.bkcamp div{padding:10px;display:flex;flex-direction:column;gap:4px}.bkcamp h3{font-size:20px}.bkcamp small{color:var(--muted,#6b5a55)}.bktag{align-self:flex-start;background:var(--red,#d11f26);color:#fff;font-size:12px;font-weight:600;padding:1px 8px;border-radius:3px}.bktag.soon{background:var(--yellow,#f7b500);color:var(--onacc,#a9151b)}.bkcw{align-self:flex-start;background:var(--wa,#1f9d55);color:#fff;text-decoration:none;font-weight:600;border-radius:var(--pill,20px);padding:5px 12px;font-size:14px}' +
      '.bkagw{text-align:center;margin:18px 0 4px}.bkag{background:none;border:0;color:var(--muted,#6b5a55);font:14px Barlow,system-ui,sans-serif;text-decoration:underline;cursor:pointer}' +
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
      '.bkc{align-self:flex-start;background:var(--wa,#1f9d55);color:#fff;text-decoration:none;font-weight:700;border-radius:var(--pill,20px);padding:8px 18px}' +
      '.bks{align-self:flex-start;background:#fff;color:var(--redd,#a9151b);border:1.5px solid var(--red,#d11f26);border-radius:var(--pill,20px);padding:5px 14px;font:600 14px Barlow,system-ui,sans-serif;cursor:pointer}' +
      '@keyframes bkblink{0%,100%{opacity:1}50%{opacity:.35}}' +
      '@keyframes bkshine{0%{background-position:0 0}100%{background-position:200% 0}}' +
      '@media (prefers-reduced-motion:reduce){#bikeSplit .bsr,.bkwal,.bkshine{animation:none}}';
    document.head.appendChild(st);

    var main = document.querySelector('main');
    if (ONLY) main.innerHTML = '';
    var win = document.createElement('section');
    win.id = 'bikeWin'; win.hidden = true;
    var brand = '<div class="bkbrand">' + (S.bike_logo_url ? '<img class="bklogo" src="' + esc(S.bike_logo_url) + '" alt="" onerror="this.remove()">' : '') +
      '<div>' + (S.bike_sponsor ? '<span class="bkspon">' + esc(S.bike_sponsor) + '</span>' : '') + '<h2>' + esc(S.bike_title || 'New brand-bike') + '</h2></div></div>';
    var canBack = !ONLY || S.bike_parts_access === 'true';
    win.innerHTML = '<div class="bkh">' + brand + (canBack ? '<button type="button" class="bkback" id="bikeBack">' + esc(S.bike_back_text || 'Back to spare parts') + '</button>' : '') + '</div>' + campHtml() + '<div class="bkgrid">' + bikes.map(card).join('') + '</div><p class="bkagw"><button type="button" class="bkag" id="bkAg">Agent login</button></p>';
    main.insertBefore(win, main.firstChild);

    var rbtn = null;
    if (!ONLY) {
      var bar = document.createElement('div');
      bar.id = 'bikeSplit';
      bar.innerHTML = '<button type="button" class="bsl" id="bsl">3M &amp; V6 Spare Parts</button><button type="button" class="bsr" id="bsr">' + esc(S.bike_btn_text || 'New brand-bike') + '</button>';
      var hd = document.querySelector('header');
      if (hd) hd.parentNode.insertBefore(bar, hd.nextSibling); else document.body.insertBefore(bar, document.body.firstChild);
      rbtn = $('bsr');
    }

    var hex = /^#[0-9a-f]{6}$/i;
    (function () {
      var els = rbtn ? [win, rbtn] : [win];
      function sv(k, v) { els.forEach(function (el) { el.style.setProperty(k, v); }); }
      function light(h) { var n = parseInt(h.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2] > .45; }
      if (hex.test(S.bike_color_main || '')) { sv('--red', S.bike_color_main); sv('--redd', S.bike_color_main); sv('--onmain', light(S.bike_color_main) ? '#1a1a1a' : '#fff'); }
      if (hex.test(S.bike_color_accent || '')) { sv('--yellow', S.bike_color_accent); sv('--onacc', light(S.bike_color_accent) ? '#1a1a1a' : '#fff'); }
      if (hex.test(S.bike_color_bg || '')) { win.style.background = S.bike_color_bg; win.style.padding = '18px 12px'; win.style.borderRadius = '8px'; win.style.color = light(S.bike_color_bg) ? '#2a1a17' : '#fff'; }
      var rad = { square: ['0px', '0px'], soft: ['6px', '20px'], round: ['16px', '28px'] }[S.bike_corners];
      if (rad) { sv('--rad', rad[0]); sv('--pill', rad[1]); }
      if (S.bike_cards === 'shadow') sv('--bkshadow', '0 3px 10px rgba(0,0,0,.14)');
    })();

    var T0 = document.title, ic = null;
    function look(on) {
      if (hex.test(S.bike_color_bg || '')) document.body.style.background = on ? S.bike_color_bg : '';
      document.title = on ? (S.bike_sponsor || S.bike_title || 'New brand-bike') : T0;
      if (S.bike_logo_url) {
        if (on) { ic = document.createElement('link'); ic.rel = 'icon'; ic.href = S.bike_logo_url; document.head.appendChild(ic); }
        else if (ic) { ic.remove(); ic = null; }
      }
    }
    function open(id) {
      main.classList.add('bk'); document.body.classList.add('bkmode'); win.hidden = false; look(true);
      var el = id && $('bike-' + id);
      if (el) el.scrollIntoView(); else window.scrollTo(0, 0);
    }
    function close() {
      main.classList.remove('bk'); document.body.classList.remove('bkmode'); win.hidden = true; look(false);
      window.scrollTo(0, 0);
    }
    if (rbtn) {
      rbtn.onclick = function () { open(); };
      $('bsl').onclick = function () { var p = $('parts'); if (p) p.scrollIntoView(); };
    }
    $('bkAg').onclick = function () { login('bike'); };
    var back = $('bikeBack');
    if (back) back.onclick = ONLY ? function () { location.href = 'index.html'; } : close;

    win.addEventListener('click', function (e) {
      var a = e.target.closest('.bkw');
      if (a) {
        e.preventDefault(); waChoice(a);
        try { fetch(API + 'rpc/bike_tap', { method: 'POST', keepalive: true, headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_id: +a.dataset.id }) }).catch(function () {}); } catch (x) {}
        return;
      }
      var s = e.target.closest('.bks');
      if (s) {
        var b = bikes.filter(function (x) { return String(x.id) === s.dataset.share; })[0];
        var url = location.origin + location.pathname.replace(/[^\/]*$/, '') + 'bike.html#bike-' + b.id;
        var text = b.name + (price(b) ? ' - ' + price(b) : '');
        if (navigator.share) { navigator.share({ title: b.name, text: text, url: url }).catch(function () {}); }
        else if (navigator.clipboard) { navigator.clipboard.writeText(text + ' ' + url).then(function () { s.textContent = 'Link copied'; }, function () { s.textContent = url; }); }
        else { s.textContent = url; }
      }
    });

    if (ONLY) { var m = /^#bike-(\d+)$/.exec(location.hash); open(m && m[1]); }
  }
})();
