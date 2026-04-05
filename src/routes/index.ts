import { Router } from 'express';

const router = Router();

router.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Apollo Gears API is running',
    status: 200
  });
});

import { AuthRoutes } from '../modules/Auth/auth.route';
import { CarRoutes } from '../modules/Car/car.route';
import { RentRoutes } from '../modules/Rent/rent.route';
import { BidRoutes } from '../modules/Bid/bid.route';
import { PaymentRoutes } from '../modules/Payment/payment.route';

const moduleRoutes: { path: string; route: Router }[] = [
  {
    path: '/auth',
    route: AuthRoutes,
  },
  {
    path: '/cars',
    route: CarRoutes,
  },
  {
    path: '/rents',
    route: RentRoutes,
  },
  {
    path: '/bids',
    route: BidRoutes,
  },
  {
    path: '/payments',
    route: PaymentRoutes,
  }
];

moduleRoutes.forEach((route) => router.use(route.path, route.route));

export default router;
