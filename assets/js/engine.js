/* Ultimate Calculator Pro — calculator engine */
(function () {
  'use strict';
  var LS = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  window.UCP_LS = LS;

  /* ---------- Theme ---------- */
  function applyTheme(t) { document.documentElement.setAttribute('data-theme', t); }
  var savedTheme = LS.get('ucp-theme', null);
  if (savedTheme) applyTheme(savedTheme);
  else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) applyTheme('dark');
  document.addEventListener('DOMContentLoaded', function () {
    var btn = document.getElementById('theme-toggle');
    if (btn) btn.addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(cur); LS.set('ucp-theme', cur);
      btn.setAttribute('aria-label', cur === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    });
    var navBtn = document.getElementById('nav-toggle');
    var nav = document.getElementById('main-nav');
    if (navBtn && nav) navBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      navBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  function toast(msg) {
    var t = document.getElementById('toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }
  window.UCP_toast = toast;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- Safe expression parser (basic + scientific keypads) ---------- */
  function evaluate(expr, degMode) {
    var tokens = [], i = 0, s = String(expr).replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/π/g, 'pi').replace(/√/g, 'sqrt');
    while (i < s.length) {
      var c = s[i];
      if (c === ' ' || c === ',') { i++; continue; }
      if (/[0-9.]/.test(c)) {
        var num = '';
        while (i < s.length && /[0-9.]/.test(s[i])) num += s[i++];
        if ((num.match(/\./g) || []).length > 1) throw new Error('Invalid number');
        // Scientific notation: 1e3, 2.5e-4 (only when digits follow the e)
        if ((s[i] === 'e' || s[i] === 'E') && /[0-9]/.test(s[i + 1] || '') ||
            (s[i] === 'e' || s[i] === 'E') && (s[i + 1] === '+' || s[i + 1] === '-') && /[0-9]/.test(s[i + 2] || '')) {
          num += s[i++];
          if (s[i] === '+' || s[i] === '-') num += s[i++];
          while (i < s.length && /[0-9]/.test(s[i])) num += s[i++];
        }
        tokens.push({ t: 'num', v: parseFloat(num) }); continue;
      }
      if (/[a-zA-Z]/.test(c)) {
        var name = '';
        while (i < s.length && /[a-zA-Z]/.test(s[i])) name += s[i++];
        tokens.push({ t: 'name', v: name.toLowerCase() }); continue;
      }
      if ('+-*/%^()!'.indexOf(c) >= 0) { tokens.push({ t: c }); i++; continue; }
      throw new Error('Unexpected character: ' + c);
    }
    var pos = 0;
    function peek() { return tokens[pos]; }
    function next() { return tokens[pos++]; }
    function expect(t) { var tk = next(); if (!tk || tk.t !== t) throw new Error('Expected ' + t); }

    function parseExpr() {
      var v = parseTerm();
      while (peek() && (peek().t === '+' || peek().t === '-')) {
        var op = next().t, r = parseTerm();
        v = op === '+' ? v + r : v - r;
      }
      return v;
    }
    function startsOperand(tk) {
      return !!tk && (tk.t === 'num' || tk.t === '(' || tk.t === 'name');
    }
    function parseTerm() {
      var v = parseUnary();
      while (peek()) {
        var tk = peek();
        if (tk.t === '*' || tk.t === '/') {
          var op = next().t, r = parseUnary();
          if (op === '*') v = v * r;
          else { if (r === 0) throw new Error('Division by zero'); v = v / r; }
        } else if (tk.t === '%' && startsOperand(tokens[pos + 1])) {
          // Binary % is modulo when an operand follows: 7%3 = 1.
          // (Postfix percent, 15% = 0.15, is handled in parsePostfix.)
          next();
          var m = parseUnary();
          if (m === 0) throw new Error('Division by zero');
          v = v % m;
        } else if (tk.t === '(' || (tk.t === 'name' && tk.v !== 'e')) {
          // Implicit multiplication: 2(3+1), 2π, 3sin(30)
          v = v * parseUnary();
        } else break;
      }
      return v;
    }
    function parseFactor() { // power, right-associative; unary minus binds looser than power for -2^2 = -4 handled in parseUnary caller
      var base = parsePostfix();
      if (peek() && peek().t === '^') { next(); var exp = parseUnary(); return Math.pow(base, exp); }
      return base;
    }
    function parseUnary() {
      if (peek() && peek().t === '-') { next(); return -parseUnary(); }
      if (peek() && peek().t === '+') { next(); return parseUnary(); }
      return parseFactor();
    }
    function parsePostfix() {
      var v = parseAtom();
      while (peek() && (peek().t === '!' ||
             (peek().t === '%' && !startsOperand(tokens[pos + 1])))) {
        var op = next().t;
        if (op === '%') { v = v / 100; continue; } // postfix percent: 15% = 0.15
        if (v < 0 || Math.floor(v) !== v || v > 170) throw new Error('Factorial needs an integer 0–170');
        var r = 1; for (var k = 2; k <= v; k++) r *= k; v = r;
      }
      return v;
    }
    var FUNCS = {
      sin: function (x) { return Math.sin(degMode ? x * Math.PI / 180 : x); },
      cos: function (x) { return Math.cos(degMode ? x * Math.PI / 180 : x); },
      tan: function (x) { return Math.tan(degMode ? x * Math.PI / 180 : x); },
      asin: function (x) { if (x < -1 || x > 1) throw new Error('asin needs a value between -1 and 1'); var r = Math.asin(x); return degMode ? r * 180 / Math.PI : r; },
      acos: function (x) { if (x < -1 || x > 1) throw new Error('acos needs a value between -1 and 1'); var r = Math.acos(x); return degMode ? r * 180 / Math.PI : r; },
      atan: function (x) { var r = Math.atan(x); return degMode ? r * 180 / Math.PI : r; },
      log: function (x) { if (x <= 0) throw new Error('log of non-positive'); return Math.log10(x); },
      ln: function (x) { if (x <= 0) throw new Error('ln of non-positive'); return Math.log(x); },
      sqrt: function (x) { if (x < 0) throw new Error('Square root of negative'); return Math.sqrt(x); },
      cbrt: function (x) { return Math.cbrt(x); },
      abs: function (x) { return Math.abs(x); },
      exp: function (x) { return Math.exp(x); }
    };
    function parseAtom() {
      var tk = next();
      if (!tk) throw new Error('Incomplete expression');
      if (tk.t === 'num') return tk.v;
      if (tk.t === '(') { var v = parseExpr(); expect(')'); return v; }
      if (tk.t === 'name') {
        if (tk.v === 'pi') return Math.PI;
        if (tk.v === 'e') return Math.E;
        if (FUNCS[tk.v]) { expect('('); var arg = parseExpr(); expect(')'); return FUNCS[tk.v](arg); }
        throw new Error('Unknown function: ' + tk.v);
      }
      throw new Error('Unexpected token');
    }
    var result = parseExpr();
    if (pos < tokens.length) throw new Error('Invalid expression');
    if (!isFinite(result)) throw new Error('Result is not finite');
    return result;
  }
  window.UCP_evaluate = evaluate;

  /* ---------- Keypad ---------- */
  function buildKeypad(container, def, onResult) {
    var sci = def.keypad === 'scientific';
    var expr = '', degMode = true, justEvaluated = false;
    container.innerHTML =
      '<div class="keypad-display" aria-live="polite"><div class="expr" id="kp-expr"></div><div class="value" id="kp-value">0</div></div>' +
      (sci ? '<div class="precision-row"><label for="kp-angle">Angle mode</label>' +
        '<select id="kp-angle"><option value="deg">Degrees</option><option value="rad">Radians</option></select></div>' : '') +
      '<div class="keypad' + (sci ? ' sci' : '') + '" role="group" aria-label="Calculator keypad"></div>';
    var exprEl = container.querySelector('#kp-expr');
    var valEl = container.querySelector('#kp-value');
    var pad = container.querySelector('.keypad');
    var angleSel = container.querySelector('#kp-angle');
    if (angleSel) angleSel.addEventListener('change', function () { degMode = angleSel.value === 'deg'; });

    var keys = sci
      ? ['sin(', 'cos(', 'tan(', '(', ')',
         'ln(', 'log(', '√(', 'x²', '^',
         '7', '8', '9', '÷', 'C',
         '4', '5', '6', '×', '⌫',
         '1', '2', '3', '−', 'π',
         '0', '.', 'e', '+', '=']
      : ['C', '(', ')', '÷',
         '7', '8', '9', '×',
         '4', '5', '6', '−',
         '1', '2', '3', '+',
         '0', '.', '⌫', '='];

    function render() {
      exprEl.textContent = expr;
      if (!expr) { valEl.textContent = '0'; return; }
      try { valEl.textContent = H.fmt(evaluate(expr, degMode), 10); }
      catch (e) { /* keep last value while typing */ }
    }
    function press(k) {
      if (k === 'C') { expr = ''; valEl.textContent = '0'; }
      else if (k === '⌫') { expr = expr.slice(0, -1); }
      else if (k === '=') {
        if (!expr) return;
        try {
          var v = evaluate(expr, degMode);
          var shown = H.fmt(v, 10);
          onResult(expr + ' = ' + shown, { headline: { label: 'Result', value: shown }, rows: [['Expression', expr]], note: '' });
          expr = String(v); justEvaluated = true;
          exprEl.textContent = ''; valEl.textContent = shown; return;
        } catch (e) { valEl.textContent = 'Error'; exprEl.textContent = e.message; return; }
      } else {
        if (justEvaluated && /[0-9.(πe]/.test(k) && k !== '(') expr = '';
        justEvaluated = false;
        expr += (k === 'x²' ? '^2' : k);
      }
      render();
    }
    keys.forEach(function (k) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'key' + (k === '=' ? ' eq' : '') +
        ('÷×−+^'.indexOf(k) >= 0 ? ' op' : '') + (k === 'C' ? ' danger' : '');
      b.textContent = k; b.setAttribute('aria-label', k === '⌫' ? 'Backspace' : k === 'C' ? 'Clear' : k);
      b.addEventListener('click', function () { press(k); });
      pad.appendChild(b);
    });
    container.addEventListener('keydown', function (e) {
      if (/^[0-9.+\-*/()^%!]$/.test(e.key)) { press(e.key === '*' ? '×' : e.key === '/' ? '÷' : e.key === '-' ? '−' : e.key); e.preventDefault(); }
      else if (e.key === 'Enter' || e.key === '=') { press('='); e.preventDefault(); }
      else if (e.key === 'Backspace') { press('⌫'); e.preventDefault(); }
      else if (e.key === 'Escape') { press('C'); e.preventDefault(); }
    });
    container.setAttribute('tabindex', '0');
    render();
    return { reset: function () { expr = ''; valEl.textContent = '0'; exprEl.textContent = ''; } };
  }

  /* ---------- Form calculator ---------- */
  function fieldHTML(inp) {
    var id = 'f-' + inp.id;
    var html = '<div class="field" data-field="' + esc(inp.id) + '">' +
      '<label for="' + id + '">' + esc(inp.label) + '</label>';
    if (inp.type === 'select') {
      html += '<select id="' + id + '" name="' + esc(inp.id) + '">';
      (inp.options || []).forEach(function (o) {
        html += '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(inp.default) ? ' selected' : '') + '>' + esc(o[1]) + '</option>';
      });
      html += '</select>';
    } else {
      var type = inp.type === 'date' ? 'date' : inp.type === 'text' ? 'text' : 'number';
      var attrs = ' id="' + id + '" name="' + esc(inp.id) + '" type="' + type + '"' +
        ' value="' + esc(inp.default === undefined ? '' : inp.default) + '"' +
        (type === 'number' ? ' step="' + esc(inp.step || 'any') + '" inputmode="decimal"' : '') +
        (inp.placeholder ? ' placeholder="' + esc(inp.placeholder) + '"' : '') +
        (inp.required === false ? '' : ' required');
      if (inp.unit) html += '<div class="input-row"><input class="has-unit"' + attrs + '><span class="unit">' + esc(inp.unit) + '</span></div>';
      else html += '<input' + attrs + '>';
    }
    if (inp.help) html += '<div class="help">' + esc(inp.help) + '</div>';
    html += '<div class="field-error" role="alert"></div></div>';
    return html;
  }

  function initCalculator() {
    var app = document.getElementById('calc-app');
    if (!app || !window.CALC_DEFS) return;
    var slug = app.getAttribute('data-slug');
    var def = null;
    window.CALC_DEFS.forEach(function (d) { if (d.slug === slug) def = d; });
    if (!def) return;

    // recent calculators
    var recent = LS.get('ucp-recent', []).filter(function (s) { return s !== slug; });
    recent.unshift(slug); LS.set('ucp-recent', recent.slice(0, 8));

    var formWrap = document.getElementById('calc-form');
    var resultWrap = document.getElementById('calc-result');
    var precision = LS.get('ucp-precision', 2);
    H.setPrecision(precision);

    var lastResult = null, lastSummary = '';

    function renderResult(res, summary) {
      lastResult = res; lastSummary = summary || '';
      if (!res) { resultWrap.innerHTML = '<p class="empty-note">Enter values to see your result.</p>'; return; }
      if (res.error) {
        resultWrap.innerHTML = '<div class="result-error" role="alert">' + esc(res.error) + '</div>';
        return;
      }
      var html = '<div class="result-headline"><div class="r-label">' + esc(res.headline.label) + '</div>' +
        '<div class="r-value">' + esc(res.headline.value) + '</div></div>';
      if (res.rows && res.rows.length) {
        html += '<dl class="result-rows">';
        res.rows.forEach(function (r) {
          html += '<div class="r-row"><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>';
        });
        html += '</dl>';
      }
      if (res.note) html += '<div class="result-note">' + esc(res.note) + '</div>';
      resultWrap.innerHTML = html;
    }

    function saveHistory(summary) {
      if (!summary) return;
      var hist = LS.get('ucp-history', []);
      if (hist.length && hist[0].slug === slug && hist[0].summary === summary) return;
      hist.unshift({ slug: slug, name: def.name, summary: summary, when: new Date().toISOString() });
      LS.set('ucp-history', hist.slice(0, 20));
      renderHistory();
    }

    function renderHistory() {
      var el = document.getElementById('calc-history');
      if (!el) return;
      var hist = LS.get('ucp-history', []).filter(function (h) { return h.slug === slug; }).slice(0, 5);
      if (!hist.length) { el.innerHTML = '<p class="empty-note">Your recent calculations on this calculator will appear here.</p>'; return; }
      el.innerHTML = '<ul class="history-list">' + hist.map(function (h) {
        return '<li><span>' + esc(h.summary) + '</span><span class="h-when">' +
          esc(new Date(h.when).toLocaleDateString()) + '</span></li>';
      }).join('') + '</ul>';
    }

    /* Actions: copy / share / favorite */
    var copyBtn = document.getElementById('btn-copy');
    var shareBtn = document.getElementById('btn-share');
    var favBtn = document.getElementById('btn-favorite');
    function resultText() {
      if (!lastResult || lastResult.error) return '';
      var lines = [def.name + ' — ' + lastResult.headline.label + ': ' + lastResult.headline.value];
      (lastResult.rows || []).forEach(function (r) { lines.push(r[0] + ': ' + r[1]); });
      lines.push(location.href);
      return lines.join('\n');
    }
    if (copyBtn) copyBtn.addEventListener('click', function () {
      var txt = resultText(); if (!txt) { toast('Nothing to copy yet'); return; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(function () { toast('Result copied'); }, function () { toast('Copy failed'); });
      } else toast('Copy not supported in this browser');
    });
    if (shareBtn) shareBtn.addEventListener('click', function () {
      var txt = resultText(); if (!txt) { toast('Nothing to share yet'); return; }
      if (navigator.share) navigator.share({ title: def.name, text: txt, url: location.href }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { toast('Result copied — paste to share'); });
    });
    function paintFav() {
      if (!favBtn) return;
      var favs = LS.get('ucp-favorites', []);
      var on = favs.indexOf(slug) >= 0;
      favBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      favBtn.textContent = on ? '★ Favorited' : '☆ Add to favorites';
    }
    if (favBtn) favBtn.addEventListener('click', function () {
      var favs = LS.get('ucp-favorites', []);
      var i = favs.indexOf(slug);
      if (i >= 0) favs.splice(i, 1); else favs.unshift(slug);
      LS.set('ucp-favorites', favs); paintFav();
      toast(i >= 0 ? 'Removed from favorites' : 'Added to favorites');
    });
    paintFav();

    /* Precision control */
    var precSel = document.getElementById('precision-select');
    if (precSel) {
      precSel.value = String(precision);
      precSel.addEventListener('change', function () {
        precision = parseInt(precSel.value, 10);
        LS.set('ucp-precision', precision); H.setPrecision(precision);
        calculate(false);
      });
    }

    if (def.keypad) {
      var kp = buildKeypad(formWrap, def, function (summary, res) {
        renderResult(res, summary); saveHistory(summary);
      });
      renderResult(null);
      var clearBtn = document.getElementById('btn-clear');
      if (clearBtn) clearBtn.addEventListener('click', function () { kp.reset(); renderResult(null); });
      var calcBtn = document.getElementById('btn-calculate');
      if (calcBtn) calcBtn.style.display = 'none';
      renderHistory();
      return;
    }

    formWrap.innerHTML = def.inputs.map(fieldHTML).join('');

    function readValues() {
      var v = {}, valid = true;
      def.inputs.forEach(function (inp) {
        var el = document.getElementById('f-' + inp.id);
        var field = el.closest('.field');
        var errEl = field.querySelector('.field-error');
        field.classList.remove('invalid'); errEl.textContent = '';
        var raw = el.value;
        if (inp.type === 'number') {
          if (raw === '' || raw === null) {
            if (inp.required === false) { v[inp.id] = NaN; return; }
            field.classList.add('invalid'); errEl.textContent = inp.label + ' is required.'; valid = false; return;
          }
          var n = Number(raw);
          if (!isFinite(n)) { field.classList.add('invalid'); errEl.textContent = 'Enter a valid number.'; valid = false; return; }
          if (inp.min !== undefined && n < inp.min) { field.classList.add('invalid'); errEl.textContent = 'Minimum value is ' + inp.min + '.'; valid = false; return; }
          if (inp.max !== undefined && n > inp.max) { field.classList.add('invalid'); errEl.textContent = 'Maximum value is ' + inp.max + '.'; valid = false; return; }
          v[inp.id] = n;
        } else {
          if ((raw === '' || raw === null) && inp.required !== false) {
            field.classList.add('invalid'); errEl.textContent = inp.label + ' is required.'; valid = false; return;
          }
          v[inp.id] = raw;
        }
      });
      return valid ? v : null;
    }

    function calculate(save) {
      var v = readValues();
      if (!v) { renderResult(null); return; }
      var res;
      try { res = def.compute(v); }
      catch (e) { res = { error: 'Something went wrong with those values. Please check your inputs.' }; }
      var summary = res && !res.error ? res.headline.label + ': ' + res.headline.value : '';
      renderResult(res, summary);
      if (save && summary) saveHistory(summary);
    }

    formWrap.addEventListener('input', function () { calculate(false); });
    formWrap.addEventListener('change', function () { calculate(false); });
    var calcBtn2 = document.getElementById('btn-calculate');
    if (calcBtn2) calcBtn2.addEventListener('click', function () { calculate(true); toast('Calculated'); });
    var clearBtn2 = document.getElementById('btn-clear');
    if (clearBtn2) clearBtn2.addEventListener('click', function () {
      def.inputs.forEach(function (inp) {
        var el = document.getElementById('f-' + inp.id);
        el.value = inp.default === undefined ? '' : inp.default;
      });
      calculate(false);
    });
    var resetBtn = document.getElementById('btn-reset');
    if (resetBtn) resetBtn.addEventListener('click', function () {
      def.inputs.forEach(function (inp) { document.getElementById('f-' + inp.id).value = ''; });
      renderResult(null);
    });

    calculate(false);
    renderHistory();
  }

  document.addEventListener('DOMContentLoaded', initCalculator);
})();
