import { createClient } from '@supabase/supabase-js';

const rawSupabaseUrl =
  import.meta.env.VITE_SUPABASE_URL || 'https://ylrqdsuvqdiiugxpugrs.supabase.co';
const SUPABASE_URL = rawSupabaseUrl.replace(/\/rest\/v1\/?$/, '').replace(/\/+$/, '');
const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env.VITE_SUPABASE_KEY ||
  'sb_publishable_kwVI4o3_N_LQcY6hd-qT7w_zu8jdrw5';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

export const ADMIN_EMAIL = 'hablack09@gmail.com';

export const ORDER_STATUSES = [
  'Pendent',
  'En procés',
  'Fet',
  'Entregat',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface ComandaRow {
  id: string | number;
  created_at?: string;
  nom: string;
  telefon: string;
  logo_url: string | null;
  link_nfc: string | null;
  text_personalitzat: string;
  estat?: string | null;
}

export interface RessenyaRow {
  id: string | number;
  created_at?: string;
  nom: string;
  estrelles: number;
  comentari: string;
}

export function normalizeOrderStatus(status?: string | null): OrderStatus {
  if (
    status === 'Pendent' ||
    status === 'En procés' ||
    status === 'Fet' ||
    status === 'Entregat'
  ) {
    return status;
  }
  return 'Pendent';
}

export function sanitizeSafeHttpUrl(rawUrl?: string | null): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  const candidate =
    /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) ? trimmed : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function formatWhatsAppUrl(phone?: string | null): string | null {
  if (!phone) return null;
  const cleaned = phone.trim();
  if (!cleaned) return null;

  let digits = cleaned.replace(/\D/g, '');
  if (!digits) return null;

  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }

  // If 9-digit local Spanish number without country code, prepend 34
  if (digits.length === 9 && /^[6789]/.test(digits)) {
    digits = `34${digits}`;
  }

  return digits.length >= 9 ? `https://wa.me/${digits}` : null;
}
