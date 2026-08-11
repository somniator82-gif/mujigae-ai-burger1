import { UserPreferences, CustomBurger, Reservation, SpecialBurgerConsultation, Review, TimeSlotConfig, StoreSettings, MenuItem, Table, TableReservation, WaitingCustomer } from '../types';
import { SAMPLE_USER_PREFERENCES, DEMO_RESERVATIONS, DEMO_SPECIAL_CONSULTATIONS, DEMO_REVIEWS, DEMO_TIME_SLOTS, DEMO_STORE_SETTINGS, INITIAL_MENUS, INITIAL_TABLES, DEMO_TABLE_RESERVATIONS, DEMO_WAITING_LIST } from '../data/initialData';

const KEYS = {
  PREFERENCES: 'mujigae_user_preferences',
  CUSTOM_BURGERS: 'mujigae_custom_burgers',
  RESERVATIONS: 'mujigae_reservations',
  SPECIAL_CONSULTATIONS: 'mujigae_special_consultations',
  REVIEWS: 'mujigae_reviews',
  TIME_SLOTS: 'mujigae_time_slots',
  STORE_SETTINGS: 'mujigae_store_settings',
  MENUS: 'mujigae_menus',
  CART: 'mujigae_cart_items',
  TABLES: 'mujigae_tables',
  TABLE_RESERVATIONS: 'mujigae_table_reservations',
  WAITING_LIST: 'mujigae_waiting_list',
  SEAT_HOLDS: 'mujigae_seat_holds'
};

export interface CartItem {
  id: string; // unique item id
  menuId?: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  customizations?: string[];
  type?: 'menu' | 'custom';
}

export interface SeatHoldInfo {
  tableId: string;
  visitDate: string;
  startTime: string;
  userId: string;
  expiresAt: number; // timestamp ms
}

