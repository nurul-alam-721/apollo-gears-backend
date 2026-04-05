import httpStatus from 'http-status';
import { prisma } from '../../lib/prisma';
import AppError from '../../errors/AppError';
import { PaymentStatus, UserRole } from '../../../generated/prisma';
import stripe from './payment.utils';

const createPaymentIntent = async (user: any, payload: { rentId: string }) => {
  const { rentId } = payload;

  // 1. Ensure rent exists and belongs to user
  const rent = await prisma.rent.findFirst({
    where: { id: rentId, isDeleted: false },
    include: {
      payment: true,
      bids: {
        where: { status: 'ACCEPTED', isDeleted: false },
      },
    },
  });

  if (!rent) {
    throw new AppError(httpStatus.NOT_FOUND, 'Rent not found!');
  }

  if (user.role !== UserRole.ADMIN && rent.userId !== user.id) {
    throw new AppError(httpStatus.FORBIDDEN, 'Access denied!');
  }

  if (rent.status !== 'ONGOING') {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      'Payment can only be initiated for ongoing rents!',
    );
  }

  if (rent.payment && rent.payment.status === PaymentStatus.PAID) {
    throw new AppError(httpStatus.BAD_REQUEST, 'This rent has already been paid!');
  }

  // 2. Get the accepted bid amount
  const acceptedBid = rent.bids[0];
  if (!acceptedBid) {
    throw new AppError(httpStatus.BAD_REQUEST, 'No accepted bid found for this rent!');
  }

  const amountInCents = Math.round(acceptedBid.bidAmount * 100);

  // 3. Create Stripe Payment Intent
  const paymentIntent = await stripe.paymentIntents.create({
    amount: amountInCents,
    currency: 'usd',
    metadata: {
      rentId,
      userId: user.id,
    },
  });

  return {
    clientSecret: paymentIntent.client_secret,
    amount: acceptedBid.bidAmount,
    transactionId: paymentIntent.id,
  };
};

const confirmPayment = async (
  user: any,
  payload: { rentId: string; transactionId: string },
) => {
  const { rentId, transactionId } = payload;

  // 1. Verify rent
  const rent = await prisma.rent.findFirst({
    where: { id: rentId, isDeleted: false },
    include: {
      payment: true,
      bids: {
        where: { status: 'ACCEPTED', isDeleted: false },
      },
    },
  });

  if (!rent) {
    throw new AppError(httpStatus.NOT_FOUND, 'Rent not found!');
  }

  if (user.role !== UserRole.ADMIN && rent.userId !== user.id) {
    throw new AppError(httpStatus.FORBIDDEN, 'Access denied!');
  }

  if (rent.payment && rent.payment.status === PaymentStatus.PAID) {
    throw new AppError(httpStatus.BAD_REQUEST, 'This rent has already been paid!');
  }

  // 2. Verify the payment intent with Stripe
  const paymentIntent = await stripe.paymentIntents.retrieve(transactionId);

  if (paymentIntent.status !== 'succeeded') {
    // Mark as failed if not succeeded
    await prisma.payment.upsert({
      where: { rentId },
      create: {
        rentId,
        userId: user.id,
        amount: paymentIntent.amount / 100,
        transactionId,
        status: PaymentStatus.FAILED,
      },
      update: {
        status: PaymentStatus.FAILED,
        transactionId,
      },
    });

    throw new AppError(
      httpStatus.BAD_REQUEST,
      `Payment not successful. Stripe status: ${paymentIntent.status}`,
    );
  }

  // 3. Get bid amount
  const acceptedBid = rent.bids[0];
  const amount = acceptedBid
    ? acceptedBid.bidAmount
    : paymentIntent.amount / 100;

  // 4. Use transaction to record payment & update rent status to COMPLETED
  const result = await prisma.$transaction(async (tx) => {
    const payment = await tx.payment.upsert({
      where: { rentId },
      create: {
        rentId,
        userId: user.id,
        amount,
        transactionId,
        status: PaymentStatus.PAID,
      },
      update: {
        status: PaymentStatus.PAID,
        transactionId,
      },
    });

    await tx.rent.update({
      where: { id: rentId },
      data: { status: 'COMPLETED' },
    });

    return payment;
  });

  return result;
};

const getPaymentByRentId = async (user: any, rentId: string) => {
  const payment = await prisma.payment.findUnique({
    where: { rentId },
    include: {
      rent: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  if (!payment) {
    throw new AppError(httpStatus.NOT_FOUND, 'Payment record not found!');
  }

  if (user.role !== UserRole.ADMIN && payment.userId !== user.id) {
    throw new AppError(httpStatus.FORBIDDEN, 'Access denied!');
  }

  return payment;
};

const getAllPayments = async (user: any, query: any) => {
  const { status, page = 1, limit = 10 } = query;
  const skip = (Number(page) - 1) * Number(limit);
  const take = Number(limit);

  const where: any = {};

  // Non-admins can only see their own payments
  if (user.role !== UserRole.ADMIN) {
    where.userId = user.id;
  }

  if (status) {
    where.status = status;
  }

  const result = await prisma.payment.findMany({
    where,
    skip,
    take,
    orderBy: { createdAt: 'desc' },
    include: {
      rent: true,
      user: {
        select: { id: true, name: true, email: true },
      },
    },
  });

  const total = await prisma.payment.count({ where });

  return {
    meta: { page: Number(page), limit: Number(limit), total },
    data: result,
  };
};

export const PaymentService = {
  createPaymentIntent,
  confirmPayment,
  getPaymentByRentId,
  getAllPayments,
};
