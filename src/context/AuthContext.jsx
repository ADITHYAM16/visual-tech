import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);   // safe profile object
  const [session, setSession] = useState(null);   // raw Supabase session
  const [loading, setLoading] = useState(true);
  const initialised = useRef(false);

  // Fetch profile from public.users using auth uid
  const fetchProfile = useCallback(async (authUser) => {
    if (!authUser) return null;
    const { data, error } = await supabase
      .from('users')
      .select('id, full_name, email, role, employee_id, profile_image, account_status')
      .eq('id', authUser.id)
      .single();
    if (error || !data || data.account_status === 'inactive') return null;
    return {
      id:            data.id,
      full_name:     data.full_name,
      email:         data.email,
      role:          data.role,
      employee_id:   data.employee_id,
      profile_image: data.profile_image,
    };
  }, []);

  // On mount: get existing session once, then listen for changes
  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session: s } }) => {
      setSession(s);
      if (s?.user) {
        const profile = await fetchProfile(s.user);
        setUser(profile);
      }
      setLoading(false);
      initialised.current = true;
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, s) => {
      // Skip the initial SIGNED_IN that fires on mount (already handled above)
      if (!initialised.current && event === 'SIGNED_IN') return;

      setSession(s);

      if (event === 'SIGNED_OUT') {
        localStorage.removeItem('vt_user');
        setUser(null);
        return;
      }

      if ((event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') && s?.user) {
        const profile = await fetchProfile(s.user);
        setUser(profile);
        if (profile) localStorage.setItem('vt_user', JSON.stringify(profile));
        else localStorage.removeItem('vt_user');
      }
    });

    return () => subscription.unsubscribe();
  }, [fetchProfile]);

  const login = useCallback(async (email, password, selectedRole) => {
    const result = await authService.login(email, password, selectedRole);
    if (result.success) setUser(result.user);
    return result;
  }, []);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    localStorage.removeItem('vt_user');
    setUser(null);
    setSession(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    const { data: { session: s } } = await supabase.auth.getSession();
    if (!s?.user) return;
    const profile = await fetchProfile(s.user);
    setUser(profile);
  }, [fetchProfile]);

  const resetPassword = useCallback(async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) return { success: false, message: error.message };
    return { success: true };
  }, []);

  const updatePassword = useCallback(async (newPassword) => {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) return { success: false, message: error.message };
    return { success: true };
  }, []);

  return (
    <AuthContext.Provider value={{
      user,
      session,
      role:            user?.role ?? null,
      loading,
      isAuthenticated: !!user,
      login,
      logout,
      refreshProfile,
      resetPassword,
      updatePassword,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
