import { useState, createContext, useContext, ReactNode, useCallback, useEffect, useRef } from 'react';

import { API_BASE_URL } from '@/lib/config';

interface User {
  id: string;
  email: string;
  name: string | null;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAdmin: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const IDLE_TIMEOUT_MS = 2 * 60 * 60 * 1000;
const LAST_ACTIVITY_KEY = 'adminLastActivityAt';
const ACTIVITY_WRITE_THROTTLE_MS = 60 * 1000;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [isLoading, setIsLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const lastActivityWriteRef = useRef(0);

  const clearSession = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem(LAST_ACTIVITY_KEY);
    setToken(null);
    setUser(null);
    setIsAdmin(false);
  }, []);

  const getLastActivity = useCallback(() => {
    const storedValue = localStorage.getItem(LAST_ACTIVITY_KEY);
    const parsedValue = storedValue ? Number(storedValue) : NaN;

    return Number.isFinite(parsedValue) ? parsedValue : null;
  }, []);

  const isSessionIdleExpired = useCallback(() => {
    const lastActivity = getLastActivity();
    return lastActivity !== null && Date.now() - lastActivity >= IDLE_TIMEOUT_MS;
  }, [getLastActivity]);

  const recordActivity = useCallback((force = false) => {
    if (!localStorage.getItem('token')) return;

    const now = Date.now();
    if (!force && now - lastActivityWriteRef.current < ACTIVITY_WRITE_THROTTLE_MS) {
      return;
    }

    localStorage.setItem(LAST_ACTIVITY_KEY, now.toString());
    lastActivityWriteRef.current = now;
  }, []);

  const checkAdminRole = useCallback(async (userId: string, authToken?: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/is-admin/${userId}`, {
        headers: {
          Authorization: `Bearer ${authToken || token}`,
        },
      });
      if (response.ok) {
        const { data } = await response.json();
        setIsAdmin(data.isAdmin);
        return data.isAdmin;
      } else {
        setIsAdmin(false);
        return false;
      }
    } catch (err) {
      console.error('Error in checkAdminRole:', err);
      setIsAdmin(false);
      return false;
    }
  }, [token]);

  // Check for existing token on mount
  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem('token');

      if (storedToken) {
        if (isSessionIdleExpired()) {
          clearSession();
          setIsLoading(false);
          return;
        }

        setToken(storedToken);

        try {
          const response = await fetch(`${API_BASE_URL}/auth/me`, {
            headers: {
              Authorization: `Bearer ${storedToken}`,
            },
          });

          if (response.ok) {
            const { data } = await response.json();
            setUser(data);
            const adminAccess = await checkAdminRole(data.id, storedToken);

            if (!adminAccess) {
              clearSession();
            } else {
              recordActivity(true);
            }
          } else {
            clearSession();
          }
        } catch (error) {
          console.error('Error fetching user data:', error);
          clearSession();
        }
      }

      setIsLoading(false);
    };

    initializeAuth();
  }, [checkAdminRole, clearSession, isSessionIdleExpired, recordActivity]);

  useEffect(() => {
    if (!token || !user || !isAdmin) return;

    let timeoutId: number | undefined;

    const scheduleIdleLogout = () => {
      if (timeoutId) {
        window.clearTimeout(timeoutId);
      }

      const lastActivity = getLastActivity() ?? Date.now();
      const remainingTime = IDLE_TIMEOUT_MS - (Date.now() - lastActivity);

      if (remainingTime <= 0) {
        clearSession();
        return;
      }

      timeoutId = window.setTimeout(() => {
        clearSession();
      }, remainingTime);
    };

    const handleActivity = () => {
      recordActivity();
      scheduleIdleLogout();
    };

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === 'token' && !event.newValue) {
        clearSession();
        return;
      }

      if (event.key === LAST_ACTIVITY_KEY) {
        scheduleIdleLogout();
      }
    };

    recordActivity(true);
    scheduleIdleLogout();

    const activityEvents: Array<keyof WindowEventMap> = [
      'click',
      'keydown',
      'mousemove',
      'scroll',
      'touchstart',
      'focus',
    ];

    activityEvents.forEach((eventName) => {
      window.addEventListener(eventName, handleActivity, { passive: true });
    });
    window.addEventListener('storage', handleStorageChange);

    return () => {
      if (timeoutId) {
        window.clearTimeout(timeoutId);
      }

      activityEvents.forEach((eventName) => {
        window.removeEventListener(eventName, handleActivity);
      });
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [clearSession, getLastActivity, isAdmin, recordActivity, token, user]);

  const signIn = async (email: string, password: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (response.ok) {
        const { data } = await response.json();
        const { token, user } = data;

        localStorage.setItem('token', token);
        setToken(token);
        setUser(user);

        const isUserAdmin = await checkAdminRole(user.id, token);
        if (!isUserAdmin) {
          clearSession();
          setIsLoading(false);
          return { error: 'Admin access required' };
        }

        recordActivity(true);
        setIsLoading(false);

        return { error: null, isAdmin: isUserAdmin };
      } else {
        // Handle both JSON and plain text error responses (like rate limiting)
        let errorMessage;
        try {
          const errorData = await response.json();
          errorMessage = errorData.error;
        } catch {
          // If JSON parsing fails (like with rate limiter), get text response
          errorMessage = await response.statusText;
        }

        // Log the response for debugging
        console.log('Login error response:', {
          status: response.status,
          statusText: response.statusText,
          errorMessage,
          contentType: response.headers.get('content-type')
        });

        return { error: errorMessage };
      }
    } catch (error) {
      return { error: 'An unexpected error occurred' };
    }
  };

  const signOut = () => {
    clearSession();
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoading, isAdmin, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
