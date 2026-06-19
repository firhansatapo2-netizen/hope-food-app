import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { auth, db } from "@/lib/firebase";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { setAuthTokenGetter } from "@workspace/api-client-react";

export type UserRole = "customer" | "rider" | "restaurant" | "admin" | null;

interface UserProfile {
  role: UserRole;
  name: string;
  accountStatus: string;
  [key: string]: any;
}

interface AuthContextType {
  firebaseUser: FirebaseUser | null;
  profile: UserProfile | null;
  role: UserRole;
  userId: string | null;
  accountStatus: string | null;
  isLoggedIn: boolean;
  isLoading: boolean;
  loginWithEmail: (email: string, password: string, role: UserRole) => Promise<void>;
  registerCustomer: (data: { email: string; password: string; name: string; phone: string }) => Promise<void>;
  registerRider: (data: { email: string; password: string; name: string; phone: string; licensePlate: string }) => Promise<void>;
  registerRestaurant: (data: { email: string; password: string; ownerName: string; restaurantName: string; address: string; phone: string }) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  firebaseUser: null,
  profile: null,
  role: null,
  userId: null,
  accountStatus: null,
  isLoggedIn: false,
  isLoading: true,
  loginWithEmail: async () => {},
  registerCustomer: async () => {},
  registerRider: async () => {},
  registerRestaurant: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Timeout fallback — if Firebase doesn't resolve within 8s, stop loading
    const timeout = setTimeout(() => {
      setIsLoading(false);
    }, 8000);

    const unsub = onAuthStateChanged(auth, async (user) => {
      clearTimeout(timeout);
      setFirebaseUser(user);
      if (user) {
        try {
          const snap = await getDoc(doc(db, "users", user.uid));
          if (snap.exists()) {
            const data = snap.data() as UserProfile;
            setProfile(data);
            setAuthTokenGetter(async () => {
              const t = await user.getIdToken();
              return t;
            });
            await AsyncStorage.setItem("@role", data.role || "");
          }
        } catch (e) {
          console.warn("Profile load error", e);
        }
      } else {
        setProfile(null);
        setAuthTokenGetter(null);
        await AsyncStorage.removeItem("@role");
      }
      setIsLoading(false);
    });
    return () => { clearTimeout(timeout); unsub(); };
  }, []);

  const loginWithEmail = async (email: string, password: string, role: UserRole) => {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    const snap = await getDoc(doc(db, "users", cred.user.uid));
    if (!snap.exists()) throw new Error("ไม่พบข้อมูลผู้ใช้");
    const data = snap.data() as UserProfile;
    if (data.role !== role) throw new Error(`บัญชีนี้เป็น ${data.role} ไม่ใช่ ${role}`);
    setProfile(data);
  };

  const registerCustomer = async ({ email, password, name, phone }: { email: string; password: string; name: string; phone: string }) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    const profileData: UserProfile = {
      role: "customer",
      name,
      phone,
      email,
      accountStatus: "approved",
      createdAt: serverTimestamp(),
    };
    await setDoc(doc(db, "users", cred.user.uid), profileData);
    setProfile(profileData);
  };

  const registerRider = async ({ email, password, name, phone, licensePlate }: { email: string; password: string; name: string; phone: string; licensePlate: string }) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    const profileData: UserProfile = {
      role: "rider",
      name,
      phone,
      email,
      licensePlate,
      accountStatus: "pending",
      rating: 0,
      totalDeliveries: 0,
      balance: 0,
      isOnline: false,
      createdAt: serverTimestamp(),
    };
    await setDoc(doc(db, "users", cred.user.uid), profileData);
    setProfile(profileData);
  };

  const registerRestaurant = async ({ email, password, ownerName, restaurantName, address, phone }: { email: string; password: string; ownerName: string; restaurantName: string; address: string; phone: string }) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    const profileData: UserProfile = {
      role: "restaurant",
      name: ownerName,
      ownerName,
      restaurantName,
      address,
      phone,
      email,
      accountStatus: "pending",
      rating: 0,
      totalOrders: 0,
      balance: 0,
      createdAt: serverTimestamp(),
    };
    await setDoc(doc(db, "users", cred.user.uid), profileData);
    setProfile(profileData);
  };

  const logout = async () => {
    await signOut(auth);
    setProfile(null);
    await AsyncStorage.removeItem("@role");
  };

  const role = profile?.role ?? null;
  const userId = firebaseUser?.uid ?? null;
  const accountStatus = profile?.accountStatus ?? null;
  const isLoggedIn = !!firebaseUser && !!profile;

  return (
    <AuthContext.Provider value={{
      firebaseUser,
      profile,
      role,
      userId,
      accountStatus,
      isLoggedIn,
      isLoading,
      loginWithEmail,
      registerCustomer,
      registerRider,
      registerRestaurant,
      logout,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
