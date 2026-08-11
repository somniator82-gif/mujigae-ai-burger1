import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomeView } from './components/Home/HomeView';
import { SurveyView } from './components/Survey/SurveyView';
import { RecommendationView } from './components/Recommendation/RecommendationView';
import { MenusView } from './components/Menus/MenusView';
import { CustomBuilderView } from './components/CustomBuilder/CustomBuilderView';
import { SpecialOrderView } from './components/SpecialOrder/SpecialOrderView';
import { ReservationView } from './components/Reservation/ReservationView';
import { SmartReservationFlow } from './components/SeatReservation/SmartReservationFlow';
import { CheckoutView } from './components/Checkout/CheckoutView';
import { MyPageView } from './components/MyPage/MyPageView';
import { AdminView } from './components/Admin/AdminView';
import { CartDrawer } from './components/Common/CartDrawer';

import { StorageService, CartItem } from './services/storage';
import { getAIRecommendations } from './services/geminiService';
import {
  MenuItem,
  UserPreferences,
  AIRecommendationResult,
  Reservation,
  SpecialBurgerConsultation,
  StoreSettings,
  Review,
  CustomBurger,
  TimeSlotConfig,
  Table,
  TableReservation,
  WaitingCustomer
} from './types';

export default function App() {
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);

  // App Data States from Storage
  const [userPrefs, setUserPrefs] = useState<UserPreferences>(StorageService.getUserPreferences());
  const [menus, setMenus] = useState<MenuItem[]>(StorageService.getMenus());
  const [cartItems, setCartItems] = useState<CartItem[]>(StorageService.getCart());
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(StorageService.getStoreSettings());
  const [timeSlots, setTimeSlots] = useState<TimeSlotConfig[]>(StorageService.getTimeSlots());
  const [reservations, setReservations] = useState<Reservation[]>(StorageService.getReservations());
  const [consultations, setConsultations] = useState<SpecialBurgerConsultation[]>(StorageService.getConsultations());
  const [reviews, setReviews] = useState<Review[]>(StorageService.getReviews());
  const [savedBurgers, setSavedBurgers] = useState<CustomBurger[]>(StorageService.getSavedBurgers());

  // Seat Reservation & Waiting List States
  const [tables, setTables] = useState<Table[]>(StorageService.getTables());
  const [tableReservations, setTableReservations] = useState<TableReservation[]>(StorageService.getTableReservations());
  const [waitingList, setWaitingList] = useState<WaitingCustomer[]>(StorageService.getWaitingList());

  // Recommendation & Navigation State
  const [recommendations, setRecommendations] = useState<AIRecommendationResult[]>([]);
  const [isAIGenerated, setIsAIGenerated] = useState<boolean>(false);
  const [aiMessage, setAiMessage] = useState<string>('');
  const [isRecommendationLoading, setIsRecommendationLoading] = useState<boolean>(false);

  // Custom Builder Temp Base Selection
  const [customBaseMenu, setCustomBaseMenu] = useState<MenuItem | null>(null);

  // Reservation -> Checkout Draft Data
  const [reservationDraft, setReservationDraft] = useState<Partial<Reservation>>({});

  // Sync state back to Storage Service
  const updateCartState = (newCart: CartItem[]) => {
    setCartItems(newCart);
    StorageService.saveCart(newCart);
  };

  const handleAddToCart = (menu: MenuItem, suggestedOption?: string) => {
    const existingIndex = cartItems.findIndex(i => i.id === menu.id);
    let newCart: CartItem[];

    if (existingIndex >= 0) {
      newCart = cartItems.map((item, idx) =>
        idx === existingIndex ? { ...item, quantity: item.quantity + 1 } : item
      );
    } else {
      const newItem: CartItem = {
        id: menu.id,
        menuId: menu.id,
        name: menu.name,
        price: menu.price,
        quantity: 1,
        image: menu.image,
        customizations: suggestedOption ? [suggestedOption] : undefined,
        type: 'menu'
      };
      newCart = [...cartItems, newItem];
    }

    updateCartState(newCart);
    setIsCartOpen(true);
  };

  const handleUpdateCartQuantity = (id: string, delta: number) => {
    const newCart = cartItems
      .map(item => {
        if (item.id === id) {
          const newQty = item.quantity + delta;
          return newQty > 0 ? { ...item, quantity: newQty } : null;
        }
        return item;
      })
      .filter((item): item is CartItem => item !== null);

    updateCartState(newCart);
  };

  const handleRemoveCartItem = (id: string) => {
    const newCart = cartItems.filter(item => item.id !== id);
    updateCartState(newCart);
  };

  const handleClearCart = () => {
    updateCartState([]);
  };

  // AI Recommendation Trigger
  const handleSurveyComplete = async (prefs: UserPreferences) => {
    setUserPrefs(prefs);
    StorageService.saveUserPreferences(prefs);
    setCurrentTab('recommendation');
    setIsRecommendationLoading(true);

    try {
      const result = await getAIRecommendations(prefs, menus);
      setRecommendations(result.recommendations);
      setIsAIGenerated(result.isAIGenerated);
      setAiMessage(result.message);
    } catch (err) {
      console.error('Error fetching recommendation:', err);
    } finally {
      setIsRecommendationLoading(false);
    }
  };

  // Custom Burger Save & Add to Cart
  const handleSaveCustomBurger = (customBurger: CustomBurger) => {
    const updatedBurgers = StorageService.saveCustomBurger(customBurger);
    setSavedBurgers(updatedBurgers);

    // Also add as a custom item in cart
    const customCartItem: CartItem = {
      id: customBurger.id,
      menuId: customBurger.baseMenuId,
      name: customBurger.name,
      price: customBurger.totalPrice,
      quantity: 1,
      type: 'custom',
      customizations: [
        `패티: ${customBurger.patty}`,
        `치즈: ${customBurger.cheese.join(',') || '없음'}`,
        `사이드: ${customBurger.side || '없음'}`
      ]
    };

    updateCartState([...cartItems, customCartItem]);
    alert(`${customBurger.name}가 성공적으로 완성되어 장바구니에 담겼습니다!`);
    setIsCartOpen(true);
  };

  // Special Burger Order Submit
  const handleSubmitSpecialOrder = (consultation: SpecialBurgerConsultation) => {
    const updated = StorageService.saveConsultation(consultation);
    setConsultations(updated);
  };

  // Reservation -> Checkout Transition
  const handleProceedToCheckout = (draft: Partial<Reservation>) => {
    setReservationDraft(draft);
    setCurrentTab('checkout');
  };

  // Order Complete
  const handleCompleteOrder = (finalOrder: Reservation) => {
    const updatedOrders = StorageService.saveReservation(finalOrder);
    setReservations(updatedOrders);
    handleClearCart();
  };

  // Admin Actions
  const handleUpdateOrderStatus = (id: string, newStatus: Reservation['status']) => {
    const updated = StorageService.updateReservationStatus(id, newStatus);
    setReservations(updated);
  };

  const handleUpdateStoreSettings = (newSettings: StoreSettings) => {
    StorageService.saveStoreSettings(newSettings);
    setStoreSettings(newSettings);
  };

  const handleToggleMenuSoldOut = (id: string) => {
    const updated = StorageService.toggleMenuSoldOut(id);
    setMenus(updated);
  };

  const handleUpdateConsultationStatus = (id: string, status: SpecialBurgerConsultation['status']) => {
    const updated = StorageService.updateConsultationStatus(id, status);
    setConsultations(updated);
  };

  const handleUpdateTimeSlotCapacity = (time: string, isClosed: boolean) => {
    const updated = StorageService.updateTimeSlotClosed(time, isClosed);
    setTimeSlots(updated);
  };

  // Reviews
  const handleAddReview = (review: Partial<Review>) => {
    const newRevList = StorageService.addReview(review);
    setReviews(newRevList);
  };

  const handleResetPreferences = () => {
    if (confirm('모든 취향 정보 및 개인정보 활용 동의가 초기화됩니다. 진행하시겠습니까?')) {
      const resetPrefs = StorageService.resetUserPreferences();
      setUserPrefs(resetPrefs);
      alert('취향 데이터가 초기화되었습니다.');
    }
  };

  const handleDeleteCustomBurger = (id: string) => {
    const updated = StorageService.deleteCustomBurger(id);
    setSavedBurgers(updated);
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <div className="min-h-screen bg-[#F8F2E7] text-[#29241F] font-sans flex flex-col selection:bg-[#D6A637] selection:text-[#29241F]">
      
      {/* Sticky Header Navbar */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        cartCount={cartCount}
        openCart={() => setIsCartOpen(true)}
        storeSettings={storeSettings}
        userDisplayName={userPrefs.nickname}
        isAdmin={true}
      />

      {/* Main View Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 pt-6">
        {currentTab === 'home' && (
          <HomeView
            onNavigate={setCurrentTab}
            menus={menus}
            storeSettings={storeSettings}
            reviews={reviews}
            timeSlots={timeSlots}
            onAddToCart={handleAddToCart}
          />
        )}

        {currentTab === 'survey' && (
          <SurveyView
            initialPrefs={userPrefs}
            onComplete={handleSurveyComplete}
          />
        )}

        {currentTab === 'recommendation' && (
          <RecommendationView
            recommendations={recommendations}
            isAIGenerated={isAIGenerated}
            message={aiMessage}
            allMenus={menus}
            userPrefs={userPrefs}
            onSelectBurger={(menu, opt) => {
              handleAddToCart(menu, opt);
              setCurrentTab('reservation');
            }}
            onCustomizeBurger={(menu) => {
              setCustomBaseMenu(menu);
              setCurrentTab('builder');
            }}
            onReSurvey={() => setCurrentTab('survey')}
            isLoading={isRecommendationLoading}
          />
        )}

        {currentTab === 'menus' && (
          <MenusView
            menus={menus}
            onAddToCart={handleAddToCart}
            onCustomize={(menu) => {
              setCustomBaseMenu(menu);
              setCurrentTab('builder');
            }}
          />
        )}

        {currentTab === 'builder' && (
          <CustomBuilderView
            baseMenus={menus}
            preselectedMenu={customBaseMenu}
            onSaveAndAddToCart={handleSaveCustomBurger}
          />
        )}

        {currentTab === 'special' && (
          <SpecialOrderView
            onSubmitConsultation={handleSubmitSpecialOrder}
          />
        )}

        {currentTab === 'reservation' && (
          <ReservationView
            timeSlots={timeSlots}
            cartCount={cartCount}
            cartTotal={cartTotal}
            onProceedToCheckout={handleProceedToCheckout}
            onNavigateToCart={() => setIsCartOpen(true)}
          />
        )}

        {currentTab === 'seat-reservation' && (
          <SmartReservationFlow
            tables={tables}
            menus={menus}
            timeSlots={timeSlots}
            storeSettings={storeSettings}
            userPreferences={userPrefs}
            onReservationComplete={(newRes) => {
              setTableReservations(prev => [newRes, ...prev]);
            }}
            onNavigate={setCurrentTab}
          />
        )}

        {currentTab === 'checkout' && (
          <CheckoutView
            cartItems={cartItems}
            reservationData={reservationDraft}
            onCompleteOrder={handleCompleteOrder}
            onBackToReservation={() => setCurrentTab('reservation')}
          />
        )}

        {currentTab === 'mypage' && (
          <MyPageView
            userPrefs={userPrefs}
            reservations={reservations}
            tableReservations={tableReservations}
            savedBurgers={savedBurgers}
            reviews={reviews}
            onAddReview={handleAddReview}
            onResetPreferences={handleResetPreferences}
            onDeleteCustomBurger={handleDeleteCustomBurger}
          />
        )}

        {currentTab === 'admin' && (
          <AdminView
            reservations={reservations}
            tableReservations={tableReservations}
            tables={tables}
            waitingList={waitingList}
            storeSettings={storeSettings}
            menus={menus}
            consultations={consultations}
            timeSlots={timeSlots}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onUpdateStoreSettings={handleUpdateStoreSettings}
            onToggleMenuSoldOut={handleToggleMenuSoldOut}
            onUpdateConsultationStatus={handleUpdateConsultationStatus}
            onUpdateTimeSlotCapacity={handleUpdateTimeSlotCapacity}
            onUpdateTableStatus={(tblId, status) => {
              const updated = StorageService.updateTableStatus(tblId, status);
              setTables(updated);
            }}
            onAddWaitingCustomer={(name, phone, party) => {
              const updated = StorageService.addWaitingCustomer(name, phone, party);
              setWaitingList(updated);
            }}
            onUpdateWaitingStatus={(wId, status, tblId) => {
              const updated = StorageService.updateWaitingStatus(wId, status, tblId);
              setWaitingList(updated);
            }}
          />
        )}
      </main>

      {/* Cart Sliding Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
        onProceedToReservation={() => setCurrentTab('reservation')}
      />

      {/* Footer */}
      <Footer />

    </div>
  );
}
