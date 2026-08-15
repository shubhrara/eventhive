/* Organizer Component for EventHive */
import { store } from '../state.js';
import { showToast } from './discovery.js';

export function renderOrganizer(container) {
  const { events, currentUser, venues, bookingRequests } = store.state;
  const myEvents = events.filter(e => e.organizerId === currentUser.id || e.organizer === currentUser.name);

  container.innerHTML = `
    <div class="container" style="padding: 40px 24px 64px 24px;">
      <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:36px;">
        <div>
          <span style="font-size:12px;font-weight:700;letter-spacing:1px;color:var(--color-purple-primary);text-transform:uppercase;">ORGANIZER HUB</span>
          <h1 style="font-size:36px;font-weight:800;margin-top:4px;">Host & Manage Your Events</h1>
          <p style="color:var(--color-text-muted);margin-top:4px;">Publish community meetups, track participant registrations, and link venues seamlessly.</p>
        </div>

        <button class="btn btn-gold btn-lg" id="btn-create-event">
          + Create New Event
        </button>
      </div>

      <!-- Stats Summary Grid -->
      <div style="display:grid;grid-template-columns:repeat(4, 1fr);gap:20px;margin-bottom:40px;">
        <div style="background:white;padding:24px;border-radius:var(--radius-lg);border:1px solid var(--color-border-subtle);box-shadow:var(--shadow-sm);">
          <div style="font-size:13px;color:var(--color-text-muted);font-weight:600;">Total Events Hosted</div>
          <div style="font-size:32px;font-weight:800;color:var(--color-purple-primary);margin-top:4px;">${myEvents.length}</div>
        </div>

        <div style="background:white;padding:24px;border-radius:var(--radius-lg);border:1px solid var(--color-border-subtle);box-shadow:var(--shadow-sm);">
          <div style="font-size:13px;color:var(--color-text-muted);font-weight:600;">Total Registrations</div>
          <div style="font-size:32px;font-weight:800;color:#10B981;margin-top:4px;">
            ${myEvents.reduce((acc, e) => acc + e.registeredCount, 0)}
          </div>
        </div>

        <div style="background:white;padding:24px;border-radius:var(--radius-lg);border:1px solid var(--color-border-subtle);box-shadow:var(--shadow-sm);">
          <div style="font-size:13px;color:var(--color-text-muted);font-weight:600;">Average Rating</div>
          <div style="font-size:32px;font-weight:800;color:#F59E0B;margin-top:4px;">
            ★ ${myEvents.length > 0 ? (myEvents.reduce((acc, e) => acc + e.rating, 0) / myEvents.length).toFixed(1) : '5.0'}
          </div>
        </div>

        <div style="background:white;padding:24px;border-radius:var(--radius-lg);border:1px solid var(--color-border-subtle);box-shadow:var(--shadow-sm);">
          <div style="font-size:13px;color:var(--color-text-muted);font-weight:600;">Venue Proposals</div>
          <div style="font-size:32px;font-weight:800;color:var(--color-text-main);margin-top:4px;">
            ${bookingRequests.length}
          </div>
        </div>
      </div>

      <!-- My Hosted Events Table/List -->
      <h3 style="font-size:22px;font-weight:800;margin-bottom:20px;">Your Active & Upcoming Events</h3>

      <div style="background:white;border-radius:var(--radius-lg);border:1px solid var(--color-border-subtle);box-shadow:var(--shadow-sm);overflow:hidden;">
        ${myEvents.length > 0 ? `
          <table style="width:100%;border-collapse:collapse;text-align:left;font-size:14px;">
            <thead>
              <tr style="background:#F9FAFB;border-bottom:1px solid var(--color-border-subtle);color:var(--color-text-muted);font-size:12px;text-transform:uppercase;">
                <th style="padding:16px 24px;">Event Details</th>
                <th style="padding:16px 24px;">Category</th>
                <th style="padding:16px 24px;">Date & Time</th>
                <th style="padding:16px 24px;">Capacity</th>
                <th style="padding:16px 24px;">Price</th>
                <th style="padding:16px 24px;">Action</th>
              </tr>
            </thead>
            <tbody>
              ${myEvents.map(evt => `
                <tr style="border-bottom:1px solid var(--color-border-subtle);">
                  <td style="padding:16px 24px;display:flex;align-items:center;gap:12px;">
                    <img src="${evt.image}" style="width:48px;height:48px;border-radius:var(--radius-md);object-fit:cover;" />
                    <div>
                      <strong style="font-size:15px;color:var(--color-text-main);">${evt.title}</strong>
                      <div style="font-size:12px;color:var(--color-text-muted);">${evt.location}</div>
                    </div>
                  </td>
                  <td style="padding:16px 24px;"><span class="badge-category" style="position:static;">${evt.category}</span></td>
                  <td style="padding:16px 24px;font-weight:500;">${evt.date}</td>
                  <td style="padding:16px 24px;">
                    <span style="font-weight:700;color:var(--color-purple-primary)">${evt.registeredCount}</span> / ${evt.totalSpots} spots
                  </td>
                  <td style="padding:16px 24px;font-weight:700;">${evt.isFree ? 'Free' : `₹${evt.price}`}</td>
                  <td style="padding:16px 24px;">
                    <button class="btn btn-outline-purple btn-sm btn-view-roster" data-id="${evt.id}">Roster (${evt.registeredCount})</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        ` : `
          <div style="padding:48px;text-align:center;">
            <p style="color:var(--color-text-muted);font-size:15px;">You haven't hosted any events yet.</p>
            <button class="btn btn-gold" id="btn-create-first-event" style="margin-top:16px;">Create Your First Event &rarr;</button>
          </div>
        `}
      </div>
    </div>
  `;

  // Attach handlers
  document.getElementById('btn-create-event')?.addEventListener('click', () => showCreateEventModal(container));
  document.getElementById('btn-create-first-event')?.addEventListener('click', () => showCreateEventModal(container));

  container.querySelectorAll('.btn-view-roster').forEach(btn => {
    btn.addEventListener('click', () => {
      showRosterModal(btn.dataset.id);
    });
  });
}

export function showCreateEventModal(mainContainer) {
  const { categories, venues } = store.state;

  const modalHtml = `
    <div class="modal-overlay active" id="create-event-modal">
      <div class="modal-card" style="padding:32px;">
        <button class="modal-close-btn" id="close-create-event-modal">&times;</button>
        <h2 style="font-size:26px;font-weight:800;margin-bottom:6px;">Create & Publish Event</h2>
        <p style="color:var(--color-text-muted);font-size:14px;margin-bottom:24px;">Set up your community experience details and link a venue if needed.</p>

        <form id="create-event-form" style="display:flex;flex-direction:column;gap:18px;">
          <div>
            <label class="filter-label">Event Title</label>
            <input type="text" id="ce-title" class="text-input" placeholder="e.g. Pune Urban Sketching Walk" required />
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
            <div>
              <label class="filter-label">Category</label>
              <select id="ce-category" class="select-input">
                ${categories.map(c => `<option value="${c.name}">${c.name}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="filter-label">City</label>
              <input type="text" id="ce-city" class="text-input" value="Pune" required />
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
            <div>
              <label class="filter-label">Date & Time String</label>
              <input type="text" id="ce-date" class="text-input" placeholder="e.g. Jul 28 · 17:00" required />
            </div>
            <div>
              <label class="filter-label">Total Seats / Capacity</label>
              <input type="number" id="ce-spots" class="text-input" placeholder="e.g. 30" required />
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
            <div>
              <label class="filter-label">Ticket Price (₹ - 0 for Free)</label>
              <input type="number" id="ce-price" class="text-input" placeholder="0" required />
            </div>
            <div>
              <label class="filter-label">Select Venue (Optional)</label>
              <select id="ce-venue" class="select-input">
                <option value="">No Venue / Custom Location</option>
                ${venues.map(v => `<option value="${v.id}">${v.name} (${v.location})</option>`).join('')}
              </select>
            </div>
          </div>

          <div>
            <label class="filter-label">Exact Location / Address</label>
            <input type="text" id="ce-location" class="text-input" placeholder="e.g. Rhythm Dance Studio, Kothrud, Pune" required />
          </div>

          <div>
            <label class="filter-label">Cover Image URL</label>
            <input type="url" id="ce-image" class="text-input" placeholder="https://images.unsplash.com/..." />
          </div>

          <div>
            <label class="filter-label">Event Description</label>
            <textarea id="ce-desc" class="text-input" style="height:90px;" placeholder="What should participants expect? What should they bring?"></textarea>
          </div>

          <button type="submit" class="btn btn-gold btn-lg" style="margin-top:8px;">Publish Community Event &rarr;</button>
        </form>
      </div>
    </div>
  `;

  const modalContainer = document.createElement('div');
  modalContainer.innerHTML = modalHtml;
  document.body.appendChild(modalContainer.firstElementChild);

  const modalOverlay = document.getElementById('create-event-modal');
  const closeModal = () => {
    modalOverlay.classList.remove('active');
    setTimeout(() => modalOverlay.remove(), 250);
  };

  document.getElementById('close-create-event-modal')?.addEventListener('click', closeModal);

  document.getElementById('ce-venue')?.addEventListener('change', (e) => {
    const venue = venues.find(v => v.id === e.target.value);
    if (venue) {
      document.getElementById('ce-location').value = `${venue.name}, ${venue.location}`;
    }
  });

  document.getElementById('create-event-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const priceVal = Number(document.getElementById('ce-price').value);

    const res = await store.createEvent({
      title: document.getElementById('ce-title').value,
      category: document.getElementById('ce-category').value,
      city: document.getElementById('ce-city').value,
      date: document.getElementById('ce-date').value,
      totalSpots: Number(document.getElementById('ce-spots').value),
      price: priceVal,
      isFree: priceVal === 0,
      venueId: document.getElementById('ce-venue').value || null,
      location: document.getElementById('ce-location').value,
      image: document.getElementById('ce-image').value,
      description: document.getElementById('ce-desc').value
    });

    if (res.success) {
      await store.setRole('organizer');
      showToast('Event published successfully!');
      closeModal();
      if (mainContainer) renderOrganizer(mainContainer);
      window.location.hash = '#organizer';
    } else {
      showToast(res.message || 'Failed to publish event', true);
    }
  });
}

function showRosterModal(eventId) {
  const event = store.state.events.find(e => e.id === eventId);
  if (!event) return;

  const modalHtml = `
    <div class="modal-overlay active" id="roster-modal">
      <div class="modal-card" style="padding:28px;">
        <button class="modal-close-btn" id="close-roster-modal">&times;</button>
        <h3 style="font-size:20px;font-weight:800;">Participant Roster</h3>
        <p style="font-size:13px;color:var(--color-text-muted);margin-bottom:20px;">${event.title} (${event.registeredCount} confirmed)</p>

        <div style="background:#F9FAFB;border-radius:var(--radius-md);padding:16px;">
          <div style="font-size:14px;font-weight:700;margin-bottom:12px;">Registered Attendees:</div>
          <ul style="list-style:none;display:flex;flex-direction:column;gap:10px;">
            <li style="display:flex;align-items:center;justify-content:space-between;background:white;padding:10px;border-radius:var(--radius-sm);font-size:14px;">
              <span>👤 Priya Sharma (Host/Self)</span>
              <span style="color:#10B981;font-weight:600;font-size:12px;">Confirmed</span>
            </li>
            <li style="display:flex;align-items:center;justify-content:space-between;background:white;padding:10px;border-radius:var(--radius-sm);font-size:14px;">
              <span>👤 Aarav Patel</span>
              <span style="color:#10B981;font-weight:600;font-size:12px;">Confirmed</span>
            </li>
            <li style="display:flex;align-items:center;justify-content:space-between;background:white;padding:10px;border-radius:var(--radius-sm);font-size:14px;">
              <span>👤 Sunita Rao</span>
              <span style="color:#10B981;font-weight:600;font-size:12px;">Confirmed</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  `;

  const modalContainer = document.createElement('div');
  modalContainer.innerHTML = modalHtml;
  document.body.appendChild(modalContainer.firstElementChild);

  const modalOverlay = document.getElementById('roster-modal');
  const closeModal = () => {
    modalOverlay.classList.remove('active');
    setTimeout(() => modalOverlay.remove(), 250);
  };

  document.getElementById('close-roster-modal')?.addEventListener('click', closeModal);
}
