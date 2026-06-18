import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { setAuthTokenGetter } from "@workspace/api-client-react";

export type UserRole = "customer" | "rider" | "restaurant" | "admin" | null;

interface AuthState {
  token: string | null;
  role: UserRole;
  userId: number | null;
  accountStatus: string | null;
}

interface AuthContextType extends AuthState {
  login: (token: string, role: UserRole, userId: number, status?: string) => Promise<void>;
  logout: () => Promise<void>;
  isLoggedIn: boolean;
}

const AuthContext = createContext<AuthContextType>({
  token: null,
  role: null,
  userId: null,
  accountStatus: null,
  login: async () => {},
  logout: async () => {},
  isLoggedIn: false,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<AuthState>({ token: null, role: null, userId: null, accountStatus: null });

  useEffect(() => {
    AsyncStorage.getItem("@auth").then(v => {
      if (v) {
        const parsed = JSON.parse(v) as AuthState;
        setAuth(parsed);
        if (parsed.token) {
          setAuthTokenGetter(async () => parsed.token);
        }
      }
    });
  }, []);

  const login = async (token: string, role: UserRole, userId: number, status?: string) => {
    const newAuth: AuthState = { token, role, userId, accountStatus: status || "approved" };
    setAuth(newAuth);
    await AsyncStorage.setItem("@auth", JSON.stringify(newAuth));
    setAuthTokenGetter(async () => token);
  };

  const logout = async () => {
    setAuth({ token: null, role: null, userId: null, accountStatus: null });
    await AsyncStorage.removeItem("@auth");
    setAuthTokenGetter(null);
  };

  return (
    <AuthContext.Provider value={{ ...auth, login, logout, isLoggedIn: !!auth.token }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
