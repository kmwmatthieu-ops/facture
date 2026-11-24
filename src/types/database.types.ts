export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type UserRole = 'owner' | 'accountant' | 'salesperson';
export type DocumentStatus = 'draft' | 'issued' | 'partially_paid' | 'paid' | 'overdue' | 'cancelled';
export type SaleType = 'cash' | 'credit';
export type PaymentMethod = 'cash' | 'airtel_money' | 'moov_money' | 'bank_transfer' | 'check';

export interface Company {
  id: string;
  name: string;
  logo_url: string | null;
  phone: string;
  email: string | null;
  address: string | null;
  city: string | null;
  nif: string | null;
  rccm: string | null;
  tax_regime: string | null;
  airtel_money: string | null;
  moov_money: string | null;
  bank_name: string | null;
  bank_iban: string | null;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  company_id: string;
  full_name: string;
  phone: string | null;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Client {
  id: string;
  company_id: string;
  name: string;
  phone: string;
  email: string | null;
  address: string | null;
  nif_rccm: string | null;
  notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  company_id: string;
  name: string;
  description: string | null;
  unit: string;
  unit_price: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Document {
  id: string;
  company_id: string;
  document_number: string | null;
  doc_type: string;
  status: DocumentStatus;
  client_id: string;
  sale_type: SaleType;
  issue_date: string;
  due_date: string;
  total_ht: number;
  tax_rate: number;
  tax_amount: number;
  total_ttc: number;
  notes: string | null;
  official_dgi_ref: string | null;
  official_dgi_attachment_url: string | null;
  public_share_token: string;
  created_by: string;
  issued_at: string | null;
  cancelled_at: string | null;
  cancel_reason: string | null;
  created_at: string;
  updated_at: string;
}

export interface DocumentItem {
  id: string;
  company_id: string;
  document_id: string;
  product_id: string | null;
  description: string;
  quantity: number;
  unit: string;
  unit_price: number;
  total_price: number;
  sort_order: number;
}

export interface Payment {
  id: string;
  company_id: string;
  document_id: string;
  client_id: string;
  amount: number;
  payment_method: PaymentMethod;
  payment_date: string;
  reference: string | null;
  notes: string | null;
  created_by: string;
  is_cancelled: boolean;
  cancelled_at: string | null;
  cancel_reason: string | null;
  created_at: string;
}

export interface ClientBalance {
  client_id: string;
  company_id: string;
  client_name: string;
  client_phone: string;
  total_invoiced: number;
  total_paid: number;
  total_due: number;
  open_documents_count: number;
  overdue_documents_count: number;
}
