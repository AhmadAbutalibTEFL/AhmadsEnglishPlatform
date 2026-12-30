/* =========================================================
   GENERAL ENGLISH: Mega reader
   Opens Ahmed's own course folder in the browser and reads the
   student's book PDFs and the class audio straight from Mega.
   Nothing is copied to the site or to any server: the folder link
   (kept in the admin-only bucket) is decrypted in the admin's own
   browser, and every file is fetched on demand.
   ========================================================= */
window.GEMega = (function () {
  "use strict";

  var root = null;              // Mega folder node
  var link = null;
  var loading = null;           // in-flight connect promise
  var pdfjs = null;             // pdf.js module
  var nodeCache = {};           // path -> node
  var pdfCache = {};            // path -> pdf document
  var audioCache = {};          // path -> object URL
  var bytesCache = {};          // path -> Uint8Array (small files)
  var BASE = (function () {
    var sc = document.currentScript;
    if (sc && sc.src) return sc.src.replace(/[^/]*$/, "");
    return "ge/";
  })();

  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement("script");
      s.src = src;
      s.onload = res;
      s.onerror = function () { rej(new Error("could not load " + src)); };
      document.head.appendChild(s);
    });
  }

  async function loadPdfjs() {
    if (pdfjs) return pdfjs;
    pdfjs = await import(BASE + "vendor/pdf.min.mjs");
    pdfjs.GlobalWorkerOptions.workerSrc = BASE + "vendor/pdf.worker.min.mjs";
    return pdfjs;
  }

  async function connect(folderLink) {
    if (root && link === folderLink) return root;
    if (loading) return loading;
    link = folderLink;
    loading = (async function () {
      if (!window.mega) await loadScript(BASE + "vendor/megajs.js");
      var File = window.mega.File;
      var f = File.fromURL(folderLink);
      await f.loadAttributes();
      root = f;
      return root;
    })();
    try { return await loading; } finally { loading = null; }
  }

  function childByName(node, name) {
    var kids = node.children || [];
    var i;
    for (i = 0; i < kids.length; i++) if (kids[i].name === name) return kids[i];
    // Mega folder names sometimes carry trailing spaces
    var want = String(name).trim();
    for (i = 0; i < kids.length; i++) if (String(kids[i].name).trim() === want) return kids[i];
    return null;
  }

  /* parts: array of folder names, e.g. ["A1- Levels 1,2&3","1","Sessions","Session 1-2- U.1"] */
  function resolve(parts) {
    var key = parts.join("/");
    if (nodeCache[key]) return nodeCache[key];
    var n = root;
    for (var i = 0; i < parts.length; i++) {
      n = childByName(n, parts[i]);
      if (!n) return null;
    }
    nodeCache[key] = n;
    return n;
  }

  function list(dirNode) {
    return (dirNode.children || []).slice();
  }

  function findFile(dirNode, name) {
    return childByName(dirNode, name);
  }

  function findPdf(dirNode, base) {
    var kids = (dirNode.children || []).filter(function (c) { return !c.directory; });
    for (var i = 0; i < kids.length; i++) if (kids[i].name.toLowerCase() === base.toLowerCase()) return kids[i];
    for (var j = 0; j < kids.length; j++) if (/\.pdf$/i.test(kids[j].name) && new RegExp(base, "i").test(kids[j].name)) return kids[j];
    return null;
  }

  async function bytes(node, key) {
    if (key && bytesCache[key]) return bytesCache[key];
    var buf = await node.downloadBuffer();
    var u8 = new Uint8Array(buf);
    if (key) bytesCache[key] = u8;
    return u8;
  }

  async function pdfDoc(node, key) {
    if (pdfCache[key]) return pdfCache[key];
    var lib = await loadPdfjs();
    var data = await bytes(node, key + ":raw");
    var doc = await lib.getDocument({ data: data.slice() }).promise;
    pdfCache[key] = doc;
    return doc;
  }

  async function renderPage(doc, pageNo, canvas, cssWidth) {
    var page = await doc.getPage(pageNo);
    var vp1 = page.getViewport({ scale: 1 });
    var dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    var scale = (cssWidth / vp1.width) * dpr;
    var vp = page.getViewport({ scale: scale });
    canvas.width = Math.round(vp.width);
    canvas.height = Math.round(vp.height);
    await page.render({ canvasContext: canvas.getContext("2d"), viewport: vp }).promise;
    return { width: canvas.width, height: canvas.height };
  }

  /* Build a small PDF out of chosen pages of a PDF stored in the folder. */
  async function subsetPdf(node, key, pages, filename) {
    var src = await bytes(node, key + ":raw");
    var lib = await import(BASE + "vendor/pdf-lib.mjs");
    var srcDoc = await lib.PDFDocument.load(src.slice());
    var out = await lib.PDFDocument.create();
    var wanted = pages.filter(function (p) { return p >= 1 && p <= srcDoc.getPageCount(); });
    var copied = await out.copyPages(srcDoc, wanted.map(function (p) { return p - 1; }));
    copied.forEach(function (pg) { out.addPage(pg); });
    var outBytes = await out.save();
    var url = URL.createObjectURL(new Blob([outBytes], { type: "application/pdf" }));
    var a = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
    return wanted.length;
  }

  async function pageCount(node, key) {
    var doc = await pdfDoc(node, key);
    return doc.numPages;
  }

  async function audioUrl(node, key) {
    if (audioCache[key]) return audioCache[key];
    var data = await bytes(node, key + ":raw");
    var url = URL.createObjectURL(new Blob([data], { type: "audio/mpeg" }));
    audioCache[key] = url;
    return url;
  }

  async function downloadBlob(node, filename) {
    var data = await bytes(node, "dl:" + filename);
    var url = URL.createObjectURL(new Blob([data], { type: "application/pdf" }));
    var a = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
  }

  return {
    connect: connect, resolve: resolve, list: list, findFile: findFile, findPdf: findPdf,
    pdfDoc: pdfDoc, renderPage: renderPage, audioUrl: audioUrl, downloadBlob: downloadBlob,
    subsetPdf: subsetPdf, pageCount: pageCount
  };
})();
