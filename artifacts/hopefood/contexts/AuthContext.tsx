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
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { setAuthTokenGetter } from "@workspace/api-client-react";

export type UserRole = "customer" | "rider" | "restaurant" | "admin" | null;

export interface UserProfile {
  roles: string[];
  role?: string; // legacy compat
  _activeRole?: string;
  name: string;
  email: string;
  phone?: string;
  accountStatus?: string; // legacy
  accountStatuses?: Record<string, string>;
  // rider-specific
  idCardNumber?: string;
  vehicleType?: string;
  vehicleBrand?: string;
  vehicleModel?: string;
  vehiclePlate?: string;
  vehicleColor?: string;
  profilePhotoUri?: string;
  idCardPhotoUri?: string;
  licensePhotoUri?: string;
  facePhotoUri?: string;
  rating?: number;
  totalDeliveries?: number;
  balance?: number;
  isOnline?: boolean;
  bankName?: string;
  bankAccountNumber?: string;
  // restaurant-specific
  ownerName?: string;
  restaurantName?: string;
  address?: string;
  lat?: number;
  lng?: number;
  storePhotoUri?: string;
  category?: string;
  totalOrders?: number;
  [key: string]: any;
}

interface RegisterRiderData {
  email: string; password: string; name: string; phone: string;
  idCardNumber: string;
  vehicleType: string; vehicleBrand: string; vehicleModel: string;
  vehiclePlate: string; vehicleColor: string;
  profilePhotoUri?: string; idCardPhotoUri?: string;
  licensePhotoUri?: string; facePhotoUri?: string;
}

interface RegisterRestaurantData {
  email: string; password: string; ownerName: string;
  restaurantName: string; category: string; phone: string;
  address: string; lat?: number; lng?: number; storePhotoUri?: string;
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
  registerRider: (data: RegisterRiderData) => Promise<void>;
  registerRestaurant: (data: RegisterRestaurantData) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  firebaseUser: null, profile: null, role: null, userId: null,
  accountStatus: null, isLoggedIn: false, isLoading: true,
  loginWithEmail: async () => {}, registerCustomer: async () => {},
  registerRider: async () => {}, registerRestaurant: async () => {},
  logout: async () => {},
});

// Helper: get roles array from profile doc
function getRoles(data: any): string[] {
  if (Array.isArray(data.roles) && data.roles.length > 0) return data.roles;
  if (data.role) return [data.role];
  return [];
}

// Helper: get accountStatus for a given role
function getStatusForRole(data: any, role: string): string {
  if (data.accountStatuses?.[role]) return data.accountStatuses[role];
  if (data.accountStatus) return data.accountStatus;
  return "approved";
}

