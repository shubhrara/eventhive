import express from 'express';
import * as communityController from '../controllers/communityController.js';

const router = express.Router();

router.get('/', communityController.getCommunities);

export default router;
