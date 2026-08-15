import { query, getOne, run } from '../database.js';

export async function getAllBookings() {
  const requests = await query('SELECT * FROM booking_requests ORDER BY id DESC');
  return requests.map(r => ({
    id: r.id,
    venueId: r.venue_id,
    organizerName: r.organizer_name,
    eventName: r.event_name,
    requestedDate: r.requested_date,
    hoursNeeded: r.hours_needed,
    totalAmount: r.total_amount,
    status: r.status
  }));
}

export async function createBookingRequest(data) {
  const id = 'br_' + Date.now();
  const {
    venueId,
    organizerName = 'Priya Sharma',
    eventName,
    requestedDate,
    hoursNeeded = 3,
    totalAmount = 0
  } = data;

  await run(
    `INSERT INTO booking_requests (id, venue_id, organizer_name, event_name, requested_date, hours_needed, total_amount, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'Pending')`,
    [id, venueId, organizerName, eventName, requestedDate, hoursNeeded, totalAmount]
  );

  const req = await getOne('SELECT * FROM booking_requests WHERE id = ?', [id]);
  return {
    id: req.id,
    venueId: req.venue_id,
    organizerName: req.organizer_name,
    eventName: req.event_name,
    requestedDate: req.requested_date,
    hoursNeeded: req.hours_needed,
    totalAmount: req.total_amount,
    status: req.status
  };
}

export async function updateBookingStatus(id, newStatus) {
  await run('UPDATE booking_requests SET status = ? WHERE id = ?', [newStatus, id]);
  const req = await getOne('SELECT * FROM booking_requests WHERE id = ?', [id]);
  if (!req) return null;

  return {
    id: req.id,
    venueId: req.venue_id,
    organizerName: req.organizer_name,
    eventName: req.event_name,
    requestedDate: req.requested_date,
    hoursNeeded: req.hours_needed,
    totalAmount: req.total_amount,
    status: req.status
  };
}
