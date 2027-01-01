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

  /* ---------- the full book, read by ranges ---------- */
  var remoteDocs = {};   // path -> pdf document backed by byte ranges

  async function remotePdf(path) {
    if (remoteDocs[path]) return remoteDocs[path];
    var parts = path.split("/").filter(Boolean);
    var node = resolve(parts);
    if (!node) throw new Error("book not found");
    var lib = await loadPdfjs();
    var transport = new lib.PDFDataRangeTransport(node.size, null);
    var chunks = [];              // small read-ahead cache: {start, end, data}
    function covered(begin, end) {
      for (var i = 0; i < chunks.length; i++) {
        var c = chunks[i];
        if (c.start <= begin && c.end >= end) return c;
      }
      return null;
    }
    transport.requestDataRange = function (begin, end) {
      var hit = covered(begin, end);
      if (hit) {
        setTimeout(function () {
          transport.onDataRange(begin, hit.data.subarray(begin - hit.start, end - hit.start));
        }, 0);
        return;
      }
      var ahead = 2 * 1024 * 1024;      // fetch more than asked: pdf.js asks again and again
      var wantEnd = Math.min(node.size, Math.max(end, begin + ahead));
      readRange(node, begin, wantEnd).then(function (buf) {
        chunks.push({ start: begin, end: begin + buf.length, data: buf });
        if (chunks.length > 8) chunks.shift();
        transport.onDataRange(begin, buf);
      }).catch(function () {
        if (transport.onDataProgressiveDone) transport.onDataProgressiveDone();
      });
    };
    var doc = await lib.getDocument({ range: transport, length: node.size, disableAutoFetch: true }).promise;
    remoteDocs[path] = doc;
    return doc;
  }

  async function renderRemotePage(path, pageNo, canvas, cssWidth) {
    var doc = await remotePdf(path);
    return renderPage(doc, pageNo, canvas, cssWidth);
  }

  async function remotePageCount(path) {
    var doc = await remotePdf(path);
    return doc.numPages;
  }

  /* ---------- zip entries: the full CDs live in zip files ---------- */
  var zipCache = {};        // path -> {entries: {name: entry}, size}

  function u16(b, o) { return b[o] | (b[o + 1] << 8); }
  function u32(b, o) { return (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0; }

  /* Read the zip's central directory by fetching only its tail. */
  async function openZip(node, key) {
    if (zipCache[key]) return zipCache[key];
    var tailLen = 262144;
    var start = Math.max(0, node.size - tailLen);
    var aligned = start - (start % 16);
    var buf = await readRange(node, aligned, node.size);
    var view = new Uint8Array(buf);
    var eocd = -1;
    for (var i = view.length - 22; i >= 0; i--) {
      if (u32(view, i) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error("zip directory not found");
    var cdSize = u32(view, eocd + 12);
    var cdOffset = u32(view, eocd + 16);
    var cdStart = cdOffset - aligned;
    var entries = {};
    var p = cdStart;
    var end = cdStart + cdSize;
    while (p + 46 <= end && u32(view, p) === 0x02014b50) {
      var nameLen = u16(view, p + 28), extraLen = u16(view, p + 30), commentLen = u16(view, p + 32);
      var name = new TextDecoder().decode(view.subarray(p + 46, p + 46 + nameLen));
      entries[name] = {
        name: name,
        method: u16(view, p + 10),
        compSize: u32(view, p + 20),
        localOffset: u32(view, p + 42)
      };
      p += 46 + nameLen + extraLen + commentLen;
    }
    zipCache[key] = { entries: entries, size: node.size };
    return zipCache[key];
  }

  /* Fetch a byte range from a Mega file, 16-byte aligned as Mega requires. */
  function readRange(node, start, end) {
    return new Promise(function (resolve, reject) {
      var aligned = start - (start % 16);
      var skip = start - aligned;
      var want = (end - start) + skip;
      var chunks = [];
      var got = 0;
      var stream;
      try {
        stream = node.download({ start: aligned, maxChunkSize: 4 * 1024 * 1024, initialChunkSize: 4 * 1024 * 1024 });
      } catch (e) { reject(e); return; }
      stream.on("data", function (d) {
        chunks.push(new Uint8Array(d));
        got += d.length;
        if (got >= want) { try { stream.destroy(); } catch (e) {} resolve(concat(chunks, want, skip)); }
      });
      stream.on("end", function () { resolve(concat(chunks, want, skip)); });
      stream.on("error", reject);
    });
  }

  function concat(chunks, want, skip) {
    var total = 0;
    for (var i = 0; i < chunks.length; i++) total += chunks[i].length;
    var out = new Uint8Array(total);
    var off = 0;
    for (var j = 0; j < chunks.length; j++) { out.set(chunks[j], off); off += chunks[j].length; }
    return out.slice(skip, skip + (want - skip));
  }

  /* Bytes of one entry, fetching only that entry. */
  async function zipEntryBytes(zipNode, zipKey, entry) {
    // one request: local header + the entry itself
    var blob = await readRange(zipNode, entry.localOffset, entry.localOffset + 30 + 512 + entry.compSize);
    var nameLen = u16(blob, 26), extraLen = u16(blob, 28);
    var dataStart = 30 + nameLen + extraLen;
    var raw = blob.slice(dataStart, dataStart + entry.compSize);
    if (entry.method === 0) return raw;          // stored
    throw new Error("compressed entry not supported");
  }

  async function zipAudioUrl(zipNode, zipKey, entry, cacheKey) {
    if (audioCache[cacheKey]) return audioCache[cacheKey];
    var data = await zipEntryBytes(zipNode, zipKey, entry);
    var url = URL.createObjectURL(new Blob([data], { type: "audio/mpeg" }));
    audioCache[cacheKey] = url;
    return url;
  }

  /* Find a track inside an open zip: e.g. "_6.04.mp3" plus "SB"/"WB". */
  async function findInZip(zipNode, zipKey, trackNo, wantWb) {
    var z = await openZip(zipNode, zipKey);
    var parts = String(trackNo).split(".");
    var padded = parts[0] + "." + ("0" + parts[1]).slice(-2);
    var loose = parts[0] + "." + parts[1];
    var names = Object.keys(z.entries);
    for (var i = 0; i < names.length; i++) {
      var n = names[i];
      if (!/\.mp3$/i.test(n)) continue;
      var isWb = /WB/i.test(n);
      if (!!wantWb !== isWb) continue;
      if (n.indexOf("_" + padded + ".mp3") > -1 || n.indexOf("_" + loose + ".mp3") > -1) {
        return { entry: z.entries[n], name: n };
      }
    }
    return null;
  }

  /* Every track number a zip holds, so the app can tell what really exists. */
  async function zipTrackSet(zipNode, zipKey, wantWb) {
    var z = await openZip(zipNode, zipKey);
    var set = {};
    Object.keys(z.entries).forEach(function (n) {
      if (!/\.mp3$/i.test(n)) return;
      if (!!wantWb !== /WB/i.test(n)) return;
      var m = /_(\d+)\.(\d+)\.mp3$/i.exec(n);
      if (m) set[m[1] + "." + parseInt(m[2], 10)] = 1;
    });
    return set;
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
    subsetPdf: subsetPdf, pageCount: pageCount,
    openZip: openZip, findInZip: findInZip, zipAudioUrl: zipAudioUrl, zipTrackSet: zipTrackSet,
    remotePdf: remotePdf, renderRemotePage: renderRemotePage, remotePageCount: remotePageCount
  };
})();
