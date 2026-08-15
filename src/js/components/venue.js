/* Venue Marketplace Component for EventHive */
import { store } from '../state.js';
import { showToast } from './discovery.js';

export function renderVenues(container) {
  const { venues, currentUser, bookingRequests } = store.state;
  const isVenueOwner = currentUser.role === 'venue_owner';

  container.innerHTML = `
    <div class="container" style="padding: 40px 24px 64px 24px;">
      <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:36px;">
        <div>
          <span style="font-size:12px;font-weight:700;letter-spacing:1px;color:var(--color-purple-primary);text-transform:uppercase;">VENUE MARKETPLACE</span>
          <h1 style="font-size:36px;font-weight:800;margin-top:4px;">Find or list unique event spaces</h1>
          <p style="color:var(--color-text-muted);margin-top:4px;">Connect with local cafe, studio, and rooftop owners to host your community experiences.</p>
        </div>

        <button class="btn btn-gold btn-lg" id="btn-add-venue">
          + List Your Venue Space
        </button>
      </div>

      ${isVenueOwner ? `
        <!-- Venue Owner Management Dashboard Banner -->
        <div style="background:#FEFCE8;border:2px solid #FEF08A;padding:24px;border-radius:var(--radius-lg);margin-bottom:40px;">
          <h3 style="font-size:18px;font-weight:800;color:#854D0E;margin-bottom:12px;">🏠 Venue Owner Dashboard</h3>
          <p style="font-size:14px;color:#713F12;margin-bottom:16px;">Manage booking requests for your listed spaces.</p>
          
          <div style="display:flex;flex-direction:column;gap:12px;">
            ${bookingRequests.length > 0 ? 
              bookingRequests.map(req => {
                const venue = venues.find(v => v.id === req.venueId);
                return `
                  <div style="background:white;padding:16px;border-radius:var(--radius-md);display:flex;justify-content:space-between;align-items:center;box-shadow:var(--shadow-sm);">
                    <div>
                      <strong style="font-size:15px;color:var(--color-text-main)">"${req.eventName}"</strong>
                      <div style="font-size:13px;color:var(--color-text-muted)">Organizer: ${req.organizerName} | Venue: ${venue ? venue.name : 'Unknown'} | Date: ${req.requestedDate}</div>
                      <div style="font-size:13px;font-weight:700;color:var(--color-purple-primary)">Total Quote: ₹${req.totalAmount} (${req.hoursNeeded} hrs)</div>
                    </div>
                    <div style="display:flex;gap:8px;align-items:center;">
                      <span style="font-weight:700;font-size:13px;padding:4px 10px;border-radius:var(--radius-full);background:${req.status === 'Approved' ? '#DEF7EC' : (req.status === 'Rejected' ? '#FDE8E8' : '#FEF08A')};color:${req.status === 'Approved' ? '#03543F' : (req.status === 'Rejected' ? '#9B1C1C' : '#723B10')}">
                        ${req.status}
                      </span>
                      ${req.status === 'Pending' ? `
                        <button class="btn btn-primary btn-sm btn-approve-booking" data-id="${req.id}">Approve</button>
                        <button class="btn btn-outline-purple btn-sm btn-reject-booking" data-id="${req.id}">Reject</button>
                      ` : ''}
                    </div>
                  </div>
                `;
              }).join('') :
              '<p style="font-size:13px;color:#713F12;">No pending booking requests.</p>'
            }
          </div>
        </div>
      ` : ''}

      <!-- Venue Grid -->
      <div class="events-grid">
        ${venues.map(v => `
          <div class="event-card venue-card" data-id="${v.id}">
            <div class="event-card-image">
              <img src="${v.image}" alt="${v.name}" />
              <span class="badge-category">${v.type}</span>
              <span class="badge-free" style="background:var(--color-purple-primary)">Cap: ${v.capacity}</span>
            </div>

            <div class="event-card-body">
              <h3 class="event-card-title">${v.name}</h3>
              <div class="event-card-organizer">Owner: ${v.owner}</div>

              <div class="event-card-meta">
                <div class="meta-item"><span class="meta-icon">📍</span> ${v.location}</div>
                <div class="meta-item"><span class="meta-icon">✨</span> ${v.facilities.slice(0, 3).join(', ')}</div>
              </div>

              <div class="event-card-footer">
                <div style="font-size:13px;color:var(--color-text-muted)">Hourly Rate</div>
                <div class="event-price">₹${v.rate}/hr</div>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  // Attach handlers
  document.getElementById('btn-add-venue')?.addEventListener('click', () => {
    showAddVenueModal(container);
  });

  container.querySelectorAll('.venue-card').forEach(card => {
    card.addEventListener('click', () => {
      showVenueDetailModal(card.dataset.id);
    });
  });

  container.querySelectorAll('.btn-approve-booking').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      await store.updateBookingStatus(btn.dataset.id, 'Approved');
      showToast('Booking request approved!');
      renderVenues(container);
    });
  });

  container.querySelectorAll('.btn-reject-booking').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      await store.updateBookingStatus(btn.dataset.id, 'Rejected');
      showToast('Booking request rejected.');
      renderVenues(container);
    });
  });
}

