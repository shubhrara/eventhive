/* Community Hubs Component for EventHive */
import { store } from '../state.js';
import { showToast } from './discovery.js';

export function renderCommunity(container) {
  const { communities } = store.state;

  container.innerHTML = `
    <div class="container" style="padding: 40px 24px 64px 24px;">
      <div style="margin-bottom:36px;">
        <span style="font-size:12px;font-weight:700;letter-spacing:1px;color:var(--color-purple-primary);text-transform:uppercase;">INTEREST HUBS & CLUBS</span>
        <h1 style="font-size:36px;font-weight:800;margin-top:4px;">Join local interest communities</h1>
        <p style="color:var(--color-text-muted);margin-top:4px;">Connect with members, discuss upcoming meetups, and stay updated with your local tribe.</p>
      </div>

      <div style="display:grid;grid-template-columns:repeat(3, 1fr);gap:28px;">
        ${communities.map(com => `
          <div style="background:white;border-radius:var(--radius-lg);overflow:hidden;border:1px solid var(--color-border-subtle);box-shadow:var(--shadow-sm);display:flex;flex-direction:column;">
            <div style="height:160px;position:relative;">
              <img src="${com.image}" style="width:100%;height:100%;object-fit:cover;" />
              <span class="badge-category" style="top:14px;left:14px;">${com.category}</span>
            </div>
            <div style="padding:20px;display:flex;flex-direction:column;flex-grow:1;">
              <h3 style="font-size:18px;font-weight:700;margin-bottom:6px;">${com.name}</h3>
              <div style="font-size:13px;color:var(--color-text-muted);margin-bottom:16px;">👥 ${com.members} Active Members</div>
              <button class="btn btn-outline-purple btn-join-community" data-name="${com.name}" style="margin-top:auto;">Join Hub &rarr;</button>
            </div>
          </div>
        `).join('')}
      </div>

      <!-- Discussion Board Simulator -->
      <div style="margin-top:56px;background:white;padding:32px;border-radius:var(--radius-xl);border:1px solid var(--color-border-subtle);box-shadow:var(--shadow-sm);">
        <h3 style="font-size:22px;font-weight:800;margin-bottom:8px;">💬 Community Discussion Board</h3>
        <p style="font-size:14px;color:var(--color-text-muted);margin-bottom:24px;">Recent posts from Pune Tech & Builders Hub</p>

        <div style="display:flex;flex-direction:column;gap:16px;margin-bottom:24px;">
          <div style="background:#F9FAFB;padding:16px;border-radius:var(--radius-lg);">
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:6px;">
              <strong style="font-size:14px;color:var(--color-purple-primary)">Rohan Deshmukh</strong>
              <span style="font-size:12px;color:var(--color-text-muted)">• 3 hours ago</span>
            </div>
            <p style="font-size:14px;color:var(--color-text-main)">Anyone attending the Indie Coding Meetup this Thursday at Cowrks? Looking to partner up for an AI side project!</p>
          </div>

          <div style="background:#F9FAFB;padding:16px;border-radius:var(--radius-lg);">
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:6px;">
              <strong style="font-size:14px;color:var(--color-purple-primary)">Ananya Sen</strong>
              <span style="font-size:12px;color:var(--color-text-muted)">• 1 day ago</span>
            </div>
            <p style="font-size:14px;color:var(--color-text-main)">Great session at the Watercolor workshop last weekend! Thanks to Rahul for hosting.</p>
          </div>
        </div>

        <div style="display:flex;gap:12px;">
          <input type="text" id="community-post-input" class="text-input" placeholder="Share a note with your community..." />
          <button class="btn btn-primary" id="community-post-btn">Post</button>
        </div>
      </div>
    </div>
  `;

  container.querySelectorAll('.btn-join-community').forEach(btn => {
    btn.addEventListener('click', () => {
      showToast(`Joined "${btn.dataset.name}" community!`);
    });
  });

  document.getElementById('community-post-btn')?.addEventListener('click', () => {
    const input = document.getElementById('community-post-input');
    if (input.value) {
      showToast('Posted message to community board!');
      input.value = '';
    }
  });
}
