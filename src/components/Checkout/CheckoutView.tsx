import React, { useState } from 'react';
import { CreditCard, CheckCircle2, AlertCircle, Calendar as CalendarIcon, MapPin, ExternalLink, Download, ArrowLeft, ShieldCheck, Clock } from 'lucide-react';
import { Reservation } from '../../types';
import { CartItem } from '../../services/storage';

interface CheckoutViewProps {
  cartItems: CartItem[];
  reservationData: Partial<Reservation>;
  onCompleteOrder: (finalOrder: Reservation) => void;
  onBackToReservation: () => void;
}

export const CheckoutView: React.FC<CheckoutViewProps> = ({
  cartItems,
  reservationData,
  onCompleteOrder,
  onBackToReservation
}) => {
  const [allergiesReconfirmed, setAllergiesReconfirmed] = useState<boolean>(true);
  const [cancelPolicyAgreed, setCancelPolicyAgreed] = useState<boolean>(true);
  const [userNickname, setUserNickname] = useState<string>('김민지');
  const [userPhone, setUserPhone] = useState<string>('010-3829-1928');
  const [isPaid, setIsPaid] = useState<boolean>(false);
  const [completedOrder, setCompletedOrder] = useState<Reservation | null>(null);

  const itemsTotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const packagingFee = reservationData.packagingFee || (reservationData.type !== 'dine-in' ? 500 : 0);
  const deliveryFee = reservationData.deliveryFee || 0;
  const finalTotal = itemsTotal + packagingFee + deliveryFee;

  const handleDemoPayment = () => {
    if (!allergiesReconfirmed) {
      alert('알레르기 재확인 사항 체크가 필요합니다.');
      return;
    }
    if (!cancelPolicyAgreed) {
      alert('주문 취소 규정에 동의해 주세요.');
      return;
    }
    if (!userPhone) {
      alert('연락처를 입력해 주세요.');
      return;
    }

    const orderNumber = `MJG-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(100 + Math.random() * 900)}`;

    const newReservation: Reservation = {
      id: `order_${Date.now()}`,
      orderNumber,
      userId: `user_${Date.now()}`,
      userNickname,
      userPhone,
      type: reservationData.type || 'dine-in',
      date: reservationData.date || '2026-08-10',
      timeSlot: reservationData.timeSlot || '13:00',
      guestCount: reservationData.guestCount,
      isVehicle: reservationData.isVehicle,
      deliveryAddress: reservationData.deliveryAddress,
      deliveryZone: reservationData.deliveryZone,
      deliveryFee,
      packagingFee,
      items: cartItems.map(item => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        customizations: item.customizations
      })),
      totalAmount: finalTotal,
      status: '접수',
      specialRequests: reservationData.specialRequests,
      allergiesNoticeConfirmed: true,
      createdAt: new Date().toLocaleString('ko-KR'),
      estimatedReadyTime: `${reservationData.date || '오늘'} ${reservationData.timeSlot || '13:00'}`
    };

    setCompletedOrder(newReservation);
    setIsPaid(true);
    onCompleteOrder(newReservation);
  };

  // Download .ics calendar event
  const downloadCalendarEvent = () => {
    if (!completedOrder) return;

    const eventTitle = `[무지개 버거] ${completedOrder.type === 'dine-in' ? '방문식사' : completedOrder.type === 'pickup' ? '포장수령' : '배달예정'} - ${completedOrder.orderNumber}`;
    const dateStr = completedOrder.date.replace(/-/g, '');
    const timeStr = completedOrder.timeSlot.replace(':', '') + '00';

    const icsData = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Mujigae AI Burger//KR
BEGIN:VEVENT
SUMMARY:${eventTitle}
DESCRIPTION:주문번호: ${completedOrder.orderNumber}\\n금액: ${completedOrder.totalAmount.toLocaleString()}원\\n위치: 부산 동래구 온천천로471번가길 38 1층
LOCATION:부산광역시 동래구 온천천로471번가길 38 1층 무지개
DTSTART:${dateStr}T${timeStr}
DTEND:${dateStr}T${parseInt(timeStr) + 10000}
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsData], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute('download', `mujigae_reservation_${completedOrder.orderNumber}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-16">
      
      {/* If Payment Complete Ticket Display */}
      {isPaid && completedOrder ? (
        <div className="bg-[#F8F2E7] rounded-3xl p-6 sm:p-8 border-2 border-[#254D3B] shadow-md space-y-6">
          
          <div className="text-center space-y-2 border-b border-[#E7D2AE] pb-6">
            <div className="w-16 h-16 bg-[#254D3B] text-[#D6A637] rounded-full flex items-center justify-center mx-auto shadow-md">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <span className="bg-[#D6A637] text-[#29241F] text-xs font-black px-3 py-1 rounded-full inline-block mt-2">
              데모 결제 완료 • 접수 성공
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-[#29241F]">예약이 정상 등록되었습니다!</h1>
            <p className="text-xs text-stone-600 font-medium">
              주문번호: <span className="font-bold text-[#254D3B]">{completedOrder.orderNumber}</span>
            </p>
          </div>

          {/* Ticket Information */}
          <div className="bg-white p-5 rounded-2xl border border-[#E7D2AE] space-y-3 text-xs">
            <div className="flex justify-between py-1.5 border-b border-stone-100">
              <span className="text-stone-500 font-medium">이용 방식</span>
              <span className="font-bold text-[#29241F]">
                {completedOrder.type === 'dine-in' ? '방문 식사 (좌석)' : completedOrder.type === 'pickup' ? '포장 수령' : '지역 배달'}
              </span>
            </div>

            <div className="flex justify-between py-1.5 border-b border-stone-100">
              <span className="text-stone-500 font-medium">예약 일시</span>
              <span className="font-bold text-[#254D3B]">{completedOrder.date} {completedOrder.timeSlot}</span>
            </div>

            {completedOrder.guestCount && (
              <div className="flex justify-between py-1.5 border-b border-stone-100">
                <span className="text-stone-500 font-medium">방문 인원</span>
                <span className="font-bold text-[#29241F]">{completedOrder.guestCount}명</span>
              </div>
            )}

            {completedOrder.deliveryAddress && (
              <div className="flex justify-between py-1.5 border-b border-stone-100">
                <span className="text-stone-500 font-medium">배달 주소</span>
                <span className="font-bold text-[#29241F] text-right">{completedOrder.deliveryAddress}</span>
              </div>
            )}

            <div className="flex justify-between py-1.5 border-b border-stone-100">
              <span className="text-stone-500 font-medium">최종 결제 금액</span>
              <span className="font-black text-sm text-[#254D3B]">{completedOrder.totalAmount.toLocaleString()}원 (데모결제)</span>
            </div>

            <div className="flex justify-between py-1.5">
              <span className="text-stone-500 font-medium">주문 상태</span>
              <span className="font-bold bg-[#254D3B]/10 text-[#254D3B] px-2 py-0.5 rounded-md">
                {completedOrder.status}
              </span>
            </div>
          </div>

          {/* Action Buttons on Ticket */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              onClick={downloadCalendarEvent}
              className="flex-1 bg-[#D6A637] hover:bg-[#c2952d] text-[#29241F] font-bold text-xs py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-xs"
            >
              <Download className="w-4 h-4" />
              <span>캘린더 일정 추가 (.ics)</span>
            </button>

            <a
              href="https://map.naver.com/v5/search/%EB%B6%80%EC%82%B0%20%EB%8F%99%EB%9E%98%EA%B5%AC%20%EC%92%A8%EC%B2%9C%EC%B2%84%EB%A1%9C471%EB%B2%88%EA%B0%80%EA%B8%B8%2038"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 bg-[#03C75A] text-white font-bold text-xs py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-xs"
            >
              <span>네이버 지도 오시는 길</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>

        </div>
      ) : (
        /* Checkout Form & Order Summary */
        <div className="bg-[#F8F2E7] rounded-3xl p-6 sm:p-8 border border-[#E7D2AE] shadow-sm space-y-6">
          
          <div className="flex items-center justify-between border-b border-[#E7D2AE] pb-4">
            <button
              onClick={onBackToReservation}
              className="text-xs font-bold text-[#4B3025] hover:text-[#254D3B] flex items-center gap-1"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>예약 화면으로 돌아가기</span>
            </button>
            <h1 className="text-xl font-bold text-[#29241F]">최종 주문서 & 데모 결제</h1>
          </div>

          {/* Order Items List */}
          <div className="space-y-3">
            <span className="text-xs font-bold text-[#29241F] block">주문 메뉴 항목</span>
            {cartItems.map((item) => (
              <div key={item.id} className="bg-white p-3.5 rounded-2xl border border-[#E7D2AE] flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-[#29241F] block">{item.name} x {item.quantity}</span>
                  {item.customizations && item.customizations.length > 0 && (
                    <span className="text-[10px] text-stone-500 block mt-0.5">
                      옵션: {item.customizations.join(', ')}
                    </span>
                  )}
                </div>
                <span className="font-extrabold text-[#254D3B]">{(item.price * item.quantity).toLocaleString()}원</span>
              </div>
            ))}
          </div>

          {/* User Info Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white p-4 rounded-2xl border border-[#E7D2AE]">
            <div>
              <label className="block text-[11px] font-bold text-[#29241F] mb-1">주문자 성함 / 닉네임</label>
              <input
                type="text"
                value={userNickname}
                onChange={e => setUserNickname(e.target.value)}
                className="w-full border border-[#E7D2AE] rounded-xl p-2.5 text-xs text-[#29241F]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#29241F] mb-1">연락처 (예약 안내용)</label>
              <input
                type="tel"
                value={userPhone}
                onChange={e => setUserPhone(e.target.value)}
                placeholder="010-0000-0000"
                className="w-full border border-[#E7D2AE] rounded-xl p-2.5 text-xs text-[#29241F]"
              />
            </div>
          </div>

          {/* Price Breakdown Box */}
          <div className="bg-[#E7D2AE]/30 p-4 rounded-2xl border border-[#E7D2AE] space-y-2 text-xs">
            <div className="flex justify-between text-stone-700">
              <span>상품합계</span>
              <span>{itemsTotal.toLocaleString()}원</span>
            </div>
            {packagingFee > 0 && (
              <div className="flex justify-between text-stone-700">
                <span>친환경 포장 용기비</span>
                <span>+{packagingFee.toLocaleString()}원</span>
              </div>
            )}
            {deliveryFee > 0 && (
              <div className="flex justify-between text-stone-700">
                <span>지역 지정 배달비</span>
                <span>+{deliveryFee.toLocaleString()}원</span>
              </div>
            )}
            <div className="flex justify-between text-sm font-black text-[#254D3B] pt-2 border-t border-[#E7D2AE]">
              <span>최종 결제 금액</span>
              <span>{finalTotal.toLocaleString()}원</span>
            </div>
          </div>

          {/* Checkbox Reconfirmations */}
          <div className="bg-white p-4 rounded-2xl border border-[#E7D2AE] space-y-2 text-xs">
            <label className="flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={allergiesReconfirmed}
                onChange={e => setAllergiesReconfirmed(e.target.checked)}
                className="mt-0.5 accent-[#254D3B]"
              />
              <span className="font-bold text-[#29241F]">
                [필수] 알레르기 및 조리 환경 교차접촉 가능성 재확인 완료
              </span>
            </label>

            <label className="flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={cancelPolicyAgreed}
                onChange={e => setCancelPolicyAgreed(e.target.checked)}
                className="mt-0.5 accent-[#254D3B]"
              />
              <span className="font-bold text-[#29241F]">
                [필수] 사전 예약 취소 규정 동의 (방문 1시간 전까지 무료 변경·취소 가능)
              </span>
            </label>
          </div>

          {/* Demo Payment Notice Banner */}
          <div className="bg-[#D6A637]/20 border border-[#D6A637] p-3.5 rounded-2xl text-xs text-[#29241F] flex items-center justify-between">
            <div>
              <span className="font-bold text-[#4B3025] block">💡 데모 결제 모듈 가동 중</span>
              <p className="text-[11px] text-stone-600">
                실제 현금이 차감되지 않으며, 토스페이먼츠 및 네이버페이 연동을 준비 중입니다.
              </p>
            </div>
          </div>

          {/* Demo Payment Trigger Button */}
          <button
            onClick={handleDemoPayment}
            className="w-full bg-[#254D3B] hover:bg-[#1c3a2c] text-[#F8F2E7] font-bold text-sm py-4 rounded-2xl flex items-center justify-center gap-2 transition-transform active:scale-95 shadow-md"
          >
            <CreditCard className="w-5 h-5 text-[#D6A637]" />
            <span>{finalTotal.toLocaleString()}원 데모 결제 진행하기</span>
          </button>

        </div>
      )}

    </div>
  );
};
