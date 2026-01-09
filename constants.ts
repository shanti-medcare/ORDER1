
import { DeliveryZone } from './types';

export const COLORS = {
  bg: '#fffdf7',
  primary: '#dc2626',
  text: '#1e293b',
  success: '#059669',
};

export const DELIVERY_ZONES: DeliveryZone[] = [
  { name: 'সরদারপাড়া', distance: '১-২ কিমি', charge: 20 },
  { name: 'পার্শ্ববর্তী এলাকা', distance: '৩ কিমি', charge: 30 },
  { name: 'দূরবর্তী এলাকা', distance: '৪-৫ কিমি', charge: 40 },
];

export const MIN_ORDER_VALUE = 200;
