/* Profile & Dashboard Component for EventHive */
import { store } from '../state.js';
import { showToast } from './discovery.js';

export function renderProfile(container) {
  const { currentUser, events } = store.state;
  const registeredEvents = events.filter(e => currentUser.registrations.includes(e.id));

  container.innerHTML = `
    <div class="container" style="padding: 40px 24px 64px 24px;">
      <!-- Profile Header -->
      <div style="background:white;padding:32px;border-radius:var(--radius-xl);border:1px solid var(--color-border-subtle);box-shadow:var(--shadow-sm);display:flex;align-items:center;justify-content:space-between;margin-bottom:40px;">
        <div style="display:flex;align-items:center;gap:20px;">
          <img src="${currentUser.avatar}" style="width:72px;height:72px;border-radius:50%;object-fit:cover;border:3px solid var(--color-purple-primary);" />
          <div>
            <h1 style="font-size:26px;font-weight:800;">${currentUser.name}</h1>
            <p style="color:var(--color-text-muted);font-size:14px;">${currentUser.email} · Active Community Member</p>
            <div style="display:flex;gap:6px;margin-top:8px;">
              ${currentUser.interests.map(i => `<span style="background:var(--color-purple-light);color:var(--color-purple-primary);padding:3px 10px;border-radius:var(--radius-full);font-size:12px;font-weight:600;">${i}</span>`).join('')}
            </div>
          </div>
        </div>

        <div style="text-align:right;">
          <label style="font-size:12px;font-weight:700;color:var(--color-text-muted);display:block;margin-bottom:6px;">Current Role Persona</label>
          <div class="role-switcher" style="display:inline-flex;">
            <button class="role-btn ${currentUser.role === 'attendee' ? 'active' : ''}" data-role="attendee">Attendee</button>
            <button class="role-btn ${currentUser.role === 'organizer' ? 'active' : ''}" data-role="organizer">Organizer</button>
            <button class="role-btn ${currentUser.role === 'venue_owner' ? 'active' : ''}" data-role="venue_owner">Venue Owner</button>
          </div>
        </div>
      </div>

      <!-- Registrations Section -->
      <h2 style="font-size:24px;font-weight:800;margin-bottom:20px;">Your Event Passes & Registrations (${registeredEvents.length})</h2>

      ${registeredEvents.length > 0 ? `
        <div class="events-grid" style="margin-bottom:48px;">
          ${registeredEvents.map(evt => `
            <div style="background:white;border-radius:var(--radius-lg);border:1px solid var(--color-border-subtle);overflow:hidden;box-shadow:var(--shadow-sm);display:flex;flex-direction:column;">
              <div style="height:140px;position:relative;">
                <img src="${evt.image}" style="width:100%;height:100%;object-fit:cover;" />
                <span class="badge-category" style="top:12px;left:12px;">${evt.category}</span>
              </div>
              <div style="padding:18px;display:flex;flex-direction:column;flex-grow:1;">
                <h3 style="font-size:16px;font-weight:700;margin-bottom:6px;">${evt.title}</h3>
                <div style="font-size:12px;color:var(--color-text-muted);margin-bottom:12px;">📅 ${evt.date} · 📍 ${evt.location}</div>
                <div style="display:flex;gap:8px;margin-top:auto;">
                  <button class="btn btn-outline-purple btn-sm btn-leave-review" data-id="${evt.id}" style="flex:1;">Write Review</button>
                  <button class="btn btn-ghost btn-sm btn-cancel-reg" data-id="${evt.id}" style="color:#EF4444">Cancel</button>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      ` : `
        <div style="background:white;padding:40px;border-radius:var(--radius-lg);text-align:center;margin-bottom:48px;">
          <p style="color:var(--color-text-muted);">You haven't registered for any upcoming events yet.</p>
          <a href="#discover" class="btn btn-gold" style="margin-top:16px;">Discover Events &rarr;</a>
        </div>
      `}
    </div>
  `;

  // Handlers
  container.querySelectorAll('.role-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const role = btn.dataset.role;
      await store.setRole(role);
      showToast(`Switched persona to ${role.replace('_', ' ').toUpperCase()}`);
      renderProfile(container);
    });
  });

  container.querySelectorAll('.btn-cancel-reg').forEach(btn => {
    btn.addEventListener('click', async () => {
      const res = await store.cancelRegistration(btn.dataset.id);
      showToast(res.message);
      renderProfile(container);
    });
  });

  container.querySelectorAll('.btn-leave-review').forEach(btn => {
    btn.addEventListener('click', () => {
      showReviewModal(btn.dataset.id, container);
    });
  });
}

function showReviewModal(eventId, mainContainer) {
  const event = store.state.events.find(e => e.id === eventId);
  if (!event) return;

  const modalHtml = `
    <div class="modal-overlay active" id="review-modal">
      <div class="modal-card" style="padding:28px;">
        <button class="modal-close-btn" id="close-review-modal">&times;</button>
        <h3 style="font-size:22px;font-weight:800;margin-bottom:6px;">Rate & Review Event</h3>
        <p style="font-size:14px;color:var(--color-text-muted);margin-bottom:20px;">"${event.title}"</p>

        <form id="review-form">
          <div style="margin-bottom:16px;">
            <label class="filter-label">Rating (1 to 5 Stars)</label>
            <select id="rev-rating" class="select-input">
              <option value="5">⭐⭐⭐⭐⭐ (5 - Excellent)</option>
              <option value="4">⭐⭐⭐⭐ (4 - Great)</option>
              <option value="3">⭐⭐⭐ (3 - Average)</option>
              <option value="2">⭐⭐ (2 - Below Average)</option>
              <option value="1">⭐ (1 - Poor)</option>
            </select>
          </div>

          <div style="margin-bottom:20px;">
            <label class="filter-label">Feedback & Experience</label>
            <textarea id="rev-comment" class="text-input" style="height:90px;" placeholder="What did you enjoy most about this workshop/meetup?" required></textarea>
          </div>

          <button type="submit" class="btn btn-gold btn-lg" style="width:100%;">Submit Review &rarr;</button>
        </form>
      </div>
    </div>
  `;

  const modalContainer = document.createElement('div');
  modalContainer.innerHTML = modalHtml;
  document.body.appendChild(modalContainer.firstElementChild);

  const modalOverlay = document.getElementById('review-modal');
  const closeModal = () => {
    modalOverlay.classList.remove('active');
    setTimeout(() => modalOverlay.remove(), 250);
  };

  document.getElementById('close-review-modal')?.addEventListener('click', closeModal);

  document.getElementById('review-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const rating = document.getElementById('rev-rating').value;
    const comment = document.getElementById('rev-comment').value;

    await store.addReview(eventId, rating, comment);
    showToast('Review submitted successfully!');
    closeModal();
    renderProfile(mainContainer);
  });
}
