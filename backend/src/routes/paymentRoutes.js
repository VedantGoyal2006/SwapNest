import express from 'express';
import {
  createOrder,
  verifyPayment,
  simulatePaymentSuccess,
} from '../controllers/paymentController.js';
import { protect, isVerified } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.use(isVerified);

router.post('/create-order', createOrder);
router.post('/verify', verifyPayment);
router.post('/simulate-success', simulatePaymentSuccess);

export default router;
