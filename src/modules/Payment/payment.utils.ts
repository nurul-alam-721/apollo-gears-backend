import Stripe from 'stripe';
import config from '../../config';

if (!config.stripe_secret_key) {
  throw new Error('STRIPE_SECRET_KEY is not defined in environment variables.');
}

const StripeConstructor = Stripe as unknown as new (
  apiKey: string,
  config?: { apiVersion: string },
) => any;

const stripe = new StripeConstructor(config.stripe_secret_key as string, {
  apiVersion: '2025-03-31.basil',
}) as any;

export default stripe;
