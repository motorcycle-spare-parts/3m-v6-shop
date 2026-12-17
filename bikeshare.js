(function () {
  var API = 'https://lufuzurdhhqwaeoxdaks.supabase.co/rest/v1/';
  var KEY = 'sb_publishable_uOKQppKDJ4NnHxxRsd6szQ_SCgXrq1d';
  var both = false, tries = 0;

  // Admin switch: may people from the bike link also see (and so share) the spare parts shop?
  try {
    fetch(API + 'settings?select=key,value&key=eq.bike_parts_access', { headers: { apikey: KEY } })
      .then(function (r) { return r.json(); })
      .then(function (a) { both = !!(a && a[0] && a[0].value === 'true'); })
      .catch(function () {});
  } catch (e) {}

  var timer = setInterval(function () {
    if (++tries > 100) { clearInterval(timer); return; }
    var h = document.querySelector('#bikeWin .bkh');
    if (!h || document.getElementById('bkShareWin')) return;
    clearInterval(timer);

    var b = document.createElement('button');
    b.type = 'button';
    b.id = 'bkShareWin';
    b.textContent = 'Share bike window';
    b.style.cssText = 'background:#1b1b1b;color:#fff;border:0;border-radius:20px;padding:10px 16px;font:600 15px Barlow,system-ui,sans-serif;cursor:pointer';
    h.appendChild(b);

    b.onclick = function () {
      var base = location.origin + location.pathname.replace(/[^\/]*$/, '');
      var url = base + 'bike.html';
      var text = 'New brand motorcycles';
      if (both) text += ' and spare parts: ' + base;
      if (navigator.share) {
        navigator.share({ title: 'New brand-bike', text: text, url: url }).catch(function () {});
      } else {
        window.open('https://wa.me/?text=' + encodeURIComponent(text + ' ' + url), '_blank', 'noopener');
      }
    };
  }, 300);
})();
