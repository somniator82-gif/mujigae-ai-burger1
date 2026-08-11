import React from 'react';
import { Home, MapPin, Sparkles, Utensils, SlidersHorizontal, Calendar, HeartHandshake, User, ShieldCheck, ShoppingBag, Store } from 'lucide-react';
import { StoreSettings } from '../types';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  cartCount: number;
  openCart: () => void;
  storeSettings: StoreSettings;
  userDisplayName?: string;
  isAdmin?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  setCurrentTab,
  cartCount,
  openCart,
  storeSettings,
  userDisplayName,
  isAdmin
}) => {
  const navItems = [
    { id: 'home', label: '홈', icon: Home },
    { id: 'seat-reservation', label: '스마트 좌석예약', icon: MapPin, badge: 'HOT' },
    { id: 'survey', label: 'AI 버거추천', icon: Sparkles, badge: 'AI' },
    { id: 'menus', label: '전체 메뉴', icon: Utensils },
    { id: 'builder', label: '나만의 버거', icon: SlidersHorizontal },
    { id: 'special', label: '특별 모양 주문', icon: HeartHandshake },
    { id: 'reservation', label: '포장·배달', icon: Calendar },
    { id: 'mypage', label: '마이페이지', icon: User }
  ];

  if (isAdmin) {
    navItems.push({ id: 'admin', label: '매장 관리', icon: Store, badge: 'ADMIN' });
  }

  const getCongestionBadgeClass = (level: StoreSettings['congestionLevel']) => {
    switch (level) {
      case '여유':
        return 'bg-[#789178]/20 text-[#254D3B] border-[#789178]/40';
      case '보통':
        return 'bg-[#D6A637]/20 text-[#4B3025] border-[#D6A637]/40';
      case '혼잡':
        return 'bg-[#B65345]/20 text-[#B65345] border-[#B65345]/40';
      default:
        return 'bg-stone-200 text-stone-700';
    }
  };

  return (
    <>
      {/* Top Banner Notice Bar */}
      <div className="bg-[#254D3B] text-[#F8F2E7] text-xs py-1.5 px-4 font-medium flex justify-between items-center border-b border-[#789178]/30">
        <div className="flex items-center gap-2 overflow-hidden whitespace-nowrap">
          <span className="bg-[#D6A637] text-[#29241F] text-[10px] font-bold px-1.5 py-0.5 rounded">매장 소식</span>
          <span className="truncate">{storeSettings.todayNotice}</span>
        </div>
        <div className="hidden sm:flex items-center gap-3 shrink-0 text-[11px] text-[#E7D2AE]">
          <span>운영시간: 11:00 ~ 21:00 (마감 20:00)</span>
          <span className="border-l border-[#789178] h-3"></span>
          <span>1인 운영 수제버거 매장</span>
        </div>
      </div>

      {/* Main Desktop Header */}
      <header className="sticky top-0 z-40 bg-[#F8F2E7]/95 backdrop-blur-md border-b border-[#E7D2AE]/60 shadow-xs">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          
          {/* Logo & Store Info */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setCurrentTab('home')}>
            <div className="w-10 h-10 rounded-xl bg-[#254D3B] flex items-center justify-center text-[#E7D2AE] font-bold shadow-sm relative overflow-hidden group border border-[#4B3025]/20">
              <span className="text-xl font-black">무</span>
              <div className="absolute top-0 right-0 w-3 h-3 bg-[#D6A637] rounded-bl-full"></div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-lg text-[#29241F] tracking-tight">무지개 AI 버거</span>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${getCongestionBadgeClass(storeSettings.congestionLevel)}`}>
                  혼잡도: {storeSettings.congestionLevel}
                </span>
              </div>
              <span className="text-[11px] text-[#4B3025]/80 block font-medium">MUJIGAE AI BURGER • 온천천카페거리</span>
            </div>
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentTab(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all relative ${
                    isActive
                      ? 'bg-[#254D3B] text-[#F8F2E7] shadow-xs'
                      : 'text-[#29241F] hover:bg-[#E7D2AE]/40 hover:text-[#254D3B]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full ${
                      item.badge === 'AI' ? 'bg-[#D6A637] text-[#29241F]' : 'bg-[#B65345] text-white'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2">
            {/* Cart Button */}
            <button
              onClick={openCart}
              className="relative p-2.5 rounded-xl bg-[#E7D2AE]/50 hover:bg-[#E7D2AE] text-[#4B3025] transition-colors border border-[#4B3025]/10 flex items-center gap-2"
              aria-label="장바구니"
            >
              <ShoppingBag className="w-5 h-5 text-[#254D3B]" />
              <span className="text-xs font-bold hidden sm:inline text-[#29241F]">장바구니</span>
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-[#B65345] text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-[#F8F2E7]">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Quick Login / Profile State */}
            <button
              onClick={() => setCurrentTab('mypage')}
              className="p-2.5 rounded-xl bg-[#254D3B]/10 hover:bg-[#254D3B]/20 text-[#254D3B] text-xs font-semibold flex items-center gap-1.5 transition-colors border border-[#254D3B]/20"
            >
              <User className="w-4 h-4" />
              <span className="hidden md:inline max-w-[80px] truncate">{userDisplayName || '내정보'}</span>
            </button>
          </div>

        </div>
      </header>

      {/* Mobile Bottom Navigation Bar (Fixed) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#F8F2E7]/98 backdrop-blur-md border-t border-[#E7D2AE] px-2 py-1.5 shadow-lg">
        <div className="flex justify-around items-center">
          {navItems.slice(0, 5).map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentTab(item.id)}
                className={`flex flex-col items-center gap-0.5 py-1 px-2 rounded-lg text-[10px] font-medium transition-colors ${
                  isActive ? 'text-[#254D3B] font-bold' : 'text-[#29241F]/70 hover:text-[#254D3B]'
                }`}
              >
                <div className={`p-1.5 rounded-lg ${isActive ? 'bg-[#254D3B] text-[#F8F2E7]' : ''}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span>{item.label}</span>
              </button>
            );
          })}
          <button
            onClick={() => setCurrentTab('reservation')}
            className={`flex flex-col items-center gap-0.5 py-1 px-2 rounded-lg text-[10px] font-medium ${
              currentTab === 'reservation' ? 'text-[#254D3B] font-bold' : 'text-[#29241F]/70'
            }`}
          >
            <div className={`p-1.5 rounded-lg ${currentTab === 'reservation' ? 'bg-[#254D3B] text-[#F8F2E7]' : ''}`}>
              <Calendar className="w-4 h-4" />
            </div>
            <span>예약</span>
          </button>
        </div>
      </div>
    </>
  );
};
