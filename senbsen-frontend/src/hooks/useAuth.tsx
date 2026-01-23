import { useState, createContext, useContext, ReactNode, useCallback, useEffect } from 'react';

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

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [isLoading, setIsLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  // Check for existing token on mount
  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem('token');

      if (storedToken) {
        setToken(storedToken);

        // Try to get user data, but don't fail if it doesn't work
        try {
          const response = await fetch(`${API_BASE_URL}/auth/me`, {
            headers: {
              Authorization: `Bearer ${storedToken}`,
            },
          });

          if (response.ok) {
            const { data } = await response.json();
            setUser(data);
            await checkAdminRole(data.id, storedToken);
          }
          // If API call fails, just continue with token only
        } catch (error) {
          console.error('Error fetching user data:', error);
          // Continue with token only
        }
      }

      // Set loading to false regardless
      setIsLoading(false);
    };

    initializeAuth();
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

        // Set token and user data immediately
        localStorage.setItem('token', token);
        setToken(token);
        setUser(user);
        setIsLoading(false); // Ensure loading is false after successful login

        // Check admin role and ensure it's set before returning
        const isUserAdmin = await checkAdminRole(user.id, token);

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
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setIsAdmin(false);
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
