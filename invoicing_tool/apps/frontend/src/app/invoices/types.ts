import { Vendor } from "../users/types";

export enum InvoiceStatus {
  PENDING_APPROVAL = "PENDING_APPROVAL",
  APPROVED = "APPROVED",
  CLOSED = "CLOSED",
}

export interface Item {
  id: string;
  created_at: string;
  invoice_id: string;
  product_id: string;
  product_name: string;
  price: number;
  unit: string;
  quantity: number;
  total: number;
}

export interface Client {
  id: string;
  name: string;
  address: string;
  type: string;
  created_at: string;
}

export interface Architect {
  id: string;
  name: string;
  address: string;
  type: string;
  created_at: string;
}

export interface User {
  first_name: string;
  last_name: string;
  email: string;
}

export interface Invoice {
  id: string;
  created_at: string;
  created_by: number;
  file_name: string;
  total: number;
  sgst_percentage: number;
  cgst_percentage: number;
  igst_percentage: number;
  total_gst_amount: number;
  client_id: string;
  architect_id: string;
  is_partial_invoice: boolean;
  original_invoice_reference: string | null;
  partial_status: number | null;
  status: string;
  items: Item[];
  client: Client;
  architect: Architect;
  vendor: Vendor;
  user: User;
}
