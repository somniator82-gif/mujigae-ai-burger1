export interface MenuItem {
  id: string;
  name: string;
  category: 'burger' | 'side' | 'set' | 'drink';
  price: number;
  description: string;
  ingredients: string[];
  allergens: string[];
  spiceLevel: number; // 1-5
  sweetnessLevel: number; // 1-5
  richnessLevel: number; // 1-5
  texture: string[]; // e.g. ['바삭함', '육즙']
  portion: 'light' | 'normal' | 'generous'; // 가벼움, 보통, 푸짐함
  image: string;
  isAvailable: boolean;
  isSoldOut?: boolean;
  preparationTime: number; // minutes
}

export interface CustomOption {
  id: string;
  name: string;
  category: 'patty' | 'cheese' | 'vegetable' | 'sauce' | 'topping' | 'side' | 'drink';
  price: number;
  calories: number;
  allergens: string[];
}

export interface UserPreferences {
  nickname: string;
  ageGroup: string;
  frequentArea: string;
  preferredFulfillment: 'dine-in' | 'pickup' | 'delivery';
  
  // Flavor
  spice: number; // 1-5
  sweetness: number; // 1-5
  saltiness: number; // 1-5
  savory: number; // 1-5
  sauceRichness: number; // 1-5
  
  // Texture & Portion
  textures: string[];
  portion: 'light' | 'normal' | 'generous';
  pattyPreference: 'single' | 'double';
  
  // Ingredients
  preferredProteins: string[];
  likesCheese: boolean;
  likesBacon: boolean;
  likesAvocado: boolean;
  preferredVeggies: string[];
  excludedIngredients: string[];
  
  // Safety & Budget
  allergies: string[];
  budget: number; // e.g. 10000 ~ 20000
  
  // Consents
  consentPrivacy: boolean;
  consentAI: boolean;
  consentMarketing: boolean;
}

export interface AIRecommendationResult {
  menuId: string;
  matchScore: number; // 0 - 100
  reasons: string[];
  tasteSummary: string;
  caution?: string;
  suggestedOptions?: string[];
}

export interface CustomBurger {
  id: string;
  name: string;
  baseMenuId: string;
  baseMenuName: string;
  patty: string;
  cheese: string[];
  vegetables: string[];
  sauces: string[];
  toppings: string[];
  side?: string;
  drink?: string;
  totalPrice: number;
  estimatedCalories: number;
  prepTime: number;
  allergens: string[];
  createdAt: string;
}

export interface Reservation {
  id: string;
  orderNumber: string;
  userId: string;
  userNickname: string;
  userPhone: string;
  type: 'dine-in' | 'pickup' | 'delivery';
  date: string; // YYYY-MM-DD
  timeSlot: string; // HH:mm
  guestCount?: number;
  isVehicle?: boolean;
  deliveryAddress?: string;
  deliveryZone?: string;
  deliveryFee?: number;
  packagingFee?: number;
  
  items: Array<{
    id: string;
    name: string;
    price: number;
    quantity: number;
    customizations?: string[];
  }>;
  
  totalAmount: number;
  status: '접수' | '조리 중' | '준비 완료' | '완료' | '취소';
  specialRequests?: string;
  allergiesNoticeConfirmed: boolean;
  createdAt: string;
  estimatedReadyTime: string;
}

export interface SpecialBurgerConsultation {
  id: string;
  userId: string;
  nickname: string;
  contact: string;
  purpose: string; // 생일, 기념일, 행사, 어린이, 캐릭터 등
  conceptShape: string;
  description: string;
  referenceImage?: string;
  quantity: number;
  targetDate: string;
  targetTime: string;
  budget: string;
  preferredContactMethod: 'phone' | 'kakao' | 'sms';
  allergiesAndExclusions: string;
  status: '상담 접수' | '확인 중' | '제작 가능' | '제작 불가' | '완료';
  createdAt: string;
}

