import React, { useState, useEffect } from 'react';
import { Table, MenuItem, TableReservation, TimeSlotConfig, StoreSettings, UserPreferences, AIIntegratedRecommendationResult } from '../../types';
import { SeatMap2D } from './SeatMap2D';
import { SeatDetailModal } from './SeatDetailModal';
import { StorageService } from '../../services/storage';
import { generateIntegratedRecommendationFallback } from '../../services/geminiService';
import { 
  Calendar as CalendarIcon, Clock, Users, Sparkles, CheckCircle, AlertCircle, ChevronRight, 
  ArrowLeft, ShoppingBag, ShieldCheck, QrCode, CreditCard, Lock, Download, ExternalLink, RefreshCw, HeartHandshake, Info
} from 'lucide-react';

interface SmartReservationFlowProps {
  tables: Table[];
  menus: MenuItem[];
  timeSlots: TimeSlotConfig[];
  storeSettings: StoreSettings;
  userPreferences: UserPreferences;
  onReservationComplete: (res: TableReservation) => void;
  onNavigate: (tab: string) => void;
}

export const SmartReservationFlow: React.FC<SmartReservationFlowProps> = ({
  tables,
  menus,
  timeSlots,
  storeSettings,
  userPreferences,
  onReservationComplete,
  onNavigate
}) => {
  // Wizard Step: 1 (Date & Party) -> 2 (Time Slot) -> 3 (Seat Map) -> 4 (Duration) -> 5 (Menu Pre-order) -> 6 (Review & Request) -> 7 (Demo Payment & Confirmation)
  const [currentStep, setCurrentStep] = useState<number>(1);

  // Form State
  const [visitDate, setVisitDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [partySize, setPartySize] = useState<number>(2);
  const [selectedTime, setSelectedTime] = useState<string>('13:00');
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [durationMinutes, setDurationMinutes] = useState<number>(60);
  const [allergiesInput, setAllergiesInput] = useState<string>(
    userPreferences.allergies ? userPreferences.allergies.join(', ') : ''
  );
  const [specialRequest, setSpecialRequest] = useState<string>('');
  const [customerName, setCustomerName] = useState<string>(userPreferences.nickname || '손님');
  const [customerPhone, setCustomerPhone] = useState<string>('010-1234-5678');

  // Visitor Menu Selection (1-Person-1-Menu)
  // Structure: Array<{ guestLabel: string; menuId: string; quantity: number }>
  const [guestSelections, setGuestSelections] = useState<Array<{ guestLabel: string; menuId: string }>>([
    { guestLabel: '방문자 1 (본인)', menuId: 'm1' },
    { guestLabel: '방문자 2', menuId: 'm2' }
  ]);
  const [additionalSidesDrinks, setAdditionalSidesDrinks] = useState<Array<{ menuId: string; quantity: number }>>([
    { menuId: 's3', quantity: 1 },
    { menuId: 'd3', quantity: 1 }
  ]);

  // 10-Minute Hold State
  const [holdExpiresAt, setHoldExpiresAt] = useState<number | null>(null);
  const [holdTimerSeconds, setHoldTimerSeconds] = useState<number>(600);
  const [holdErrorMessage, setHoldErrorMessage] = useState<string | null>(null);

  // Detail Modal State
  const [detailModalTable, setDetailModalTable] = useState<Table | null>(null);

  // AI Recommendation State
  const [aiRecommendation, setAiRecommendation] = useState<AIIntegratedRecommendationResult | null>(null);
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);

  // Payment Confirmation State
  const [createdReservation, setCreatedReservation] = useState<TableReservation | null>(null);

  // Synchronize guest selection array length when party size changes
  useEffect(() => {
    setGuestSelections(prev => {
      const next = [];
      for (let i = 1; i <= partySize; i++) {
        const existing = prev[i - 1];
        next.push({
          guestLabel: i === 1 ? '방문자 1 (본인)' : `방문자 ${i}`,
          menuId: existing ? existing.menuId : (menus.find(m => m.category === 'burger')?.id || 'm1')
        });
      }
      return next;
    });
  }, [partySize, menus]);

  // Live countdown timer for 10-minute seat hold
  useEffect(() => {
    if (!holdExpiresAt) return;
    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.floor((holdExpiresAt - Date.now()) / 1000));
      setHoldTimerSeconds(remaining);
      if (remaining <= 0) {
        setHoldErrorMessage('10분 임시 선점 시간이 만료되었습니다. 좌석을 다시 선택해 주세요.');
        setSelectedTableId(null);
        setHoldExpiresAt(null);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [holdExpiresAt]);

  // Handle Seat Selection with Atomic 10-Minute Hold
  const handleSelectTable = (table: Table) => {
    const userId = customerPhone || 'demo_user';
    const result = StorageService.holdSeat(table.tableId, visitDate, selectedTime, userId);
    
    if (result.success) {
      setSelectedTableId(table.tableId);
      setHoldExpiresAt(result.expiresAt);
      setHoldTimerSeconds(600);
      setHoldErrorMessage(null);
    } else {
      setHoldErrorMessage(result.message || '좌석 선택에 실패했습니다.');
    }
  };

  // Run AI Integrated Recommendation Engine
  const handleRunAIRecommendation = () => {
    setIsAiLoading(true);
    setTimeout(() => {
      const res = generateIntegratedRecommendationFallback(
        partySize,
        visitDate,
        selectedTime,
        'window',
        allergiesInput,
        userPreferences.budget || 50000,
        tables,
        menus
      );
      setAiRecommendation(res);
      setIsAiLoading(false);

      // Auto apply recommended seat & menus
      if (res.recommendedTableId) {
        const t = tables.find(item => item.tableId === res.recommendedTableId);
        if (t) handleSelectTable(t);
      }
      if (res.guestMenuSuggestions && res.guestMenuSuggestions.length > 0) {
        const newGuestSel = res.guestMenuSuggestions.slice(0, partySize).map((g, idx) => ({
          guestLabel: idx === 0 ? '방문자 1 (본인)' : `방문자 ${idx + 1}`,
          menuId: g.menuId
        }));
        setGuestSelections(newGuestSel);
      }
    }, 800);
  };

  // Calculations & Validation
  const mainBurgersCount = guestSelections.filter(g => {
    const item = menus.find(m => m.id === g.menuId);
    return item && item.category === 'burger';
  }).length;

  const isOneMenuPerPersonValid = mainBurgersCount >= partySize;

  // Total Prep Time
  const maxPrepTime = Math.max(
    ...guestSelections.map(g => {
      const item = menus.find(m => m.id === g.menuId);
      return item ? item.preparationTime : 10;
    }),
    12
  );

  // Total Price Calculation
  const guestMenusCost = guestSelections.reduce((sum, g) => {
    const item = menus.find(m => m.id === g.menuId);
    return sum + (item ? item.price : 0);
  }, 0);

  const sidesDrinksCost = additionalSidesDrinks.reduce((sum, s) => {
    const item = menus.find(m => m.id === s.menuId);
    return sum + (item ? item.price * s.quantity : 0);
  }, 0);

  const totalAmount = guestMenusCost + sidesDrinksCost;
  const depositAmount = (storeSettings.depositAmountPerPerson || 5000) * partySize;

  // Final Payment Submission & Ticket Dual Issuance
  const handleCompletePayment = () => {
    if (!selectedTableId) return;

    const tableObj = tables.find(t => t.tableId === selectedTableId);
    const dateStamp = visitDate.replace(/-/g, '');
    const randomSeed = Math.floor(1000 + Math.random() * 9000);

    const seatReservationNumber = `TBL-${dateStamp}-${randomSeed}`;
    const menuOrderNumber = `ORD-${dateStamp}-${randomSeed + 1}`;
    const reservationId = `table_res_${Date.now()}`;

    // Calculate End Time
    const [h, m] = selectedTime.split(':').map(Number);
    const endMinutes = h * 60 + m + durationMinutes;
    const endH = String(Math.floor(endMinutes / 60)).padStart(2, '0');
    const endM = String(endMinutes % 60).padStart(2, '0');
    const endTime = `${endH}:${endM}`;

    // Consolidate Order Items
    const itemsMap = new Map<string, { id: string; name: string; price: number; quantity: number }>();

    guestSelections.forEach(g => {
      const item = menus.find(m => m.id === g.menuId);
      if (item) {
        if (itemsMap.has(item.id)) {
          itemsMap.get(item.id)!.quantity += 1;
        } else {
          itemsMap.set(item.id, { id: item.id, name: item.name, price: item.price, quantity: 1 });
        }
      }
    });

    additionalSidesDrinks.forEach(s => {
      const item = menus.find(m => m.id === s.menuId);
      if (item && s.quantity > 0) {
        if (itemsMap.has(item.id)) {
          itemsMap.get(item.id)!.quantity += s.quantity;
        } else {
          itemsMap.set(item.id, { id: item.id, name: item.name, price: item.price, quantity: s.quantity });
        }
      }
    });

    const newReservation: TableReservation = {
      reservationId,
      userId: customerPhone || 'demo_user',
      userNickname: customerName,
      userPhone: customerPhone,
      tableId: selectedTableId,
      tableName: tableObj?.tableName || selectedTableId,
      visitDate,
      startTime: selectedTime,
      endTime,
      durationMinutes,
      partySize,
      orderId: menuOrderNumber,
      reservationStatus: 'confirmed',
      paymentStatus: 'completed_demo',
      specialRequest,
      allergiesExclusions: allergiesInput,
      guestMenus: guestSelections.map(g => {
        const mObj = menus.find(item => item.id === g.menuId);
        return {
          guestLabel: g.guestLabel,
          menuId: g.menuId,
          menuName: mObj?.name || '수제버거',
          price: mObj?.price || 9000
        };
      }),
      items: Array.from(itemsMap.values()),
      seatReservationNumber,
      menuOrderNumber,
      totalAmount,
      depositAmount,
      createdAt: new Date().toLocaleString('ko-KR'),
      updatedAt: new Date().toLocaleString('ko-KR')
    };

    StorageService.saveTableReservation(newReservation);
    setCreatedReservation(newReservation);
    onReservationComplete(newReservation);
    setCurrentStep(7);
  };

  // Helper Calendar Export
  const handleExportICS = () => {
    if (!createdReservation) return;
    const icsData = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//MUJIGAE BURGER//NONSGML Event//EN
BEGIN:VEVENT
SUMMARY:무지개 AI 수제버거 좌석 예약 [${createdReservation.tableName}]
DESCRIPTION:예약번호: ${createdReservation.seatReservationNumber}\\n주문번호: ${createdReservation.menuOrderNumber}\\n위치: 부산 동래구 온천천로471번가길 38
LOCATION:부산광역시 동래구 온천천로471번가길 38 1층
START:${createdReservation.visitDate.replace(/-/g, '')}T${createdReservation.startTime.replace(':', '')}00
END:${createdReservation.visitDate.replace(/-/g, '')}T${createdReservation.endTime.replace(':', '')}00
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsData], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute('download', `mujigae_reservation_${createdReservation.seatReservationNumber}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 pb-16">
      
      {/* Step Banner */}
      <div className="bg-[#254D3B] text-[#F8F2E7] rounded-3xl p-6 sm:p-8 shadow-md border border-[#D6A637]/30">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 bg-[#D6A637] text-[#29241F] text-xs font-bold px-3 py-1 rounded-full mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>무지개 원목 좌석 · 스마트 사전 예약</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white">좌석 지정 & 수제버거 사전주문</h1>
            <p className="text-xs sm:text-sm text-[#E7D2AE] mt-1 max-w-xl">
              원하는 날짜와 좌석을 지정하고 1인 1메뉴 사전주문까지 완료하세요. 
              도착 즉시 갓 치댄 수제 버거를 바로 즐기실 수 있습니다.
            </p>
          </div>

          {/* Step Progress Bar */}
          <div className="flex items-center gap-1.5 self-start md:self-auto bg-black/20 p-2 rounded-xl border border-white/10 text-xs">
            {[1, 2, 3, 4, 5, 6].map(num => (
              <div 
                key={num}
                className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs ${
                  currentStep === num 
                    ? 'bg-[#D6A637] text-[#29241F]' 
                    : currentStep > num 
                      ? 'bg-[#789178] text-white' 
                      : 'bg-white/10 text-stone-300'
                }`}
              >
                {currentStep > num ? '✓' : num}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* STEP 1: VISIT DATE & PARTY SIZE */}
      {currentStep === 1 && (
        <div className="bg-[#F8F2E7] p-6 sm:p-8 rounded-3xl border border-[#E7D2AE] shadow-xs space-y-6 animate-fadeIn">
          <div className="border-b border-[#E7D2AE] pb-4">
            <h2 className="text-xl font-bold text-[#29241F] flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-[#254D3B]" />
              <span>1단계: 방문 날짜 및 인원 선택</span>
            </h2>
            <p className="text-xs text-[#4B3025]/70 mt-1">
              방문하실 날짜와 인원을 선택해 주세요. 1인 손님부터 4인 이상 모임까지 환영합니다.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Date Input */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-[#4B3025] block">방문 날짜 선택</label>
              <input 
                type="date"
                min={new Date().toISOString().split('T')[0]}
                value={visitDate}
                onChange={(e) => setVisitDate(e.target.value)}
                className="w-full bg-white border border-[#E7D2AE] rounded-xl p-3 text-sm font-bold text-[#29241F] focus:outline-none focus:ring-2 focus:ring-[#254D3B]"
              />
              <span className="text-[11px] text-stone-500 block">당일 예약은 방문 1시간 전까지 가능합니다.</span>
            </div>

            {/* Party Size Selector */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-[#4B3025] block">방문 인원 수</label>
              <div className="flex items-center gap-3 bg-white border border-[#E7D2AE] rounded-xl p-2">
                <button
                  type="button"
                  onClick={() => setPartySize(Math.max(1, partySize - 1))}
                  className="w-10 h-10 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-lg flex items-center justify-center"
                >
                  -
                </button>
                <div className="flex-1 text-center font-bold text-base text-[#29241F]">
                  {partySize}명
                </div>
                <button
                  type="button"
                  onClick={() => setPartySize(Math.min(6, partySize + 1))}
                  className="w-10 h-10 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-lg flex items-center justify-center"
                >
                  +
                </button>
              </div>

              {partySize >= 4 && (
                <div className="bg-amber-50 border border-amber-200 text-amber-900 p-2.5 rounded-xl text-xs flex items-center gap-2">
                  <Info className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>4인 이상 방문 시 안쪽 프라이빗 룸(C1) 또는 소규모 공용 테이블(D1)을 추천해 드립니다.</span>
                </div>
              )}
            </div>

          </div>

          <div className="pt-4 flex justify-end">
            <button
              onClick={() => setCurrentStep(2)}
              className="bg-[#254D3B] hover:bg-[#1c3a2c] text-white font-bold text-sm px-8 py-3.5 rounded-xl flex items-center gap-2 shadow-md transition-transform active:scale-95"
            >
              <span>다음: 이용 시간 선택</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: TIME SLOT SELECTION */}
      {currentStep === 2 && (
        <div className="bg-[#F8F2E7] p-6 sm:p-8 rounded-3xl border border-[#E7D2AE] shadow-xs space-y-6 animate-fadeIn">
          <div className="flex items-center justify-between border-b border-[#E7D2AE] pb-4">
            <div>
              <h2 className="text-xl font-bold text-[#29241F] flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#254D3B]" />
                <span>2단계: 방문 시간 선택</span>
              </h2>
              <p className="text-xs text-[#4B3025]/70 mt-1">
                {visitDate}일 방문 가능한 운영 시간대입니다. (1인 운영 매장 수량 제한)
              </p>
            </div>
            <button
              onClick={() => setCurrentStep(1)}
              className="text-xs font-bold text-[#4B3025] underline flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> 날짜 변경
            </button>
          </div>

          {/* Time Slot Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
            {timeSlots.map((slot) => {
              const isSelected = slot.time === selectedTime;
              const isFull = slot.isClosed || slot.currentBookings >= slot.maxCapacity;

              return (
                <button
                  key={slot.time}
                  type="button"
                  disabled={isFull}
                  onClick={() => setSelectedTime(slot.time)}
                  className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center justify-center gap-1 ${
                    isSelected
                      ? 'bg-[#254D3B] text-white border-[#254D3B] shadow-md ring-2 ring-[#D6A637]'
                      : isFull
                        ? 'bg-stone-200 text-stone-400 border-stone-300 cursor-not-allowed opacity-60'
                        : 'bg-white text-[#29241F] border-[#E7D2AE] hover:border-[#254D3B]'
                  }`}
                >
                  <span className="font-extrabold text-sm">{slot.time}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                    isFull 
                      ? 'bg-stone-300 text-stone-600'
                      : isSelected 
                        ? 'bg-[#D6A637] text-[#29241F] font-bold'
                        : 'bg-[#789178]/20 text-[#254D3B]'
                  }`}>
                    {isFull ? '예약마감' : `잔여 ${slot.maxCapacity - slot.currentBookings}팀`}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-4">
            <button
              onClick={() => setCurrentStep(1)}
              className="text-xs font-bold text-stone-600 hover:underline flex items-center gap-1"
            >
              <ArrowLeft className="w-4 h-4" /> 이전 단계
            </button>

            <button
              onClick={() => setCurrentStep(3)}
              className="bg-[#254D3B] hover:bg-[#1c3a2c] text-white font-bold text-sm px-8 py-3.5 rounded-xl flex items-center gap-2 shadow-md transition-transform active:scale-95"
            >
              <span>다음: 실시간 좌석선택</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: 2D SEAT MAP SELECTION & 10-MIN HOLD */}
      {currentStep === 3 && (
        <div className="bg-[#F8F2E7] p-6 sm:p-8 rounded-3xl border border-[#E7D2AE] shadow-xs space-y-6 animate-fadeIn">
          <div className="flex items-center justify-between border-b border-[#E7D2AE] pb-4">
            <div>
              <h2 className="text-xl font-bold text-[#29241F] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#D6A637]" />
                <span>3단계: 원하는 매장 좌석 직접 선택</span>
              </h2>
              <p className="text-xs text-[#4B3025]/70 mt-1">
                {visitDate} {selectedTime} 시간대에 이용하실 원목 좌석을 2D 배치도에서 선택하세요.
              </p>
            </div>

            {/* AI Recommendation Trigger Button */}
            <button
              onClick={handleRunAIRecommendation}
              disabled={isAiLoading}
              className="bg-[#D6A637] hover:bg-[#c2952d] text-[#29241F] font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-sm transition-transform active:scale-95 shrink-0"
            >
              <Sparkles className={`w-4 h-4 text-[#B65345] ${isAiLoading ? 'animate-spin' : ''}`} />
              <span>{isAiLoading ? 'AI 분석 중...' : '✨ AI 좌석+메뉴 맞춤 추천'}</span>
            </button>
          </div>

          {/* AI Recommendation Result Box */}
          {aiRecommendation && (
            <div className="bg-[#254D3B] text-[#F8F2E7] p-4 rounded-2xl border border-[#D6A637] space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#D6A637]">
                <Sparkles className="w-4 h-4" />
                <span>Gemini AI 통합 추천 분석 결과</span>
              </div>
              <p className="text-xs text-white leading-relaxed">
                "{aiRecommendation.reason}"
              </p>
              <div className="text-[11px] text-[#E7D2AE] flex items-center gap-2 pt-1">
                <span>추천 좌석: <strong className="text-white">{aiRecommendation.recommendedTableName}</strong></span>
                <span>•</span>
                <span>예상 총액: <strong className="text-white">{aiRecommendation.totalEstimatedPrice.toLocaleString()}원</strong></span>
              </div>
            </div>
          )}

          {/* 10-Minute Hold Live Countdown Bar */}
          {selectedTableId && holdExpiresAt && (
            <div className="bg-amber-500 text-[#29241F] p-3.5 rounded-2xl flex items-center justify-between gap-3 shadow-md animate-pulse">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#29241F]" />
                <div>
                  <span className="font-extrabold text-xs block">
                    {selectedTableId} 좌석 10분 임시 선점 완료!
                  </span>
                  <span className="text-[11px]">
                    다른 고객의 이 좌석 선택이 차단되었습니다. 제한시간 내 결제를 완료해 주세요.
                  </span>
                </div>
              </div>
              <div className="bg-[#29241F] text-[#D6A637] font-black text-sm px-3 py-1.5 rounded-xl font-mono shrink-0">
                ⏱️ {Math.floor(holdTimerSeconds / 60)}:{String(holdTimerSeconds % 60).padStart(2, '0')}
              </div>
            </div>
          )}

          {/* Error Message */}
          {holdErrorMessage && (
            <div className="bg-red-100 text-red-800 p-3 rounded-xl border border-red-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-600" />
              <span>{holdErrorMessage}</span>
            </div>
          )}

          {/* 2D Floor Plan Canvas */}
          <SeatMap2D
            tables={tables}
            selectedTableId={selectedTableId}
            onSelectTable={handleSelectTable}
            partySize={partySize}
            onOpenDetailModal={(t) => setDetailModalTable(t)}
          />

          <div className="flex items-center justify-between pt-4">
            <button
              onClick={() => setCurrentStep(2)}
              className="text-xs font-bold text-stone-600 hover:underline flex items-center gap-1"
            >
              <ArrowLeft className="w-4 h-4" /> 이전: 시간 선택
            </button>

            <button
              disabled={!selectedTableId}
              onClick={() => setCurrentStep(4)}
              className={`font-bold text-sm px-8 py-3.5 rounded-xl flex items-center gap-2 shadow-md transition-transform active:scale-95 ${
                selectedTableId
                  ? 'bg-[#254D3B] hover:bg-[#1c3a2c] text-white'
                  : 'bg-stone-300 text-stone-500 cursor-not-allowed'
              }`}
            >
              <span>다음: 이용시간 & 메뉴선택</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: DURATION & CLEANING BUFFER */}
      {currentStep === 4 && (
        <div className="bg-[#F8F2E7] p-6 sm:p-8 rounded-3xl border border-[#E7D2AE] shadow-xs space-y-6 animate-fadeIn">
          <div className="border-b border-[#E7D2AE] pb-4">
            <h2 className="text-xl font-bold text-[#29241F] flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#254D3B]" />
              <span>4단계: 좌석 이용 시간 선택</span>
            </h2>
            <p className="text-xs text-[#4B3025]/70 mt-1">
              기본 이용시간은 60분이며 여유로운 식사를 위해 90분/120분을 선택하실 수 있습니다.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[60, 90, 120].map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => setDurationMinutes(mins)}
                className={`p-5 rounded-2xl border text-left space-y-2 transition-all ${
                  durationMinutes === mins
                    ? 'bg-[#254D3B] text-white border-[#254D3B] shadow-md ring-2 ring-[#D6A637]'
                    : 'bg-white text-[#29241F] border-[#E7D2AE] hover:border-[#254D3B]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-base">{mins}분 이용</span>
                  {durationMinutes === mins && (
                    <CheckCircle className="w-5 h-5 text-[#D6A637]" />
                  )}
                </div>
                <p className={`text-xs ${durationMinutes === mins ? 'text-[#E7D2AE]' : 'text-stone-500'}`}>
                  {mins === 60 ? '버거 및 음료 일반 식사시간' : mins === 90 ? '사이드와 대화를 즐기는 시간' : '여유로운 소모임 및 파티'}
                </p>
              </button>
            ))}
          </div>

          <div className="bg-[#E7D2AE]/30 p-4 rounded-2xl border border-[#E7D2AE] flex items-start gap-3 text-xs text-[#4B3025]">
            <Info className="w-5 h-5 text-[#254D3B] shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">좌석 정돈 버퍼시간 (10분) 안내</span>
              <p className="mt-0.5 leading-relaxed">
                다음 예약 고객님께 청결한 공간을 제공해 드리기 위해 퇴실 10분 전 좌석 정리가 준비됩니다. 
                원활한 매장 운영에 협조해 주셔서 감사합니다.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-4">
            <button
              onClick={() => setCurrentStep(3)}
              className="text-xs font-bold text-stone-600 hover:underline flex items-center gap-1"
            >
              <ArrowLeft className="w-4 h-4" /> 이전: 좌석 선택
            </button>

            <button
              onClick={() => setCurrentStep(5)}
              className="bg-[#254D3B] hover:bg-[#1c3a2c] text-white font-bold text-sm px-8 py-3.5 rounded-xl flex items-center gap-2 shadow-md transition-transform active:scale-95"
            >
              <span>다음: 메뉴 사전 주문</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 5: MENU PRE-ORDERING & 1-PERSON-1-MENU VALIDATION */}
      {currentStep === 5 && (
        <div className="bg-[#F8F2E7] p-6 sm:p-8 rounded-3xl border border-[#E7D2AE] shadow-xs space-y-6 animate-fadeIn">
          <div className="flex items-center justify-between border-b border-[#E7D2AE] pb-4">
            <div>
              <h2 className="text-xl font-bold text-[#29241F] flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#254D3B]" />
                <span>5단계: 수제버거 사전 주문 (1인 1메뉴)</span>
              </h2>
              <p className="text-xs text-[#4B3025]/70 mt-1">
                방문 인원({partySize}명)에 맞춰 동행자별로 원하는 버거 메뉴를 지정해 주세요.
              </p>
            </div>

            <div className="text-right text-xs">
              <span className="text-[#4B3025]/70">예상 조리 완료:</span>
              <span className="font-bold text-[#B65345] block">입장 후 {maxPrepTime}분 내 서빙</span>
            </div>
          </div>

          {/* 1-Person-1-Menu Rule Warning Alert if not satisfied */}
          {!isOneMenuPerPersonValid && (
            <div className="bg-amber-100 border border-amber-300 text-amber-900 p-3.5 rounded-2xl text-xs flex items-center gap-2.5">
              <AlertCircle className="w-5 h-5 text-amber-700 shrink-0" />
              <div>
                <span className="font-bold">1인 1메뉴 원칙 안내</span>
                <p className="mt-0.5 text-amber-800">
                  매장 좌석 이용을 위해 방문 인원 수({partySize}명) 이상으로 주메뉴(수제버거)를 선택하셔야 예약이 진행됩니다.
                </p>
              </div>
            </div>
          )}

          {/* Visitor Menu Assignment Inputs */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-[#29241F]">방문자별 수제버거 지정</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {guestSelections.map((guest, idx) => (
                <div key={idx} className="bg-white p-4 rounded-2xl border border-[#E7D2AE] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-[#254D3B]">{guest.guestLabel}</span>
                    <span className="text-[10px] text-stone-500">주메뉴 1개 선택</span>
                  </div>

                  <select
                    value={guest.menuId}
                    onChange={(e) => {
                      const newId = e.target.value;
                      setGuestSelections(prev => prev.map((g, i) => i === idx ? { ...g, menuId: newId } : g));
                    }}
                    className="w-full bg-[#F8F2E7] border border-[#E7D2AE] rounded-xl p-2.5 text-xs font-bold text-[#29241F] focus:outline-none focus:ring-2 focus:ring-[#254D3B]"
                  >
                    {menus.filter(m => m.category === 'burger').map(m => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.price.toLocaleString()}원)
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>

          {/* Additional Shared Sides & Drinks */}
          <div className="space-y-3 pt-3 border-t border-[#E7D2AE]">
            <h3 className="text-sm font-bold text-[#29241F]">추가 공용 사이드 & 음료 선택 (선택)</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {menus.filter(m => m.category === 'side' || m.category === 'drink').slice(0, 6).map(item => {
                const existing = additionalSidesDrinks.find(s => s.menuId === item.id);
                const qty = existing ? existing.quantity : 0;

                return (
                  <div key={item.id} className="bg-white p-3 rounded-xl border border-[#E7D2AE] flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-[#29241F] block">{item.name}</span>
                      <span className="text-stone-500 text-[11px]">{item.price.toLocaleString()}원</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setAdditionalSidesDrinks(prev => {
                            const filtered = prev.filter(s => s.menuId !== item.id);
                            if (qty > 1) {
                              return [...filtered, { menuId: item.id, quantity: qty - 1 }];
                            }
                            return filtered;
                          });
                        }}
                        className="w-6 h-6 rounded bg-stone-100 font-bold text-xs"
                      >
                        -
                      </button>
                      <span className="font-bold w-4 text-center">{qty}</span>
                      <button
                        type="button"
                        onClick={() => {
                          setAdditionalSidesDrinks(prev => {
                            const filtered = prev.filter(s => s.menuId !== item.id);
                            return [...filtered, { menuId: item.id, quantity: qty + 1 }];
                          });
                        }}
                        className="w-6 h-6 rounded bg-stone-100 font-bold text-xs"
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between pt-4">
            <button
              onClick={() => setCurrentStep(4)}
              className="text-xs font-bold text-stone-600 hover:underline flex items-center gap-1"
            >
              <ArrowLeft className="w-4 h-4" /> 이전: 이용시간
            </button>

            <button
              disabled={!isOneMenuPerPersonValid}
              onClick={() => setCurrentStep(6)}
              className={`font-bold text-sm px-8 py-3.5 rounded-xl flex items-center gap-2 shadow-md transition-transform active:scale-95 ${
                isOneMenuPerPersonValid
                  ? 'bg-[#254D3B] hover:bg-[#1c3a2c] text-white'
                  : 'bg-stone-300 text-stone-500 cursor-not-allowed'
              }`}
            >
              <span>다음: 예약 내역 확인</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 6: INTEGRATED ORDER & RESERVATION SUMMARY */}
      {currentStep === 6 && (
        <div className="bg-[#F8F2E7] p-6 sm:p-8 rounded-3xl border border-[#E7D2AE] shadow-xs space-y-6 animate-fadeIn">
          <div className="border-b border-[#E7D2AE] pb-4">
            <h2 className="text-xl font-bold text-[#29241F] flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#254D3B]" />
              <span>6단계: 통합 좌석 & 메뉴 주문서 확인</span>
            </h2>
            <p className="text-xs text-[#4B3025]/70 mt-1">
              예약 내역과 알레르기/요청사항을 마지막으로 확인해 주세요.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Reservation Summary Details */}
            <div className="bg-white p-5 rounded-2xl border border-[#E7D2AE] space-y-3 text-xs">
              <h3 className="font-bold text-sm text-[#254D3B] border-b pb-2">방문 및 좌석 정보</h3>
              
              <div className="flex justify-between py-1">
                <span className="text-stone-500">방문 일시:</span>
                <span className="font-bold text-[#29241F]">{visitDate} ({selectedTime})</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-stone-500">지정 좌석:</span>
                <span className="font-bold text-[#254D3B]">{selectedTableId} 테이블</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-stone-500">방문 인원:</span>
                <span className="font-bold text-[#29241F]">{partySize}명</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-stone-500">좌석 이용시간:</span>
                <span className="font-bold text-[#29241F]">{durationMinutes}분</span>
              </div>
            </div>

            {/* Menu Items Summary */}
            <div className="bg-white p-5 rounded-2xl border border-[#E7D2AE] space-y-3 text-xs">
              <h3 className="font-bold text-sm text-[#254D3B] border-b pb-2">사전 주문 메뉴</h3>
              
              {guestSelections.map((g, i) => {
                const item = menus.find(m => m.id === g.menuId);
                return (
                  <div key={i} className="flex justify-between py-1 border-b border-stone-100">
                    <span className="text-stone-600">{g.guestLabel}: <strong>{item?.name}</strong></span>
                    <span className="font-bold">{item?.price.toLocaleString()}원</span>
                  </div>
                );
              })}

              {additionalSidesDrinks.map((s, i) => {
                const item = menus.find(m => m.id === s.menuId);
                return (
                  <div key={i} className="flex justify-between py-1 border-b border-stone-100 text-stone-600">
                    <span>{item?.name} x {s.quantity}</span>
                    <span className="font-bold">{((item?.price || 0) * s.quantity).toLocaleString()}원</span>
                  </div>
                );
              })}

              <div className="pt-2 flex justify-between font-bold text-sm text-[#29241F]">
                <span>총 주문 금액:</span>
                <span className="text-[#B65345] text-base">{totalAmount.toLocaleString()}원</span>
              </div>
            </div>

          </div>

          {/* Customer Contacts & Notes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1">
              <label className="font-bold text-[#4B3025] block">예약자 성함</label>
              <input 
                type="text" 
                value={customerName} 
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full bg-white border border-[#E7D2AE] rounded-xl p-3 font-medium text-[#29241F]"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-[#4B3025] block">연락처 (알림톡/문자 발송)</label>
              <input 
                type="text" 
                value={customerPhone} 
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="w-full bg-white border border-[#E7D2AE] rounded-xl p-3 font-medium text-[#29241F]"
              />
            </div>
          </div>

          {/* Allergies & Special Request */}
          <div className="space-y-3 text-xs">
            <div>
              <label className="font-bold text-[#4B3025] block mb-1">알레르기 및 제외 요청 재료</label>
              <input 
                type="text"
                placeholder="예: 피클 제외, 대두 알레르기 주의"
                value={allergiesInput}
                onChange={(e) => setAllergiesInput(e.target.value)}
                className="w-full bg-white border border-[#E7D2AE] rounded-xl p-3 text-xs text-[#29241F]"
              />
            </div>

            <div>
              <label className="font-bold text-[#4B3025] block mb-1">매장 요청사항</label>
              <input 
                type="text"
                placeholder="예: 아기 의자 1개 배치 부탁드립니다, 창가 블라인드 조절 요청"
                value={specialRequest}
                onChange={(e) => setSpecialRequest(e.target.value)}
                className="w-full bg-white border border-[#E7D2AE] rounded-xl p-3 text-xs text-[#29241F]"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-4">
            <button
              onClick={() => setCurrentStep(5)}
              className="text-xs font-bold text-stone-600 hover:underline flex items-center gap-1"
            >
              <ArrowLeft className="w-4 h-4" /> 이전: 메뉴 선택
            </button>

            <button
              onClick={handleCompletePayment}
              className="bg-[#D6A637] hover:bg-[#c2952d] text-[#29241F] font-black text-sm px-8 py-3.5 rounded-xl flex items-center gap-2 shadow-md transition-transform active:scale-95"
            >
              <CreditCard className="w-4 h-4 text-[#B65345]" />
              <span>데모 선결제 및 좌석 예약 완료</span>
            </button>
          </div>
        </div>
      )}

      {/* STEP 7: DEMO PAYMENT CONFIRMATION & TICKET ISSUANCE */}
      {currentStep === 7 && createdReservation && (
        <div className="bg-[#254D3B] text-[#F8F2E7] p-6 sm:p-10 rounded-3xl border border-[#D6A637] shadow-2xl space-y-6 text-center animate-fadeIn">
          
          <div className="w-16 h-16 rounded-full bg-[#D6A637] text-[#29241F] flex items-center justify-center mx-auto text-2xl shadow-lg">
            ✓
          </div>

          <div>
            <span className="text-xs font-bold text-[#D6A637] bg-black/30 px-3 py-1 rounded-full uppercase tracking-wider">
              예약 & 선결제 완료
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white mt-2">
              무지개 온천천 매장 좌석 예약이 확정되었습니다!
            </h2>
            <p className="text-xs sm:text-sm text-[#E7D2AE] mt-1 max-w-md mx-auto">
              방문시간에 맞춰 지정하신 좌석({createdReservation.tableName})과 사전 주문 수제버거가 차질 없이 준비됩니다.
            </p>
          </div>

          {/* Issued Ticket Numbers Box */}
          <div className="bg-white text-[#29241F] rounded-2xl p-6 max-w-md mx-auto space-y-4 shadow-xl border-2 border-[#D6A637]">
            <div className="border-b border-stone-200 pb-3 flex items-center justify-between">
              <span className="text-xs font-bold text-[#254D3B]">좌석 예약번호</span>
              <span className="font-mono font-black text-sm text-[#254D3B] bg-[#254D3B]/10 px-2.5 py-1 rounded-lg">
                {createdReservation.seatReservationNumber}
              </span>
            </div>

            <div className="border-b border-stone-200 pb-3 flex items-center justify-between">
              <span className="text-xs font-bold text-[#4B3025]">수제버거 주문번호</span>
              <span className="font-mono font-black text-sm text-[#B65345] bg-[#B65345]/10 px-2.5 py-1 rounded-lg">
                {createdReservation.menuOrderNumber}
              </span>
            </div>

            {/* Render Simulated QR Code */}
            <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 space-y-2">
              <div className="w-32 h-32 mx-auto bg-white p-2 rounded-lg border border-stone-300 shadow-xs flex items-center justify-center">
                {/* SVG Mock QR Code */}
                <svg viewBox="0 0 100 100" className="w-full h-full">
                  <path d="M10,10 h30 v30 h-30 z M50,10 h40 v40 h-40 z M10,50 h40 v40 h-40 z M60,60 h30 v30 h-30 z" fill="#29241F" />
                </svg>
              </div>
              <span className="text-[10px] text-stone-500 block">매장 입장 시 위 QR 코드를 제시해 주세요</span>
            </div>

            {/* Quick Summary Info */}
            <div className="text-left text-xs space-y-1 text-stone-700 bg-[#F8F2E7] p-3 rounded-xl border border-[#E7D2AE]">
              <div>• <strong>방문 시각:</strong> {createdReservation.visitDate} {createdReservation.startTime}</div>
              <div>• <strong>이용 좌석:</strong> {createdReservation.tableName} ({createdReservation.durationMinutes}분 이용)</div>
              <div>• <strong>결제 금액:</strong> {createdReservation.totalAmount.toLocaleString()}원 (데모 완납)</div>
            </div>
          </div>

          {/* Action Buttons: Calendar ICS & Navigation */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={handleExportICS}
              className="bg-[#D6A637] hover:bg-[#c2952d] text-[#29241F] font-bold text-xs px-5 py-3 rounded-xl flex items-center gap-2 transition-transform active:scale-95 shadow-md"
            >
              <Download className="w-4 h-4" />
              <span>캘린더 캘린더(.ics) 저장</span>
            </button>

            <button
              onClick={() => onNavigate('mypage')}
              className="bg-white/20 hover:bg-white/30 text-white font-bold text-xs px-5 py-3 rounded-xl flex items-center gap-2 border border-white/30 transition-colors"
            >
              <span>마이페이지에서 예약 확인</span>
              <ExternalLink className="w-4 h-4" />
            </button>
          </div>

        </div>
      )}

      {/* Seat Detail Modal */}
      <SeatDetailModal
        table={detailModalTable}
        onClose={() => setDetailModalTable(null)}
        onSelect={(t) => handleSelectTable(t)}
        isSelected={detailModalTable?.tableId === selectedTableId}
        partySize={partySize}
      />

    </div>
  );
};
