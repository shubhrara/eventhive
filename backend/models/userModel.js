import { query, getOne, run } from '../database.js';

export async function getUserById(id) {
  const user = await getOne('SELECT * FROM users WHERE id = ?', [id]);
  if (user) {
    if (user.interests) {
      try {
        user.interests = JSON.parse(user.interests);
      } catch (e) {
        user.interests = [];
      }
    } else {
      user.interests = [];
    }

    const regs = await query('SELECT event_id FROM registrations WHERE user_id = ?', [id]);
    user.registrations = regs.map(r => r.event_id);
    user.savedEvents = [];
  }
  return user;
}

export async function updateUserRole(id, role) {
  await run('UPDATE users SET role = ? WHERE id = ?', [role, id]);
  return getUserById(id);
}
