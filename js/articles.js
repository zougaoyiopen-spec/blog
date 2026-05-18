const MANIFEST_URL = 'articles/index.json';

export async function loadManifest() {
  const res = await fetch(MANIFEST_URL);
  if (!res.ok) throw new Error(`Failed to load manifest: ${res.status}`);
  return res.json();
}

export function renderSidebar(articles, currentFilter) {
  const sidebar = document.getElementById('sidebar');
  if (!sidebar) return;

  const categories = new Map();
  const tags = new Map();
  for (const a of articles) {
    categories.set(a.category, (categories.get(a.category) || 0) + 1);
    (a.tags || []).forEach(t => tags.set(t, (tags.get(t) || 0) + 1));
  }

  const sortedCats = [...categories.entries()].sort((a, b) => b[1] - a[1]);
  const sortedTags = [...tags.entries()].sort((a, b) => b[1] - a[1]);

  const activeType = currentFilter?.type;
  const activeVal = currentFilter?.value;

  sidebar.innerHTML = `
    <div class="sidebar-section">
      <h3>Categories</h3>
      ${sortedCats.map(([cat, count]) =>
        `<button class="sidebar-item${activeType === 'category' && activeVal === cat ? ' active' : ''}"
                 data-href="#/category/${encodeURIComponent(cat)}">
           ${escapeHtml(cat)} <span class="sidebar-count">${count}</span>
         </button>`
      ).join('')}
      ${sortedCats.length === 0 ? '<span class="sidebar-item" style="color:var(--text-muted)">None</span>' : ''}
    </div>
    <div class="sidebar-section">
      <h3>Tags</h3>
      ${sortedTags.map(([tag, count]) =>
        `<button class="sidebar-item${activeType === 'tag' && activeVal === tag ? ' active' : ''}"
                 data-href="#/tag/${encodeURIComponent(tag)}">
           #${escapeHtml(tag)} <span class="sidebar-count">${count}</span>
         </button>`
      ).join('')}
      ${sortedTags.length === 0 ? '<span class="sidebar-item" style="color:var(--text-muted)">None</span>' : ''}
    </div>
  `;

  // Delegate click for sidebar items
  sidebar.querySelectorAll('[data-href]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      window.location.hash = el.dataset.href;
    });
  });
}

export function renderArticleList(articles, filter) {
  const app = document.getElementById('app');
  let filtered = articles;

  let heading = 'All Articles';
  if (filter) {
    const label = filter.type === 'category' ? 'Category' : 'Tag';
    heading = `${label}: ${escapeHtml(filter.value)}`;
    filtered = articles.filter(a => {
      if (filter.type === 'category') return a.category === filter.value;
      if (filter.type === 'tag') return (a.tags || []).includes(filter.value);
      return true;
    });
  }

  if (filtered.length === 0) {
    app.innerHTML = `
      <div class="empty">
        <p>No articles found${filter ? ` for ${filter.type} "${escapeHtml(filter.value)}"` : ''}.</p>
        ${filter ? '<p><a href="#/">← View all articles</a></p>' : ''}
      </div>`;
    return;
  }

  app.innerHTML = `
    <div class="article-list-header">
      <h2>${heading}</h2>
      <p>${filtered.length} article${filtered.length > 1 ? 's' : ''}</p>
    </div>
    <div class="article-grid">
      ${filtered.map(a => `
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

  // Make entire card clickable
  app.querySelectorAll('.article-card').forEach(card => {
    card.addEventListener('click', () => {
      window.location.hash = card.dataset.href;
    });
  });
}

export async function renderArticleDetail(articles, id) {
  const app = document.getElementById('app');
  const article = articles.find(a => a.id === id);

  if (!article) {
    app.innerHTML = `
      <div class="not-found">
        <h2>Article Not Found</h2>
        <p>The article "${escapeHtml(id)}" doesn't exist.</p>
        <p><a href="#/">← Back to Home</a></p>
      </div>`;
    return;
  }

  app.innerHTML = `
    <article class="article-detail">
      <a href="#/" class="back-link">← Back to Home</a>
      <h1>${escapeHtml(article.title)}</h1>
      <div class="meta">
        <span>${escapeHtml(article.date)}</span>
        <a href="#/category/${encodeURIComponent(article.category)}" class="tag">${escapeHtml(article.category)}</a>
        ${(article.tags || []).map(t =>
          `<a href="#/tag/${encodeURIComponent(t)}" class="tag">#${escapeHtml(t)}</a>`
        ).join('')}
      </div>
      <div class="article-body loading">Loading content...</div>
    </article>
  `;

  try {
    const res = await fetch(`articles/${article.file}`);
    if (!res.ok) throw new Error(`Failed to load article: ${res.status}`);
    const md = await res.text();
    const html = marked.parse(md);
    app.querySelector('.article-body').innerHTML = html;
    app.querySelector('.article-body').classList.remove('loading');
  } catch (err) {
    app.querySelector('.article-body').innerHTML =
      '<div class="error"><p>Failed to load article content.</p></div>';
  }
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
