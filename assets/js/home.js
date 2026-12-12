/* Ultimate Calculator Pro — homepage search, filters, favorites, recent */
(function () {
  'use strict';
  document.addEventListener('DOMContentLoaded', function () {
    var index = window.CALC_INDEX || [];
    var bySlug = {};
    index.forEach(function (c) { bySlug[c.slug] = c; });
    var LS = window.UCP_LS;

    function esc(s) {
      return String(s).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    }
    function cardHTML(c) {
      var favs = LS ? LS.get('ucp-favorites', []) : [];
      var on = favs.indexOf(c.slug) >= 0;
      return '<article class="card"><div class="card-top"><span class="card-icon">' + c.icon + '</span>' +
        '<h3><a href="' + c.slug + '/">' + esc(c.name) + '</a></h3></div>' +
        '<p>' + esc(c.short) + '</p>' +
        '<div class="card-meta"><span class="badge">' + esc(c.catName) + '</span>' +
        '<button type="button" class="fav-btn" data-fav="' + c.slug + '" aria-pressed="' + on + '" aria-label="Favorite ' + esc(c.name) + '">' + (on ? '★' : '☆') + '</button></div></article>';
    }
    function paintFavorites() {
      document.querySelectorAll('[data-fav]').forEach(function (b) {
        var favs = LS ? LS.get('ucp-favorites', []) : [];
        var on = favs.indexOf(b.getAttribute('data-fav')) >= 0;
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.textContent = on ? '★' : '☆';
      });
    }
    document.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-fav]') : null;
      if (!b || !LS) return;
      var slug = b.getAttribute('data-fav');
      var favs = LS.get('ucp-favorites', []);
      var i = favs.indexOf(slug);
      if (i >= 0) favs.splice(i, 1); else favs.unshift(slug);
      LS.set('ucp-favorites', favs);
      paintFavorites(); renderPersonal();
      if (window.UCP_toast) window.UCP_toast(i >= 0 ? 'Removed from favorites' : 'Added to favorites');
    });

    /* Favorites + recent sections */
    function renderPersonal() {
      if (!LS) return;
      var favWrap = document.getElementById('favorites-section');
      var favGrid = document.getElementById('favorites-grid');
      var favs = LS.get('ucp-favorites', []).map(function (s) { return bySlug[s]; }).filter(Boolean);
      if (favWrap && favGrid) {
        favWrap.style.display = favs.length ? '' : 'none';
        favGrid.innerHTML = favs.map(cardHTML).join('');
      }
      var recWrap = document.getElementById('recent-section');
      var recGrid = document.getElementById('recent-grid');
      var rec = LS.get('ucp-recent', []).map(function (s) { return bySlug[s]; }).filter(Boolean).slice(0, 4);
      if (recWrap && recGrid) {
        recWrap.style.display = rec.length ? '' : 'none';
        recGrid.innerHTML = rec.map(cardHTML).join('');
      }
      paintFavorites();
    }

    /* Search */
    var input = document.getElementById('calc-search');
    var results = document.getElementById('search-results');
    var activeIdx = -1, currentMatches = [];
    function search(q) {
      q = q.trim().toLowerCase();
      if (!q) return [];
      var terms = q.split(/\s+/);
      return index.map(function (c) {
        var hay = (c.name + ' ' + c.catName + ' ' + c.keywords + ' ' + c.short).toLowerCase();
        var score = 0;
        terms.forEach(function (t) {
          if (c.name.toLowerCase().indexOf(t) === 0) score += 5;
          else if (c.name.toLowerCase().indexOf(t) >= 0) score += 3;
          else if (hay.indexOf(t) >= 0) score += 1;
          else score -= 10;
        });
        return { c: c, score: score };
      }).filter(function (x) { return x.score > 0; })
        .sort(function (a, b) { return b.score - a.score; })
        .slice(0, 8).map(function (x) { return x.c; });
    }
    function renderResults() {
      if (!results) return;
      if (!input.value.trim()) { results.classList.remove('open'); results.innerHTML = ''; return; }
      if (!currentMatches.length) {
        results.innerHTML = '<div class="sr-none">No calculators match “' + esc(input.value) + '”. Try “percentage”, “loan” or “bmi”.</div>';
      } else {
        results.innerHTML = currentMatches.map(function (c, i) {
          return '<a href="' + c.slug + '/" class="' + (i === activeIdx ? 'active' : '') + '"><span>' + esc(c.name) + '</span><span class="sr-cat">' + esc(c.catName) + '</span></a>';
        }).join('');
      }
      results.classList.add('open');
    }
    if (input && results) {
      input.addEventListener('input', function () {
        currentMatches = search(input.value); activeIdx = -1; renderResults();
        filterGrid(input.value, currentCategory);
      });
      input.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          activeIdx = e.key === 'ArrowDown'
            ? Math.min(activeIdx + 1, currentMatches.length - 1)
            : Math.max(activeIdx - 1, -1);
          renderResults();
        } else if (e.key === 'Enter') {
          var target = currentMatches[activeIdx] || currentMatches[0];
          if (target) { e.preventDefault(); location.href = target.slug + '/'; }
        } else if (e.key === 'Escape') {
          results.classList.remove('open');
        }
      });
      document.addEventListener('click', function (e) {
        if (!e.target.closest('.search-box')) results.classList.remove('open');
      });
      input.addEventListener('focus', function () { if (input.value.trim()) renderResults(); });
    }

    /* Category filter over the all-calculators grid */
    var currentCategory = 'all';
    var grid = document.getElementById('all-grid');
    var countEl = document.getElementById('all-count');
    var noResults = document.getElementById('all-none');
    function filterGrid(q, cat) {
      if (!grid) return;
      q = (q || '').trim().toLowerCase();
      var shown = 0;
      grid.querySelectorAll('.card').forEach(function (card) {
        var matchCat = cat === 'all' || card.getAttribute('data-cat') === cat;
        var matchQ = !q || card.getAttribute('data-search').indexOf(q) >= 0;
        var show = matchCat && matchQ;
        card.style.display = show ? '' : 'none';
        if (show) shown++;
      });
      if (countEl) countEl.textContent = shown + ' of ' + index.length + ' calculators';
      if (noResults) noResults.style.display = shown ? 'none' : '';
    }
    document.querySelectorAll('.chip[data-cat-filter]').forEach(function (chip) {
      chip.addEventListener('click', function () {
        document.querySelectorAll('.chip[data-cat-filter]').forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
        chip.setAttribute('aria-pressed', 'true');
        currentCategory = chip.getAttribute('data-cat-filter');
        filterGrid(input ? input.value : '', currentCategory);
      });
    });

    renderPersonal();
    filterGrid('', 'all');
  });
})();
