
export interface MedicineItem {
  id: string;
  name: string;
  quantity: string; // e.g., "5" or "5টা"
  unitPrice?: number; // Price per unit
  estimatedPrice: number; // Total price for this line
}

export interface Order {
  id: string;
  customerName: string;
  phone: string;
  address: string;
  items: MedicineItem[];
  deliveryCharge: number;
  total: number;
  paymentMethod: 'bkash' | 'nagad' | 'rocket' | 'cod';
  prescriptionUrl?: string;
  status: 'pending' | 'completed';
  timestamp: number;
}

export type View = 'home' | 'ai-order' | 'upload' | 'cart' | 'admin';

export interface DeliveryZone {
  name: string;
  distance: string;
  charge: number;
}
