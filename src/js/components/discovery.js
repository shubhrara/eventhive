/* Discovery Component for EventHive */
import { store } from '../state.js';

export function renderHome(container) {
  const { events, categories } = store.state;
  const trendingEvents = events.slice(0, 6);

  container.innerHTML = `
    <!-- Hero Section -->
    <section class="hero-section container">
      <div class="hero-left">
        <div class="hero-pill">
          <span>✨</span> A COMMUNITY-FIRST EVENT PLATFORM
        </div>
        <h1 class="hero-title">
          Discover local experiences <span class="highlight">worth showing up for.</span>
        </h1>
        <p class="hero-subtitle">
          EventHive brings together neighborhood workshops, meetups & hidden-gem venues — all in one beautifully organized place.
        </p>
        
        <div class="search-pill-box">
          <svg style="width:20px;height:20px;color:#9CA3AF;margin-right:10px" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
          </svg>
          <input type="text" id="hero-search-input" placeholder="Search yoga, coding, book clubs..." />
          <button class="btn btn-primary" id="hero-search-btn">Search</button>
        </div>

        <div class="hero-ctas">
          <button class="btn btn-gold btn-lg" id="btn-host-hero">Host an Event &rarr;</button>
          <button class="btn btn-outline-purple btn-lg" id="btn-list-venue-hero">List Your Venue</button>
        </div>
      </div>

      <div class="hero-right">
        <div class="hero-image-wrapper">
          <img src="https://images.unsplash.com/photo-1528605248644-14dd04022da1?w=900" alt="Community Event" />
          <div class="hero-live-badge">
            <div class="badge-tag">LIVE THIS WEEK</div>
            <div class="badge-text">${events.length * 40 + 8} events in your city</div>
          </div>
        </div>
      </div>
    </section>

    <!-- Browse By Category -->
    <section class="categories-section container">
      <div class="section-header">
        <div>
          <h2 class="section-title">Browse by category</h2>
          <p class="section-subtitle">Find your tribe. Explore what excites you.</p>
        </div>
      </div>

      <div class="categories-grid">
        ${categories.map(cat => `
          <div class="category-card" data-category="${cat.name}" style="background-color: ${cat.bg}; border-color: ${cat.border};">
            <div class="category-icon">${cat.icon}</div>
            <div class="category-title">${cat.name}</div>
          </div>
        `).join('')}
      </div>
    </section>

    <!-- Trending Events -->
    <section class="events-section container">
      <div class="section-header">
        <div>
          <h2 class="section-title">Trending this week</h2>
          <p class="section-subtitle">Popular events people are talking about.</p>
        </div>
        <a href="#discover" class="section-link">View all &rarr;</a>
      </div>

      <div class="events-grid">
        ${trendingEvents.map(event => renderEventCard(event)).join('')}
      </div>
    </section>

    <!-- Dual Promo Banners -->
    <section class="promo-banners-section container">
      <div class="promo-banners-grid">
        <div class="promo-banner promo-banner-purple">
          <div>
            <h3 class="promo-banner-title">Host events without the hassle.</h3>
            <p class="promo-banner-desc">Free event creation, real-time registrations, and a discovery boost from day one.</p>
          </div>
          <div>
            <button class="btn btn-gold btn-lg" id="promo-create-btn">Create your first event</button>
          </div>
        </div>

        <div class="promo-banner promo-banner-yellow">
          <div>
            <h3 class="promo-banner-title">Own an underused space?</h3>
            <p class="promo-banner-desc">Turn your café, studio, or garden into a booking opportunity. Reach organizers who need it.</p>
          </div>
          <div>
            <button class="btn btn-primary btn-lg" id="promo-list-venue-btn">List your venue</button>
          </div>
        </div>
      </div>
    </section>
  `;

  // Attach event handlers
  document.getElementById('hero-search-btn')?.addEventListener('click', () => {
    const query = document.getElementById('hero-search-input').value;
    window.location.hash = `#discover?q=${encodeURIComponent(query)}`;
  });

  document.getElementById('btn-host-hero')?.addEventListener('click', () => {
    window.location.hash = '#organizer';
  });

  document.getElementById('promo-create-btn')?.addEventListener('click', () => {
    window.location.hash = '#organizer';
  });

  document.getElementById('btn-list-venue-hero')?.addEventListener('click', () => {
    window.location.hash = '#venues';
  });

  document.getElementById('promo-list-venue-btn')?.addEventListener('click', () => {
    window.location.hash = '#venues';
  });

  document.querySelectorAll('.category-card').forEach(card => {
    card.addEventListener('click', () => {
      const cat = card.dataset.category;
      window.location.hash = `#discover?category=${encodeURIComponent(cat)}`;
    });
  });

  attachEventCardListeners(container);
}

