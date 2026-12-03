import { supabase } from '../lib/supabase';

const SESSION_KEY = 'vt_user';

const ROLE_LABELS = { admin: 'Admin', manager: 'Project Manager', developer: 'Developer' };
const LOGIN_TABLE = { admin: 'admin_logins', manager: 'manager_logins', developer: 'developer_logins' };

export const authService = {
  async login(email, password, selectedRole) {
    // 1. Authenticate with Supabase Auth
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      return { success: false, message: 'Invalid email or password.' };
    }

    // 2. Fetch profile — role always sourced from DB, never from UI tab
    const { data: profile, error: profileError } = await supabase
      .from('users')
      .select('id, full_name, email, role, employee_id, profile_image, account_status')
      .eq('id', data.user.id)
      .single();

    if (profileError || !profile) {
      await supabase.auth.signOut();
      return { success: false, message: 'User profile not found. Contact your administrator.' };
    }

    // 3. Inactive account check
    if (profile.account_status === 'inactive') {
      await supabase.auth.signOut();
      return { success: false, message: 'Your account has been deactivated. Contact your administrator.' };
    }

    // 4. STRICT ROLE ISOLATION — DB role must exactly match the selected login tab
    //    A developer entering credentials on the Admin tab is rejected here.
    //    A manager entering credentials on the Developer tab is rejected here.
    if (profile.role !== selectedRole) {
      await supabase.auth.signOut();
      return {
        success: false,
        message: `Access denied. This account belongs to the ${ROLE_LABELS[profile.role] ?? profile.role} portal. Please use the ${ROLE_LABELS[profile.role] ?? profile.role} login tab.`,
      };
    }

    // 5. Double-check: verify a row exists in the role-specific login table
    //    This ensures only accounts properly registered for this role can proceed.
    const { data: loginRow } = await supabase
      .from(LOGIN_TABLE[selectedRole])
      .select('user_id, locked_until')
      .eq('user_id', profile.id)
      .maybeSingle();

    if (!loginRow) {
      await supabase.auth.signOut();
      return { success: false, message: `No ${ROLE_LABELS[selectedRole]} login record found. Contact your administrator.` };
    }

    // 6. Lock check
    if (loginRow.locked_until && new Date(loginRow.locked_until) > new Date()) {
      await supabase.auth.signOut();
      const mins = Math.ceil((new Date(loginRow.locked_until) - new Date()) / 60000);
      return { success: false, message: `Account locked due to too many failed attempts. Try again in ${mins} minute(s).` };
    }

    // 7. Record successful login (non-blocking)
    supabase.rpc('record_login', { p_user_id: profile.id, p_role: profile.role }).catch(() => {});

    const safeUser = {
      id:            profile.id,
      full_name:     profile.full_name,
      email:         profile.email,
      role:          profile.role,
      employee_id:   profile.employee_id,
      profile_image: profile.profile_image,
    };

    localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
    return { success: true, user: safeUser };
  },

  async logout() {
    await supabase.auth.signOut();
    localStorage.removeItem(SESSION_KEY);
  },

  getCurrentUser() {
    try {
      const data = localStorage.getItem(SESSION_KEY);
      return data ? JSON.parse(data) : null;
    } catch { return null; }
  },

  async restoreSession() {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }

    const { data: profile } = await supabase
      .from('users')
      .select('id, full_name, email, role, employee_id, profile_image, account_status')
      .eq('id', session.user.id)
      .single();

    if (!profile || profile.account_status === 'inactive') {
      await supabase.auth.signOut();
      localStorage.removeItem(SESSION_KEY);
      return null;
    }

    const safeUser = {
      id:            profile.id,
      full_name:     profile.full_name,
      email:         profile.email,
      role:          profile.role,
      employee_id:   profile.employee_id,
      profile_image: profile.profile_image,
    };

    localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
    return safeUser;
  },
};
