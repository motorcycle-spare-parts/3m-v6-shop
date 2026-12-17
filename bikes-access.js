(function () {
  var KEYS = [
    ["bike_parts_access", "People from the bike link may see the spare parts shop"],
    ["bike_agents_share_parts", "Bike agents may share the spare parts shop"],
    ["parts_agents_share_bike", "Spare parts agents may share the bike window"]
  ];
  var card = document.getElementById("adminCard");
  if (!card) return;

  var box = document.createElement("div");
  box.innerHTML = '<h2 style="margin-top:14px;font-size:20px">Spare parts access</h2>' +
    KEYS.map(function (k, i) {
      return '<label class="ck"><input type="checkbox" id="acc' + i + '"> ' + k[1] + '</label>';
    }).join("") +
    '<p class="msg" id="accmsg"></p>';
  card.appendChild(box);

  var msg = document.getElementById("accmsg");

  try {
    var names = KEYS.map(function (k) { return k[0]; }).join(",");
    fetch(URL_ + "/rest/v1/settings?select=key,value&key=in.(" + names + ")", { headers: { apikey: KEY } })
      .then(function (r) { return r.json(); })
      .then(function (a) {
        var s = {};
        a.forEach(function (x) { s[x.key] = x.value; });
        KEYS.forEach(function (k, i) {
          document.getElementById("acc" + i).checked = s[k[0]] === "true";
        });
      }).catch(function () {});
  } catch (e) {}

  KEYS.forEach(function (k, i) {
    var el = document.getElementById("acc" + i);
    el.onchange = async function () {
      var d = await setting(k[0], el.checked ? "true" : "false");
      if (!d.ok) {
        el.checked = !el.checked;
        if (isOut(d)) return expired();
        msg.className = "msg err";
        msg.textContent = d.error || "Could not save.";
        return;
      }
      msg.className = "msg ok";
      msg.textContent = "Saved.";
    };
  });

  setInterval(function () {
    var dash = document.getElementById("dash");
    if (dash && D && !D.admin) dash.classList.add("hide");
  }, 400);
})();