export function renderDiscover(container, queryParams = {}) {
  const { events, categories } = store.state;
  
  let selectedCategory = queryParams.category || 'All';
  let searchQuery = queryParams.q || '';
  let selectedCity = 'Any';
  let priceFilter = 'Any';
  let sortBy = 'Newest';

  function filterAndRender() {
    let filtered = store.state.events.filter(e => {
      if (selectedCategory !== 'All' && e.category !== selectedCategory) return false;
      if (selectedCity !== 'Any' && e.city !== selectedCity) return false;
      if (priceFilter === 'Free' && !e.isFree) return false;
      if (priceFilter === 'Paid' && e.isFree) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return e.title.toLowerCase().includes(q) || 
               e.description.toLowerCase().includes(q) || 
               e.location.toLowerCase().includes(q);
      }
      return true;
    });

    if (sortBy === 'Popular') {
      filtered.sort((a, b) => b.registeredCount - a.registeredCount);
    } else if (sortBy === 'Rating') {
      filtered.sort((a, b) => b.rating - a.rating);
    }

    return filtered;
  }

  function updateView() {
    const filteredEvents = filterAndRender();

    container.innerHTML = `
      <div class="container discover-layout">
        <!-- Sidebar Filters -->
        <aside class="filter-sidebar">
          <div class="filter-title">
            <svg style="width:20px;height:20px;color:var(--color-purple-primary)" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"/>
            </svg>
            Filters
          </div>

          <div class="filter-group">
            <label class="filter-label">Category</label>
            <select class="select-input" id="filter-category">
              <option value="All" ${selectedCategory === 'All' ? 'selected' : ''}>All Categories</option>
              ${categories.map(c => `<option value="${c.name}" ${selectedCategory === c.name ? 'selected' : ''}>${c.name}</option>`).join('')}
            </select>
          </div>

          <div class="filter-group">
            <label class="filter-label">City</label>
            <select class="select-input" id="filter-city">
              <option value="Any">Any city</option>
              <option value="Pune" selected>Pune</option>
              <option value="Mumbai">Mumbai</option>
              <option value="Bengaluru">Bengaluru</option>
            </select>
          </div>

          <div class="filter-group">
            <label class="filter-label">Price</label>
            <label class="radio-option">
              <input type="radio" name="price" value="Any" ${priceFilter === 'Any' ? 'checked' : ''} /> Any
            </label>
            <label class="radio-option">
              <input type="radio" name="price" value="Free" ${priceFilter === 'Free' ? 'checked' : ''} /> Free
            </label>
            <label class="radio-option">
              <input type="radio" name="price" value="Paid" ${priceFilter === 'Paid' ? 'checked' : ''} /> Paid
            </label>
          </div>

          <div class="filter-group">
            <label class="filter-label">Sort By</label>
            <select class="select-input" id="filter-sort">
              <option value="Newest" ${sortBy === 'Newest' ? 'selected' : ''}>Newest</option>
              <option value="Popular" ${sortBy === 'Popular' ? 'selected' : ''}>Most Popular</option>
              <option value="Rating" ${sortBy === 'Rating' ? 'selected' : ''}>Highest Rated</option>
            </select>
          </div>

          <button class="btn btn-outline-purple btn-sm" id="clear-filters-btn" style="width:100%">Clear filters</button>
        </aside>

        <!-- Main Content Grid -->
        <main class="discover-main">
          <div class="discover-header-search">
            <h1>Discover events</h1>
            <p>Filter by category, price, and city to find your next experience.</p>
            
            <div class="search-pill-box" style="max-width: 100%;">
              <svg style="width:20px;height:20px;color:#9CA3AF;margin-right:10px" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
              </svg>
              <input type="text" id="discover-search-input" value="${searchQuery}" placeholder="Search events..." />
            </div>
          </div>

          <div style="font-size:14px;font-weight:700;color:var(--color-text-muted);margin-bottom:20px;">
            ${filteredEvents.length} events found
          </div>

          <div class="events-grid">
            ${filteredEvents.length > 0 ? 
              filteredEvents.map(event => renderEventCard(event)).join('') :
              `<div style="grid-column: 1 / -1; padding: 40px; text-align: center; background: white; border-radius: var(--radius-lg);">
                 <h3>No events found</h3>
                 <p style="color:var(--color-text-muted);margin-top:8px">Try clearing filters or searching for something else.</p>
               </div>`
            }
          </div>
        </main>
      </div>
    `;

    // Listeners inside discover
    document.getElementById('filter-category')?.addEventListener('change', (e) => {
      selectedCategory = e.target.value;
      updateView();
    });

    document.getElementById('filter-city')?.addEventListener('change', (e) => {
      selectedCity = e.target.value;
      updateView();
    });

    document.querySelectorAll('input[name="price"]').forEach(radio => {
      radio.addEventListener('change', (e) => {
        priceFilter = e.target.value;
        updateView();
      });
    });

    document.getElementById('filter-sort')?.addEventListener('change', (e) => {
      sortBy = e.target.value;
      updateView();
    });

    document.getElementById('discover-search-input')?.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      updateView();
    });

    document.getElementById('clear-filters-btn')?.addEventListener('click', () => {
      selectedCategory = 'All';
      searchQuery = '';
      selectedCity = 'Any';
      priceFilter = 'Any';
      sortBy = 'Newest';
      updateView();
    });

    attachEventCardListeners(container);
  }

  updateView();
}