export function showVenueDetailModal(venueId) {
  const venue = store.state.venues.find(v => v.id === venueId);
  if (!venue) return;

  const modalHtml = `
    <div class="modal-overlay active" id="venue-modal">
      <div class="modal-card">
        <button class="modal-close-btn" id="close-venue-modal">&times;</button>
        <div style="height:240px;position:relative;">
          <img src="${venue.image}" style="width:100%;height:100%;object-fit:cover;" />
          <span class="badge-category" style="top:20px;left:20px;">${venue.type}</span>
        </div>

        <div style="padding:28px;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:8px;">
            <h2 style="font-size:24px;font-weight:800;">${venue.name}</h2>
            <span style="font-size:22px;font-weight:800;color:var(--color-purple-primary);">₹${venue.rate}/hr</span>
          </div>

          <p style="color:var(--color-text-muted);font-size:14px;margin-bottom:20px;">
            Managed by <strong>${venue.owner}</strong> · Location: ${venue.location}
          </p>

          <div style="background:#F9FAFB;padding:16px;border-radius:var(--radius-md);margin-bottom:20px;">
            <strong style="font-size:14px;display:block;margin-bottom:8px;">Facilities & Features:</strong>
            <div style="display:flex;flex-wrap:wrap;gap:8px;">
              ${venue.facilities.map(f => `<span style="background:white;border:1px solid var(--color-border);padding:4px 10px;border-radius:var(--radius-full);font-size:12px;font-weight:600;">${f}</span>`).join('')}
            </div>
          </div>

          <h4 style="font-size:15px;margin-bottom:8px;">Space Description</h4>
          <p style="color:var(--color-text-muted);font-size:14px;line-height:1.6;margin-bottom:24px;">
            ${venue.description}
          </p>

          <div style="background:var(--color-purple-light);padding:20px;border-radius:var(--radius-lg);margin-bottom:24px;">
            <h4 style="font-size:15px;font-weight:700;color:var(--color-purple-primary);margin-bottom:12px;">Request Space Booking</h4>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px;">
              <div>
                <label style="font-size:12px;font-weight:700;">Event Name</label>
                <input type="text" id="req-event-name" class="text-input" placeholder="e.g. Pune Code Lab" />
              </div>
              <div>
                <label style="font-size:12px;font-weight:700;">Date</label>
                <input type="date" id="req-event-date" class="text-input" />
              </div>
            </div>
            <button class="btn btn-primary" id="btn-send-booking-req" style="width:100%">Send Booking Proposal &rarr;</button>
          </div>
        </div>
      </div>
    </div>
  `;

  const modalContainer = document.createElement('div');
  modalContainer.innerHTML = modalHtml;
  document.body.appendChild(modalContainer.firstElementChild);

  const modalOverlay = document.getElementById('venue-modal');
  const closeModal = () => {
    modalOverlay.classList.remove('active');
    setTimeout(() => modalOverlay.remove(), 250);
  };

  document.getElementById('close-venue-modal')?.addEventListener('click', closeModal);

  document.getElementById('btn-send-booking-req')?.addEventListener('click', async () => {
    const eventName = document.getElementById('req-event-name').value;
    const eventDate = document.getElementById('req-event-date').value;

    if (!eventName || !eventDate) {
      showToast('Please fill in event name and date', true);
      return;
    }

    try {
      const res = await fetch('http://localhost:5000/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          venueId: venue.id,
          organizerName: store.state.currentUser.name,
          eventName,
          requestedDate: eventDate,
          hoursNeeded: 3,
          totalAmount: venue.rate * 3
        })
      });
      if (res.ok) {
        await store.fetchInitialData();
        showToast('Booking proposal sent to venue owner!');
        closeModal();
      }
    } catch (e) {
      showToast('Failed to send booking request', true);
    }
  });
}

