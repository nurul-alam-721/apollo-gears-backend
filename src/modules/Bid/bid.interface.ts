export type TBid = {
  rentId: string;
  driverId: string;
  bidAmount: number;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  driverLocation: string;
};
