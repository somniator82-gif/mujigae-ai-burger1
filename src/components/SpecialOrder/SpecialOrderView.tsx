import React, { useState } from 'react';
import { HeartHandshake, Upload, CheckCircle2, AlertCircle, Clock, ShieldCheck } from 'lucide-react';
import { SpecialBurgerConsultation } from '../../types';

interface SpecialOrderViewProps {
  onSubmitConsultation: (item: SpecialBurgerConsultation) => void;
}

export const SpecialOrderView: React.FC<SpecialOrderViewProps> = ({
  onSubmitConsultation
}) => {
  const [purpose, setPurpose] = useState<string>('생일파티');
  const [conceptShape, setConceptShape] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(4);
  const [targetDate, setTargetDate] = useState<string>('2026-08-15');
  const [targetTime, setTargetTime] = useState<string>('12:00');
  const [budget, setBudget] = useState<string>('50,000원 선');
  const [contact, setContact] = useState<string>('');
  const [contactMethod, setContactMethod] = useState<'phone' | 'kakao' | 'sms'>('phone');
  const [allergies, setAllergies] = useState<string>('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('이미지 파일 크기는 5MB 이하만 가능합니다.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!conceptShape || !description || !contact) {
      alert('희망 모양, 상세 요청 설명, 연락처를 입력해 주세요.');
      return;
    }

    const newConsultation: SpecialBurgerConsultation = {
      id: `sp_${Date.now()}`,
      userId: `user_${Date.now()}`,
      nickname: '손님',
      contact,
      purpose,
      conceptShape,
      description,
      referenceImage: imagePreview || undefined,
      quantity,
      targetDate,
      targetTime,
      budget,
      preferredContactMethod: contactMethod,
      allergiesAndExclusions: allergies || '없음',
      status: '상담 접수',
      createdAt: new Date().toISOString()
    };

    onSubmitConsultation(newConsultation);
    setIsSubmitted(true);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-16">
      
      {/* Title Banner */}
      <div className="bg-[#4B3025] text-[#F8F2E7] rounded-3xl p-6 sm:p-8 shadow-md border border-[#D6A637]/30 text-center">
        <div className="inline-flex items-center gap-1.5 bg-[#D6A637] text-[#29241F] text-xs font-bold px-3 py-1 rounded-full mb-2">
          <HeartHandshake className="w-3.5 h-3.5" />
          <span>맞춤 주문 제작 상담</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-white">특별 모양 버거 예약 상담</h1>
        <p className="text-xs sm:text-sm text-[#E7D2AE] mt-1 max-w-lg mx-auto">
          생일, 기념일, 어린이 행사, 캐릭터 버거 등 특별한 순간을 위한 수제버거 맞춤 예약 서비스입니다.
        </p>
      </div>

      {/* Confirmation Screen after Submission */}
      {isSubmitted ? (
        <div className="bg-[#F8F2E7] rounded-3xl p-8 border-2 border-[#254D3B] text-center space-y-6 shadow-sm">
          <div className="w-16 h-16 bg-[#254D3B] text-[#D6A637] rounded-full flex items-center justify-center mx-auto shadow-md">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-[#29241F]">특별 버거 상담 접수가 완료되었습니다!</h2>
            <p className="text-xs text-[#254D3B] font-bold bg-[#254D3B]/10 py-2 px-4 rounded-xl inline-block">
              "매장에서 요청 내용을 확인한 뒤 제작 가능 여부와 최종 금액을 안내드립니다."
            </p>
          </div>
          <p className="text-xs text-stone-600 max-w-md mx-auto leading-relaxed">
            1인 수제버거 매장 특성상 재료 및 도우 사전 준비 시간이 필요하므로 담당자가 영업시간 내에 남겨주신 연락처({contact})로 신속히 연락드리겠습니다.
          </p>
          <button
            onClick={() => setIsSubmitted(false)}
            className="bg-[#254D3B] text-white text-xs font-bold px-6 py-3 rounded-xl hover:bg-[#1c3a2c] transition-colors"
          >
            추가 문의 작성하기
          </button>
        </div>
      ) : (
        /* Form Box */
        <form onSubmit={handleSubmit} className="bg-[#F8F2E7] rounded-3xl p-6 sm:p-8 border border-[#E7D2AE] shadow-sm space-y-6">
          
          {/* Important Notice Banner */}
          <div className="bg-[#D6A637]/20 border border-[#D6A637]/50 rounded-2xl p-4 text-xs text-[#29241F] flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-[#B65345] shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-[#4B3025] block mb-0.5">상담 안내 사항</span>
              <p className="text-stone-700 leading-relaxed text-[11px]">
                이 기능은 즉시 주문 확정이 아니라 <b>제작 가능 여부 확인이 필요한 상담 신청</b>입니다. 
                접수 후 매장에서 요청 내용을 검토하고 전달주신 연락 방법으로 안내드립니다.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Purpose */}
            <div>
              <label className="block text-xs font-bold text-[#29241F] mb-1.5">사용 목적</label>
              <select
                value={purpose}
                onChange={e => setPurpose(e.target.value)}
                className="w-full bg-white border border-[#E7D2AE] rounded-xl p-3 text-xs text-[#29241F]"
              >
                <option value="생일파티">🎂 어린이/어른 생일파티</option>
                <option value="기념일이벤트">❤️ 커플 100일/기념일 이벤트</option>
                <option value="단체행사">🎉 매장/기업 단체 행사</option>
                <option value="캐릭터콘셉트">⭐ 캐릭터/별/하트 모형 버거</option>
                <option value="기타">🎁 기타 수제 파티버거</option>
              </select>
            </div>

            {/* Concept Shape */}
            <div>
              <label className="block text-xs font-bold text-[#29241F] mb-1.5">희망 모양 또는 콘셉트</label>
              <input
                type="text"
                value={conceptShape}
                onChange={e => setConceptShape(e.target.value)}
                placeholder="예: 귀여운 별 모양 피크 & 하트 체다 치즈"
                className="w-full bg-white border border-[#E7D2AE] rounded-xl p-3 text-xs text-[#29241F]"
                required
              />
            </div>

            {/* Quantity */}
            <div>
              <label className="block text-xs font-bold text-[#29241F] mb-1.5">희망 수량</label>
              <input
                type="number"
                min={1}
                max={30}
                value={quantity}
                onChange={e => setQuantity(parseInt(e.target.value) || 1)}
                className="w-full bg-white border border-[#E7D2AE] rounded-xl p-3 text-xs text-[#29241F]"
              />
            </div>

            {/* Expected Budget */}
            <div>
              <label className="block text-xs font-bold text-[#29241F] mb-1.5">예상 예산</label>
              <input
                type="text"
                value={budget}
                onChange={e => setBudget(e.target.value)}
                placeholder="예: 50,000원 선"
                className="w-full bg-white border border-[#E7D2AE] rounded-xl p-3 text-xs text-[#29241F]"
              />
            </div>

            {/* Target Date */}
            <div>
              <label className="block text-xs font-bold text-[#29241F] mb-1.5">희망 수령 날짜</label>
              <input
                type="date"
                value={targetDate}
                onChange={e => setTargetDate(e.target.value)}
                className="w-full bg-white border border-[#E7D2AE] rounded-xl p-3 text-xs text-[#29241F]"
              />
            </div>

            {/* Target Time */}
            <div>
              <label className="block text-xs font-bold text-[#29241F] mb-1.5">희망 시간</label>
              <input
                type="time"
                value={targetTime}
                onChange={e => setTargetTime(e.target.value)}
                className="w-full bg-white border border-[#E7D2AE] rounded-xl p-3 text-xs text-[#29241F]"
              />
            </div>

          </div>

          {/* Detailed Request */}
          <div>
            <label className="block text-xs font-bold text-[#29241F] mb-1.5">상세 요청 설명</label>
            <textarea
              rows={4}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="원하시는 스타일, 번 각인 문구, 맛 구성 등 상세 요구사항을 자유롭게 적어주세요."
              className="w-full bg-white border border-[#E7D2AE] rounded-xl p-3 text-xs text-[#29241F]"
              required
            ></textarea>
          </div>

          {/* Reference Image Upload */}
          <div>
            <label className="block text-xs font-bold text-[#29241F] mb-1.5">참고 이미지 첨부 (선택)</label>
            <div className="flex items-center gap-4">
              <label className="cursor-pointer bg-white border border-[#E7D2AE] hover:bg-stone-50 px-4 py-2.5 rounded-xl text-xs font-bold text-[#254D3B] flex items-center gap-2">
                <Upload className="w-4 h-4" />
                <span>이미지 파일 선택</span>
                <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
              </label>
              {imagePreview && (
                <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-[#E7D2AE]">
                  <img src={imagePreview} alt="참고 예시" className="w-full h-full object-cover" />
                </div>
              )}
            </div>
          </div>

          {/* Allergies and Exclusions */}
          <div>
            <label className="block text-xs font-bold text-[#29241F] mb-1.5">알레르기 및 제외 재료</label>
            <input
              type="text"
              value={allergies}
              onChange={e => setAllergies(e.target.value)}
              placeholder="예: 견과류 알레르기 있음, 피클 제외"
              className="w-full bg-white border border-[#E7D2AE] rounded-xl p-3 text-xs text-[#29241F]"
            />
          </div>

          {/* Contact & Contact Method */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#29241F] mb-1.5">연락처</label>
              <input
                type="tel"
                value={contact}
                onChange={e => setContact(e.target.value)}
                placeholder="010-0000-0000"
                className="w-full bg-white border border-[#E7D2AE] rounded-xl p-3 text-xs text-[#29241F]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#29241F] mb-1.5">선호 회신 방법</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'phone', label: '전화 상담' },
                  { id: 'kakao', label: '카카오톡' },
                  { id: 'sms', label: '문자 메시지' }
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setContactMethod(m.id as any)}
                    className={`p-3 rounded-xl text-xs font-bold border transition-colors ${
                      contactMethod === m.id
                        ? 'bg-[#254D3B] text-white border-[#254D3B]'
                        : 'bg-white text-[#29241F] border-[#E7D2AE]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-4 border-t border-[#E7D2AE]">
            <button
              type="submit"
              className="w-full bg-[#254D3B] hover:bg-[#1c3a2c] text-[#F8F2E7] font-bold text-sm py-4 rounded-2xl flex items-center justify-center gap-2 transition-transform active:scale-95 shadow-md"
            >
              <HeartHandshake className="w-5 h-5 text-[#D6A637]" />
              <span>특별 모양 버거 상담 신청하기</span>
            </button>
          </div>

        </form>
      )}

    </div>
  );
};