// Helper: add a role to an existing Firestore user
async function addRoleToExistingUser(uid: string, role: string, extraData: Record<string, any>) {
  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, { roles: [role], ...extraData, createdAt: serverTimestamp() });
    return;
  }
  const existing = snap.data();
  const existingRoles = getRoles(existing);
  if (existingRoles.includes(role)) throw new Error(`คุณมีบัญชี ${role} อยู่แล้ว`);
  await updateDoc(ref, {
    roles: [...existingRoles, role],
    [`accountStatuses.${role}`]: extraData.accountStatuses?.[role] || "pending",
    ...extraData,
  });
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timeout = setTimeout(() => setIsLoading(false), 8000);
    const unsub = onAuthStateChanged(auth, async (user) => {
      clearTimeout(timeout);
      setFirebaseUser(user);
      if (user) {
        try {
          const snap = await getDoc(doc(db, "users", user.uid));
          if (snap.exists()) {
            const data = snap.data() as UserProfile;
            const activeRole = await AsyncStorage.getItem("@role") || data.role || getRoles(data)[0];
            const merged = { ...data, _activeRole: activeRole };
            setProfile(merged);
            setAuthTokenGetter(async () => await user.getIdToken());
            await AsyncStorage.setItem("@role", activeRole || "");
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
    const existingRoles = getRoles(data);
    if (role && !existingRoles.includes(role)) {
      throw new Error(`NO_ROLE:${role}`);
    }
    await AsyncStorage.setItem("@role", role || existingRoles[0] || "");
    setProfile({ ...data, _activeRole: role || existingRoles[0] });
    setAuthTokenGetter(async () => await cred.user.getIdToken());
  };

  const registerCustomer = async ({ email, password, name, phone }: { email: string; password: string; name: string; phone: string }) => {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      const profileData = {
        roles: ["customer"], name, phone, email,
        accountStatuses: { customer: "approved" },
        createdAt: serverTimestamp(),
      };
      await setDoc(doc(db, "users", cred.user.uid), profileData);
      await AsyncStorage.setItem("@role", "customer");
      setProfile({ ...profileData as any, _activeRole: "customer" });
      setAuthTokenGetter(async () => await cred.user.getIdToken());
    } catch (e: any) {
      if (e.code === "auth/email-already-in-use") {
        const cred = await signInWithEmailAndPassword(auth, email, password);
        await addRoleToExistingUser(cred.user.uid, "customer", {
          accountStatuses: { customer: "approved" },
        });
        const snap = await getDoc(doc(db, "users", cred.user.uid));
        await AsyncStorage.setItem("@role", "customer");
        setProfile({ ...(snap.data() as any), _activeRole: "customer" });
        setAuthTokenGetter(async () => await cred.user.getIdToken());
      } else throw e;
    }
  };

  const registerRider = async (data: RegisterRiderData) => {
    const riderFields = {
      name: data.name, phone: data.phone, email: data.email,
      idCardNumber: data.idCardNumber,
      vehicleType: data.vehicleType, vehicleBrand: data.vehicleBrand,
      vehicleModel: data.vehicleModel, vehiclePlate: data.vehiclePlate,
      vehicleColor: data.vehicleColor,
      profilePhotoUri: data.profilePhotoUri || null,
      idCardPhotoUri: data.idCardPhotoUri || null,
      licensePhotoUri: data.licensePhotoUri || null,
      facePhotoUri: data.facePhotoUri || null,
      rating: 0, totalDeliveries: 0, balance: 0, isOnline: false,
      accountStatuses: { rider: "pending" },
    };
    try {
      const cred = await createUserWithEmailAndPassword(auth, data.email, data.password);
      const profileData = { roles: ["rider"], ...riderFields, createdAt: serverTimestamp() };
      await setDoc(doc(db, "users", cred.user.uid), profileData);
      await AsyncStorage.setItem("@role", "rider");
      setProfile({ ...profileData as any, _activeRole: "rider" });
      setAuthTokenGetter(async () => await cred.user.getIdToken());
    } catch (e: any) {
      if (e.code === "auth/email-already-in-use") {
        const cred = await signInWithEmailAndPassword(auth, data.email, data.password);
        await addRoleToExistingUser(cred.user.uid, "rider", riderFields);
        const snap = await getDoc(doc(db, "users", cred.user.uid));
        await AsyncStorage.setItem("@role", "rider");
        setProfile({ ...(snap.data() as any), _activeRole: "rider" });
        setAuthTokenGetter(async () => await cred.user.getIdToken());
      } else throw e;
    }
  };

  const registerRestaurant = async (data: RegisterRestaurantData) => {
    const restFields = {
      name: data.ownerName, ownerName: data.ownerName,
      restaurantName: data.restaurantName, category: data.category,
      phone: data.phone, email: data.email,
      address: data.address, lat: data.lat || null, lng: data.lng || null,
      storePhotoUri: data.storePhotoUri || null,
      rating: 0, totalOrders: 0, balance: 0,
      accountStatuses: { restaurant: "pending" },
    };
    try {
      const cred = await createUserWithEmailAndPassword(auth, data.email, data.password);
      const profileData = { roles: ["restaurant"], ...restFields, createdAt: serverTimestamp() };
      await setDoc(doc(db, "users", cred.user.uid), profileData);
      await AsyncStorage.setItem("@role", "restaurant");
      setProfile({ ...profileData as any, _activeRole: "restaurant" });
      setAuthTokenGetter(async () => await cred.user.getIdToken());
    } catch (e: any) {
      if (e.code === "auth/email-already-in-use") {
        const cred = await signInWithEmailAndPassword(auth, data.email, data.password);
        await addRoleToExistingUser(cred.user.uid, "restaurant", restFields);
        const snap = await getDoc(doc(db, "users", cred.user.uid));
        await AsyncStorage.setItem("@role", "restaurant");
        setProfile({ ...(snap.data() as any), _activeRole: "restaurant" });
        setAuthTokenGetter(async () => await cred.user.getIdToken());
      } else throw e;
    }
  };

  const logout = async () => {
    await signOut(auth);
    setProfile(null);
    await AsyncStorage.removeItem("@role");
  };

  const role = (profile?._activeRole || profile?.role || null) as UserRole;
  const userId = firebaseUser?.uid ?? null;
  const accountStatus = profile ? getStatusForRole(profile, role || "") : null;
  const isLoggedIn = !!firebaseUser && !!profile;

  return (
    <AuthContext.Provider value={{
      firebaseUser, profile, role, userId, accountStatus,
      isLoggedIn, isLoading, loginWithEmail, registerCustomer,
      registerRider, registerRestaurant, logout,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() { return useContext(AuthContext); }
