/* Main Client Router & Application Shell for EventHive */
import { store } from './state.js';
import { renderHome, renderDiscover } from './components/discovery.js';
import { renderVenues } from './components/venue.js';
import { renderOrganizer } from './components/organizer.js';
import { renderCommunity } from './components/community.js';
import { renderProfile } from './components/profile.js';

function parseHash() {
  const hash = window.location.hash.slice(1) || 'home';
  const [route, queryString] = hash.split('?');
  const params = {};

  if (queryString) {
    const urlParams = new URLSearchParams(queryString);
    for (const [key, value] of urlParams.entries()) {
      params[key] = value;
    }
  }

  return { route, params };
}

function updateNavigationActiveState(route) {
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.remove('active');
  });

  const activeLink = document.getElementById(`nav-${route}`);
  if (activeLink) {
    activeLink.classList.add('active');
  }
}

function updateHeaderRoleSwitcher() {
  const currentRole = store.state.currentUser.role;
  document.querySelectorAll('#header-role-switcher .role-btn').forEach(btn => {
    if (btn.dataset.role === currentRole) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });
}

function router() {
  const { route, params } = parseHash();
  const mainContent = document.getElementById('main-content');

  window.scrollTo(0, 0);
  updateNavigationActiveState(route);
  updateHeaderRoleSwitcher();

  switch (route) {
    case 'home':
      renderHome(mainContent);
      break;
    case 'discover':
      renderDiscover(mainContent, params);
      break;
    case 'venues':
      renderVenues(mainContent);
      break;
    case 'organizer':
      renderOrganizer(mainContent);
      break;
    case 'community':
      renderCommunity(mainContent);
      break;
    case 'profile':
      renderProfile(mainContent);
      break;
    default:
      renderHome(mainContent);
      break;
  }
}

// App Initialization
document.addEventListener('DOMContentLoaded', async () => {
  // Fetch initial data from REST API backend
  await store.fetchInitialData();

  // Listen for hash changes
  window.addEventListener('hashchange', router);

  // Listen for global state changes
  window.addEventListener('stateChanged', () => {
    updateHeaderRoleSwitcher();
  });

  store.subscribe(() => {
    updateHeaderRoleSwitcher();
  });

  // Header role buttons handler
  document.querySelectorAll('#header-role-switcher .role-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const role = btn.dataset.role;
      await store.setRole(role);
      router();
    });
  });

  // Initial render
  router();
});
