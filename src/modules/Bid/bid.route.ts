import { Router } from 'express';
import { BidController } from './bid.controller';
import { BidValidation } from './bid.validation';
import validateRequest from '../../middlewares/validateRequest';
import auth from '../../middlewares/auth';
import { UserRole } from '../../../generated/prisma';

const router = Router();

router.post(
  '/',
  auth(UserRole.DRIVER),
  validateRequest(BidValidation.createBidValidationSchema),
  BidController.createBid,
);

router.get(
  '/',
  auth(UserRole.USER, UserRole.ADMIN, UserRole.DRIVER),
  BidController.getAllBids,
);

router.get(
  '/:id',
  auth(UserRole.USER, UserRole.ADMIN, UserRole.DRIVER),
  BidController.getSingleBid,
);

router.patch(
  '/:id',
  auth(UserRole.USER, UserRole.ADMIN),
  validateRequest(BidValidation.updateBidStatusValidationSchema),
  BidController.updateBidStatus,
);

router.delete('/:id', auth(UserRole.DRIVER, UserRole.ADMIN), BidController.deleteBid);

export const BidRoutes = router;
