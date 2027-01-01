/* =========================================================
 GENERAL ENGLISH: the page reader
 One canvas page with fit width / fit page, pinch and double tap
 zoom, tap zones and swipe, keyboard arrows, a bar of icons that
 hides when you tap the page, a jump to any page, and three
 marking tools (highlight, pen, sticky note) drawn on an overlay
 that scales with the page.

 The caller owns the pixels and the storage:
   render(index0, cssWidth, canvas) -> Promise   draws one page
   notes.get(index0, layer) / notes.set(index0, layer, marks)
 ========================================================= */
window.GEReader = (function () {
  "use strict";

  var MIN_ZOOM = 1, MAX_ZOOM = 4, DPR_MAX = 2;

  var ICON = {
    prev: '<path d="M12.5 5 7 10l5.5 5"/>',
    next: '<path d="M7.5 5 13 10l-5.5 5"/>',
    contents: '<path d="M4 5.5h12M4 10h12M4 14.5h8"/>',
    minus: '<path d="M4.5 10h11"/>',
    plus: '<path d="M10 4.5v11M4.5 10h11"/>',
    fit: '<path d="M4 8V4h4M16 8V4h-4M4 12v4h4M16 12v4h-4"/>',
    mark: '<path d="M12.8 3.4 16.6 7.2 8.4 15.4 4 16l.6-4.4z"/>',
    close: '<path d="M5 5l10 10M15 5 5 15"/>',
    play: '<path d="M6.5 4.5 15 10l-8.5 5.5z"/>',
    book: '<path d="M10 5.2C8.4 4.2 6.2 3.9 3.8 4v11.2c2.4-.1 4.6.2 6.2 1.2 1.6-1 3.8-1.3 6.2-1.2V4c-2.4-.1-4.6.2-6.2 1.2zM10 5.2v11.2"/>',
    layer: '<path d="M10 3.5 3.5 7 10 10.5 16.5 7zM3.5 12 10 15.5 16.5 12"/>',
    undo: '<path d="M7 6.5 4 9.5l3 3M4 9.5h7.2a4.3 4.3 0 0 1 0 8.6H8"/>',
    clear: '<path d="M5 6h10M8 6V4.5h4V6M6.5 6l.6 9.5h5.8L13.5 6"/>',
    hl: '<path d="M4 15.5h5M6 12.2l4.6-4.6 2.8 2.8L8.8 15M11.4 6.4l1.5-1.5a1.2 1.2 0 0 1 1.7 0l1.5 1.5a1.2 1.2 0 0 1 0 1.7l-1.5 1.5"/>',
    pen: '<path d="M12.8 3.4 16.6 7.2 8.4 15.4 4 16l.6-4.4zM11.2 5l3.8 3.8"/>',
    note: '<path d="M5 4.5h7L15.5 8v7.5H5zM12 4.5V8h3.5"/>'
  };

  function svg(name, size) {
    return '<svg viewBox="0 0 20 20" width="' + (size || 20) + '" height="' + (size || 20) +
      '" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (ICON[name] || '') + '</svg>';
  }

  function mk(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

  function mount(host, opts) {
    opts = opts || {};
    var pageCount = Math.max(1, opts.pageCount || 1);
    var index = clamp(opts.index || 1, 1, pageCount);
    var fit = opts.fit === "page" || opts.fit === "width" ? opts.fit
      : (host.clientWidth > host.clientHeight ? "page" : "width");
    var zoom = clamp(opts.zoom || 1, MIN_ZOOM, MAX_ZOOM);
    var layer = opts.layer || "mine";
    var layers = opts.layers || ["mine"];
    var tool = null;
    var marks = [];
    var ar = 1.414;   // page height / width
    var pan = { x: 0, y: 0 };
    var canPanX = false, canPanY = false;
    var baseW = 0;
    var hidden = false;
    var hideTimer = null;
    var renderSeq = 0;
    var rendering = false;
    var pending = null;
    var destroyed = false;

    var root = mk("div", "gr" + (opts.present ? " gr-present" : ""));
    var stage = mk("div", "gr-stage");
    var view = mk("div", "gr-view");
    var canvas = mk("canvas", "gr-canvas");
    canvas.setAttribute("role", "img");
    var overlay = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    overlay.setAttribute("class", "gr-marks");
    overlay.setAttribute("preserveAspectRatio", "none");
    var pins = mk("div", "gr-pins");
    view.appendChild(canvas); view.appendChild(overlay); view.appendChild(pins);
    stage.appendChild(view);

    var load = mk("div", "gr-load");
    load.appendChild(mk("div", "gr-line"));
    var loadTxt = mk("p", "gr-loadtxt", opts.loadingText || "Opening the page…");
    load.appendChild(loadTxt);
    stage.appendChild(load);

    var errBox = mk("div", "gr-err");
    stage.appendChild(errBox);

    var bar = mk("div", "gr-bar");
    var jump = mk("div", "gr-jump");
    var palette = mk("div", "gr-palette");
    var pop = mk("div", "gr-pop");
    stage.appendChild(bar); stage.appendChild(palette); stage.appendChild(jump); stage.appendChild(pop);
    root.appendChild(stage);
    host.innerHTML = "";
    host.appendChild(root);

    /* ---------- the bar ---------- */
    function btn(name, label, cls) {
      var b = mk("button", "gr-b" + (cls ? " " + cls : ""), svg(name));
      b.type = "button";
      b.setAttribute("data-k", name);
      b.setAttribute("aria-label", label);
      b.title = label;
      return b;
    }
    var bContents = btn("contents", "Contents");
    var bPrev = btn("prev", "Previous page");
    var bPage = mk("button", "gr-b gr-page");
    bPage.type = "button";
    bPage.setAttribute("aria-label", "Page number, jump to a page");
    var bNext = btn("next", "Next page");
    var bZoomOut = btn("minus", "Smaller");
    var bZoomIn = btn("plus", "Bigger");
    var bFit = btn("fit", "Fit the page to the screen");
    var bMark = btn("hl", "Mark the page");
    var bPresent = btn("play", "Present");
    var bClose = btn("close", "Close");

    if (opts.onContents) bar.appendChild(bContents);
    bar.appendChild(bPrev); bar.appendChild(bPage); bar.appendChild(bNext);
    if (!opts.present) {
      bar.appendChild(bZoomOut); bar.appendChild(bZoomIn); bar.appendChild(bFit);
      bar.appendChild(bMark);
      if (opts.onPresent) bar.appendChild(bPresent);
    }
    if (opts.present && opts.onClose) bar.appendChild(bClose);

    bPrev.onclick = function (e) { e.stopPropagation(); go(-1); };
    bNext.onclick = function (e) { e.stopPropagation(); go(1); };
    bZoomOut.onclick = function (e) { e.stopPropagation(); setZoom(zoom / 1.4); };
    bZoomIn.onclick = function (e) { e.stopPropagation(); setZoom(zoom * 1.4); };
    bFit.onclick = function (e) { e.stopPropagation(); toggleFit(); };
    bContents.onclick = function (e) { e.stopPropagation(); showChrome(); opts.onContents(); };
    bPresent.onclick = function (e) { e.stopPropagation(); opts.onPresent(); };
    bClose.onclick = function (e) { e.stopPropagation(); opts.onClose(); };
    bMark.onclick = function (e) { e.stopPropagation(); togglePalette(); };
    bPage.onclick = function (e) { e.stopPropagation(); openJump(); };

    /* ---------- marking palette ---------- */
    function paletteBtn(name, label) {
      var b = mk("button", "gr-b gr-tool", svg(name));
      b.type = "button"; b.setAttribute("aria-label", label); b.title = label;
      return b;
    }
    var tHl = paletteBtn("hl", "Highlight");
    var tPen = paletteBtn("pen", "Pen");
    var tNote = paletteBtn("note", "Sticky note");
    var tUndo = paletteBtn("undo", "Undo the last mark");
    var tClear = paletteBtn("clear", "Clear this page");
    var tLayer = mk("button", "gr-b gr-layer", svg("layer") + '<span></span>');
    tLayer.type = "button";
    [tHl, tPen, tNote, tUndo, tClear, tLayer].forEach(function (b) { palette.appendChild(b); });

    function setTool(t) {
      tool = tool === t ? null : t;
      [tHl, tPen, tNote].forEach(function (b, i) {
        b.classList.toggle("is-on", [ "hl", "pen", "note" ][i] === tool);
      });
      root.classList.toggle("is-marking", !!tool);
      overlay.style.pointerEvents = tool ? "auto" : "none";
      hideChrome();
    }
    tHl.onclick = function (e) { e.stopPropagation(); setTool("hl"); };
    tPen.onclick = function (e) { e.stopPropagation(); setTool("pen"); };
    tNote.onclick = function (e) { e.stopPropagation(); setTool("note"); };
    tUndo.onclick = function (e) { e.stopPropagation(); undo(); };
    tClear.onclick = function (e) {
      e.stopPropagation();
      if (tClear.dataset.armed === "1") {
        tClear.dataset.armed = "0"; tClear.classList.remove("is-armed");
        marks = []; save(); drawMarks(); return;
      }
      tClear.dataset.armed = "1"; tClear.classList.add("is-armed");
      tClear.title = "Tap again to clear this page";
      setTimeout(function () { tClear.dataset.armed = "0"; tClear.classList.remove("is-armed"); }, 3000);
    };
    tLayer.onclick = function (e) { e.stopPropagation(); cycleLayer(); };

    function togglePalette() {
      var on = palette.classList.toggle("is-open");
      bMark.classList.toggle("is-on", on);
      if (!on) setTool(null);
      showChrome();
    }

    function cycleLayer() {
      var i = layers.indexOf(layer);
      layer = layers[(i + 1) % layers.length];
      loadMarks();
      drawMarks();
      paintLayerLabel();
      if (opts.onLayer) opts.onLayer(layer);
    }
    function paintLayerLabel() {
      tLayer.querySelector("span").textContent = layer === "teacher" ? "Lesson" : "Mine";
      tLayer.title = layer === "teacher"
        ? "Showing the lesson layer: marks you can clear after class"
        : "Showing your own marks";
    }

    /* ---------- page state ---------- */
    function loadMarks() {
      try { marks = (opts.notes && opts.notes.get(index - 1, layer)) || []; }
      catch (e) { marks = []; }
      if (!Array.isArray(marks)) marks = [];
    }
    function save() {
      try { if (opts.notes) opts.notes.set(index - 1, layer, marks); } catch (e) {}
    }
    function undo() {
      if (!marks.length) return;
      marks.pop(); save(); drawMarks();
    }

    function label() {
      var s = opts.pageLabel ? opts.pageLabel(index - 1) : "";
      return s;
    }
    function paintCounter() {
      var l = label();
      bPage.innerHTML = (l ? '<b>' + l + '</b>' : '') + '<span>' + index + " of " + pageCount + '</span>';
      bPage.classList.toggle("is-multi", !!l);
      bPage.setAttribute("aria-label", "Page " + index + " of " + pageCount + (l ? ", " + l : "") + ". Jump to a page");
      bPrev.disabled = index <= 1;
      bNext.disabled = index >= pageCount;
      canvas.setAttribute("aria-label", (l || "Page " + index) + " of " + pageCount);
    }

    function go(delta) {
      var n = clamp(index + delta, 1, pageCount);
      if (n === index) return;
      setPage(n);
    }

    function setPage(n) {
      index = clamp(n, 1, pageCount);
      pan = { x: 0, y: 0 };
      loadMarks();
      paintCounter();
      drawMarks();
      paint();
      if (opts.onChange) opts.onChange({ index: index, zoom: zoom, fit: fit, layer: layer });
    }

    /* ---------- fit and zoom ---------- */
    function stageSize() {
      return { w: stage.clientWidth || 1, h: stage.clientHeight || 1 };
    }
    function computeBase() {
      var s = stageSize();
      baseW = fit === "page" ? Math.min(s.w, s.h / ar) : s.w;
      if (fit === "page" && baseW > s.w) baseW = s.w;
      return baseW;
    }
    function layout() {
      var s = stageSize();
      computeBase();
      view.style.width = baseW + "px";
      view.style.height = (baseW * ar) + "px";
      var dispW = baseW * zoom, dispH = (baseW * ar) * zoom;
      if (dispW <= s.w + 1) pan.x = (s.w - dispW) / 2;
      else pan.x = clamp(pan.x, s.w - dispW, 0);
      if (dispH <= s.h + 1) pan.y = 0;
      else pan.y = clamp(pan.y, s.h - dispH, 0);
      view.style.transform = "translate(" + pan.x + "px," + pan.y + "px) scale(" + zoom + ")";
      canPanX = dispW > s.w + 1;
      canPanY = dispH > s.h + 1;
      root.classList.toggle("is-zoomed", canPanX || canPanY);
      bZoomOut.disabled = zoom <= MIN_ZOOM + 0.01;
      bZoomIn.disabled = zoom >= MAX_ZOOM - 0.01;
      bFit.classList.toggle("is-mode", fit === "page");
      drawMarks();
    }

    function setZoom(z, opts2) {
      var before = zoom;
      zoom = clamp(z, MIN_ZOOM, MAX_ZOOM);
      if (opts2 && opts2.anchor) {
        // keep the point under the fingers still
        var s = stageSize();
        var ax = opts2.anchor.x, ay = opts2.anchor.y;
        pan.x = ax - (ax - pan.x) * (zoom / before);
        pan.y = ay - (ay - pan.y) * (zoom / before);
      }
      layout();
      scheduleHiRes();
      if (opts.onChange) opts.onChange({ index: index, zoom: zoom, fit: fit, layer: layer });
    }
    function toggleFit() {
      fit = fit === "width" ? "page" : "width";
      zoom = 1; pan = { x: 0, y: 0 };
      layout();
      scheduleHiRes();
      if (opts.onChange) opts.onChange({ index: index, zoom: zoom, fit: fit, layer: layer });
    }

    var hiResTimer = null;
    function scheduleHiRes() {
      clearTimeout(hiResTimer);
      hiResTimer = setTimeout(function () { paint(); }, 220);
    }

    /* ---------- painting ---------- */
    async function paint() {
      if (destroyed) return;
      var seq = ++renderSeq;
      var firstPaint = !canvas.width;
      rendering = true;
      if (firstPaint) load.classList.remove("is-done");
      root.classList.add("is-busy");
      errBox.classList.remove("is-open");
      try {
        var cssW = Math.round(baseW * Math.min(zoom, DPR_MAX)) || 1;
        await opts.render(index - 1, cssW, canvas);
        if (seq !== renderSeq || destroyed) return;
        if (canvas.width && canvas.height) ar = canvas.height / canvas.width;
        layout();
        drawMarks();
      } catch (e) {
        if (seq !== renderSeq || destroyed) return;
        showError();
      } finally {
        if (seq === renderSeq) { rendering = false; load.classList.add("is-done"); root.classList.remove("is-busy"); }
      }
    }

    function showError() {
      errBox.innerHTML = "";
      var b = mk("b", null, "This page didn't load");
      var p = mk("p", null, "Mega didn't send the page. Check your connection and try again.");
      var again = mk("button", "gr-again", "Try again");
      again.type = "button";
      again.onclick = function () { errBox.classList.remove("is-open"); paint(); };
      errBox.appendChild(b); errBox.appendChild(p); errBox.appendChild(again);
      errBox.classList.add("is-open");
    }

    /* ---------- marks ---------- */
    function drawMarks() {
      var w = 1000, h = Math.round(1000 * ar);
      overlay.setAttribute("viewBox", "0 0 " + w + " " + h);
      var out = "";
      pins.innerHTML = "";
      var n = 0;
      marks.forEach(function (m, i) {
        if (!m || !m.t) return;
        if (m.t === "hl") {
          out += '<rect x="' + (m.x * w).toFixed(1) + '" y="' + (m.y * h).toFixed(1) +
            '" width="' + (m.w * w).toFixed(1) + '" height="' + (m.h * h).toFixed(1) +
            '" rx="4" fill="' + (m.c || "rgba(250,204,21,.42)") + '"/>';
        } else if (m.t === "pen" && m.pts && m.pts.length) {
          var d = m.pts.map(function (p, j) { return (j ? "L" : "M") + (p[0] * w).toFixed(1) + " " + (p[1] * h).toFixed(1); }).join(" ");
          out += '<path d="' + d + '" fill="none" stroke="' + (m.c || "#e11d48") + '" stroke-width="' + (m.w || 2.4) +
            '" stroke-linecap="round" stroke-linejoin="round"/>';
        } else if (m.t === "note") {
          n++;
          var pin = mk("button", "gr-pin", String(n));
          pin.type = "button";
          pin.style.left = (m.x * 100) + "%";
          pin.style.top = (m.y * 100) + "%";
          pin.setAttribute("aria-label", "Note " + n + (m.text ? ": " + m.text : " (empty)"));
          pin.onclick = (function (mark, i2) {
            return function (ev) { ev.stopPropagation(); openNote(mark, i2, pin); };
          })(m, i);
          pins.appendChild(pin);
        }
      });
      overlay.innerHTML = out;
      pins.style.display = n ? "block" : "none";
    }

    /* ---------- note editor ---------- */
    var openPop = null;
    function closeNote() {
      if (openPop) { pop.innerHTML = ""; pop.classList.remove("is-open"); openPop = null; }
    }
    function openNote(mark, i, pinEl) {
      showChrome();
      palette.classList.remove("is-open");
      bMark.classList.remove("is-on");
      pop.innerHTML = "";
      var ta = mk("textarea", "gr-ta");
      ta.value = mark.text || "";
      ta.placeholder = "Type a note for this page";
      ta.rows = 3;
      var row = mk("div", "gr-poprow");
      var saveB = mk("button", "gr-btn gr-primary", "Save");
      var delB = mk("button", "gr-btn", "Delete");
      var cancelB = mk("button", "gr-btn", "Cancel");
      saveB.type = "button"; delB.type = "button"; cancelB.type = "button";
      row.appendChild(saveB); row.appendChild(delB); row.appendChild(cancelB);
      pop.appendChild(ta); pop.appendChild(row);
      pop.classList.add("is-open");
      openPop = mark;
      setTimeout(function () { ta.focus(); }, 30);
      saveB.onclick = function () {
        mark.text = ta.value.trim();
        if (!mark.text) { marks.splice(i, 1); }
        save(); drawMarks(); closeNote();
      };
      delB.onclick = function () { marks.splice(i, 1); save(); drawMarks(); closeNote(); };
      cancelB.onclick = function () { closeNote(); };
    }

    /* ---------- jump ---------- */
    function openJump() {
      showChrome();
      jump.innerHTML = "";
      var input = mk("input", "gr-num");
      input.type = "number"; input.min = "1"; input.max = String(pageCount);
      input.value = String(index);
      input.setAttribute("aria-label", "Go to page");
      var goB = mk("button", "gr-btn gr-primary", "Go");
      goB.type = "button";
      var closeB = mk("button", "gr-btn", "Close");
      closeB.type = "button";
      var row = mk("div", "gr-poprow");
      row.appendChild(goB); row.appendChild(closeB);
      jump.appendChild(mk("p", "gr-jumplabel", "Page 1 to " + pageCount));
      jump.appendChild(input); jump.appendChild(row);
      jump.classList.add("is-open");
      setTimeout(function () { input.focus(); input.select(); }, 30);
      function submit() {
        var n = parseInt(input.value, 10);
        jump.classList.remove("is-open");
        if (n >= 1 && n <= pageCount) setPage(n);
      }
      goB.onclick = submit;
      closeB.onclick = function () { jump.classList.remove("is-open"); };
      input.onkeydown = function (e) { if (e.key === "Enter") { e.preventDefault(); submit(); } };
    }

    /* ---------- chrome ---------- */
    function showChrome() {
      hidden = false;
      root.classList.remove("is-hidden");
      clearTimeout(hideTimer);
      hideTimer = setTimeout(hideChrome, 4200);
    }
    function hideChrome() {
      if (tool || jump.classList.contains("is-open") || pop.classList.contains("is-open")) return;
      hidden = true;
      root.classList.add("is-hidden");
    }
    function toggleChrome() { if (hidden) showChrome(); else { clearTimeout(hideTimer); hideChrome(); } }

    /* ---------- pointer work ---------- */
    var pointers = new Map();
    var start = null;
    var pinch = null;
    var drawing = null;

    function localPoint(ev) {
      var r = view.getBoundingClientRect();
      return {
        x: (ev.clientX - r.left) / (r.width || 1),
        y: (ev.clientY - r.top) / (r.height || 1)
      };
    }

    function onDown(ev) {
      if (ev.button != null && ev.button > 0) return;
      if (ev.target.closest && ev.target.closest(".gr-bar, .gr-palette, .gr-jump, .gr-pop, .gr-pin, .gr-err, .gr-load")) return;
      pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      if (pointers.size === 2) {
        var pts = Array.from(pointers.values());
        pinch = {
          dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1,
          zoom: zoom,
          cx: (pts[0].x + pts[1].x) / 2,
          cy: (pts[0].y + pts[1].y) / 2
        };
        drawing = null;
        return;
      }
      if (tool && tool !== "note") {
        var p = localPoint(ev);
        if (tool === "hl") drawing = { t: "hl", x0: p.x, y0: p.y, x: p.x, y: p.y };
        else drawing = { t: "pen", pts: [[p.x, p.y]] };
        stage.setPointerCapture && stage.setPointerCapture(ev.pointerId);
        return;
      }
      start = { x: ev.clientX, y: ev.clientY, t: Date.now(), panX: pan.x, panY: pan.y, moved: false };
    }

    function onMove(ev) {
      if (pointers.has(ev.pointerId)) pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      if (pinch && pointers.size >= 2) {
        var pts = Array.from(pointers.values());
        var d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1;
        var s = stage.getBoundingClientRect();
        setZoom(pinch.zoom * (d / pinch.dist), { anchor: { x: pinch.cx - s.left, y: pinch.cy - s.top } });
        return;
      }
      if (drawing) {
        var p = localPoint(ev);
        if (drawing.t === "hl") {
          drawing.x = p.x; drawing.y = p.y;
          overlay.innerHTML = '<rect x="' + (Math.min(drawing.x0, p.x) * 1000).toFixed(1) + '" y="' +
            (Math.min(drawing.y0, p.y) * (1000 * ar)).toFixed(1) + '" width="' +
            (Math.abs(p.x - drawing.x0) * 1000).toFixed(1) + '" height="' +
            (Math.abs(p.y - drawing.y0) * (1000 * ar)).toFixed(1) + '" rx="4" fill="rgba(250,204,21,.42)"/>';
        } else {
          drawing.pts.push([p.x, p.y]);
          var w = 1000, h = Math.round(1000 * ar);
          var d2 = drawing.pts.map(function (q, j) { return (j ? "L" : "M") + (q[0] * w).toFixed(1) + " " + (q[1] * h).toFixed(1); }).join(" ");
          overlay.innerHTML = '<path d="' + d2 + '" fill="none" stroke="#e11d48" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>';
        }
        return;
      }
      if (!start) return;
      var dx = ev.clientX - start.x, dy = ev.clientY - start.y;
      if (Math.abs(dx) + Math.abs(dy) > 6) start.moved = true;
      if (canPanX || canPanY) {
        pan.x = start.panX + dx;
        pan.y = start.panY + dy;
        layout();
      }
    }

    function onUp(ev) {
      pointers.delete(ev.pointerId);
      if (pointers.size < 2) pinch = null;
      if (drawing) {
        var p = localPoint(ev);
        if (drawing.t === "hl") {
          var x = Math.min(drawing.x0, p.x), y = Math.min(drawing.y0, p.y);
          var w = Math.abs(p.x - drawing.x0), h = Math.abs(p.y - drawing.y0);
          if (w > 0.012 && h > 0.006) marks.push({ t: "hl", x: x, y: y, w: w, h: h });
        } else if (drawing.pts.length > 1) {
          marks.push({ t: "pen", pts: drawing.pts, w: 2.4 });
        }
        drawing = null;
        save(); drawMarks();
        return;
      }
      if (!start) return;
      var dx = ev.clientX - start.x, dy = ev.clientY - start.y;
      var dt = Date.now() - start.t;
      var wasStart = start; start = null;

      if (!wasStart.moved && dt < 420) {
        if (tool === "note") {
          var np = localPoint(ev);
          var m = { t: "note", x: clamp(np.x, 0.02, 0.96), y: clamp(np.y, 0.02, 0.94), text: "" };
          marks.push(m);
          save(); drawMarks();
          var pinEl = pins.lastElementChild;
          openNote(m, marks.length - 1, pinEl);
          return;
        }
        tap(ev);
        return;
      }
      if (!canPanX && Math.abs(dx) > 56 && Math.abs(dy) < 48) {
        go(dx < 0 ? 1 : -1);
      }
    }

    var lastTap = 0, lastPt = null;
    function tap(ev) {
      var r = stage.getBoundingClientRect();
      var fx = (ev.clientX - r.left) / (r.width || 1);
      var now = Date.now();
      var near = lastPt && Math.hypot(ev.clientX - lastPt.x, ev.clientY - lastPt.y) < 40;
      if (near && now - lastTap < 320 && zoom <= 1.02) {
        lastTap = 0; lastPt = null;
        setZoom(2.2, { anchor: { x: ev.clientX - r.left, y: ev.clientY - r.top } });
        showChrome();
        return;
      }
      lastTap = now; lastPt = { x: ev.clientX, y: ev.clientY };
      if (zoom > 1.02) { toggleChrome(); return; }
      if (fx < 0.22) { lastTap = 0; lastPt = null; go(-1); showChrome(); return; }
      if (fx > 0.78) { lastTap = 0; lastPt = null; go(1); showChrome(); return; }
      toggleChrome();
    }

    stage.addEventListener("pointerdown", onDown);
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerup", onUp);
    stage.addEventListener("pointercancel", function (ev) { pointers.delete(ev.pointerId); pinch = null; drawing = null; start = null; });
    stage.addEventListener("pointerleave", function () { if (pinch) { pinch = null; } });

    stage.addEventListener("wheel", function (ev) {
      if (!ev.ctrlKey) return;              // a real pinch on a trackpad
      ev.preventDefault();
      var s = stage.getBoundingClientRect();
      setZoom(zoom * (ev.deltaY < 0 ? 1.08 : 0.93), { anchor: { x: ev.clientX - s.left, y: ev.clientY - s.top } });
    }, { passive: false });

    stage.addEventListener("dblclick", function (ev) {
      if (ev.target.closest && ev.target.closest(".gr-bar, .gr-palette, .gr-jump, .gr-pop")) return;
      var s = stage.getBoundingClientRect();
      setZoom(zoom > 1.02 ? 1 : 2.2, { anchor: { x: ev.clientX - s.left, y: ev.clientY - s.top } });
    });

    function onKey(ev) {
      if (ev.target && /INPUT|TEXTAREA/.test(ev.target.tagName)) return;
      var k = ev.key;
      if (k === "ArrowRight" || k === "PageDown") { ev.preventDefault(); go(1); showChrome(); }
      else if (k === "ArrowLeft" || k === "PageUp") { ev.preventDefault(); go(-1); showChrome(); }
      else if (k === "Home") { ev.preventDefault(); setPage(1); }
      else if (k === "End") { ev.preventDefault(); setPage(pageCount); }
      else if (k === "+" || k === "=") { ev.preventDefault(); setZoom(zoom * 1.25); }
      else if (k === "-") { ev.preventDefault(); setZoom(zoom / 1.25); }
      else if (k === "0") { ev.preventDefault(); fit = fit === "width" ? "page" : "width"; zoom = 1; layout(); scheduleHiRes(); }
      else if (k === "Escape") { if (tool) setTool(null); else if (opts.onClose && opts.present) opts.onClose(); }
      else if (k === "h") { setTool("hl"); }
      else if (k === "p") { setTool("pen"); }
      else if (k === "n") { setTool("note"); }
    }
    document.addEventListener("keydown", onKey);

    var resizeTimer = null, lastW = 0, lastH = 0;
    var onResize = function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        var s = stageSize();
        if (Math.abs(s.w - lastW) < 1 && Math.abs(s.h - lastH) < 1) return;
        lastW = s.w; lastH = s.h;
        layout();
        paint();
      }, 120);
    };
    window.addEventListener("resize", onResize);
    var ro = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(function () { onResize(); });
      ro.observe(stage);
    }

    /* ---------- start ---------- */
    loadMarks();
    paintLayerLabel();
    paintCounter();
    lastW = stage.clientWidth; lastH = stage.clientHeight;
    layout();
    paint();
    showChrome();

    return {
      setPage: function (n) { setPage(n); },
      getIndex: function () { return index; },
      setLayer: function (l) { if (layers.indexOf(l) >= 0 && l !== layer) { layer = l; loadMarks(); drawMarks(); paintLayerLabel(); } },
      getLayer: function () { return layer; },
      getZoom: function () { return zoom; },
      getFit: function () { return fit; },
      relayout: function () { layout(); paint(); },
      destroy: function () {
        destroyed = true;
        document.removeEventListener("keydown", onKey);
        window.removeEventListener("resize", onResize);
        if (ro) { try { ro.disconnect(); } catch (e) {} }
        clearTimeout(hideTimer); clearTimeout(hiResTimer); clearTimeout(resizeTimer);
        if (root.parentNode) root.parentNode.removeChild(root);
      }
    };
  }

  return { mount: mount };
})();
