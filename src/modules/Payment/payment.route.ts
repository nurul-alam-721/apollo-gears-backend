import { Router } from 'express';
import { PaymentController } from './payment.controller';
import { PaymentValidation } from './payment.validation';
import validateRequest from '../../middlewares/validateRequest';
import auth from '../../middlewares/auth';
import { UserRole } from '../../../generated/prisma';

const router = Router();

// POST /api/v1/payments/create-intent — User initiates payment for an ongoing rent
router.post(
  '/create-intent',
  auth(UserRole.USER, UserRole.ADMIN),
  validateRequest(PaymentValidation.createPaymentIntentSchema),
  PaymentController.createPaymentIntent,
);

// POST /api/v1/payments/confirm — User confirms payment after Stripe frontend success
router.post(
  '/confirm',
  auth(UserRole.USER, UserRole.ADMIN),
  validateRequest(PaymentValidation.confirmPaymentSchema),
  PaymentController.confirmPayment,
);

// GET /api/v1/payments — Get all payments (Admin: all, User: own)
router.get(
  '/',
  auth(UserRole.USER, UserRole.ADMIN),
  PaymentController.getAllPayments,
);

// GET /api/v1/payments/:rentId — Get payment details for a specific rent
router.get(
  '/:rentId',
  auth(UserRole.USER, UserRole.ADMIN),
  PaymentController.getPaymentByRentId,
);

export const PaymentRoutes = router;
