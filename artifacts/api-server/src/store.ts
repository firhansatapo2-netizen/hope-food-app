export interface Customer {
  id: number;
  name: string;
  email: string;
  password: string;
  phone: string;
  profilePhotoUrl: string | null;
  defaultAddress: string | null;
  defaultLat: number | null;
  defaultLng: number | null;
  createdAt: string;
}

export interface Rider {
  id: number;
  name: string;
  email: string;
  password: string;
  phone: string;
  licensePlate: string;
  idCardUrl: string | null;
  profilePhotoUrl: string | null;
  facePhotoUrl: string | null;
  status: "pending" | "approved" | "rejected" | "suspended";
  rating: number;
  totalDeliveries: number;
  bankName: string | null;
  bankAccountNumber: string | null;
  accountName: string | null;
  balance: number;
  isOnline: boolean;
  currentLat: number | null;
  currentLng: number | null;
  createdAt: string;
}

export interface Restaurant {
  id: number;
  email: string;
  password: string;
  ownerName: string;
  restaurantName: string;
  address: string;
  phone: string;
  photoUrl: string | null;
  lat: number | null;
  lng: number | null;
  status: "pending" | "approved" | "rejected" | "suspended";
  rating: number;
  totalOrders: number;
  bankName: string | null;
  bankAccountNumber: string | null;
  accountName: string | null;
  balance: number;
  createdAt: string;
}

export interface MenuItem {
  id: number;
  restaurantId: number;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  category: string | null;
  available: boolean;
}

export interface OrderItem {
  menuItemId: number;
  name: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: number;
  customerId: number;
  restaurantId: number;
  riderId: number | null;
  status: "pending" | "accepted" | "preparing" | "calling_rider" | "picked_up" | "delivered" | "cancelled";
  paymentMethod: "qr" | "cash" | "credit_card";
  totalAmount: number;
  deliveryFee: number;
  platformFee: number;
  deliveryAddress: string;
  deliveryLat: number;
  deliveryLng: number;
  customerName: string | null;
  customerPhone: string | null;
  noteToRider: string | null;
  noteToRestaurant: string | null;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string | null;
}

export interface Review {
  id: number;
  orderId: number;
  customerId: number;
  riderId: number | null;
  restaurantId: number | null;
  rating: number;
  comment: string | null;
  customerName: string | null;
  createdAt: string;
}

export interface Claim {
  id: number;
  orderId: number | null;
  claimantId: number;
  claimantRole: "rider" | "restaurant" | "customer";
  type: "food_quality" | "wrong_item" | "missing_item" | "distance" | "wrong_pin" | "other";
  description: string;
  evidenceUrl: string | null;
  status: "pending" | "investigating" | "resolved" | "rejected";
  resolution: string | null;
  createdAt: string;
}

export interface Transaction {
  id: number;
  userId: number;
  userRole: "rider" | "restaurant";
  type: "earning" | "withdrawal";
  amount: number;
  orderId: number | null;
  createdAt: string;
}

let nextId = 100;
export const genId = () => ++nextId;

export const tokens = new Map<string, { role: string; userId: number }>();

export const customers: Customer[] = [
  {
    id: 1,
    name: "ลูกค้าทดสอบ",
    email: "customer@test.com",
    password: "1234",
    phone: "0812345678",
    profilePhotoUrl: null,
    defaultAddress: "123 ถ.สุขุมวิท กรุงเทพ",
    defaultLat: 13.7563,
    defaultLng: 100.5018,
    createdAt: new Date().toISOString(),
  },
];

export const riders: Rider[] = [
  {
    id: 1,
    name: "ไรเดอร์ทดสอบ",
    email: "rider@test.com",
    password: "1234",
    phone: "0823456789",
    licensePlate: "กข 1234",
    idCardUrl: null,
    profilePhotoUrl: null,
    facePhotoUrl: null,
    status: "approved",
    rating: 4.8,
    totalDeliveries: 152,
    bankName: "กสิกรไทย",
    bankAccountNumber: "123-4-56789-0",
    accountName: "ไรเดอร์ทดสอบ",
    balance: 850,
    isOnline: true,
    currentLat: 13.7563,
    currentLng: 100.5018,
    createdAt: new Date().toISOString(),
  },
  {
    id: 2,
    name: "สมชาย ใจดี",
    email: "rider2@test.com",
    password: "1234",
    phone: "0834567890",
    licensePlate: "คง 5678",
    idCardUrl: null,
    profilePhotoUrl: null,
    facePhotoUrl: null,
    status: "pending",
    rating: 0,
    totalDeliveries: 0,
    bankName: null,
    bankAccountNumber: null,
    accountName: null,
    balance: 0,
    isOnline: false,
    currentLat: null,
    currentLng: null,
    createdAt: new Date().toISOString(),
  },
];

