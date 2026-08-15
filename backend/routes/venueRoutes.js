import express from 'express';
import * as venueController from '../controllers/venueController.js';

const router = express.Router();

router.get('/', venueController.getVenues);
router.post('/', venueController.createVenue);

export default router;
