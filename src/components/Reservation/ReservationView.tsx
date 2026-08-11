import React, { useState } from 'react';
import { Calendar as CalendarIcon, Clock, Users, MapPin, Car, ShoppingBag, AlertCircle, Check, ChevronRight } from 'lucide-react';
import { TimeSlotConfig, Reservation } from '../../types';

interface ReservationViewProps {
  timeSlots: TimeSlotConfig[];
  cartCount: number;
  cartTotal: number;
  onProceedToCheckout: (reservationData: Partial<Reservation>) => void;
  onNavigateToCart: () => void;
}

export const ReservationView: React.FC<ReservationViewProps> = ({
  timeSlots,
  cartCount,
  cartTotal,
  onProceedToCheckout,
  onNavigateToCart
}) => {
  const [fulfillmentType, setFulfillmentType] = useState<'dine-in' | 'pickup' | 'delivery'>('dine-in');
  const [selectedDate, setSelectedDate] = useState<string>('2026-08-10');
  const [selectedSlot, setSelectedSlot] = useState<string>('13:00');
  const [guestCount, setGuestCount] = useState<number>(2);
  const [isVehicle, setIsVehicle] = useState<boolean>(false);
  
  // Delivery fields
  const [deliveryZone, setDeliveryZone] = useState<string>('안락동');
  const [deliveryAddress, setDeliveryAddress] = useState<string>('');
  const [specialRequests, setSpecialRequests] = useState<string>('');

  const deliveryZonesList = [
    { name: '안락동 (매장 인근)', fee: 2000 },
    { name: '명장동 / 수민동', fee: 3000 },
    { name: '온천동 / 사직동', fee: 3500 },
    { name: '연제구 연산동', fee: 3500 }
  ];

  const currentSlotObj = timeSlots.find(s => s.time === selectedSlot);
  const isSlotClosed = currentSlotObj ? currentSlotObj.isClosed : false;

  // Nearest open slot recommendation
  const nearestOpenSlot = timeSlots.find(s => !s.isClosed);

  const handleProceed = () => {
    if (isSlotClosed) {
      alert('선택하신 시간대는 주문 예약이 마감되었습니다. 다른 가능한 시간을 선택해 주세요.');
      return;
    }

    if (fulfillmentType === 'delivery' && !deliveryAddress) {
      alert('배달 상세 주소를 입력해 주세요.');
      return;
    }

    if (cartCount === 0) {
      alert('장바구니에 담긴 메뉴가 없습니다. 메뉴를 선택한 후 예약을 진행해 주세요.');
      onNavigateToCart();
      return;
    }

    const currentZoneFee = deliveryZonesList.find(z => z.name.includes(deliveryZone))?.fee || 3000;

    const partialData: Partial<Reservation> = {
      type: fulfillmentType,
      date: selectedDate,
      timeSlot: selectedSlot,
      guestCount: fulfillmentType === 'dine-in' ? guestCount : undefined,
      isVehicle: fulfillmentType === 'pickup' ? isVehicle : undefined,
      deliveryZone: fulfillmentType === 'delivery' ? deliveryZone : undefined,
      deliveryAddress: fulfillmentType === 'delivery' ? deliveryAddress : undefined,
      deliveryFee: fulfillmentType === 'delivery' ? currentZoneFee : 0,
      packagingFee: fulfillmentType !== 'dine-in' ? 500 : 0,
      specialRequests
    };

    onProceedToCheckout(partialData);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-16">
      
      {/* Title Banner */}
      <div className="bg-[#254D3B] text-[#F8F2E7] rounded-3xl p-6 sm:p-8 shadow-md border border-[#4B3025]/20 text-center">
        <div className="inline-flex items-center gap-1.5 bg-[#D6A637] text-[#29241F] text-xs font-bold px-3 py-1 rounded-full mb-2">
          <CalendarIcon className="w-3.5 h-3.5" />
          <span>사전 예약 시스템</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-white">방문 · 포장 · 배달 시간 예약</h1>
        <p className="text-xs sm:text-sm text-[#E7D2AE] mt-1 max-w-lg mx-auto">
          1인 운영 매장의 원활한 조리를 위해 시간대별 예약 수량을 제한합니다.
        </p>
      </div>

      {/* Main Reservation Card */}
      <div className="bg-[#F8F2E7] rounded-3xl p-6 sm:p-8 border border-[#E7D2AE] shadow-sm space-y-8">
        
        {/* 1. Fulfillment Type Tabs */}
        <div>
          <label className="block text-xs font-bold text-[#29241F] mb-2">이용 방식 선택</label>
          <div className="grid grid-cols-3 gap-3">
            {[
              { id: 'dine-in', title: '방문 식사', desc: '매장 테이블 좌석 이용 (60분)' },
              { id: 'pickup', title: '포장 수령', desc: '매장 방문픽업 또는 차 안 수령' },
              { id: 'delivery', title: '지역 배달', desc: '안락동·명장동·연산동 등 지정배달' }
            ].map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setFulfillmentType(mode.id as any)}
                className={`p-4 rounded-2xl text-left border-2 transition-all ${
                  fulfillmentType === mode.id
                    ? 'bg-[#254D3B] text-white border-[#254D3B] shadow-sm'
                    : 'bg-white text-[#29241F] border-[#E7D2AE] hover:bg-[#E7D2AE]/30'
                }`}
              >
                <span className="font-bold text-sm block mb-0.5">{mode.title}</span>
                <span className="text-[10px] opacity-80 block leading-tight">{mode.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 2. Date Selection */}
        <div>
          <label className="block text-xs font-bold text-[#29241F] mb-2">방문 / 수령 희망 날짜</label>
          <input
            type="date"
            value={selectedDate}
            onChange={e => setSelectedDate(e.target.value)}
            className="w-full sm:w-auto bg-white border border-[#E7D2AE] rounded-xl p-3 text-xs font-bold text-[#29241F]"
          />
        </div>

        {/* 3. Time Slots Grid with Capacity Badges */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-bold text-[#29241F]">희망 예약 시간대 (시간대당 최대 3팀)</label>
            {isSlotClosed && nearestOpenSlot && (
              <span className="text-[11px] text-[#B65345] font-bold">
                * 선택 시간 마감! 가까운 추천 시간: {nearestOpenSlot.time}
              </span>
            )}
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-2">
            {timeSlots.map((slot) => {
              const isSelected = selectedSlot === slot.time;
              return (
                <button
                  key={slot.time}
                  type="button"
                  disabled={slot.isClosed}
                  onClick={() => setSelectedSlot(slot.time)}
                  className={`p-2.5 rounded-xl border text-center transition-all ${
                    slot.isClosed
                      ? 'bg-stone-200 text-stone-400 border-stone-300 cursor-not-allowed opacity-60'
                      : isSelected
                      ? 'bg-[#D6A637] text-[#29241F] border-[#D6A637] font-black shadow-xs'
                      : 'bg-white text-[#29241F] border-[#E7D2AE] hover:bg-[#E7D2AE]/40'
                  }`}
                >
                  <span className="text-xs font-bold block">{slot.time}</span>
                  <span className="text-[9px] block mt-0.5">
                    {slot.isClosed ? '마감' : `${slot.maxCapacity - slot.currentBookings}팀 가능`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. Type-Specific Details */}
        
        {/* DINE-IN Details */}
        {fulfillmentType === 'dine-in' && (
          <div className="bg-white p-4 rounded-2xl border border-[#E7D2AE] space-y-3">
            <h4 className="text-xs font-bold text-[#254D3B]">방문 세부 정보</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-[#29241F] mb-1">방문 인원</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setGuestCount(num)}
                      className={`w-9 h-9 rounded-xl font-bold text-xs border ${
                        guestCount === num ? 'bg-[#254D3B] text-white border-[#254D3B]' : 'bg-stone-50 border-[#E7D2AE]'
                      }`}
                    >
                      {num}명
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-[11px] font-bold text-[#29241F] mb-1">이용 시간 안내</span>
                <p className="text-xs text-stone-600">
                  원목 식사 공간 이용 시간은 <b>60분</b> 기본 설정입니다. 
                  쾌적한 식사를 위해 예약 시간 5분 전 방문을 부탁드립니다.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* PICKUP Details */}
        {fulfillmentType === 'pickup' && (
          <div className="bg-white p-4 rounded-2xl border border-[#E7D2AE] space-y-3">
            <h4 className="text-xs font-bold text-[#254D3B]">포장 수령 옵션</h4>
            <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-[#29241F]">
              <input
                type="checkbox"
                checked={isVehicle}
                onChange={e => setIsVehicle(e.target.checked)}
                className="accent-[#254D3B]"
              />
              <Car className="w-4 h-4 text-[#D6A637]" />
              <span>차량 방문 드라이브 수령 (매장 앞 잠시 정차)</span>
            </label>
            <p className="text-[11px] text-stone-500">
              * 차량 방문 체크 시 비상등을 켜고 매장 앞 도착 후 전화주시면 직원(사장님)이 따뜻하게 포장된 버거를 차로 전달해 드립니다.
            </p>
          </div>
        )}

        {/* DELIVERY Details */}
        {fulfillmentType === 'delivery' && (
          <div className="bg-white p-4 rounded-2xl border border-[#E7D2AE] space-y-3">
            <h4 className="text-xs font-bold text-[#254D3B]">배달 지역 및 주소 입력</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-[#29241F] mb-1">배달 주소 구역</label>
                <select
                  value={deliveryZone}
                  onChange={e => setDeliveryZone(e.target.value)}
                  className="w-full bg-white border border-[#E7D2AE] rounded-xl p-2.5 text-xs text-[#29241F]"
                >
                  {deliveryZonesList.map((z, idx) => (
                    <option key={idx} value={z.name}>{z.name} (배달비 {z.fee.toLocaleString()}원)</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#29241F] mb-1">상세 주소 입력</label>
                <input
                  type="text"
                  value={deliveryAddress}
                  onChange={e => setDeliveryAddress(e.target.value)}
                  placeholder="예: 안락동 온천천 경남아파트 102동 504호"
                  className="w-full border border-[#E7D2AE] rounded-xl p-2.5 text-xs text-[#29241F]"
                  required
                />
              </div>
            </div>
          </div>
        )}

        {/* Special Requests */}
        <div>
          <label className="block text-xs font-bold text-[#29241F] mb-1.5">매장 요청사항 (선택)</label>
          <input
            type="text"
            value={specialRequests}
            onChange={e => setSpecialRequests(e.target.value)}
            placeholder="예: 창가 원목 좌석 부탁드립니다 / 벨 누르고 문 앞에 놓아주세요"
            className="w-full bg-white border border-[#E7D2AE] rounded-xl p-3 text-xs text-[#29241F]"
          />
        </div>

        {/* Bottom Cart Status & Proceed to Checkout */}
        <div className="pt-4 border-t border-[#E7D2AE] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <span className="text-xs text-stone-500 block">장바구니 담긴 메뉴 수량</span>
            <span className="font-bold text-base text-[#254D3B]">
              총 {cartCount}개 메뉴 ({cartTotal.toLocaleString()}원)
            </span>
          </div>

          <button
            onClick={handleProceed}
            className="w-full sm:w-auto bg-[#254D3B] hover:bg-[#1c3a2c] text-[#F8F2E7] font-bold text-sm px-8 py-4 rounded-2xl flex items-center justify-center gap-2 transition-transform active:scale-95 shadow-md"
          >
            <span>주문서 확인 및 데모 결제하기</span>
            <ChevronRight className="w-4 h-4 text-[#D6A637]" />
          </button>
        </div>

      </div>

    </div>
  );
};
