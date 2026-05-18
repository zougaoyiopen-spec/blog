import { loadManifest, renderArticleList, renderArticleDetail, renderSidebar } from './articles.js';
import { initSearch } from './search.js';

// Global application state
const App = {
  articles: [],
  currentFilter: null,
};

function parseRoute(hash) {
  const path = hash.replace(/^#/, '') || '/';
  const [_, section, ...rest] = path.split('/');
  const param = rest.join('/');

  if (path === '/' || path === '') return { page: 'home' };
  if (section === 'article' && param) return { page: 'article', id: param };
  if (section === 'category' && param) return { page: 'category', value: decodeURIComponent(param) };
  if (section === 'tag' && param) return { page: 'tag', value: decodeURIComponent(param) };
  return { page: 'not-found' };
}

async function handleRoute() {
  const route = parseRoute(window.location.hash);
  const app = document.getElementById('app');

  if (App.articles.length === 0) {
    app.innerHTML = '<div class="loading">Loading...</div>';
    try {
      App.articles = await loadManifest();
      window.__appArticles = App.articles;
    } catch (err) {
      app.innerHTML = '<div class="error"><p>Failed to load articles. Please try again.</p></div>';
      return;
    }
  }

  switch (route.page) {
    case 'home':
      renderSidebar(App.articles, null);
      renderArticleList(App.articles, null);
      break;
    case 'article':
      renderSidebar(App.articles, null);
      await renderArticleDetail(App.articles, route.id);
      break;
    case 'category':
      App.currentFilter = { type: 'category', value: route.value };
      renderSidebar(App.articles, App.currentFilter);
      renderArticleList(App.articles, App.currentFilter);
      break;
    case 'tag':
      App.currentFilter = { type: 'tag', value: route.value };
      renderSidebar(App.articles, App.currentFilter);
      renderArticleList(App.articles, App.currentFilter);
      break;
    default:
      app.innerHTML = `
        <div class="not-found">
          <h2>Page Not Found</h2>
          <p>The page you're looking for doesn't exist.</p>
          <p><a href="#/">← Back to Home</a></p>
        </div>`;
      break;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.addEventListener('hashchange', handleRoute);
  handleRoute();
  initSearch();
});
