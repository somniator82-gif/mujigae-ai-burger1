import React, { useState } from 'react';
import { Store, DollarSign, ShoppingBag, Clock, AlertCircle, CheckCircle2, Sliders, ToggleLeft, ToggleRight, HeartHandshake, MapPin, Users, Plus, Edit2, Trash2, UserPlus, Phone, PhoneCall } from 'lucide-react';
import { Reservation, StoreSettings, MenuItem, SpecialBurgerConsultation, TimeSlotConfig, Table, TableReservation, WaitingCustomer } from '../../types';
import { StorageService } from '../../services/storage';

interface AdminViewProps {
  reservations: Reservation[];
  tableReservations?: TableReservation[];
  tables?: Table[];
  waitingList?: WaitingCustomer[];
  storeSettings: StoreSettings;
  menus: MenuItem[];
  consultations: SpecialBurgerConsultation[];
  timeSlots: TimeSlotConfig[];
  onUpdateOrderStatus: (id: string, newStatus: Reservation['status']) => void;
  onUpdateStoreSettings: (settings: StoreSettings) => void;
  onToggleMenuSoldOut: (id: string) => void;
  onUpdateConsultationStatus: (id: string, status: SpecialBurgerConsultation['status']) => void;
  onUpdateTimeSlotCapacity: (time: string, isClosed: boolean) => void;
  onUpdateTableStatus?: (tableId: string, newStatus: Table['status']) => void;
  onUpdateTable?: (table: Table) => void;
  onAddWaitingCustomer?: (name: string, phone: string, partySize: number) => void;
  onUpdateWaitingStatus?: (id: string, status: WaitingCustomer['status'], assignedTableId?: string) => void;
}

