import type { Coupon, DeliverySlot } from '../types';

export const COUPONS: Coupon[] = [
  {
    code: 'FIRST50',
    label: '₹50 off first order',
    description: 'Flat ₹50 off on orders above ₹250',
    discountType: 'flat',
    value: 50,
    minOrder: 250,
  },
  {
    code: 'FRESH10',
    label: '10% off fresh picks',
    description: 'Save 10% up to ₹150 on orders above ₹399',
    discountType: 'percent',
    value: 10,
    minOrder: 399,
    maxDiscount: 150,
  },
  {
    code: 'MANGO20',
    label: '20% off fruit baskets',
    description: 'Save 20% up to ₹250 on orders above ₹899',
    discountType: 'percent',
    value: 20,
    minOrder: 899,
    maxDiscount: 250,
  },
  {
    code: 'ORCHARD75',
    label: '₹75 off farm crate',
    description: 'Flat ₹75 off on orders above ₹599',
    discountType: 'flat',
    value: 75,
    minOrder: 599,
  },
];

export const FREE_DELIVERY_THRESHOLD = 499;

export const DELIVERY_SLOTS: DeliverySlot[] = [
  {
    id: 'express',
    label: 'Express Fresh',
    timeWindow: '30 – 45 mins',
    fee: 39,
    badge: 'FASTEST',
  },
  {
    id: 'evening',
    label: 'Same-day Evening',
    timeWindow: 'Today, 6 PM – 9 PM',
    fee: 19,
    badge: 'POPULAR',
  },
  {
    id: 'morning',
    label: 'Morning Harvest',
    timeWindow: 'Tomorrow, 7 AM – 10 AM',
    fee: 0,
    badge: 'FREE',
  },
];

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu & Kashmir',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];