export const StorageService = {
  // User Preferences
  getUserPreferences(): UserPreferences {
    try {
      const data = localStorage.getItem(KEYS.PREFERENCES);
      return data ? JSON.parse(data) : SAMPLE_USER_PREFERENCES;
    } catch {
      return SAMPLE_USER_PREFERENCES;
    }
  },

  saveUserPreferences(prefs: UserPreferences): void {
    try {
      localStorage.setItem(KEYS.PREFERENCES, JSON.stringify(prefs));
    } catch (e) {
      console.error('Failed to save preferences', e);
    }
  },

  resetUserPreferences(): UserPreferences {
    try {
      localStorage.removeItem(KEYS.PREFERENCES);
      return SAMPLE_USER_PREFERENCES;
    } catch {
      return SAMPLE_USER_PREFERENCES;
    }
  },

  // Tables Management
  getTables(): Table[] {
    try {
      const data = localStorage.getItem(KEYS.TABLES);
      return data ? JSON.parse(data) : INITIAL_TABLES;
    } catch {
      return INITIAL_TABLES;
    }
  },

  saveTables(tables: Table[]): void {
    try {
      localStorage.setItem(KEYS.TABLES, JSON.stringify(tables));
    } catch (e) {
      console.error('Failed to save tables', e);
    }
  },

  updateTable(updatedTable: Table): Table[] {
    const list = this.getTables();
    const index = list.findIndex(t => t.tableId === updatedTable.tableId);
    let updated: Table[];
    if (index >= 0) {
      updated = list.map(t => t.tableId === updatedTable.tableId ? updatedTable : t);
    } else {
      updated = [...list, updatedTable];
    }
    this.saveTables(updated);
    return updated;
  },

  deleteTable(tableId: string): Table[] {
    const updated = this.getTables().filter(t => t.tableId !== tableId);
    this.saveTables(updated);
    return updated;
  },

  updateTableStatus(tableId: string, status: Table['status']): Table[] {
    const list = this.getTables();
    const updated = list.map(t => t.tableId === tableId ? { ...t, status } : t);
    this.saveTables(updated);
    return updated;
  },

  // Table Reservations & Orders
  getTableReservations(): TableReservation[] {
    try {
      const data = localStorage.getItem(KEYS.TABLE_RESERVATIONS);
      return data ? JSON.parse(data) : DEMO_TABLE_RESERVATIONS;
    } catch {
      return DEMO_TABLE_RESERVATIONS;
    }
  },

  saveTableReservation(reservation: TableReservation): TableReservation[] {
    try {
      const list = this.getTableReservations();
      const updated = [reservation, ...list];
      localStorage.setItem(KEYS.TABLE_RESERVATIONS, JSON.stringify(updated));
      this.incrementSlotBooking(reservation.startTime);
      // Release hold when confirmed
      this.releaseSeatHold(reservation.tableId, reservation.visitDate, reservation.startTime);
      return updated;
    } catch (e) {
      console.error('Failed to save table reservation', e);
      return DEMO_TABLE_RESERVATIONS;
    }
  },

  updateTableReservationStatus(id: string, status: TableReservation['reservationStatus']): TableReservation[] {
    try {
      const updated = this.getTableReservations().map(r => r.reservationId === id ? { ...r, reservationStatus: status } : r);
      localStorage.setItem(KEYS.TABLE_RESERVATIONS, JSON.stringify(updated));
      return updated;
    } catch (e) {
      console.error('Failed to update table reservation status', e);
      return DEMO_TABLE_RESERVATIONS;
    }
  },

  updateTableReservationDetails(updatedRes: TableReservation): TableReservation[] {
    try {
      const updated = this.getTableReservations().map(r => r.reservationId === updatedRes.reservationId ? updatedRes : r);
      localStorage.setItem(KEYS.TABLE_RESERVATIONS, JSON.stringify(updated));
      return updated;
    } catch (e) {
      console.error('Failed to update reservation details', e);
      return DEMO_TABLE_RESERVATIONS;
    }
  },

  cancelTableReservation(id: string): TableReservation[] {
    return this.updateTableReservationStatus(id, 'cancelled');
  },

  // 10-Minute Hold Locking Mechanism
  getSeatHolds(): SeatHoldInfo[] {
    try {
      const data = localStorage.getItem(KEYS.SEAT_HOLDS);
      if (!data) return [];
      const now = Date.now();
      const holds: SeatHoldInfo[] = JSON.parse(data);
      // Filter out expired holds
      const validHolds = holds.filter(h => h.expiresAt > now);
      if (validHolds.length !== holds.length) {
        localStorage.setItem(KEYS.SEAT_HOLDS, JSON.stringify(validHolds));
      }
      return validHolds;
    } catch {
      return [];
    }
  },

  holdSeat(tableId: string, visitDate: string, startTime: string, userId: string): { success: boolean; expiresAt: number; message?: string } {
    const holds = this.getSeatHolds();
    const existing = holds.find(h => h.tableId === tableId && h.visitDate === visitDate && h.startTime === startTime);

    if (existing && existing.userId !== userId) {
      return { success: false, expiresAt: 0, message: '다른 고객이 현재 결제 진행 중입니다. (10분 임시 선점중)' };
    }

    // Check confirmed reservations
    const reservations = this.getTableReservations();
    const isReserved = reservations.some(r =>
      r.tableId === tableId &&
      r.visitDate === visitDate &&
      r.startTime === startTime &&
      r.reservationStatus !== 'cancelled'
    );

    if (isReserved) {
      return { success: false, expiresAt: 0, message: '이미 다른 고객님의 예약이 완료된 좌석입니다.' };
    }

    const expiresAt = Date.now() + 10 * 60 * 1000; // 10 mins
    const newHold: SeatHoldInfo = { tableId, visitDate, startTime, userId, expiresAt };
    const filtered = holds.filter(h => !(h.tableId === tableId && h.visitDate === visitDate && h.startTime === startTime));
    filtered.push(newHold);

    localStorage.setItem(KEYS.SEAT_HOLDS, JSON.stringify(filtered));
    return { success: true, expiresAt };
  },

  releaseSeatHold(tableId: string, visitDate: string, startTime: string): void {
    const holds = this.getSeatHolds();
    const updated = holds.filter(h => !(h.tableId === tableId && h.visitDate === visitDate && h.startTime === startTime));
    localStorage.setItem(KEYS.SEAT_HOLDS, JSON.stringify(updated));
  },

  // Waiting List Management
  getWaitingList(): WaitingCustomer[] {
    try {
      const data = localStorage.getItem(KEYS.WAITING_LIST);
      return data ? JSON.parse(data) : DEMO_WAITING_LIST;
    } catch {
      return DEMO_WAITING_LIST;
    }
  },

  saveWaitingList(list: WaitingCustomer[]): void {
    try {
      localStorage.setItem(KEYS.WAITING_LIST, JSON.stringify(list));
    } catch (e) {
      console.error('Failed to save waiting list', e);
    }
  },

  addWaitingCustomer(name: string, phone: string, partySize: number): WaitingCustomer[] {
    const list = this.getWaitingList();
    const newCustomer: WaitingCustomer = {
      waitingId: `W-${String(list.length + 1).padStart(2, '0')}`,
      customerName: name,
      phone,
      partySize,
      requestedAt: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false }),
      estimatedWaitTime: list.filter(w => w.status === 'waiting').length * 15 + 10,
      status: 'waiting'
    };
    const updated = [...list, newCustomer];
    this.saveWaitingList(updated);
    return updated;
  },

  updateWaitingStatus(waitingId: string, status: WaitingCustomer['status'], assignedTableId?: string): WaitingCustomer[] {
    const updated = this.getWaitingList().map(w =>
      w.waitingId === waitingId ? { ...w, status, assignedTableId: assignedTableId || w.assignedTableId } : w
    );
    this.saveWaitingList(updated);
    return updated;
  },

  // Cart Management
  getCart(): CartItem[] {
    try {
      const data = localStorage.getItem(KEYS.CART);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  saveCart(cart: CartItem[]): void {
    try {
      localStorage.setItem(KEYS.CART, JSON.stringify(cart));
    } catch (e) {
      console.error('Failed to save cart', e);
    }
  },

  // Custom Burgers
  getSavedBurgers(): CustomBurger[] {
    try {
      const data = localStorage.getItem(KEYS.CUSTOM_BURGERS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  saveCustomBurger(burger: CustomBurger): CustomBurger[] {
    try {
      const list = this.getSavedBurgers();
      const updated = [burger, ...list];
      localStorage.setItem(KEYS.CUSTOM_BURGERS, JSON.stringify(updated));
      return updated;
    } catch (e) {
      console.error('Failed to save custom burger', e);
      return [];
    }
  },

  deleteCustomBurger(id: string): CustomBurger[] {
    try {
      const updated = this.getSavedBurgers().filter(b => b.id !== id);
      localStorage.setItem(KEYS.CUSTOM_BURGERS, JSON.stringify(updated));
      return updated;
    } catch (e) {
      console.error('Failed to delete custom burger', e);
      return [];
    }
  },

  // Reservations & Orders (General/Legacy)
  getReservations(): Reservation[] {
    try {
      const data = localStorage.getItem(KEYS.RESERVATIONS);
      return data ? JSON.parse(data) : DEMO_RESERVATIONS;
    } catch {
      return DEMO_RESERVATIONS;
    }
  },

  saveReservation(reservation: Reservation): Reservation[] {
    try {
      const list = this.getReservations();
      const updated = [reservation, ...list];
      localStorage.setItem(KEYS.RESERVATIONS, JSON.stringify(updated));
      this.incrementSlotBooking(reservation.timeSlot);
      return updated;
    } catch (e) {
      console.error('Failed to save reservation', e);
      return DEMO_RESERVATIONS;
    }
  },

  updateReservationStatus(id: string, status: Reservation['status']): Reservation[] {
    try {
      const updated = this.getReservations().map(r => r.id === id ? { ...r, status } : r);
      localStorage.setItem(KEYS.RESERVATIONS, JSON.stringify(updated));
      return updated;
    } catch (e) {
      console.error('Failed to update reservation status', e);
      return DEMO_RESERVATIONS;
    }
  },

  // Special Consultations
  getConsultations(): SpecialBurgerConsultation[] {
    try {
      const data = localStorage.getItem(KEYS.SPECIAL_CONSULTATIONS);
      return data ? JSON.parse(data) : DEMO_SPECIAL_CONSULTATIONS;
    } catch {
      return DEMO_SPECIAL_CONSULTATIONS;
    }
  },

  saveConsultation(item: SpecialBurgerConsultation): SpecialBurgerConsultation[] {
    try {
      const list = this.getConsultations();
      const updated = [item, ...list];
      localStorage.setItem(KEYS.SPECIAL_CONSULTATIONS, JSON.stringify(updated));
      return updated;
    } catch (e) {
      console.error('Failed to save special consultation', e);
      return DEMO_SPECIAL_CONSULTATIONS;
    }
  },

  updateConsultationStatus(id: string, status: SpecialBurgerConsultation['status']): SpecialBurgerConsultation[] {
    try {
      const updated = this.getConsultations().map(s => s.id === id ? { ...s, status } : s);
      localStorage.setItem(KEYS.SPECIAL_CONSULTATIONS, JSON.stringify(updated));
      return updated;
    } catch (e) {
      console.error('Failed to update consultation status', e);
      return DEMO_SPECIAL_CONSULTATIONS;
    }
  },

  // Reviews
  getReviews(): Review[] {
    try {
      const data = localStorage.getItem(KEYS.REVIEWS);
      return data ? JSON.parse(data) : DEMO_REVIEWS;
    } catch {
      return DEMO_REVIEWS;
    }
  },

  addReview(review: Partial<Review>): Review[] {
    try {
      const list = this.getReviews();
      const fullReview: Review = {
        id: review.id || `rev_${Date.now()}`,
        userNickname: review.userNickname || '온천천 손님',
        orderedMenuName: review.orderedMenuName || '무지개 대표 버거',
        rating: review.rating || 5,
        satisfaction: review.satisfaction || '매우 만족',
        comment: review.comment || '정말 맛있었습니다.',
        createdAt: review.createdAt || '오늘'
      };
      const updated = [fullReview, ...list];
      localStorage.setItem(KEYS.REVIEWS, JSON.stringify(updated));
      return updated;
    } catch (e) {
      console.error('Failed to add review', e);
      return DEMO_REVIEWS;
    }
  },

  // Time Slots
  getTimeSlots(): TimeSlotConfig[] {
    try {
      const data = localStorage.getItem(KEYS.TIME_SLOTS);
      return data ? JSON.parse(data) : DEMO_TIME_SLOTS;
    } catch {
      return DEMO_TIME_SLOTS;
    }
  },

  saveTimeSlots(slots: TimeSlotConfig[]): void {
    try {
      localStorage.setItem(KEYS.TIME_SLOTS, JSON.stringify(slots));
    } catch (e) {
      console.error('Failed to save time slots', e);
    }
  },

  updateTimeSlotClosed(time: string, isClosed: boolean): TimeSlotConfig[] {
    try {
      const updated = this.getTimeSlots().map(s => s.time === time ? { ...s, isClosed } : s);
      this.saveTimeSlots(updated);
      return updated;
    } catch (e) {
      console.error('Failed to update time slot closed state', e);
      return DEMO_TIME_SLOTS;
    }
  },

  incrementSlotBooking(timeSlot: string): void {
    try {
      const slots = this.getTimeSlots().map(s => {
        if (s.time === timeSlot) {
          const newBookings = s.currentBookings + 1;
          return {
            ...s,
            currentBookings: newBookings,
            isClosed: newBookings >= s.maxCapacity
          };
        }
        return s;
      });
      this.saveTimeSlots(slots);
    } catch (e) {
      console.error('Failed to increment slot booking', e);
    }
  },

  // Store Settings
  getStoreSettings(): StoreSettings {
    try {
      const data = localStorage.getItem(KEYS.STORE_SETTINGS);
      return data ? JSON.parse(data) : DEMO_STORE_SETTINGS;
    } catch {
      return DEMO_STORE_SETTINGS;
    }
  },

  saveStoreSettings(settings: StoreSettings): void {
    try {
      localStorage.setItem(KEYS.STORE_SETTINGS, JSON.stringify(settings));
    } catch (e) {
      console.error('Failed to save store settings', e);
    }
  },

  // Menus
  getMenus(): MenuItem[] {
    try {
      const data = localStorage.getItem(KEYS.MENUS);
      return data ? JSON.parse(data) : INITIAL_MENUS;
    } catch {
      return INITIAL_MENUS;
    }
  },

  saveMenus(menus: MenuItem[]): void {
    try {
      localStorage.setItem(KEYS.MENUS, JSON.stringify(menus));
    } catch (e) {
      console.error('Failed to save menus', e);
    }
  },

  toggleMenuSoldOut(menuId: string): MenuItem[] {
    try {
      const updated = this.getMenus().map(m => m.id === menuId ? { ...m, isSoldOut: !m.isSoldOut } : m);
      this.saveMenus(updated);
      return updated;
    } catch (e) {
      console.error('Failed to toggle menu sold out', e);
      return INITIAL_MENUS;
    }
  },

  // Reset demo
  resetDemoData(): void {
    try {
      localStorage.clear();
    } catch (e) {
      console.error('Failed to reset demo data', e);
    }
  }
};

