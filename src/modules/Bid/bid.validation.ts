import { z } from 'zod';

const createBidValidationSchema = z.object({
  body: z.object({
    rentId: z.string({
      message: 'Rent ID is required',
    }),
    bidAmount: z.number({
      message: 'Bid amount is required',
    }),
    driverLocation: z.string({
      message: 'Driver location is required',
    }),
  }),
});

const updateBidStatusValidationSchema = z.object({
  body: z.object({
    status: z.enum(['ACCEPTED', 'REJECTED'], {
      message: 'Invalid status',
    }),
  }),
});

export const BidValidation = {
  createBidValidationSchema,
  updateBidStatusValidationSchema,
};
