import express from 'express';
import * as userController from '../controllers/userController.js';

const router = express.Router();

router.get('/:id', userController.getUser);
router.patch('/:id/role', userController.updateRole);

export default router;
