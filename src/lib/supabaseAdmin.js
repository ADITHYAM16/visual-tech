import { createClient } from '@supabase/supabase-js';

// Service role client — only used for admin.createUser (bypasses RLS)
let _supabaseAdmin = null;
export function getSupabaseAdmin() {
  if (!_supabaseAdmin) {
    const key = import.meta.env.VITE_SUPABASE_SERVICE_KEY;
    if (!key) throw new Error('VITE_SUPABASE_SERVICE_KEY is not set in .env');
    _supabaseAdmin = createClient(import.meta.env.VITE_SUPABASE_URL, key, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  }
  return _supabaseAdmin;
}

// Legacy named export for backward compatibility
export const supabaseAdmin = new Proxy({}, {
  get(_, prop) { return getSupabaseAdmin()[prop]; },
});
