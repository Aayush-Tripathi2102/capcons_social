// hooks/api/orders/types.ts
import type { TApiBaseResponse } from "@/hooks/api/shared/types";

export type TAddressType = "home" | "work" | "other";
export type TPaymentType = "prepaid" | "postpaid";
export type TPaymentService =
  | "stripe"
  | "razorpay"
  | "payu"
  | "gyftr"
  | "gokwik"
  | "simpl"
  | "twid"
  | "cod";

export interface TAddress {
  firstName: string;
  lastName: string;
  email: string;
  address: string;
  pincode: string;
  city: string;
  state: string;
  landmark: string;
  addressType: TAddressType;
}

export interface TOrderStatus {
  status: string;
  time: string;
  message: string;
}

export interface TRefund {
  refundId: string;
  quantity: number;
  amount: number;
  refundedAt: string;
  refundedBy: string;
  paymentService: TPaymentService;
  status: string;
  transactionId: string;
}

export interface TSubOrder {
  subOrderId: string;
  slug: string;
  variantId: string;
  finalPrice: number;
  originalPrice: number;
  status: TOrderStatus[];
  latestStatusCode: string;
  latestStatusMessage: string;
  invoiceDate: string;
  invoiceNumber: string;
  awbNumber: string;
  shippingPartner: string;
  referenceNumber: string;
  deliveryPartner: string;
  refunds: TRefund[] | null;
  deliveryDate: string;
  store: string;
  refNumber: string;
  hsnCode: string;
  division: string;
  taxAmount: string;
  quantity: number;
  price: number;
  productUrl: string;
  title: string;
  url: string;
  attributes: Record<string, any>;
  totalPromoDiscount: number;
  promoDiscount: number;
  discount: number;
  gst: number;
  isIgst: boolean;
  igst: number;
  cgst: boolean;
  sgst: boolean;
}

export interface TOrder {
  _id: string;
  userId: string;
  email: string;
  phone: string;
  subOrders: TSubOrder[];
  amount: number;
  finalAmount: number;
  address: TAddress;
  primaryProvider: TPaymentService;
  primaryTxnId: string;
  paymentType: TPaymentType;
  donationAmount: number;
  deliveryCharge: number;
  orderId: string;
  createdAt: string;
  suborderAllocated: boolean;
  discount: number;
  source: string;
  shippingPushed: boolean;
  shippingMethod: string;
  promo: string;
  extra_data?: {
    notes?: string;
    [key: string]: any;
  };
}

export interface TOrderFilters {
  circleId?: string;
  awbNumber?: string;
  userId?: string;
  pincode?: string;
  suborderId?: string;
  orderId?: string;
  email?: string;
  phone?: string;
  payment_id?: string;
  payment_type?: TPaymentType;
  sort?: string;
  search?: string;
  page?: string | number;
  length?: string | number;
  status?: string[];
  startDate?: string;
  endDate?: string;
}

export interface TOrderListResponse extends TApiBaseResponse {
  data: {
    orders: TOrder[];
    count: number;
  };
  prevId?: string;
  nextId?: string;
}

export interface TOrderDetailResponse extends TApiBaseResponse {
  data: TOrder;
}

export interface TPushToDelieveryPartnerRequest {
  order_id: string;
  circle_id: string;
  partner: string;
  suborder_ids: string[];
}

export interface TUpdateOrderRequest {
  orderId: string;
  circleId: string;
  address?: TAddress;
  notes?: string;
}
