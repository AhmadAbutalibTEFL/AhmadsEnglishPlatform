/* Theme switch: Light / Dark / System, same behaviour as BookMyClass.
   Choice is saved on this device as localStorage "theme" (absent = System).
   The tiny inline script in each page head applies the saved choice before
   first paint; this file owns the switch UI and later changes. */
(function () {
    "use strict";
    var KEY = "theme";
    var LABELS = { system: "System", light: "Light", dark: "Dark" };
    var PATHS = {
        system: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
        light: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
        dark: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>'
    };
    function icon(name) {
        return '<svg class="pme-theme-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + PATHS[name] + '</svg>';
    }
    function get() { try { return localStorage.getItem(KEY) || "system"; } catch (e) { return "system"; } }
    function apply() {
        var m = get(), de = document.documentElement;
        if (m === "light" || m === "dark") de.setAttribute("data-theme", m);
        else de.removeAttribute("data-theme");
    }
    function sync(root) {
        var m = get();
        var groups = root ? [root] : document.querySelectorAll("[data-theme-switch]");
        for (var i = 0; i < groups.length; i++) {
            var btns = groups[i].querySelectorAll("button[data-mode]");
            for (var j = 0; j < btns.length; j++) {
                btns[j].setAttribute("aria-pressed", String(btns[j].getAttribute("data-mode") === m));
            }
        }
        var cycScope = root && root.parentElement ? root.parentElement : document;
        var cyc = cycScope.querySelectorAll(".pme-theme-cycle");
        for (var k = 0; k < cyc.length; k++) {
            cyc[k].innerHTML = icon(m);
            cyc[k].setAttribute("data-tip", "Theme: " + LABELS[m]);
            cyc[k].setAttribute("aria-label", "Theme: " + LABELS[m] + ". Click to change.");
            cyc[k].title = "Theme: " + LABELS[m];
        }
    }
    function set(mode) { try { localStorage.setItem(KEY, mode); } catch (e) {} apply(); sync(); }
    function renderInto(el) {
        if (!el || el.dataset.themeReady) return;
        el.dataset.themeReady = "1";
        el.classList.add("pme-theme");
        el.setAttribute("role", "group");
        el.setAttribute("aria-label", "Theme");
        ["system", "light", "dark"].forEach(function (m) {
            var b = document.createElement("button");
            b.type = "button";
            b.className = "pme-theme-btn";
            b.setAttribute("data-mode", m);
            b.setAttribute("aria-label", LABELS[m] + " theme");
            b.title = LABELS[m];
            b.innerHTML = icon(m) + '<span class="pme-theme-txt">' + LABELS[m] + '</span>';
            b.addEventListener("click", function () { set(m); });
            el.appendChild(b);
        });
        if (el.parentElement && el.parentElement.classList.contains("sidebar-theme")) {
            var c = document.createElement("button");
            c.type = "button";
            c.className = "pme-theme-cycle";
            c.addEventListener("click", function () {
                var order = ["system", "light", "dark"];
                set(order[(order.indexOf(get()) + 1) % order.length]);
            });
            el.parentElement.appendChild(c);
        }
        sync(el);
    }
    window.PMETheme = { get: get, set: set, apply: apply, renderInto: renderInto };
    apply();
    function boot() {
        var els = document.querySelectorAll("[data-theme-switch]");
        for (var i = 0; i < els.length; i++) renderInto(els[i]);
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
    else boot();
})();