export function renderEventCard(event) {
  return `
    <div class="event-card" data-id="${event.id}">
      <div class="event-card-image">
        <img src="${event.image}" alt="${event.title}" />
        <span class="badge-category">${event.category}</span>
        ${event.isFree ? `<span class="badge-free">FREE</span>` : ''}
      </div>

      <div class="event-card-body">
        <h3 class="event-card-title">${event.title}</h3>
        <div class="event-card-organizer">by ${event.organizer}</div>

        <div class="event-card-meta">
          <div class="meta-item">
            <span class="meta-icon">📅</span> ${event.date}
          </div>
          <div class="meta-item">
            <span class="meta-icon">📍</span> ${event.location}
          </div>
          <div class="meta-item">
            <span class="meta-icon">👥</span> ${event.registeredCount}/${event.totalSpots} spots
          </div>
        </div>

        <div class="event-card-footer">
          <div class="event-rating">
            <span class="star-icon">★</span>
            <span>${event.rating}</span>
            <span class="rating-count">(${event.reviewsCount})</span>
          </div>

          <div class="event-price">
            ${event.isFree ? 'Free' : `₹${event.price}`}
          </div>
        </div>
      </div>
    </div>
  `;
}

function attachEventCardListeners(container) {
  container.querySelectorAll('.event-card').forEach(card => {
    card.addEventListener('click', () => {
      const eventId = card.dataset.id;
      showEventDetailModal(eventId, container);
    });
  });
}

