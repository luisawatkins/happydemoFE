import { useState, useEffect, createContext, useContext } from 'react';
import { supabase } from './supabase';
import { Loader } from '@hd/ui-components';
import Login from '../login/login';
import { useLocation } from 'react-router-dom';

// Create AuthContext
const AuthContext = createContext();

// AuthProvider component
export const AuthProvider = ({ children }) => {
  const location = useLocation();
  const [session, setSession] = useState(null);
  const [isAuthenticating, setIsAuthenticating] = useState(true);

  useEffect(() => {
    let mounted = true;

    // Initial session check
    const initSession = async () => {
      const { data, error } = await supabase.auth.getSession();
      if (mounted) {
        setSession(data?.session ?? null);
        setIsAuthenticating(false);
      }
    };

    initSession();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) {
        setSession(session);
        setIsAuthenticating(false);
      }
    });

    // Cleanup on unmount
    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const logout = async () => {
    try {
      const { error } = await supabase.auth.signOut();

      if (error) {
        console.warn('Supabase signOut error:', error.message);
      }
      localStorage.removeItem('supabase.auth.token');
      localStorage.removeItem('supabase.auth.token');
      localStorage.removeItem(`sb-${supabase?.supabaseKey}-auth-token`);

      Object.keys(localStorage).forEach((key) => {
        if (key.startsWith('sb-')) {
          localStorage.removeItem(key);
        }
      });
    } catch (err) {
      console.error('Error during logout:', err);
    } finally {
      setSession(null);
    }
  };

  const isPublicRoute =
    location.pathname.startsWith('/demo') ||
    location.pathname.startsWith('/showcase/shared-showcase');

  if (isAuthenticating) {
    return <Loader />;
  }

  if (!session && !isPublicRoute) {
    return <Login />;
  }

  return (
    <AuthContext.Provider value={{ session, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use authentication context
export const useAuth = () => useContext(AuthContext);

