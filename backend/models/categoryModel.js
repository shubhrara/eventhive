import { query } from '../database.js';

export async function getAllCategories() {
  return await query('SELECT * FROM categories ORDER BY id ASC');
}
