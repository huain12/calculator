/* Shared helpers for Ultimate Calculator Pro calculator definitions.
   Works in Node (tests/build) and browser (engine sets window.H). */
(function (root) {
  'use strict';
  var precision = 2;

  function isNum(x) { return typeof x === 'number' && isFinite(x); }

  function group(intPart) {
    return intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  // Format number with thousands separators. d = decimals (default: user precision).
  function fmt(n, d) {
    if (!isNum(n)) return '—';
    if (d === undefined || d === null) d = precision;
    var neg = n < 0;
    var s = Math.abs(n).toFixed(d);
    var parts = s.split('.');
    var out = group(parts[0]);
    if (parts[1] !== undefined) {
      var dec = parts[1].replace(/0+$/, '');
      if (dec) out += '.' + dec;
    }
    return (neg ? '-' : '') + out;
  }

  // Fixed decimals, never trimmed (for money).
  function fmtFixed(n, d) {
    if (!isNum(n)) return '—';
    if (d === undefined) d = 2;
    var neg = n < 0;
    var s = Math.abs(n).toFixed(d);
    var parts = s.split('.');
    return (neg ? '-' : '') + group(parts[0]) + (parts[1] !== undefined ? '.' + parts[1] : '');
  }

  function money(n, cur) {
    if (!isNum(n)) return '—';
    cur = cur || '$';
    var neg = n < 0;
    return (neg ? '-' : '') + cur + fmtFixed(Math.abs(n), 2);
  }

  function pct(n, d) { return fmt(n, d) + '%'; }

  function round(n, d) {
    var f = Math.pow(10, d || 0);
    return Math.round(n * f) / f;
  }

  // Parse "1, 2, 3" / "1 2 3" into number array; null if any token invalid or empty.
  function parseList(s) {
    if (typeof s !== 'string') return null;
    var toks = s.split(/[\s,;]+/).filter(function (t) { return t.length > 0; });
    if (!toks.length) return null;
    var out = [];
    for (var i = 0; i < toks.length; i++) {
      var n = Number(toks[i]);
      if (!isFinite(n)) return null;
      out.push(n);
    }
    return out;
  }

  function gcd(a, b) {
    a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b));
    while (b) { var t = b; b = a % b; a = t; }
    return a;
  }
  function lcm(a, b) {
    if (a === 0 || b === 0) return 0;
    return Math.abs(Math.round(a) * Math.round(b)) / gcd(a, b);
  }
  function factorial(n) {
    var r = 1;
    for (var i = 2; i <= n; i++) r *= i;
    return r;
  }
  function isPrime(n) {
    if (n < 2) return false;
    if (n % 2 === 0) return n === 2;
    for (var i = 3; i * i <= n; i += 2) if (n % i === 0) return false;
    return true;
  }

  // Date helpers. Dates come in as 'YYYY-MM-DD' strings.
  function parseDate(s) {
    if (typeof s !== 'string') return null;
    var m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return null;
    var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    if (d.getUTCFullYear() !== +m[1] || d.getUTCMonth() !== +m[2] - 1 || d.getUTCDate() !== +m[3]) return null;
    return d;
  }
  function fmtDate(d) {
    var months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    var days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    return days[d.getUTCDay()] + ', ' + months[d.getUTCMonth()] + ' ' + d.getUTCDate() + ', ' + d.getUTCFullYear();
  }
  function daysBetween(a, b) { return Math.round((b - a) / 86400000); }

  // Result builders used by compute().
  function ok(label, value, rows, note) {
    return { headline: { label: label, value: String(value) }, rows: rows || [], note: note || '' };
  }
  function err(msg) { return { error: msg }; }

  var H = {
    fmt: fmt, fmtFixed: fmtFixed, money: money, pct: pct, round: round,
    isNum: isNum, parseList: parseList, gcd: gcd, lcm: lcm,
    factorial: factorial, isPrime: isPrime,
    parseDate: parseDate, fmtDate: fmtDate, daysBetween: daysBetween,
    ok: ok, err: err,
    setPrecision: function (p) { precision = p; },
    getPrecision: function () { return precision; }
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = H;
  root.H = H;
})(typeof window !== 'undefined' ? window : globalThis);
