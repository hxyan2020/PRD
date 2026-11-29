(function () {
  var ENDPOINT = "https://viewership.168.144.109.12.nip.io/collect";
  var RULES = [
    ["/PRD/venture-scan", "venture-scan", "Venture Scan"],
    ["/PRD/crmp-admin", "cmrp", "CMRP"],
    ["/PRD/crmp-plus", "cmrp", "CMRP"],
    ["/PRD/desk", "vantage", "Vantage"],
    ["/PRD/brand-atlas", "seen", "Seen"],
    ["/PRD/ludus-atlas", "ludus-atlas", "Ludus Atlas"],
    ["/PRD/mille", "mille", "Mille"],
    ["/PRD/fate-atlas", "fate-atlas", "Fate Atlas"],
    ["/PRD/risk-handbook", "risk-handbook", "Binance Risk Handbook"],
    ["/PRD/gap-plan", "gap-plan", "6-Month Gap Plan"],
    ["/PRD/ownlab", "ownlab", "OwnLab"],
    ["/PRD/trading-risk-ninja", "trading-risk-ninja", "Trading Risk Ninja"],
    ["/PRD/risk-champion-site", "risk-champion", "Risk Champion"],
    ["/PRD/risk-discovery", "risk-discovery", "Risk Discovery"],
    ["/PRD", "v-exchange", "V Exchange Admin"]
  ];

  function ruleFor(path) {
    for (var i = 0; i < RULES.length; i++) {
      var prefix = RULES[i][0];
      if (path === prefix || path.indexOf(prefix + "/") === 0 || path.indexOf(prefix + ".") === 0) {
        return RULES[i];
      }
    }
    return null;
  }

  var lastKey = "";
  var lastAt = 0;

  function post(body) {
    var payload = JSON.stringify(body);
    try {
      if (navigator.sendBeacon) {
        navigator.sendBeacon(ENDPOINT, new Blob([payload], { type: "text/plain" }));
        return;
      }
    } catch (e) {}
    try {
      fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: payload,
        keepalive: true,
        mode: "cors"
      }).catch(function () {});
    } catch (e2) {}
  }

  function pageview(path) {
    var rule = ruleFor(path || location.pathname || "/");
    if (!rule) return;
    var key = rule[1] + "|" + path;
    var now = Date.now();
    if (key === lastKey && now - lastAt < 800) return;
    lastKey = key;
    lastAt = now;
    post({
      slug: rule[1],
      name: rule[2],
      path: path || "/",
      host: location.host || "",
      referer: document.referrer || "",
      event: "pageview"
    });
  }

  function fieldValue(form, selectors) {
    for (var i = 0; i < selectors.length; i++) {
      var el = form.querySelector(selectors[i]);
      if (el && el.value && String(el.value).trim()) return String(el.value).trim();
    }
    return "";
  }

  document.addEventListener("submit", function (ev) {
    var form = ev.target;
    if (!form || !form.querySelector) return;
    var path = (location.pathname || "").toLowerCase();
    if (path.indexOf("register") < 0 && path.indexOf("signup") < 0) return;
    var rule = ruleFor(location.pathname || "/");
    if (!rule) return;
    var email = fieldValue(form, ["input[type=email]", "input[name=email]", "input[name=user_email]"]);
    var username = fieldValue(form, ["input[name=username]", "input[name=name]", "input[name=display_name]"]);
    if (!email && !username) return;
    post({
      slug: rule[1],
      name: rule[2],
      path: location.pathname || "/signup",
      host: location.host || "",
      referer: document.referrer || "",
      event: "signup",
      email: email,
      username: username
    });
  }, true);

  function boot() {
    pageview(location.pathname || "/");
  }

  var push = history.pushState;
  if (typeof push === "function") {
    history.pushState = function () {
      var result = push.apply(this, arguments);
      setTimeout(boot, 0);
      return result;
    };
  }
  window.addEventListener("popstate", function () { setTimeout(boot, 0); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