export const AdminView: React.FC<AdminViewProps> = ({
  reservations,
  tableReservations = [],
  tables = [],
  waitingList = [],
  storeSettings,
  menus,
  consultations,
  timeSlots,
  onUpdateOrderStatus,
  onUpdateStoreSettings,
  onToggleMenuSoldOut,
  onUpdateConsultationStatus,
  onUpdateTimeSlotCapacity,
  onUpdateTableStatus,
  onUpdateTable,
  onAddWaitingCustomer,
  onUpdateWaitingStatus
}) => {
  const [activeTab, setActiveTab] = useState<'orders' | 'seats' | 'waiting' | 'settings'>('seats');
  const [noticeText, setNoticeText] = useState<string>(storeSettings.todayNotice);

  // Walk-in Quick Assignment Modal
  const [walkInTableId, setWalkInTableId] = useState<string>('A1');
  const [walkInPartySize, setWalkInPartySize] = useState<number>(2);

  // Waiting Registration Modal
  const [waitName, setWaitName] = useState<string>('');
  const [waitPhone, setWaitPhone] = useState<string>('');
  const [waitParty, setWaitParty] = useState<number>(2);

  // Table Edit Modal State
  const [editingTable, setEditingTable] = useState<Table | null>(null);

  // Revenue calculations
  const totalRevenue = reservations.reduce((sum, r) => sum + r.totalAmount, 0) +
                       tableReservations.reduce((sum, tr) => sum + tr.totalAmount, 0);

  const handleSaveNotice = () => {
    onUpdateStoreSettings({ ...storeSettings, todayNotice: noticeText });
    alert('오늘의 매장 공지가 수정되었습니다!');
  };

  const handleManualAssignWalkIn = (tableId: string) => {
    if (onUpdateTableStatus) {
      onUpdateTableStatus(tableId, 'seated');
      alert(`${tableId} 좌석에 현장 워크인 손님이 배치되었습니다!`);
    }
  };

  const handleReleaseWalkIn = (tableId: string) => {
    if (onUpdateTableStatus) {
      onUpdateTableStatus(tableId, 'available');
      alert(`${tableId} 좌석 퇴실 및 정돈이 완료되었습니다.`);
    }
  };

  const handleAddWaiting = (e: React.FormEvent) => {
    e.preventDefault();
    if (!waitName || !waitPhone) return;
    if (onAddWaitingCustomer) {
      onAddWaitingCustomer(waitName, waitPhone, waitParty);
      setWaitName('');
      setWaitPhone('');
      alert('대기 손님이 성공적으로 등록되었습니다!');
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-16">
      
      {/* Top Banner */}
      <div className="bg-[#29241F] text-[#F8F2E7] rounded-3xl p-6 sm:p-8 shadow-md border border-[#4B3025] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 bg-[#B65345] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full mb-1">
            <Store className="w-3.5 h-3.5" />
            <span>무지개 1인 운영 ADMIN CENTER</span>
          </div>
          <h1 className="text-2xl font-black text-white">무지개 온천천 스마트 좌석 & 주문 통합 관리</h1>
          <p className="text-xs text-stone-400 mt-0.5">실시간 좌석 관제, 현장 워크인 배정, 대기열 호출, 수량 마감 조절</p>
        </div>

        {/* Congestion Level Selector */}
        <div className="bg-[#4B3025] p-2.5 rounded-2xl border border-[#D6A637]/30 text-xs shrink-0">
          <span className="block text-stone-300 text-[10px] mb-1 font-bold">매장 혼잡도 변경</span>
          <div className="flex gap-1">
            {(['여유', '보통', '혼잡'] as const).map((level) => (
              <button
                key={level}
                onClick={() => onUpdateStoreSettings({ ...storeSettings, congestionLevel: level })}
                className={`px-3 py-1 rounded-lg font-bold text-xs transition-colors ${
                  storeSettings.congestionLevel === level
                    ? 'bg-[#D6A637] text-[#29241F]'
                    : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Admin Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#E7D2AE] pb-2">
        <button
          onClick={() => setActiveTab('seats')}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeTab === 'seats'
              ? 'bg-[#254D3B] text-white shadow-xs'
              : 'bg-[#F8F2E7] text-[#4B3025] hover:bg-[#E7D2AE]/50'
          }`}
        >
          <MapPin className="w-4 h-4" />
          <span>실시간 좌석 관제 & 현장 배정 ({tables.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('orders')}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeTab === 'orders'
              ? 'bg-[#254D3B] text-white shadow-xs'
              : 'bg-[#F8F2E7] text-[#4B3025] hover:bg-[#E7D2AE]/50'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>좌석·포장 통합 주문 ({reservations.length + tableReservations.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('waiting')}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeTab === 'waiting'
              ? 'bg-[#254D3B] text-white shadow-xs'
              : 'bg-[#F8F2E7] text-[#4B3025] hover:bg-[#E7D2AE]/50'
          }`}
        >
          <UserPlus className="w-4 h-4" />
          <span>현장 대기열 (Waiting List {waitingList.filter(w => w.status === 'waiting').length}명)</span>
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeTab === 'settings'
              ? 'bg-[#254D3B] text-white shadow-xs'
              : 'bg-[#F8F2E7] text-[#4B3025] hover:bg-[#E7D2AE]/50'
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>매장 운영 & 품절 조절</span>
        </button>
      </div>

      {/* TAB 1: SEAT MANAGEMENT & WALK-IN ASSIGNMENT */}
      {activeTab === 'seats' && (
        <div className="space-y-6">
          
          {/* Seat Grid Overview */}
          <div className="bg-[#F8F2E7] p-6 rounded-3xl border border-[#E7D2AE] space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-[#29241F]">매장 원목 테이블 현황 및 워크인 수동 배정</h2>
                <p className="text-xs text-[#4B3025]/70">온라인 예약 현황이 즉시 연동되며 현장 방문 손님을 즉시 배정할 수 있습니다.</p>
              </div>

              <span className="text-xs bg-[#254D3B] text-white font-bold px-3 py-1 rounded-full">
                이용 중: {tables.filter(t => t.status === 'seated').length} / {tables.length} 테이블
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {tables.map((table) => {
                const isSeated = table.status === 'seated';
                const isHolding = table.status === 'holding';
                const isReserved = table.status === 'reserved';

                return (
                  <div key={table.tableId} className="bg-white p-4 rounded-2xl border border-[#E7D2AE] space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-base text-[#254D3B]">{table.tableId}</span>
                        <span className="text-xs font-bold text-[#29241F]">{table.tableName.split(':')[1] || table.tableName}</span>
                      </div>

                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isSeated 
                          ? 'bg-blue-800 text-white' 
                          : isHolding 
                            ? 'bg-amber-500 text-white'
                            : isReserved
                              ? 'bg-stone-500 text-white'
                              : 'bg-[#254D3B] text-white'
                      }`}>
                        {isSeated ? '현장 착석 중' : isHolding ? '온라인 결제중' : isReserved ? '예약 확정' : '이용 가능'}
                      </span>
                    </div>

                    <p className="text-xs text-stone-600 line-clamp-1">{table.description}</p>

                    <div className="flex items-center justify-between text-xs pt-2 border-t border-stone-100">
                      <span className="text-stone-500">수용: {table.capacity}인</span>
                      
                      {isSeated ? (
                        <button
                          onClick={() => handleReleaseWalkIn(table.tableId)}
                          className="bg-stone-200 hover:bg-stone-300 text-stone-800 text-xs font-bold px-3 py-1 rounded-lg"
                        >
                          퇴실 / 빈좌석 처리
                        </button>
                      ) : (
                        <button
                          onClick={() => handleManualAssignWalkIn(table.tableId)}
                          className="bg-[#254D3B] hover:bg-[#1c3a2c] text-white text-xs font-bold px-3 py-1 rounded-lg"
                        >
                          현장 손님 착석 배정
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      )}

      {/* TAB 2: INTEGRATED ORDERS & TABLE RESERVATIONS */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          <div className="bg-[#F8F2E7] p-6 rounded-3xl border border-[#E7D2AE] space-y-4">
            <h2 className="text-lg font-bold text-[#29241F]">좌석 예약 & 사전주문 내역 목록</h2>

            {tableReservations.length === 0 ? (
              <p className="text-xs text-stone-500 py-4 text-center">접수된 좌석 예약 내역이 없습니다.</p>
            ) : (
              <div className="space-y-3">
                {tableReservations.map((tr) => (
                  <div key={tr.reservationId} className="bg-white p-4 rounded-2xl border border-[#E7D2AE] space-y-2 text-xs">
                    <div className="flex flex-wrap items-center justify-between border-b border-stone-100 pb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-[#254D3B] bg-[#254D3B]/10 px-2 py-0.5 rounded">
                          {tr.seatReservationNumber}
                        </span>
                        <span className="font-bold text-sm text-[#29241F]">{tr.tableName}</span>
                        <span className="text-stone-500">({tr.userNickname} / {tr.userPhone})</span>
                      </div>

                      <span className="bg-[#D6A637] text-[#29241F] font-bold px-2.5 py-0.5 rounded">
                        {tr.visitDate} {tr.startTime}~{tr.endTime} ({tr.partySize}명)
                      </span>
                    </div>

                    <div className="text-stone-700">
                      <strong>주문 메뉴:</strong> {tr.items.map(i => `${i.name} x ${i.quantity}`).join(', ')} ({tr.totalAmount.toLocaleString()}원 완납)
                    </div>

                    {tr.allergiesExclusions && (
                      <div className="text-red-700 font-bold bg-red-50 p-2 rounded-lg border border-red-200">
                        알레르기 요청: {tr.allergiesExclusions}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: WAITING LIST MANAGEMENT */}
      {activeTab === 'waiting' && (
        <div className="space-y-6">
          <div className="bg-[#F8F2E7] p-6 rounded-3xl border border-[#E7D2AE] space-y-4">
            <h2 className="text-lg font-bold text-[#29241F]">현장 대기 등록 및 순번 호출</h2>

            {/* Registration Form */}
            <form onSubmit={handleAddWaiting} className="bg-white p-4 rounded-2xl border border-[#E7D2AE] grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
              <input
                type="text"
                placeholder="손님 성함"
                value={waitName}
                onChange={e => setWaitName(e.target.value)}
                className="bg-[#F8F2E7] border border-[#E7D2AE] rounded-xl p-2.5 font-bold text-[#29241F]"
              />
              <input
                type="text"
                placeholder="연락처 (010-XXXX-XXXX)"
                value={waitPhone}
                onChange={e => setWaitPhone(e.target.value)}
                className="bg-[#F8F2E7] border border-[#E7D2AE] rounded-xl p-2.5 font-bold text-[#29241F]"
              />
              <input
                type="number"
                min="1"
                max="8"
                placeholder="인원 수"
                value={waitParty}
                onChange={e => setWaitParty(Number(e.target.value))}
                className="bg-[#F8F2E7] border border-[#E7D2AE] rounded-xl p-2.5 font-bold text-[#29241F]"
              />
              <button
                type="submit"
                className="bg-[#254D3B] hover:bg-[#1c3a2c] text-white font-bold rounded-xl py-2.5"
              >
                + 대기 등록하기
              </button>
            </form>

            {/* Waiting List Cards */}
            <div className="space-y-3 pt-2">
              {waitingList.map((w) => (
                <div key={w.waitingId} className="bg-white p-4 rounded-2xl border border-[#E7D2AE] flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-xl bg-[#D6A637] text-[#29241F] font-black flex items-center justify-center text-sm">
                      {w.waitingId}
                    </span>
                    <div>
                      <span className="font-bold text-sm text-[#29241F] block">{w.customerName} ({w.partySize}명)</span>
                      <span className="text-stone-500">{w.phone} • 접수: {w.requestedAt}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {w.status === 'waiting' && (
                      <button
                        onClick={() => onUpdateWaitingStatus && onUpdateWaitingStatus(w.waitingId, 'called')}
                        className="bg-[#B65345] text-white font-bold px-3 py-1.5 rounded-xl flex items-center gap-1"
                      >
                        <PhoneCall className="w-3.5 h-3.5" /> 호출하기
                      </button>
                    )}
                    {w.status === 'called' && (
                      <button
                        onClick={() => onUpdateWaitingStatus && onUpdateWaitingStatus(w.waitingId, 'seated', 'A1')}
                        className="bg-[#254D3B] text-white font-bold px-3 py-1.5 rounded-xl"
                      >
                        착석 완료
                      </button>
                    )}
                    <span className="bg-stone-100 text-stone-600 px-2.5 py-1 rounded-lg font-bold">
                      {w.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </div>
      )}

      {/* TAB 4: STORE SETTINGS & MENU SOLD OUT */}
      {activeTab === 'settings' && (
        <div className="space-y-6">
          
          {/* Time Slots Closed Lock Toggle */}
          <div className="bg-[#F8F2E7] p-6 rounded-3xl border border-[#E7D2AE] space-y-4">
            <h2 className="text-lg font-bold text-[#29241F]">시간대별 수량 마감 조절 (1인 조리 원활화)</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
              {timeSlots.map((s) => (
                <div key={s.time} className="bg-white p-2.5 rounded-xl border border-[#E7D2AE] text-center space-y-1">
                  <span className="font-bold text-xs text-[#29241F] block">{s.time}</span>
                  <button
                    onClick={() => onUpdateTimeSlotCapacity(s.time, !s.isClosed)}
                    className={`w-full py-1 rounded-lg text-[10px] font-bold ${
                      s.isClosed ? 'bg-[#B65345] text-white' : 'bg-[#789178]/30 text-[#254D3B]'
                    }`}
                  >
                    {s.isClosed ? '마감 해제' : '강제 마감'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Menu Sold-out Manager */}
          <div className="bg-[#F8F2E7] p-6 rounded-3xl border border-[#E7D2AE] space-y-4">
            <h2 className="text-lg font-bold text-[#29241F]">메뉴 품절 (Sold Out) 토글</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {menus.map((m) => (
                <div key={m.id} className="bg-white p-3 rounded-2xl border border-[#E7D2AE] flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-[#29241F] block">{m.name}</span>
                    <span className="text-[10px] text-stone-500">{m.price.toLocaleString()}원</span>
                  </div>
                  <button
                    onClick={() => onToggleMenuSoldOut(m.id)}
                    className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-colors ${
                      m.isSoldOut ? 'bg-[#B65345] text-white' : 'bg-[#254D3B] text-white'
                    }`}
                  >
                    {m.isSoldOut ? '품절 해제' : '판매 중'}
                  </button>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
