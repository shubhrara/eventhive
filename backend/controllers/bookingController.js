import * as bookingModel from '../models/bookingModel.js';

export async function getBookings(req, res) {
  try {
    const bookings = await bookingModel.getAllBookings();
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

export async function updateBookingStatus(req, res) {
  try {
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({ message: 'Status field is required' });
    }
    const updated = await bookingModel.updateBookingStatus(req.params.id, status);
    if (!updated) {
      return res.status(404).json({ message: 'Booking request not found' });
    }
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}
