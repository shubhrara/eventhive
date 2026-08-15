import express from 'express';
import * as bookingController from '../controllers/bookingController.js';

const router = express.Router();

router.get('/', bookingController.getBookings);
router.patch('/:id', bookingController.updateBookingStatus);

export default router;
