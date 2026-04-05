export type TRent = {
  userId: string;
  carId: string;
  status: 'PENDING' | 'ONGOING' | 'COMPLETED';
  startingPoint: string;
  destination: string;
};