export function showAddVenueModal(mainContainer) {
  const modalHtml = `
    <div class="modal-overlay active" id="add-venue-modal">
      <div class="modal-card" style="padding:28px;">
        <button class="modal-close-btn" id="close-add-venue-modal">&times;</button>
        <h2 style="font-size:24px;font-weight:800;margin-bottom:8px;">List Your Venue Space</h2>
        <p style="color:var(--color-text-muted);font-size:14px;margin-bottom:24px;">Turn your café, studio, rooftop, or garden into a recurring community hub.</p>

        <form id="add-venue-form" style="display:flex;flex-direction:column;gap:16px;">
          <div>
            <label class="filter-label">Venue Name</label>
            <input type="text" id="v-name" class="text-input" placeholder="e.g. Skyline Rooftop Lounge" required />
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
            <div>
              <label class="filter-label">Venue Type</label>
              <select id="v-type" class="select-input">
                <option value="Café">Café</option>
                <option value="Studio">Studio</option>
                <option value="Rooftop">Rooftop</option>
                <option value="Coworking Space">Coworking Space</option>
                <option value="Community Hall">Community Hall</option>
              </select>
            </div>
            <div>
              <label class="filter-label">Capacity (People)</label>
              <input type="number" id="v-capacity" class="text-input" placeholder="e.g. 50" required />
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
            <div>
              <label class="filter-label">Hourly Rental Rate (₹)</label>
              <input type="number" id="v-rate" class="text-input" placeholder="e.g. 1500" required />
            </div>
            <div>
              <label class="filter-label">Location / Neighborhood</label>
              <input type="text" id="v-location" class="text-input" placeholder="e.g. Koregaon Park, Pune" required />
            </div>
          </div>

          <div>
            <label class="filter-label">Facilities (comma separated)</label>
            <input type="text" id="v-facilities" class="text-input" placeholder="Sound System, Projector, Wi-Fi, AC" />
          </div>

          <div>
            <label class="filter-label">Image URL</label>
            <input type="url" id="v-image" class="text-input" placeholder="https://images.unsplash.com/..." />
          </div>

          <div>
            <label class="filter-label">Description</label>
            <textarea id="v-desc" class="text-input" style="height:80px;" placeholder="Describe the atmosphere, equipment, and rules..."></textarea>
          </div>

          <button type="submit" class="btn btn-gold btn-lg" style="margin-top:8px;">Publish Venue Listing &rarr;</button>
        </form>
      </div>
    </div>
  `;

  const modalContainer = document.createElement('div');
  modalContainer.innerHTML = modalHtml;
  document.body.appendChild(modalContainer.firstElementChild);

  const modalOverlay = document.getElementById('add-venue-modal');
  const closeModal = () => {
    modalOverlay.classList.remove('active');
    setTimeout(() => modalOverlay.remove(), 250);
  };

  document.getElementById('close-add-venue-modal')?.addEventListener('click', closeModal);

  document.getElementById('add-venue-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const facilities = document.getElementById('v-facilities').value.split(',').map(f => f.trim()).filter(Boolean);

    await store.createVenue({
      name: document.getElementById('v-name').value,
      type: document.getElementById('v-type').value,
      capacity: Number(document.getElementById('v-capacity').value),
      rate: Number(document.getElementById('v-rate').value),
      location: document.getElementById('v-location').value,
      facilities: facilities.length > 0 ? facilities : ['Wi-Fi', 'Seating'],
      image: document.getElementById('v-image').value,
      description: document.getElementById('v-desc').value
    });

    await store.setRole('venue_owner');
    showToast('Venue successfully listed!');
    closeModal();
    if (mainContainer) renderVenues(mainContainer);
    window.location.hash = '#venues';
  });
}
