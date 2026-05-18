import { renderSidebar } from './articles.js';

let searchTimeout = null;

export function initSearch() {
  const input = document.getElementById('search-input');
  if (!input) return;

  input.addEventListener('input', () => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => doSearch(input.value.trim()), 200);
  });
}

function doSearch(query) {
  const articles = window.__appArticles || [];
  const app = document.getElementById('app');

  if (!query) {
    // Reset to home or current filter
    window.location.hash = '#/';
    return;
  }

  const q = query.toLowerCase();
  const results = articles.filter(a =>
    a.title.toLowerCase().includes(q) ||
    a.category.toLowerCase().includes(q) ||
    (a.tags || []).some(t => t.toLowerCase().includes(q)) ||
    (a.summary || '').toLowerCase().includes(q)
  );

  // Clear sidebar active state during search
  renderSidebar(articles, null);

  if (results.length === 0) {
    app.innerHTML = `
      <div class="empty">
        <p>No articles found for "${query}".</p>
        <p><a href="#/">← View all articles</a></p>
      </div>`;
    return;
  }

  const heading = `Search: "${query}"`;
  app.innerHTML = `
    <div class="article-list-header">
      <h2>${heading}</h2>
      <p>${results.length} article${results.length > 1 ? 's' : ''} found</p>
    </div>
    <div class="article-grid">
      ${results.map(a => `
        <article class="article-card" data-href="#/article/${encodeURIComponent(a.id)}">
          <h3 class="card-title">${escapeHtml(a.title)}</h3>
          <div class="card-meta">
            <span>${escapeHtml(a.date)}</span>
            <span>·</span>
            <a href="#/category/${encodeURIComponent(a.category)}" class="tag" onclick="event.stopPropagation()">${escapeHtml(a.category)}</a>
          </div>
          <p class="card-summary">${escapeHtml(a.summary || '')}</p>
          <div class="card-tags">
            ${(a.tags || []).map(t =>
              `<a href="#/tag/${encodeURIComponent(t)}" class="tag" onclick="event.stopPropagation()">#${escapeHtml(t)}</a>`
            ).join(' ')}
          </div>
        </article>
      `).join('')}
    </div>
  `;

  // Make cards clickable
  app.querySelectorAll('.article-card').forEach(card => {
    card.addEventListener('click', () => {
      window.location.hash = card.dataset.href;
    });
  });
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
