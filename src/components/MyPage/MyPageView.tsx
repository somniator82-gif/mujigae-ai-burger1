import React, { useState } from 'react';
import { User, Sparkles, Clock, Star, Trash2, ShieldOff, Heart, CheckCircle2, ChevronRight, MessageSquare } from 'lucide-react';
import { UserPreferences, Reservation, Review, CustomBurger } from '../../types';

interface MyPageViewProps {
  userPrefs: UserPreferences;
  reservations: Reservation[];
  savedBurgers: CustomBurger[];
  reviews: Review[];
  onAddReview: (review: Partial<Review>) => void;
  onResetPreferences: () => void;
  onDeleteCustomBurger: (id: string) => void;
}

export const MyPageView: React.FC<MyPageViewProps> = ({
  userPrefs,
  reservations,
  savedBurgers,
  reviews,
  onAddReview,
  onResetPreferences,
  onDeleteCustomBurger
}) => {
  const [activeTab, setActiveTab] = useState<'history' | 'prefs' | 'customs'>('history');
  
  // Review Modal State
  const [showReviewModal, setShowReviewModal] = useState<boolean>(false);
  const [reviewOrder, setReviewOrder] = useState<Reservation | null>(null);
  const [rating, setRating] = useState<number>(5);
  const [satisfaction, setSatisfaction] = useState<string>('매우 만족');
  const [comment, setComment] = useState<string>('');

  const handleOpenReviewModal = (order: Reservation) => {
    setReviewOrder(order);
    setShowReviewModal(true);
  };

  const handlePublishReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment) {
      alert('후기 내용을 작성해 주세요.');
      return;
    }

    onAddReview({
      id: `rev_${Date.now()}`,
      userId: userPrefs.nickname || '손님',
      userNickname: userPrefs.nickname || '온천천버거러버',
      orderedMenuName: reviewOrder?.items.map(i => i.name).join(', ') || '무지개 수제버거',
      rating,
      satisfaction,
      comment,
      createdAt: '방금 전'
    });

    alert('따뜻한 고객 후기가 작성되었습니다!');
    setShowReviewModal(false);
    setComment('');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-16">
      
      {/* Top Profile Header */}
      <div className="bg-[#254D3B] text-[#F8F2E7] rounded-3xl p-6 sm:p-8 shadow-md border border-[#4B3025]/20 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#D6A637] text-[#29241F] flex items-center justify-center font-black text-2xl shadow-sm border-2 border-white/20">
            {userPrefs.nickname ? userPrefs.nickname.slice(0, 1) : '무'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-white">{userPrefs.nickname || '손님'}님, 반가워요!</h1>
              <span className="bg-[#E7D2AE] text-[#29241F] text-[10px] font-bold px-2 py-0.5 rounded-full">
                온천천 단골 VIP
              </span>
            </div>
            <p className="text-xs text-[#E7D2AE] mt-0.5">
              부산 동래구 안락동 • 선호 방식: {userPrefs.preferredFulfillment === 'dine-in' ? '방문 식사' : userPrefs.preferredFulfillment === 'pickup' ? '포장 수령' : '지역 배달'}
            </p>
          </div>
        </div>

        {/* Tab switcher */}
        <div className="flex bg-[#1c3a2c] p-1.5 rounded-2xl gap-1 text-xs">
          <button
            onClick={() => setActiveTab('history')}
            className={`px-3 py-2 rounded-xl font-bold transition-colors ${
              activeTab === 'history' ? 'bg-[#D6A637] text-[#29241F]' : 'text-[#E7D2AE]'
            }`}
          >
            주문·예약 내역
          </button>
          <button
            onClick={() => setActiveTab('prefs')}
            className={`px-3 py-2 rounded-xl font-bold transition-colors ${
              activeTab === 'prefs' ? 'bg-[#D6A637] text-[#29241F]' : 'text-[#E7D2AE]'
            }`}
          >
            등록 취향 정보
          </button>
          <button
            onClick={() => setActiveTab('customs')}
            className={`px-3 py-2 rounded-xl font-bold transition-colors ${
              activeTab === 'customs' ? 'bg-[#D6A637] text-[#29241F]' : 'text-[#E7D2AE]'
            }`}
          >
            저장한 버거 ({savedBurgers.length})
          </button>
        </div>
      </div>

      {/* TAB 1: Order History */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-[#29241F]">최근 시간 예약 및 주문 내역</h2>
          
          {reservations.length === 0 ? (
            <div className="bg-[#F8F2E7] rounded-3xl p-8 border border-[#E7D2AE] text-center space-y-2 text-stone-500">
              <Clock className="w-8 h-8 text-stone-400 mx-auto" />
              <p className="text-xs">아직 예약된 주문 내역이 없습니다.</p>
            </div>
          ) : (
            reservations.map((res) => (
              <div key={res.id} className="bg-[#F8F2E7] rounded-3xl p-5 border border-[#E7D2AE] shadow-xs space-y-3">
                
                <div className="flex justify-between items-center border-b border-[#E7D2AE] pb-3">
                  <div>
                    <span className="text-[10px] text-stone-500 block font-medium">주문번호: {res.orderNumber}</span>
                    <span className="font-bold text-sm text-[#29241F]">
                      {res.date} {res.timeSlot} ({res.type === 'dine-in' ? '방문' : res.type === 'pickup' ? '포장' : '배달'})
                    </span>
                  </div>
                  <span className="bg-[#254D3B] text-white text-xs font-bold px-3 py-1 rounded-full">
                    {res.status}
                  </span>
                </div>

                <div className="space-y-1 text-xs">
                  {res.items.map((i, idx) => (
                    <div key={idx} className="flex justify-between text-stone-700">
                      <span>• {i.name} x {i.quantity}</span>
                      <span>{(i.price * i.quantity).toLocaleString()}원</span>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between items-center pt-2 border-t border-[#E7D2AE]/60 text-xs">
                  <span className="font-extrabold text-[#254D3B]">
                    총 결제: {res.totalAmount.toLocaleString()}원
                  </span>

                  <button
                    onClick={() => handleOpenReviewModal(res)}
                    className="bg-[#D6A637] hover:bg-[#c2952d] text-[#29241F] font-bold text-[11px] px-3 py-1.5 rounded-xl flex items-center gap-1 transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>후기 작성하기</span>
                  </button>
                </div>

              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 2: Registered Preferences & Privacy Controls */}
      {activeTab === 'prefs' && (
        <div className="bg-[#F8F2E7] rounded-3xl p-6 sm:p-8 border border-[#E7D2AE] shadow-sm space-y-6">
          <div className="border-b border-[#E7D2AE] pb-3">
            <h2 className="text-lg font-bold text-[#29241F]">등록된 나의 AI 버거 취향 프로필</h2>
            <p className="text-xs text-[#4B3025]/70">설문조사를 통해 등록된 입맛 정보입니다.</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            <div className="bg-white p-3 rounded-xl border border-[#E7D2AE]">
              <span className="text-[10px] text-stone-500 block">매운맛 수치</span>
              <span className="font-bold text-[#254D3B]">{userPrefs.spice} / 5 단계</span>
            </div>
            <div className="bg-white p-3 rounded-xl border border-[#E7D2AE]">
              <span className="text-[10px] text-stone-500 block">단맛 수치</span>
              <span className="font-bold text-[#254D3B]">{userPrefs.sweetness} / 5 단계</span>
            </div>
            <div className="bg-white p-3 rounded-xl border border-[#E7D2AE]">
              <span className="text-[10px] text-stone-500 block">고소함 / 육즙</span>
              <span className="font-bold text-[#254D3B]">{userPrefs.savory} / 5 단계</span>
            </div>
            <div className="bg-white p-3 rounded-xl border border-[#E7D2AE]">
              <span className="text-[10px] text-stone-500 block">등록된 알레르기</span>
              <span className="font-bold text-[#B65345]">
                {userPrefs.allergies.length > 0 ? userPrefs.allergies.join(', ') : '없음'}
              </span>
            </div>
            <div className="bg-white p-3 rounded-xl border border-[#E7D2AE]">
              <span className="text-[10px] text-stone-500 block">제외 재료</span>
              <span className="font-bold text-[#B65345]">
                {userPrefs.excludedIngredients.length > 0 ? userPrefs.excludedIngredients.join(', ') : '없음'}
              </span>
            </div>
            <div className="bg-white p-3 rounded-xl border border-[#E7D2AE]">
              <span className="text-[10px] text-stone-500 block">1인 예산</span>
              <span className="font-bold text-[#254D3B]">{userPrefs.budget.toLocaleString()}원</span>
            </div>
          </div>

          {/* Privacy & Reset Buttons */}
          <div className="pt-4 border-t border-[#E7D2AE] flex flex-col sm:flex-row justify-between items-center gap-3">
            <span className="text-xs text-stone-500">
              취향 데이터 및 AI 활용 동의 철회가 필요한 경우 아래 버튼을 눌러주세요.
            </span>

            <button
              onClick={onResetPreferences}
              className="bg-[#B65345] hover:bg-[#a14538] text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition-colors shrink-0"
            >
              <ShieldOff className="w-4 h-4" />
              <span>취향 정보 및 동의 초기화</span>
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: Saved Custom Burgers */}
      {activeTab === 'customs' && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-[#29241F]">내가 제작하여 저장한 커스텀 수제버거</h2>

          {savedBurgers.length === 0 ? (
            <div className="bg-[#F8F2E7] rounded-3xl p-8 border border-[#E7D2AE] text-center space-y-2 text-stone-500">
              <Heart className="w-8 h-8 text-stone-400 mx-auto" />
              <p className="text-xs">아직 저장한 나만의 버거 레시피가 없습니다.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {savedBurgers.map((b) => (
                <div key={b.id} className="bg-[#F8F2E7] p-5 rounded-3xl border border-[#E7D2AE] space-y-3 shadow-xs">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-sm text-[#29241F]">{b.name}</h3>
                      <span className="text-[10px] text-stone-500">기본 베이스: {b.baseMenuName}</span>
                    </div>
                    <button
                      onClick={() => onDeleteCustomBurger(b.id)}
                      className="text-stone-400 hover:text-[#B65345] transition-colors"
                      title="삭제"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-xs text-stone-600 leading-relaxed">
                    조합: {b.patty} + {b.cheese.join(', ')} + {b.toppings.join(', ') || '추가토핑없음'}
                  </p>

                  <div className="flex justify-between items-center pt-2 border-t border-[#E7D2AE]">
                    <span className="font-bold text-sm text-[#254D3B]">{b.totalPrice.toLocaleString()}원</span>
                    <span className="text-[10px] text-stone-500">조리 약 {b.prepTime}분</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Review Modal */}
      {showReviewModal && reviewOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#F8F2E7] max-w-md w-full rounded-3xl p-6 border-2 border-[#254D3B] space-y-4 shadow-xl">
            <h3 className="font-bold text-base text-[#29241F] border-b border-[#E7D2AE] pb-2">
              수제버거 다이닝 후기 작성
            </h3>

            <form onSubmit={handlePublishReview} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-[#29241F] mb-1">별점 평가</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setRating(s)}
                      className={`text-2xl ${s <= rating ? 'text-[#D6A637]' : 'text-stone-300'}`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#29241F] mb-1">후기 내용</label>
                <textarea
                  rows={3}
                  value={comment}
                  onChange={e => setComment(e.target.value)}
                  placeholder="맛, 분위기, 친절함 등 따뜻한 소감을 남겨주세요."
                  className="w-full bg-white border border-[#E7D2AE] rounded-xl p-3"
                  required
                ></textarea>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowReviewModal(false)}
                  className="px-4 py-2 rounded-xl text-stone-600 bg-stone-200 font-bold"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-white bg-[#254D3B] font-bold"
                >
                  후기 등록
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
