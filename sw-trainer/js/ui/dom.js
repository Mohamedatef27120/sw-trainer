/* UI helpers: escaping, markdown, modal, toast, download, file reading, charts. */
(function (root) {
  'use strict';
  var BI = root.BI = root.BI || {};
  var esc = BI.util.esc;
  var AR = /[؀-ۿ]/;

  function dirOf(s) { s = String(s || ''); var ar = (s.match(/[؀-ۿ]/g) || []).length, la = (s.match(/[A-Za-z]/g) || []).length; return ar > la * 0.3 ? 'rtl' : 'ltr'; }

  /** The dir of one block of text. dir="auto" looks at the first letter only, so an Arabic sentence that begins with an English term
      («Decision table فيه 3 شروط…») would run left to right with its parts out of order. */
  function blockDir(s) { s = String(s || ''); var ar = (s.match(/[ء-ي]/g) || []).length, la = (s.match(/[A-Za-z]/g) || []).length; return ar > la * 0.3 ? 'rtl' : 'auto'; }
  function blockTag(tag, s) { return '<' + tag + ' dir="' + blockDir(s) + '">'; }

  /** Minimal safe markdown: escapes first, then formats. */
  function md(src) {
    if (!src) return '';
    var lines = String(src).replace(/\r\n/g, '\n').split('\n');
    var out = [], i = 0;
    function inline(s) {
      s = esc(s);
      s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
      s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
      s = s.replace(/(^|[\s(])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
      s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
      s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<span class="badge" title="$2">$1</span>');
      return s;
    }
    while (i < lines.length) {
      var l = lines[i];
      if (/^```/.test(l)) {
        var buf = []; i++;
        while (i < lines.length && !/^```/.test(lines[i])) { buf.push(lines[i]); i++; }
        i++; out.push('<pre><code>' + esc(buf.join('\n')) + '</code></pre>'); continue;
      }
      var hm = /^(#{1,6})\s+(.*)$/.exec(l);
      if (hm) { var lv = Math.min(hm[1].length + 1, 4); out.push(blockTag('h' + lv, hm[2]) + inline(hm[2]) + '</h' + lv + '>'); i++; continue; }
      if (/^\s*\|.*\|\s*$/.test(l) && i + 1 < lines.length && /^\s*\|?[\s:|-]+\|?\s*$/.test(lines[i + 1])) {
        var head = l.trim().replace(/^\||\|$/g, '').split('|');
        var rows = []; i += 2;
        while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) { rows.push(lines[i].trim().replace(/^\||\|$/g, '').split('|')); i++; }
        out.push('<table><thead><tr>' + head.map(function (c) { return blockTag('th', c) + inline(c.trim()) + '</th>'; }).join('') + '</tr></thead><tbody>' +
          rows.map(function (r) { return '<tr>' + r.map(function (c) { return blockTag('td', c) + inline(c.trim()) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>');
        continue;
      }
      if (/^\s*>\s?/.test(l)) {
        var q = []; while (i < lines.length && /^\s*>\s?/.test(lines[i])) { q.push(lines[i].replace(/^\s*>\s?/, '')); i++; }
        out.push(blockTag('blockquote', q.join(' ')) + md(q.join('\n')) + '</blockquote>'); continue;
      }
      if (/^\s*([-*]|\d+[.)])\s+/.test(l)) {
        var ordered = /^\s*\d+[.)]/.test(l), items = [];
        while (i < lines.length && /^\s*([-*]|\d+[.)])\s+/.test(lines[i])) {
          var item = lines[i].replace(/^\s*([-*]|\d+[.)])\s+/, ''); i++;
          while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !/^\s*([-*]|\d+[.)])\s+/.test(lines[i])) { item += ' ' + lines[i].trim(); i++; }
          items.push(blockTag('li', item) + inline(item) + '</li>');
        }
        out.push((ordered ? '<ol>' : '<ul>') + items.join('') + (ordered ? '</ol>' : '</ul>')); continue;
      }
      if (/^\s*(---|\*\*\*)\s*$/.test(l)) { out.push('<hr class="divider">'); i++; continue; }
      if (!l.trim()) { i++; continue; }
      var para = [l]; i++;
      while (i < lines.length && lines[i].trim() && !/^(#{1,6}\s|```|\s*>|\s*([-*]|\d+[.)])\s+|\s*\|)/.test(lines[i])) { para.push(lines[i]); i++; }
      out.push(blockTag('p', para.join(' ')) + para.map(inline).join('<br>') + '</p>');
    }
    return out.join('\n');
  }

  function text(s, cls) { return '<div class="' + (cls || '') + '" dir="' + dirOf(s) + '" style="white-space:pre-wrap">' + esc(s) + '</div>'; }

  // ---------- toasts & modal
  function toast(msg, kind) {
    var box = document.getElementById('toasts');
    var el = document.createElement('div');
    el.className = 'toast ' + (kind || ''); el.setAttribute('role', kind === 'bad' ? 'alert' : 'status'); el.textContent = msg;
    box.appendChild(el);
    setTimeout(function () { el.remove(); }, kind === 'bad' ? 7000 : 3500);
  }
  var lastFocus = null;
  function modal(html, opts) {
    closeModal();
    lastFocus = document.activeElement;
    var back = document.createElement('div');
    back.className = 'modal-back'; back.id = 'modal';
    back.innerHTML = '<div class="modal ' + ((opts && opts.wide) ? 'wide' : '') + '" role="dialog" aria-modal="true" aria-labelledby="modal-title">' + html + '</div>';
    back.addEventListener('mousedown', function (e) { if (e.target === back && !(opts && opts.sticky)) closeModal(); });
    document.body.appendChild(back);
    var f = back.querySelector('[autofocus], textarea, input, select, button');
    if (f) f.focus();
    return back;
  }
  /**
   * Tie each text label to its form control so assistive technology announces the field name.
   * The views write `<div class="field"><label>Name</label><input …>`; this gives the control an id and the label a matching `for`.
   * Labels that wrap their control (checkboxes) are already associated and are skipped.
   */
  var labelSeq = 0;
  function linkLabels(root) {
    (root || document).querySelectorAll('label:not([for]):not(.check)').forEach(function (lab) {
      if (lab.querySelector('input, select, textarea')) return;
      var c = lab.nextElementSibling;
      if (!c || !/^(INPUT|SELECT|TEXTAREA)$/.test(c.tagName)) {
        var box = lab.parentElement;
        c = box && box.classList.contains('field') ? box.querySelector('input:not([type=hidden]), select, textarea') : null;
      }
      if (!c || (c.labels && c.labels.length) || c.closest('label')) return;
      if (!c.id) c.id = 'fld-' + (++labelSeq);
      lab.htmlFor = c.id;
    });
  }
  /** Keep labels linked whenever any part of the page is (re)rendered: views, modals and partial updates. */
  function watchLabels() {
    linkLabels(document);
    if (typeof MutationObserver === 'function') new MutationObserver(function () { linkLabels(document); }).observe(document.body, { childList: true, subtree: true });
  }
  function closeModal() { var m = document.getElementById('modal'); if (m) { m.remove(); if (lastFocus && lastFocus.focus) lastFocus.focus(); } }
  function confirmBox(title, body, okLabel, danger) {
    return new Promise(function (resolve) {
      var T = BI.i18n.t;
      var m = modal('<div class="modal-head"><h2 id="modal-title">' + esc(title) + '</h2></div><div class="prose">' + body + '</div>' +
        '<div class="row" style="justify-content:flex-end;margin-top:14px"><button data-x="no">' + esc(T('cancel')) + '</button>' +
        '<button class="' + (danger ? 'btn-danger' : 'btn-primary') + '" data-x="yes">' + esc(okLabel || T('confirm')) + '</button></div>', { sticky: true });
      m.addEventListener('click', function (e) { var b = e.target.closest('[data-x]'); if (!b) return; closeModal(); resolve(b.dataset.x === 'yes'); });
    });
  }

  function download(name, content, type) {
    var blob = content instanceof Blob ? content : new Blob([content], { type: type || 'text/plain;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  function readText(file) {
    return new Promise(function (res, rej) { var fr = new FileReader(); fr.onload = function () { res(fr.result); }; fr.onerror = function () { rej(fr.error); }; fr.readAsText(file, 'utf-8'); });
  }

  // ---------- charts (SVG, no deps)
  function barChart(data, opts) {
    opts = opts || {};
    var w = 560, h = opts.height || 180, pad = 28, max = Math.max(opts.max || 0, 1, Math.max.apply(null, data.map(function (d) { return d.value; })));
    var bw = (w - pad * 2) / Math.max(1, data.length);
    var bars = data.map(function (d, i) {
      var bh = (h - pad * 2) * (d.value / max), x = pad + i * bw + bw * 0.15, y = h - pad - bh;
      return '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + (bw * 0.7).toFixed(1) + '" height="' + Math.max(0, bh).toFixed(1) + '" rx="2" fill="' + (d.color || 'var(--accent)') + '"><title>' + esc(d.label + ': ' + d.display) + '</title></rect>' +
        '<text x="' + (x + bw * 0.35).toFixed(1) + '" y="' + (h - pad + 14) + '" text-anchor="middle">' + esc(d.label) + '</text>' +
        (d.value ? '<text x="' + (x + bw * 0.35).toFixed(1) + '" y="' + (y - 4).toFixed(1) + '" text-anchor="middle">' + esc(d.display) + '</text>' : '');
    }).join('');
    return '<div class="chart" role="img" aria-label="' + esc(opts.label || '') + '"><svg viewBox="0 0 ' + w + ' ' + h + '" direction="ltr">' +
      '<line x1="' + pad + '" y1="' + (h - pad) + '" x2="' + (w - pad) + '" y2="' + (h - pad) + '" stroke="var(--border-strong)"/>' + bars + '</svg></div>';
  }
  function bar(pct, cls) { pct = Math.max(0, Math.min(100, pct || 0)); return '<div class="bar ' + (cls || '') + '" role="progressbar" aria-valuenow="' + Math.round(pct) + '" aria-valuemin="0" aria-valuemax="100"><span style="width:' + pct.toFixed(1) + '%"></span></div>'; }

  function fieldVal(form, name) { var el = form.elements[name]; if (!el) return ''; if (el.type === 'checkbox') return el.checked; return el.value; }
  function formData(form) {
    var o = {};
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name) return;
      if (el.type === 'checkbox') { if (el.dataset.multi) { o[el.name] = o[el.name] || []; if (el.checked) o[el.name].push(el.value); } else o[el.name] = el.checked; }
      else if (el.type === 'radio') { if (el.checked) o[el.name] = el.value; }
      else if (el.type !== 'file') o[el.name] = el.value;
    });
    return o;
  }

  BI.dom = { esc: esc, md: md, text: text, dirOf: dirOf, blockDir: blockDir, toast: toast, modal: modal, closeModal: closeModal, confirm: confirmBox, linkLabels: linkLabels, watchLabels: watchLabels,
    download: download, readText: readText, barChart: barChart, bar: bar, formData: formData, fieldVal: fieldVal, AR: AR };
})(typeof self !== 'undefined' ? self : this);