export function showEventDetailModal(eventId, container) {
  const event = store.state.events.find(e => e.id === eventId);
  if (!event) return;

  const isRegistered = store.state.currentUser.registrations.includes(eventId);

  const modalHtml = `
    <div class="modal-overlay active" id="event-modal">
      <div class="modal-card">
        <button class="modal-close-btn" id="close-modal-btn">&times;</button>
        <div style="height: 240px; position: relative;">
          <img src="${event.image}" style="width:100%;height:100%;object-fit:cover;" />
          <span class="badge-category" style="top:20px;left:20px;">${event.category}</span>
        </div>

        <div style="padding: 28px;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:12px;">
            <h2 style="font-size:24px;font-weight:800;max-width:75%;">${event.title}</h2>
            <span style="font-size:22px;font-weight:800;color:var(--color-purple-primary);">
              ${event.isFree ? 'Free' : `₹${event.price}`}
            </span>
          </div>

          <p style="color:var(--color-text-muted);font-size:14px;margin-bottom:20px;">
            Hosted by <strong>${event.organizer}</strong>
          </p>

          <div style="background:#F9FAFB;padding:16px;border-radius:var(--radius-md);display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:24px;font-size:14px;">
            <div><strong>📅 Date:</strong> ${event.date}</div>
            <div><strong>📍 Location:</strong> ${event.location}</div>
            <div><strong>👥 Capacity:</strong> ${event.registeredCount} / ${event.totalSpots} spots taken</div>
            <div><strong>⭐ Rating:</strong> ${event.rating} (${event.reviewsCount} reviews)</div>
          </div>

          <h4 style="font-size:16px;margin-bottom:8px;">About this Event</h4>
          <p style="color:var(--color-text-muted);font-size:14px;line-height:1.6;margin-bottom:24px;">
            ${event.description}
          </p>

          <div style="margin-bottom:28px;">
            <h4 style="font-size:16px;margin-bottom:12px;">Reviews (${event.reviews ? event.reviews.length : 0})</h4>
            ${event.reviews && event.reviews.length > 0 ? 
              event.reviews.map(r => `
                <div style="background:#F3F4F6;padding:12px 16px;border-radius:var(--radius-md);margin-bottom:8px;font-size:13px;">
                  <div style="display:flex;justify-content:space-between;font-weight:700;margin-bottom:4px;">
                    <span>${r.user}</span>
                    <span style="color:#F59E0B">★ ${r.rating}</span>
                  </div>
                  <p style="color:var(--color-text-main)">${r.comment}</p>
                </div>
              `).join('') :
              '<p style="font-size:13px;color:var(--color-text-muted);">No reviews yet. Attend and be the first to review!</p>'
            }
          </div>

          <div style="display:flex;gap:12px;">
            ${isRegistered ? `
              <button class="btn btn-outline-purple btn-lg" id="modal-cancel-btn" style="flex:1;">Cancel Registration</button>
            ` : `
              <button class="btn btn-gold btn-lg" id="modal-register-btn" style="flex:1;">Register Now &rarr;</button>
            `}
          </div>
        </div>
      </div>
    </div>
  `;

  const modalContainer = document.createElement('div');
  modalContainer.innerHTML = modalHtml;
  document.body.appendChild(modalContainer.firstElementChild);

  const modalOverlay = document.getElementById('event-modal');
  
  const closeModal = () => {
    modalOverlay.classList.remove('active');
    setTimeout(() => modalOverlay.remove(), 250);
  };

  document.getElementById('close-modal-btn')?.addEventListener('click', closeModal);

  document.getElementById('modal-register-btn')?.addEventListener('click', async () => {
    const res = await store.registerForEvent(eventId);
    if (res.success) {
      showToast(res.message);
      closeModal();
      window.dispatchEvent(new Event('stateChanged'));
      if (window.location.hash.includes('discover')) {
        renderDiscover(container);
      } else {
        renderHome(container);
      }
    } else {
      showToast(res.message, true);
    }
  });

  document.getElementById('modal-cancel-btn')?.addEventListener('click', async () => {
    const res = await store.cancelRegistration(eventId);
    showToast(res.message);
    closeModal();
    window.dispatchEvent(new Event('stateChanged'));
    if (window.location.hash.includes('discover')) {
      renderDiscover(container);
    } else {
      renderHome(container);
    }
  });
}

export function showToast(message, isError = false) {
  let toastContainer = document.querySelector('.toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);
  }

  const toast = document.createElement('div');
  toast.className = 'toast';
  if (isError) toast.style.borderLeftColor = '#EF4444';
  toast.innerHTML = `
    <span>${isError ? '⚠️' : '✅'}</span>
    <span>${message}</span>
  `;

  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = 'all 0.3s';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}