export interface Review {
  id: string;
  orderId?: string;
  userNickname: string;
  rating: number; // 1-5
  satisfaction: string;
  comment: string;
  orderedMenuName: string;
  createdAt: string;
}

export interface TimeSlotConfig {
  time: string; // e.g. "11:30"
  maxCapacity: number;
  currentBookings: number;
  isClosed: boolean;
}

export interface StoreSettings {
  isOperational: boolean;
  congestionLevel: '여유' | '보통' | '혼잡';
  todayNotice: string;
  maxOrdersPerSlot: number;
  slotDurationMinutes?: number; // 60, 90, 120
  cleaningBufferMinutes?: number; // 10
  cutoffHoursSameDay?: number; // e.g. 1
  depositAmountPerPerson?: number; // e.g. 5000
  refundPolicyNotice?: string;
  temporaryClosedDates?: string[]; // YYYY-MM-DD
}

export interface Table {
  tableId: string; // e.g., 'A1', 'A2', 'B1', 'B2', 'C1', 'D1'
  tableName: string;
  zone: 'window' | 'center' | 'wall' | 'inner' | 'shared';
  capacity: number;
  features: string[];
  imageUrl?: string;
  positionX: number; // 0..100 (%)
  positionY: number; // 0..100 (%)
  isActive: boolean;
  hasOutlet: boolean;
  isChildFriendly: boolean;
  description: string;
  congestionLevel: '여유' | '보통' | '혼잡';
  usageNotice?: string;
  status?: 'available' | 'selected' | 'holding' | 'reserved' | 'seated' | 'completed' | 'maintenance';
}

export interface TableReservation {
  reservationId: string;
  userId: string;
  userNickname: string;
  userPhone: string;
  tableId: string;
  tableName: string;
  visitDate: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  durationMinutes: number; // 60, 90, 120
  partySize: number;
  orderId: string;
  holdExpiresAt?: number; // ms timestamp for 10-min hold lock
  reservationStatus: 'holding' | 'confirmed' | 'checkedIn' | 'seated' | 'completed' | 'cancelled' | 'noShow';
  paymentStatus: 'pending' | 'completed_demo' | 'refunded';
  specialRequest?: string;
  allergiesExclusions?: string;
  guestMenus?: Array<{
    guestLabel: string; // e.g., "방문자 1", "방문자 2", "공용 사이드/음료"
    menuId: string;
    menuName: string;
    price: number;
    customizations?: string[];
  }>;
  items: Array<{
    id: string;
    name: string;
    price: number;
    quantity: number;
    customizations?: string[];
  }>;
  seatReservationNumber: string; // TBL-20260810-XXXX
  menuOrderNumber: string; // ORD-20260810-XXXX
  qrCodeUrl?: string;
  totalAmount: number;
  depositAmount: number;
  createdAt: string;
  updatedAt: string;
}

export interface WaitingCustomer {
  waitingId: string;
  customerName: string;
  phone: string;
  partySize: number;
  requestedAt: string;
  estimatedWaitTime: number; // minutes
  status: 'waiting' | 'called' | 'seated' | 'cancelled';
  assignedTableId?: string;
}

export interface OperatingSlot {
  slotId: string;
  date: string;
  startTime: string;
  endTime: string;
  maximumReservations: number;
  maximumOrders: number;
  currentReservations: number;
  currentOrders: number;
  isClosed: boolean;
}

export interface AIIntegratedRecommendationResult {
  recommendedTableId: string;
  recommendedTableName: string;
  recommendedTime: string;
  recommendedDurationMinutes: number;
  reason: string;
  guestMenuSuggestions: Array<{
    guestLabel: string;
    recommendedMenuName: string;
    menuId: string;
    price: number;
    reason: string;
  }>;
  totalEstimatedPrice: number;
  estimatedPrepFinishTime: string;
  alternativeOptions: Array<{
    tableId: string;
    tableName: string;
    time: string;
  }>;
}

