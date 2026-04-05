export type TCar = {
  name: string;
  brand: string;
  model: string;
  image?: string;
  rating?: number;
  fuelType: 'OCTANE' | 'HYBRID' | 'ELECTRIC' | 'DIESEL' | 'PETROL';
  passengerCapacity: number;
  color: string;
  condition: 'NEW' | 'USED';
};
