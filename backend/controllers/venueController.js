import * as venueModel from '../models/venueModel.js';

export async function getVenues(req, res) {
  try {
    const venues = await venueModel.getAllVenues();
    res.json(venues);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

export async function createVenue(req, res) {
  try {
    const newVenue = await venueModel.createVenue(req.body);
    res.status(201).json(newVenue);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}
