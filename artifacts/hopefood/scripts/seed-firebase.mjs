/**
 * Firebase Seed Script — สร้าง demo accounts
 * Run: node artifacts/hopefood/scripts/seed-firebase.mjs
 * 
 * ต้องการ: FIREBASE_API_KEY, FIREBASE_AUTH_DOMAIN, FIREBASE_PROJECT_ID ใน env
 */
import { initializeApp } from "firebase/app";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { getFirestore, doc, setDoc, serverTimestamp } from "firebase/firestore";

const config = {
  apiKey: process.env.FIREBASE_API_KEY,
  authDomain: process.env.FIREBASE_AUTH_DOMAIN,
  projectId: process.env.FIREBASE_PROJECT_ID,
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.FIREBASE_APP_ID,
};

const app = initializeApp(config);
const auth = getAuth(app);
const db = getFirestore(app);

const accounts = [
  {
    email: "customer@hopefood.app",
    password: "hope1234",
    profile: {
      role: "customer",
      name: "ลูกค้าทดสอบ",
      phone: "0812345678",
      email: "customer@hopefood.app",
      accountStatus: "approved",
      defaultAddress: "123 ถ.สุขุมวิท กรุงเทพ",
    },
  },
  {
    email: "rider@hopefood.app",
    password: "hope1234",
    profile: {
      role: "rider",
      name: "ไรเดอร์ทดสอบ",
      phone: "0823456789",
      email: "rider@hopefood.app",
      licensePlate: "กข 1234",
      accountStatus: "approved",
      rating: 4.8,
      totalDeliveries: 152,
      balance: 850,
      isOnline: true,
      bankName: "กสิกรไทย",
      bankAccountNumber: "123-4-56789-0",
    },
  },
  {
    email: "merchant@hopefood.app",
    password: "hope1234",
    profile: {
      role: "restaurant",
      name: "สมหมาย แม่ค้า",
      ownerName: "สมหมาย แม่ค้า",
      restaurantName: "ร้านส้มตำ เจ้าอร่อย",
      address: "456 ถ.พระราม 4 กรุงเทพ",
      phone: "0845678901",
      email: "merchant@hopefood.app",
      accountStatus: "approved",
      rating: 4.5,
      totalOrders: 234,
      balance: 2400,
    },
  },
  {
    email: "admin@hopefood.app",
    password: "admin1234",
    profile: {
      role: "admin",
      name: "Admin HopeFood",
      email: "admin@hopefood.app",
      accountStatus: "approved",
    },
  },
];

async function createOrLogin(email, password) {
  try {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    return cred.user;
  } catch (e) {
    if (e.code === "auth/email-already-in-use") {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      return cred.user;
    }
    throw e;
  }
}

async function seed() {
  console.log("🌱 Seeding Firebase demo accounts...\n");
  for (const account of accounts) {
    try {
      const user = await createOrLogin(account.email, account.password);
      await setDoc(doc(db, "users", user.uid), {
        ...account.profile,
        createdAt: serverTimestamp(),
        uid: user.uid,
      }, { merge: true });
      console.log(`✅ ${account.email} (${account.profile.role})`);
    } catch (e) {
      console.error(`❌ ${account.email}:`, e.message);
    }
  }
  console.log("\n✨ Done! Demo accounts ready.");
  process.exit(0);
}

seed();
