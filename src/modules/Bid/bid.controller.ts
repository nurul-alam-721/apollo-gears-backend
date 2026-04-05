import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../utils/catchAsync';
import sendResponse from '../../utils/sendResponse';
import { BidService } from './bid.service';

const createBid = catchAsync(async (req: Request, res: Response) => {
  const result = await BidService.createBidIntoDB(req.user, req.body);

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: 'Bid placed successfully',
    data: result,
  });
});

const getAllBids = catchAsync(async (req: Request, res: Response) => {
  const result = await BidService.getAllBidsFromDB(req.user, req.query);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Bids retrieved successfully',
    meta: result.meta,
    data: result.data,
  });
});

const getSingleBid = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await BidService.getSingleBidFromDB(req.user, id as string);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Bid retrieved successfully',
    data: result,
  });
});

const updateBidStatus = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await BidService.updateBidStatusIntoDB(
    req.user,
    id as string,
    req.body,
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Bid status updated successfully',
    data: result,
  });
});

const deleteBid = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await BidService.deleteBidFromDB(req.user, id as string);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Bid deleted successfully',
    data: result,
  });
});

export const BidController = {
  createBid,
  getAllBids,
  getSingleBid,
  updateBidStatus,
  deleteBid,
};