export const restaurants: Restaurant[] = [
  {
    id: 1,
    email: "merchant@test.com",
    password: "1234",
    ownerName: "สมหมาย แม่ค้า",
    restaurantName: "ร้านส้มตำ เจ้าอร่อย",
    address: "456 ถ.พระราม 4 กรุงเทพ",
    phone: "0845678901",
    photoUrl: null,
    lat: 13.7300,
    lng: 100.5230,
    status: "approved",
    rating: 4.5,
    totalOrders: 234,
    bankName: "ไทยพาณิชย์",
    bankAccountNumber: "456-7-89012-3",
    accountName: "สมหมาย แม่ค้า",
    balance: 2400,
    createdAt: new Date().toISOString(),
  },
  {
    id: 2,
    email: "merchant2@test.com",
    password: "1234",
    ownerName: "วิชาญ เจ้าของร้าน",
    restaurantName: "ก๋วยเตี๋ยวเรือ วิชาญ",
    address: "789 ถ.เจริญนคร ธนบุรี",
    phone: "0856789012",
    photoUrl: null,
    lat: 13.7200,
    lng: 100.4950,
    status: "approved",
    rating: 4.2,
    totalOrders: 89,
    bankName: null,
    bankAccountNumber: null,
    accountName: null,
    balance: 650,
    createdAt: new Date().toISOString(),
  },
  {
    id: 3,
    email: "merchant3@test.com",
    password: "1234",
    ownerName: "มาลี รอนุมัติ",
    restaurantName: "ขนมไทย มาลี",
    address: "321 ถ.ลาดพร้าว กรุงเทพ",
    phone: "0867890123",
    photoUrl: null,
    lat: 13.8000,
    lng: 100.5700,
    status: "pending",
    rating: 0,
    totalOrders: 0,
    bankName: null,
    bankAccountNumber: null,
    accountName: null,
    balance: 0,
    createdAt: new Date().toISOString(),
  },
];

export const menuItems: MenuItem[] = [
  { id: 1, restaurantId: 1, name: "ส้มตำไทย", description: "ส้มตำรสเด็ด ใส่กุ้งแห้ง ถั่ว", price: 60, imageUrl: null, category: "ส้มตำ", available: true },
  { id: 2, restaurantId: 1, name: "ส้มตำปู", description: "ส้มตำใส่ปูเค็มอร่อย", price: 80, imageUrl: null, category: "ส้มตำ", available: true },
  { id: 3, restaurantId: 1, name: "ไก่ย่าง", description: "ไก่ย่างสมุนไพร", price: 120, imageUrl: null, category: "อาหารจานหลัก", available: true },
  { id: 4, restaurantId: 1, name: "ข้าวเหนียว", description: "ข้าวเหนียวนึ่งหอมๆ", price: 20, imageUrl: null, category: "ข้าว", available: true },
  { id: 5, restaurantId: 2, name: "ก๋วยเตี๋ยวเรือ", description: "น้ำซุปเข้มข้น หมูตุ๋น", price: 70, imageUrl: null, category: "ก๋วยเตี๋ยว", available: true },
  { id: 6, restaurantId: 2, name: "ก๋วยเตี๋ยวน้ำใส", description: "น้ำซุปใสเนื้อนุ่ม", price: 65, imageUrl: null, category: "ก๋วยเตี๋ยว", available: true },
  { id: 7, restaurantId: 2, name: "ก๋วยเตี๋ยวแห้ง", description: "เส้นหนัก ราดน้ำพริก", price: 65, imageUrl: null, category: "ก๋วยเตี๋ยว", available: true },
];

export const orders: Order[] = [
  {
    id: 1,
    customerId: 1,
    restaurantId: 1,
    riderId: 1,
    status: "delivered",
    paymentMethod: "cash",
    totalAmount: 280,
    deliveryFee: 30,
    platformFee: 28,
    deliveryAddress: "123 ถ.สุขุมวิท กรุงเทพ",
    deliveryLat: 13.7563,
    deliveryLng: 100.5018,
    customerName: "ลูกค้าทดสอบ",
    customerPhone: "0812345678",
    noteToRider: "โทรก่อนส่ง",
    noteToRestaurant: null,
    items: [
      { menuItemId: 1, name: "ส้มตำไทย", quantity: 2, price: 60 },
      { menuItemId: 3, name: "ไก่ย่าง", quantity: 1, price: 120 },
      { menuItemId: 4, name: "ข้าวเหนียว", quantity: 2, price: 20 },
    ],
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 1800000).toISOString(),
  },
];

export const reviews: Review[] = [
  {
    id: 1,
    orderId: 1,
    customerId: 1,
    riderId: 1,
    restaurantId: 1,
    rating: 5,
    comment: "อร่อยมาก ส่งเร็วด้วย",
    customerName: "ลูกค้าทดสอบ",
    createdAt: new Date(Date.now() - 1200000).toISOString(),
  },
];

export const claims: Claim[] = [];
export const transactions: Transaction[] = [
  { id: 1, userId: 1, userRole: "rider", type: "earning", amount: 50, orderId: 1, createdAt: new Date(Date.now() - 3600000).toISOString() },
  { id: 2, userId: 1, userRole: "restaurant", type: "earning", amount: 252, orderId: 1, createdAt: new Date(Date.now() - 3600000).toISOString() },
];
