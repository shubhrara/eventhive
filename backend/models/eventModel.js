import { query, getOne, run } from '../database.js';

export async function getAllEvents() {
  const events = await query('SELECT * FROM events ORDER BY id DESC');
  
  for (const event of events) {
    event.isFree = Boolean(event.is_free);
    event.totalSpots = event.total_spots;
    event.registeredCount = event.registered_count;
    event.organizerId = event.organizer_id;
    event.venueId = event.venue_id;
    event.reviewsCount = event.reviews_count;

    // Fetch reviews for each event
    const reviews = await query('SELECT * FROM reviews WHERE event_id = ? ORDER BY id DESC', [event.id]);
    event.reviews = reviews.map(r => ({
      id: r.id,
      user: r.user,
      rating: r.rating,
      comment: r.comment,
      date: r.created_at
    }));
  }

  return events;
}

export async function getEventById(id) {
  const event = await getOne('SELECT * FROM events WHERE id = ?', [id]);
  if (!event) return null;

  event.isFree = Boolean(event.is_free);
  event.totalSpots = event.total_spots;
  event.registeredCount = event.registered_count;
  event.organizerId = event.organizer_id;
  event.venueId = event.venue_id;
  event.reviewsCount = event.reviews_count;

  const reviews = await query('SELECT * FROM reviews WHERE event_id = ? ORDER BY id DESC', [id]);
  event.reviews = reviews.map(r => ({
    id: r.id,
    user: r.user,
    rating: r.rating,
    comment: r.comment,
    date: r.created_at
  }));

  return event;
}

export async function createEvent(eventData) {
  const id = 'evt_' + Date.now();
  const {
    organizerId = 'usr_1',
    organizer = 'Priya Sharma',
    title,
    description = '',
    category,
    date,
    city = 'Pune',
    location,
    totalSpots = 30,
    price = 0,
    isFree = price === 0,
    venueId = null,
    image = 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=800'
  } = eventData;

  await run(
    `INSERT INTO events (id, organizer_id, organizer, title, description, category, date, raw_date, city, location, total_spots, registered_count, price, is_free, rating, reviews_count, venue_id, image)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, 5.0, 0, ?, ?)`,
    [id, organizerId, organizer, title, description, category, date, new Date().toISOString(), city, location, totalSpots, price, isFree ? 1 : 0, venueId, image]
  );

  return getEventById(id);
}

export async function updateEvent(id, eventData) {
  const event = await getEventById(id);
  if (!event) return null;

  const { title, description, category, date, location, totalSpots, price, image } = eventData;

  await run(
    `UPDATE events SET
       title = COALESCE(?, title),
       description = COALESCE(?, description),
       category = COALESCE(?, category),
       date = COALESCE(?, date),
       location = COALESCE(?, location),
       total_spots = COALESCE(?, total_spots),
       price = COALESCE(?, price),
       is_free = ?,
       image = COALESCE(?, image)
     WHERE id = ?`,
    [title, description, category, date, location, totalSpots, price, price === 0 ? 1 : 0, image, id]
  );

  return getEventById(id);
}

export async function deleteEvent(id) {
  const result = await run('DELETE FROM events WHERE id = ?', [id]);
  return result.changes > 0;
}

export async function registerUserForEvent(eventId, userId = 'usr_1') {
  const event = await getEventById(eventId);
  if (!event) throw new Error('Event not found');

  const existing = await getOne('SELECT * FROM registrations WHERE user_id = ? AND event_id = ?', [userId, eventId]);
  if (existing) {
    throw new Error('Already registered for this event!');
  }

  if (event.registeredCount >= event.totalSpots) {
    throw new Error('Sorry, this event is fully booked!');
  }

  const regId = 'reg_' + Date.now();
  await run('INSERT INTO registrations (id, user_id, event_id) VALUES (?, ?, ?)', [regId, userId, eventId]);
  await run('UPDATE events SET registered_count = registered_count + 1 WHERE id = ?', [eventId]);

  return getEventById(eventId);
}

export async function cancelRegistration(eventId, userId = 'usr_1') {
  const existing = await getOne('SELECT * FROM registrations WHERE user_id = ? AND event_id = ?', [userId, eventId]);
  if (existing) {
    await run('DELETE FROM registrations WHERE id = ?', [existing.id]);
    await run('UPDATE events SET registered_count = MAX(0, registered_count - 1) WHERE id = ?', [eventId]);
  }
  return getEventById(eventId);
}

export async function addReview(eventId, rating, comment, userId = 'usr_1', userName = 'Priya Sharma') {
  const event = await getEventById(eventId);
  if (!event) throw new Error('Event not found');

  const revId = 'rev_' + Date.now();
  const dateStr = 'Just now';

  await run(
    'INSERT INTO reviews (id, event_id, user_id, user, rating, comment, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [revId, eventId, userId, userName, Number(rating), comment, dateStr]
  );

  // Recalculate average rating
  const revs = await query('SELECT rating FROM reviews WHERE event_id = ?', [eventId]);
  const newCount = revs.length;
  const sum = revs.reduce((acc, r) => acc + r.rating, 0);
  const newRating = Number((sum / newCount).toFixed(1));

  await run('UPDATE events SET rating = ?, reviews_count = ? WHERE id = ?', [newRating, newCount, eventId]);

  return getEventById(eventId);
}
