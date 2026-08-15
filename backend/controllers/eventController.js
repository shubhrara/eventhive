import * as eventModel from '../models/eventModel.js';
import * as bookingModel from '../models/bookingModel.js';

export async function getEvents(req, res) {
  try {
    const events = await eventModel.getAllEvents();
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

export async function getEventById(req, res) {
  try {
    const event = await eventModel.getEventById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.json(event);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

export async function createEvent(req, res) {
  try {
    const newEvent = await eventModel.createEvent(req.body);

    // If a venue was selected, create booking request
    if (req.body.venueId) {
      await bookingModel.createBookingRequest({
        venueId: req.body.venueId,
        organizerName: newEvent.organizer,
        eventName: newEvent.title,
        requestedDate: newEvent.date,
        hoursNeeded: 3,
        totalAmount: 3600
      });
    }

    res.status(201).json(newEvent);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

export async function updateEvent(req, res) {
  try {
    const updated = await eventModel.updateEvent(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

export async function deleteEvent(req, res) {
  try {
    const success = await eventModel.deleteEvent(req.params.id);
    if (!success) {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

export async function registerForEvent(req, res) {
  try {
    const userId = req.body.userId || 'usr_1';
    const updatedEvent = await eventModel.registerUserForEvent(req.params.id, userId);
    res.json({ success: true, message: `Successfully registered for "${updatedEvent.title}"!`, event: updatedEvent });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
}

export async function cancelRegistration(req, res) {
  try {
    const userId = req.body.userId || 'usr_1';
    const updatedEvent = await eventModel.cancelRegistration(req.params.id, userId);
    res.json({ success: true, message: 'Registration cancelled.', event: updatedEvent });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
}

export async function addReview(req, res) {
  try {
    const { rating, comment, userId = 'usr_1', userName = 'Priya Sharma' } = req.body;
    if (!rating || !comment) {
      return res.status(400).json({ message: 'Rating and comment are required.' });
    }
    const updatedEvent = await eventModel.addReview(req.params.id, rating, comment, userId, userName);
    res.status(201).json(updatedEvent);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}
