/* Ultimate Calculator Pro — homepage premium scientific calculator.
   Uses the safe expression parser from engine.js (window.UCP_evaluate).
   Percent behaviour: % after a value means "divide by 100", so
   15% × 200 = 30 and 200 × 15% = 30. Between two numbers % is modulo (7%3 = 1). */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var root = document.getElementById('sci-calc');
    if (!root || !window.UCP_evaluate) return;

    var LS = window.UCP_LS;
    var exprEl = document.getElementById('sci-expr');
    var valueEl = document.getElementById('sci-value');
    var errorEl = document.getElementById('sci-error');
    var modeEl = document.getElementById('sci-mode');
    var angleBtn = document.getElementById('sci-angle');
    var fxToggle = document.getElementById('sci-fx-toggle');
    var panel = document.getElementById('sci-panel');
    var historyBtn = document.getElementById('sci-history-btn');
    var historyPanel = document.getElementById('sci-history-panel');
    var historyList = document.getElementById('sci-history-list');
    var historyEmpty = document.getElementById('sci-history-empty');
    var historyClear = document.getElementById('sci-history-clear');
    var copyBtn = document.getElementById('sci-copy');
    var precisionSel = document.getElementById('sci-precision');

    var expr = '';
    var degMode = LS.get('ucp-sci-angle', 'deg') !== 'rad';
    var precision = LS.get('ucp-sci-precision', 10);
    var justEvaluated = false;
    var lastResult = null;
    var history = LS.get('ucp-sci-history', []);

    if (precisionSel) precisionSel.value = String(precision);

    /* ---------- Formatting ---------- */
    function formatValue(v) {
      if (typeof v !== 'number' || !isFinite(v)) return 'Error';
      if (v === 0) return '0';
      var a = Math.abs(v);
      if (a >= 1e15 || a < 1e-9) {
        var s = v.toExponential(precision === 10 ? 6 : precision);
        s = s.replace(/(\.\d*?)0+e/, '$1e').replace(/\.e/, 'e');
        return s.replace('e+', 'e');
      }
      return window.H.fmt(v, precision);
    }
    function rawString(v) {
      // Full-precision string the parser can read back for chaining.
      if (Number.isInteger(v) && Math.abs(v) < 1e15) return String(v);
      return String(parseFloat(v.toPrecision(15)));
    }

    /* ---------- Expression helpers ---------- */
    function endsWithOperand(s) { return /[0-9.)πe!%]$/.test(s); }
    function openParens(s) {
      var n = 0;
      for (var i = 0; i < s.length; i++) {
        if (s[i] === '(') n++;
        else if (s[i] === ')') n--;
      }
      return n;
    }
    function currentNumberHasDot(s) {
      var m = s.match(/[0-9.]*$/);
      return !!m && m[0].indexOf('.') >= 0;
    }
    function friendlyError(msg) {
      if (/Division by zero/.test(msg)) return "Can't divide by zero";
      if (/Square root of negative/.test(msg)) return "Square root of a negative number isn't a real number";
      if (/log of non-positive/.test(msg)) return 'log needs a number greater than 0';
      if (/ln of non-positive/.test(msg)) return 'ln needs a number greater than 0';
      if (/Factorial/.test(msg)) return 'Factorial needs a whole number from 0 to 170';
      if (/asin|acos/.test(msg)) return msg;
      if (/Incomplete|Expected|Invalid|Unexpected|Unknown/.test(msg)) return "That expression is incomplete — check the brackets";
      if (/not finite/.test(msg)) return 'Result is too large to display';
      return "That expression doesn't work — check it and try again";
    }

    function tryEvaluate(s) {
      var t = s.replace(/[+\-×÷^(]+$/, '');
      if (!t) return null;
      var missing = openParens(t);
      if (missing > 0) t += ')'.repeat(missing);
      if (openParens(t) < 0) return null;
      try { return window.UCP_evaluate(t, degMode); }
      catch (e) { return null; }
    }

    function render(previewValue) {
      exprEl.textContent = expr;
      errorEl.hidden = true;
      valueEl.classList.remove('sci-value-error');
      if (!expr) { valueEl.textContent = '0'; return; }
      var v = previewValue !== undefined ? previewValue : tryEvaluate(expr);
      if (v !== null && v !== undefined) valueEl.textContent = formatValue(v);
      // While typing an incomplete expression, keep the last good preview.
    }

    function showError(msg) {
      valueEl.textContent = 'Error';
      valueEl.classList.add('sci-value-error');
      errorEl.textContent = msg;
      errorEl.hidden = false;
    }

    /* ---------- History ---------- */
    function saveHistory() { LS.set('ucp-sci-history', history.slice(0, 30)); }
    function renderHistory() {
      historyEmpty.style.display = history.length ? 'none' : '';
      historyClear.style.display = history.length ? '' : 'none';
      historyList.innerHTML = history.map(function (h, i) {
        return '<li><button type="button" class="sci-history-item" data-history="' + i + '">' +
          '<span class="sci-history-expr">' + escapeHtml(h.expr) + ' =</span>' +
          '<span class="sci-history-result">' + escapeHtml(h.shown) + '</span></button></li>';
      }).join('');
    }
    function escapeHtml(s) {
      return String(s).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    }
    historyList.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-history]') : null;
      if (!b) return;
      var h = history[parseInt(b.getAttribute('data-history'), 10)];
      if (!h) return;
      expr = h.raw; justEvaluated = true; lastResult = parseFloat(h.raw);
      render(lastResult);
      root.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    historyClear.addEventListener('click', function () {
      history = []; saveHistory(); renderHistory();
      if (window.UCP_toast) window.UCP_toast('History cleared');
    });
    historyBtn.addEventListener('click', function () {
      var open = historyPanel.hidden;
      historyPanel.hidden = !open;
      historyBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) renderHistory();
    });

    /* ---------- Angle mode ---------- */
    function paintAngle() {
      modeEl.textContent = degMode ? 'DEG' : 'RAD';
      angleBtn.textContent = degMode ? 'DEG' : 'RAD';
      angleBtn.setAttribute('aria-label',
        degMode ? 'Angle mode: degrees. Switch to radians' : 'Angle mode: radians. Switch to degrees');
    }
    angleBtn.addEventListener('click', function () {
      degMode = !degMode;
      LS.set('ucp-sci-angle', degMode ? 'deg' : 'rad');
      paintAngle(); render();
    });
    paintAngle();

    /* ---------- Scientific panel toggle (mobile) ---------- */
    function setPanel(open) {
      panel.classList.toggle('sci-panel-closed', !open);
      root.classList.toggle('sci-fx-closed', !open);
      fxToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    fxToggle.addEventListener('click', function () {
      setPanel(panel.classList.contains('sci-panel-closed'));
    });
    setPanel(window.innerWidth > 720);

    /* ---------- Copy ---------- */
    copyBtn.addEventListener('click', function () {
      var v = lastResult !== null ? lastResult : tryEvaluate(expr);
      if (v === null || v === undefined) {
        if (window.UCP_toast) window.UCP_toast('Nothing to copy yet');
        return;
      }
      var text = rawString(v);
      function done() { if (window.UCP_toast) window.UCP_toast('Result copied: ' + text); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
      } else { fallbackCopy(text); done(); }
    });
    function fallbackCopy(text) {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
    }

    /* ---------- Precision ---------- */
    precisionSel.addEventListener('change', function () {
      precision = parseInt(precisionSel.value, 10);
      LS.set('ucp-sci-precision', precision);
      render(lastResult !== null && justEvaluated ? lastResult : undefined);
    });

    /* ---------- Key handling ---------- */
    function freshStart() { expr = ''; justEvaluated = false; }

    function pressDigit(d) {
      if (justEvaluated) freshStart();
      if (d === '.' && currentNumberHasDot(expr)) return;
      if (endsWithOperand(expr) && !/[0-9.]$/.test(expr)) expr += '×';
      if (d === '.' && !/[0-9]$/.test(expr)) expr += '0';
      expr += d;
      render();
    }

    function pressOperator(op) {
      if (!expr) {
        if (op === '−') { expr = '−'; render(); }
        return;
      }
      if (expr === '−') return;
      justEvaluated = false;
      if (/[+×÷^]$/.test(expr) && op === '−') { expr += '−'; render(); return; }
      if (/[+\-−×÷^]$/.test(expr)) expr = expr.slice(0, -1);
      if (expr.endsWith('(') && op !== '−') return;
      expr += op;
      render();
    }

    function pressFunction(fn) { // 'sin(', '√(', ...
      if (justEvaluated) freshStart();
      if (endsWithOperand(expr)) expr += '×';
      expr += fn;
      render();
    }

    function pressConstant(c) { // π or e
      if (justEvaluated) freshStart();
      if (endsWithOperand(expr)) expr += '×';
      expr += c;
      render();
    }

    function pressPostfix(p) { // ! or %
      if (!endsWithOperand(expr)) return;
      justEvaluated = false;
      expr += p;
      render();
    }

    function toggleSign() {
      if (!expr) { expr = '−'; render(); return; }
      justEvaluated = false;
      // Last number / constant / bracketed group at the end.
      var m = expr.match(/(π|e|[0-9]*\.?[0-9]+)$/);
      var start;
      if (m) start = expr.length - m[0].length;
      else if (expr.endsWith(')')) {
        var depth = 0; start = -1;
        for (var i = expr.length - 1; i >= 0; i--) {
          if (expr[i] === ')') depth++;
          else if (expr[i] === '(') { depth--; if (depth === 0) { start = i; break; } }
        }
        if (start < 0) return;
        // Include a function name directly before the bracket, e.g. sin(30)
        var fn = expr.slice(0, start).match(/(asin|acos|atan|sin|cos|tan|log|ln|√)$/);
        if (fn) start -= fn[0].length;
      } else if (/[!%]$/.test(expr)) {
        expr = expr.startsWith('(−') && expr.endsWith(')')
          ? expr.slice(2, -1) : '(−' + expr + ')';
        render(); return;
      } else return;
      var before = expr.slice(0, start);
      var operand = expr.slice(start);
      if (before.endsWith('−') && (before.length === 1 || /[+×÷^(]$/.test(before.slice(0, -1)))) {
        expr = before.slice(0, -1) + operand;               // −5 → 5, 3×−5 → 3×5
      } else if (before.endsWith('+')) {
        expr = before.slice(0, -1) + '−' + operand;         // 3+5 → 3−5
      } else if (before.endsWith('−')) {
        expr = before.slice(0, -1) + '+' + operand;         // 3−5 → 3+5
      } else {
        expr = before + '(−' + operand + ')';               // 3×5 → 3×(−5)
      }
      render();
    }

    function backspace() {
      if (!expr) return;
      justEvaluated = false;
      var chunks = ['×10^(', '^(-1)', 'asin(', 'acos(', 'atan(', 'sin(', 'cos(', 'tan(', 'log(', 'ln(', '√('];
      for (var i = 0; i < chunks.length; i++) {
        if (expr.endsWith(chunks[i])) { expr = expr.slice(0, -chunks[i].length); render(); return; }
      }
      expr = expr.slice(0, -1);
      render();
    }

    function clearAll() {
      expr = ''; justEvaluated = false; lastResult = null;
      exprEl.textContent = ''; errorEl.hidden = true;
      valueEl.classList.remove('sci-value-error');
      valueEl.textContent = '0';
    }

    function equals() {
      if (!expr || justEvaluated) return;
      var missing = openParens(expr);
      var full = missing > 0 ? expr + ')'.repeat(missing) : expr;
      var v;
      try { v = window.UCP_evaluate(full, degMode); }
      catch (e) { showError(friendlyError(e.message)); return; }
      var shown = formatValue(v);
      history.unshift({ expr: full, shown: shown, raw: rawString(v), when: new Date().toISOString() });
      history = history.slice(0, 30);
      saveHistory(); renderHistory();
      exprEl.textContent = full + ' =';
      errorEl.hidden = true;
      valueEl.classList.remove('sci-value-error');
      valueEl.textContent = shown;
      expr = rawString(v);
      lastResult = v;
      justEvaluated = true;
    }

    function press(key) {
      if (/^[0-9.]$/.test(key)) pressDigit(key);
      else if (key === '+' || key === '−' || key === '×' || key === '÷' || key === 'xʸ') {
        pressOperator(key === 'xʸ' ? '^' : key);
      }
      else if (/^(sin|cos|tan|asin|acos|atan|log|ln|√)\($/.test(key)) pressFunction(key);
      else if (key === 'π' || key === 'e') pressConstant(key);
      else if (key === '!' || key === '%') pressPostfix(key);
      else if (key === 'x²') { if (endsWithOperand(expr)) { justEvaluated = false; expr += '^2'; render(); } }
      else if (key === '1/x') {
        if (endsWithOperand(expr)) { justEvaluated = false; expr += '^(-1)'; }
        else { if (justEvaluated) freshStart(); expr += '1/('; }
        render();
      }
      else if (key === 'EXP') {
        if (endsWithOperand(expr)) { justEvaluated = false; expr += '×10^('; }
        else { if (justEvaluated) freshStart(); expr += '10^('; }
        render();
      }
      else if (key === '(') {
        if (justEvaluated) freshStart();
        if (endsWithOperand(expr)) expr += '×';
        expr += '('; render();
      }
      else if (key === ')') {
        if (openParens(expr) > 0 && endsWithOperand(expr)) { justEvaluated = false; expr += ')'; render(); }
      }
      else if (key === '+/-') toggleSign();
      else if (key === '⌫') backspace();
      else if (key === 'AC') clearAll();
      else if (key === '=') equals();
    }

    root.querySelectorAll('[data-key]').forEach(function (btn) {
      btn.addEventListener('click', function () { press(btn.getAttribute('data-key')); });
    });

    /* ---------- Keyboard ---------- */
    document.addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      var t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' ||
                t.tagName === 'SELECT' || t.isContentEditable)) return;
      // Only when focus is on the page body or inside the calculator,
      // so Enter still follows links and buttons elsewhere.
      if (t && t !== document.body && !root.contains(t)) return;
      var k = e.key;
      if (/^[0-9.]$/.test(k)) { press(k); e.preventDefault(); }
      else if (k === '+') { press('+'); e.preventDefault(); }
      else if (k === '-') { press('−'); e.preventDefault(); }
      else if (k === '*') { press('×'); e.preventDefault(); }
      else if (k === '/') { press('÷'); e.preventDefault(); }
      else if (k === '%') { press('%'); e.preventDefault(); }
      else if (k === '^') { press('xʸ'); e.preventDefault(); }
      else if (k === '!') { press('!'); e.preventDefault(); }
      else if (k === '(' || k === ')') { press(k); e.preventDefault(); }
      else if (k === 'Enter' || k === '=') {
        if (t && t.tagName === 'BUTTON') return; // let the focused button click natively
        press('='); e.preventDefault();
      }
      else if (k === 'Backspace') { press('⌫'); e.preventDefault(); }
      else if (k === 'Escape') { press('AC'); e.preventDefault(); }
    });

    renderHistory();
    render();
  });
})();
