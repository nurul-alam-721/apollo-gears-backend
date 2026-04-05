import { z } from 'zod';

const createPaymentIntentSchema = z.object({
  body: z.object({
    rentId: z.string({ message: 'Rent ID is required' }),
  }),
});

const confirmPaymentSchema = z.object({
  body: z.object({
    rentId: z.string({ message: 'Rent ID is required' }),
    transactionId: z.string({ message: 'Transaction ID is required' }),
  }),
});

export const PaymentValidation = {
  createPaymentIntentSchema,
  confirmPaymentSchema,
};
