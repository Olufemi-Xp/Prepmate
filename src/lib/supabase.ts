import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database.types';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

const isMissingOrPlaceholder =
  !supabaseUrl ||
  !supabaseAnonKey ||
  supabaseUrl.includes('your-project') ||
  supabaseUrl.includes('placeholder') ||
  supabaseAnonKey.includes('your-supabase');

if (isMissingOrPlaceholder) {
  if (typeof window !== 'undefined') {
    console.warn(
      '[PrepMate Supabase] Missing or placeholder NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY. Configure frontend/.env.local (or frontend/.env) and restart Next.js.'
    );
  }
}

/**
 * Typed Supabase browser client singleton for client-side queries, session validation,
 * and Row-Level Security (RLS) operations.
 */
export const supabase = createClient<Database>(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
);

