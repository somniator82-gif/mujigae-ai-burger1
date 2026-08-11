import React from 'react';
import { Sparkles, Calendar, Utensils, Clock, MapPin, ChevronRight, Star, AlertCircle, ExternalLink, ShieldCheck, HeartHandshake } from 'lucide-react';
import { MenuItem, StoreSettings, Review, TimeSlotConfig } from '../../types';

interface HomeViewProps {
  onNavigate: (tab: string) => void;
  menus: MenuItem[];
  storeSettings: StoreSettings;
  reviews: Review[];
  timeSlots: TimeSlotConfig[];
  onAddToCart: (menu: MenuItem) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  onNavigate,
  menus,
  storeSettings,
  reviews,
  timeSlots,
  onAddToCart
}) => {
  const popularMenus = menus.filter(m => m.category === 'burger').slice(0, 4);
  const openSlotsCount = timeSlots.filter(s => !s.isClosed).length;

  return (
    <div className="space-y-12 pb-12">
      
      {/* Hero Section */}
      <section className="relative rounded-3xl overflow-hidden bg-[#254D3B] text-[#F8F2E7] shadow-lg border border-[#4B3025]/30">
        <div className="absolute inset-0 z-0 opacity-25 mix-blend-overlay">
          <img 
            src="/src/assets/images/mujigae_hero_shop_1786409297983.jpg" 
            alt="무지개 매장 전경" 
            className="w-full h-full object-cover"
          />
        </div>
        <div className="relative z-10 p-6 md:p-12 lg:p-16 max-w-3xl">
          
          {/* Badge & Slogan */}
          <div className="inline-flex items-center gap-2 bg-[#D6A637] text-[#29241F] text-xs font-bold px-3 py-1 rounded-full mb-4 shadow-xs">
            <span className="w-2 h-2 rounded-full bg-[#B65345]"></span>
            <span>부산 온천천카페거리 수제버거</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight mb-4 text-white">
            나의 취향으로 완성하는<br />
            <span className="text-[#E7D2AE]">오늘의 수제버거</span>
          </h1>

          <p className="text-sm sm:text-base text-[#F8F2E7]/90 leading-relaxed mb-8 font-normal max-w-xl">
            오래된 주택을 개조한 따뜻한 원목 공간, 부산 바다와 온천천의 감성을 담은 수제 패티.
            AI 맞춤 추천부터 사전 예약까지, 나만을 위한 정겨운 버거 한 그릇을 만나보세요.
          </p>

          {/* Quick Action Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              onClick={() => onNavigate('seat-reservation')}
              className="bg-[#D6A637] hover:bg-[#c2952d] text-[#29241F] font-black px-6 py-3.5 rounded-xl text-sm flex items-center justify-center gap-2 transition-transform active:scale-95 shadow-lg border-2 border-[#29241F]"
            >
              <Sparkles className="w-4 h-4 text-[#B65345]" />
              <span>좌석·메뉴 함께 예약하기</span>
            </button>

            <button
              onClick={() => onNavigate('survey')}
              className="bg-[#E7D2AE] hover:bg-[#d8c099] text-[#29241F] font-bold px-5 py-3.5 rounded-xl text-sm flex items-center justify-center gap-2 transition-transform active:scale-95 shadow-md"
            >
              <Utensils className="w-4 h-4 text-[#254D3B]" />
              <span>AI 버거 추천받기</span>
            </button>

            <button
              onClick={() => onNavigate('reservation')}
              className="bg-black/30 hover:bg-black/40 text-white font-medium px-5 py-3.5 rounded-xl text-sm flex items-center justify-center gap-1.5 transition-colors border border-white/20"
            >
              <Calendar className="w-4 h-4 text-[#D6A637]" />
              <span>포장·배달 사전주문</span>
            </button>
          </div>

        </div>
      </section>

      {/* Live Status & Reservation Slots Info */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Today's Operating Status */}
        <div className="bg-[#F8F2E7] p-5 rounded-2xl border border-[#E7D2AE] shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#254D3B]/10 text-[#254D3B] flex items-center justify-center shrink-0 font-bold">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-[#4B3025]/70 block font-medium">오늘의 운영 시간</span>
            <span className="font-bold text-[#29241F] text-base">오전 11:00 ~ 오후 9:00</span>
            <span className="text-[11px] text-[#B65345] block mt-0.5">주문 마감: 오후 8:00 (1인 운영)</span>
          </div>
        </div>

        {/* Live Congestion Level */}
        <div className="bg-[#F8F2E7] p-5 rounded-2xl border border-[#E7D2AE] shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#D6A637]/20 text-[#4B3025] flex items-center justify-center shrink-0 font-bold">
            <AlertCircle className="w-6 h-6 text-[#D6A637]" />
          </div>
          <div>
            <span className="text-xs text-[#4B3025]/70 block font-medium">현재 매장 혼잡도</span>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="font-bold text-[#29241F] text-base">{storeSettings.congestionLevel}</span>
              <span className="text-xs text-stone-500">(원목 좌석 5테이블)</span>
            </div>
            <span className="text-[11px] text-stone-500 block mt-0.5">사전 예약 시 바로 식사 가능</span>
          </div>
        </div>

        {/* Available Booking Slots */}
        <div className="bg-[#F8F2E7] p-5 rounded-2xl border border-[#E7D2AE] shadow-xs flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#789178]/20 text-[#254D3B] flex items-center justify-center shrink-0 font-bold">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs text-[#4B3025]/70 block font-medium">오늘 예약 가능 시간대</span>
              <span className="font-bold text-[#254D3B] text-base">{openSlotsCount}개 시간대 가능</span>
            </div>
          </div>
          <button
            onClick={() => onNavigate('reservation')}
            className="text-xs font-bold text-[#254D3B] hover:underline flex items-center gap-0.5 shrink-0"
          >
            예약하기 <ChevronRight className="w-4 h-4" />
          </button>
        </div>

      </section>

      {/* Store Intro & Atmosphere Section */}
      <section className="bg-[#E7D2AE]/30 rounded-3xl p-6 md:p-8 border border-[#E7D2AE] relative overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <span className="text-xs font-bold text-[#254D3B] bg-[#254D3B]/10 px-3 py-1 rounded-full uppercase tracking-wider">
              공간 소개 • MUJIGAE
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#29241F] tracking-tight">
              온천천 골목길의 햇빛 드는 원목 공간
            </h2>
            <p className="text-sm text-[#29241F]/80 leading-relaxed">
              무지개는 대형 프랜차이즈가 아닌, 안락동 오래된 주택을 정성스레 개조한 로컬 수제버거 매장입니다.
              따뜻한 종이 메뉴판, 진한 월넛 원목 테이블, 짙은 포레스트 그린 타일 사이로 햇빛이 비추는 정겨운 분위기 속에서 
              직접 치댄 수제 패티와 AI 취향 맞춤 레시피를 느껴보세요.
            </p>
            <div className="flex flex-wrap gap-2 text-xs font-medium text-[#4B3025]">
              <span className="bg-[#F8F2E7] px-3 py-1.5 rounded-lg border border-[#E7D2AE]">#1인운영수제버거</span>
              <span className="bg-[#F8F2E7] px-3 py-1.5 rounded-lg border border-[#E7D2AE]">#오징어패티이까버거</span>
              <span className="bg-[#F8F2E7] px-3 py-1.5 rounded-lg border border-[#E7D2AE]">#온천천카페거리맛집</span>
              <span className="bg-[#F8F2E7] px-3 py-1.5 rounded-lg border border-[#E7D2AE]">#특별버거예약</span>
            </div>
          </div>

          <div className="relative rounded-2xl overflow-hidden shadow-md border-2 border-[#E7D2AE]">
            <img 
              src="/src/assets/images/mujigae_hero_shop_1786409297983.jpg" 
              alt="무지개 매장 내부 인테리어"
              className="w-full h-64 sm:h-72 object-cover hover:scale-105 transition-transform duration-500" 
            />
            <div className="absolute bottom-3 right-3 bg-[#29241F]/80 text-[#F8F2E7] text-xs px-3 py-1.5 rounded-lg backdrop-blur-xs flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#D6A637]" />
              <span>부산 동래구 온천천로471번가길 38 1층</span>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Menu Cards Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#29241F]">무지개 대표 인기 버거</h2>
            <p className="text-xs text-[#4B3025]/70 mt-1">손님들께 가장 사랑받는 시그니처 수제버거 메뉴입니다.</p>
          </div>
          <button
            onClick={() => onNavigate('menus')}
            className="text-xs font-bold text-[#254D3B] hover:text-[#1c3a2c] flex items-center gap-1"
          >
            전체 메뉴 보기 ({menus.length}) <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {popularMenus.map((burger) => (
            <div
              key={burger.id}
              className="bg-[#F8F2E7] rounded-2xl border border-[#E7D2AE] p-4 flex flex-col justify-between shadow-xs hover:shadow-md transition-shadow group"
            >
              <div>
                <div className="relative h-44 rounded-xl overflow-hidden mb-3 bg-stone-200">
                  <img
                    src={burger.image}
                    alt={burger.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-2 right-2 bg-[#254D3B] text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                    {burger.price.toLocaleString()}원
                  </div>
                </div>

                <h3 className="font-bold text-base text-[#29241F] mb-1">{burger.name}</h3>
                <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed mb-3">
                  {burger.description}
                </p>
              </div>

              <div className="space-y-2 pt-2 border-t border-[#E7D2AE]/60">
                <div className="flex flex-wrap gap-1 text-[10px]">
                  {burger.ingredients.slice(0, 3).map((ing, idx) => (
                    <span key={idx} className="bg-[#E7D2AE]/40 text-[#4B3025] px-1.5 py-0.5 rounded">
                      {ing}
                    </span>
                  ))}
                </div>
                
                <div className="flex gap-2">
                  <button
                    onClick={() => onNavigate('builder')}
                    className="flex-1 bg-stone-200 hover:bg-stone-300 text-[#29241F] text-xs font-medium py-2 rounded-lg transition-colors"
                  >
                    커스텀 수정
                  </button>
                  <button
                    onClick={() => onAddToCart(burger)}
                    className="flex-1 bg-[#254D3B] hover:bg-[#1c3a2c] text-[#F8F2E7] text-xs font-bold py-2 rounded-lg transition-colors"
                  >
                    담기
                  </button>
                </div>
              </div>

            </div>
          ))}
        </div>
      </section>

      {/* Special Shape Burger Teaser Banner */}
      <section className="bg-gradient-to-r from-[#4B3025] to-[#254D3B] text-[#F8F2E7] rounded-3xl p-6 md:p-8 shadow-md border border-[#D6A637]/30 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center md:text-left">
          <div className="inline-flex items-center gap-1.5 bg-[#D6A637] text-[#29241F] text-[10px] font-bold px-2.5 py-0.5 rounded-full">
            <HeartHandshake className="w-3.5 h-3.5" />
            <span>생일 • 기념일 • 어린이 파티 특별 주문</span>
          </div>
          <h3 className="text-2xl font-black text-white">특별한 모양의 수제버거가 필요하신가요?</h3>
          <p className="text-xs text-stone-300 max-w-lg">
            하트 각인 버거, 캐릭터 피크 버거, 별 모양 패티 등 수제 주문 제작 상담을 받아보세요. 
            사전 신청 후 매장에서 직접 안내드립니다.
          </p>
        </div>

        <button
          onClick={() => onNavigate('special')}
          className="bg-[#D6A637] hover:bg-[#c2952d] text-[#29241F] font-bold text-xs px-6 py-3.5 rounded-xl shrink-0 transition-transform active:scale-95 shadow-sm"
        >
          특별 모양 상담 신청하기
        </button>
      </section>

      {/* Customer Reviews Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#29241F]">방문 고객 후기</h2>
            <p className="text-xs text-[#4B3025]/70 mt-1">온천천 무지개 버거를 다녀간 손님들의 실제 만족도 후기입니다.</p>
          </div>
          <div className="flex items-center gap-1 text-xs font-bold text-[#D6A637]">
            <Star className="w-4 h-4 fill-[#D6A637]" />
            <span>평점 4.9 / 5.0 (후기 {reviews.length}개)</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reviews.map((rev) => (
            <div key={rev.id} className="bg-[#F8F2E7] rounded-2xl p-5 border border-[#E7D2AE] shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-[#29241F]">{rev.userNickname}</span>
                  <span className="bg-[#254D3B]/10 text-[#254D3B] text-[10px] font-semibold px-2 py-0.5 rounded-full">
                    {rev.satisfaction}
                  </span>
                </div>
                <div className="flex text-[#D6A637]">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${i < Math.floor(rev.rating) ? 'fill-[#D6A637]' : 'text-stone-300'}`}
                    />
                  ))}
                </div>
              </div>

              <p className="text-xs text-[#29241F]/80 leading-relaxed font-normal">
                "{rev.comment}"
              </p>

              <div className="flex justify-between items-center text-[10px] text-stone-500 pt-2 border-t border-[#E7D2AE]/50">
                <span className="font-medium text-[#4B3025]">주문 메뉴: {rev.orderedMenuName}</span>
                <span>{rev.createdAt}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Location & Naver Map Banner */}
      <section className="bg-[#F8F2E7] rounded-3xl p-6 border border-[#E7D2AE] space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-[#29241F] flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#B65345]" />
              <span>무지개 오시는 길 및 매장 위치</span>
            </h3>
            <p className="text-xs text-[#4B3025]/80 mt-1">
              부산광역시 동래구 온천천로471번가길 38, 안락동 1층 (온천천 카페거리 안쪽 골목)
            </p>
          </div>

          <a
            href="https://map.naver.com/v5/search/%EB%B6%80%EC%82%B0%20%EB%8F%99%EB%9E%98%EA%B5%AC%20%EC%92%A8%EC%B2%9C%EC%B2%84%EB%A1%9C471%EB%B2%88%EA%B0%80%EA%B8%B8%2038"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-[#03C75A] hover:bg-[#02b350] text-white font-bold text-xs px-5 py-3 rounded-xl flex items-center gap-2 transition-colors shadow-xs shrink-0"
          >
            <span>네이버 지도에서 보기</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </section>

    </div>
  );
};
