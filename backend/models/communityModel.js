import { query } from '../database.js';

export async function getAllCommunities() {
  return await query('SELECT * FROM communities ORDER BY id ASC');
}
