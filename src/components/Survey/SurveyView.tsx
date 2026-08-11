import React, { useState } from 'react';
import { Sparkles, ArrowRight, ArrowLeft, Check, AlertCircle, ShieldCheck } from 'lucide-react';
import { UserPreferences } from '../../types';

interface SurveyViewProps {
  initialPrefs: UserPreferences;
  onComplete: (prefs: UserPreferences) => void;
}

export const SurveyView: React.FC<SurveyViewProps> = ({
  initialPrefs,
  onComplete
}) => {
  const [step, setStep] = useState<number>(1);
  const [prefs, setPrefs] = useState<UserPreferences>(initialPrefs);

  const handleNext = () => {
    if (step < 5) {
      setStep(s => s + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      // Validate consents
      if (!prefs.consentPrivacy || !prefs.consentAI) {
        alert('AI 추천 진행을 위해 개인정보 활용 및 AI 추천 활용 동의가 필요합니다.');
        return;
      }
      onComplete(prefs);
    }
  };

  const handlePrev = () => {
    if (step > 1) {
      setStep(s => s - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const toggleArrayItem = (field: keyof UserPreferences, value: string) => {
    const currentList = (prefs[field] as string[]) || [];
    const exists = currentList.includes(value);
    const updated = exists
      ? currentList.filter(item => item !== value)
      : [...currentList, value];
    setPrefs({ ...prefs, [field]: updated });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-12">
      
      {/* Top Header Card */}
      <div className="bg-[#254D3B] text-[#F8F2E7] rounded-3xl p-6 sm:p-8 shadow-md border border-[#4B3025]/20 text-center relative overflow-hidden">
        <div className="inline-flex items-center gap-1.5 bg-[#D6A637] text-[#29241F] text-xs font-bold px-3 py-1 rounded-full mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          <span>AI 취향 맞춤 진단</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-white mb-2">나만의 버거 취향 등록</h1>
        <p className="text-xs sm:text-sm text-[#E7D2AE] max-w-md mx-auto leading-relaxed">
          고객님의 입맛, 식감, 알레르기 정보를 다각도로 분석하여 무지개의 수제버거 중 가장 완벽한 3가지를 추천해 드립니다.
        </p>

        {/* Progress Bar */}
        <div className="mt-6 space-y-2">
          <div className="flex justify-between text-xs font-bold text-[#E7D2AE]">
            <span>{step}단계 / 총 5단계</span>
            <span>{step * 20}% 완료</span>
          </div>
          <div className="w-full h-2.5 bg-[#1c3a2c] rounded-full overflow-hidden p-0.5 border border-[#789178]/30">
            <div
              className="h-full bg-[#D6A637] rounded-full transition-all duration-300"
              style={{ width: `${step * 20}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Main Survey Wizard Box */}
      <div className="bg-[#F8F2E7] rounded-3xl p-6 sm:p-8 border border-[#E7D2AE] shadow-sm space-y-6">
        
        {/* STEP 1: Basic Info */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="border-b border-[#E7D2AE] pb-3">
              <h2 className="text-lg font-bold text-[#29241F]">1단계: 기본 정보 입력</h2>
              <p className="text-xs text-[#4B3025]/70">추천 시 다정하게 불러드릴 닉네임과 선호 이용 방식을 선택해 주세요.</p>
            </div>

            {/* Nickname */}
            <div>
              <label className="block text-xs font-bold text-[#29241F] mb-1.5">닉네임</label>
              <input
                type="text"
                value={prefs.nickname}
                onChange={e => setPrefs({ ...prefs, nickname: e.target.value })}
                placeholder="예: 온천천버거매니아"
                className="w-full bg-white border border-[#E7D2AE] rounded-xl p-3 text-sm text-[#29241F] focus:outline-none focus:border-[#254D3B]"
              />
            </div>

            {/* Age Group */}
            <div>
              <label className="block text-xs font-bold text-[#29241F] mb-1.5">연령대</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {['20대 이하', '30대', '40대', '50대 이상'].map((age) => (
                  <button
                    key={age}
                    type="button"
                    onClick={() => setPrefs({ ...prefs, ageGroup: age })}
                    className={`p-2.5 rounded-xl text-xs font-medium border transition-colors ${
                      prefs.ageGroup === age
                        ? 'bg-[#254D3B] text-white border-[#254D3B]'
                        : 'bg-white text-[#29241F] border-[#E7D2AE] hover:bg-[#E7D2AE]/30'
                    }`}
                  >
                    {age}
                  </button>
                ))}
              </div>
            </div>

            {/* Frequent Area */}
            <div>
              <label className="block text-xs font-bold text-[#29241F] mb-1.5">주요 방문 지역</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {['동래구 안락동', '동래구 명장·온천', '연제구 연산동', '해운대구', '기타 부산 지역'].map((area) => (
                  <button
                    key={area}
                    type="button"
                    onClick={() => setPrefs({ ...prefs, frequentArea: area })}
                    className={`p-2.5 rounded-xl text-xs font-medium border transition-colors ${
                      prefs.frequentArea === area
                        ? 'bg-[#254D3B] text-white border-[#254D3B]'
                        : 'bg-white text-[#29241F] border-[#E7D2AE] hover:bg-[#E7D2AE]/30'
                    }`}
                  >
                    {area}
                  </button>
                ))}
              </div>
            </div>

            {/* Preferred Fulfillment */}
            <div>
              <label className="block text-xs font-bold text-[#29241F] mb-1.5">선호 이용 방식</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'dine-in', label: '방문 식사' },
                  { id: 'pickup', label: '포장 수령' },
                  { id: 'delivery', label: '지역 배달' }
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setPrefs({ ...prefs, preferredFulfillment: item.id as any })}
                    className={`p-3 rounded-xl text-xs font-bold border transition-colors ${
                      prefs.preferredFulfillment === item.id
                        ? 'bg-[#D6A637] text-[#29241F] border-[#D6A637]'
                        : 'bg-white text-[#29241F] border-[#E7D2AE] hover:bg-[#E7D2AE]/30'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* STEP 2: Flavor Profile */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="border-b border-[#E7D2AE] pb-3">
              <h2 className="text-lg font-bold text-[#29241F]">2단계: 맛 취향 설정</h2>
              <p className="text-xs text-[#4B3025]/70">1(약함)부터 5(강함)까지 입맛 선호도를 슬라이더로 선택해 주세요.</p>
            </div>

            {[
              { key: 'spice', label: '매운맛 선호도', desc: '1: 순한맛 ~ 5: 매콤 알싸함 (와사비·할라피뇨)' },
              { key: 'sweetness', label: '단맛 선호도', desc: '1: 단맛 최소 ~ 5: 달콤한 간장/BBQ 글레이즈' },
              { key: 'saltiness', label: '짠맛/간 선호도', desc: '1: 삼삼함 ~ 5: 짭조름한 치즈와 스파이시 시즈닝' },
              { key: 'savory', label: '고소한 맛 선호도', desc: '1: 담백함 ~ 5: 풍성한 소고기 육즙과 아보카도' },
              { key: 'sauceRichness', label: '소스 풍부함 선호도', desc: '1: 적은 소스 ~ 5: 소스 듬뿍 촉촉함' }
            ].map((flavor) => {
              const val = prefs[flavor.key as keyof UserPreferences] as number;
              return (
                <div key={flavor.key} className="bg-white p-4 rounded-2xl border border-[#E7D2AE] space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-sm text-[#29241F]">{flavor.label}</span>
                    <span className="bg-[#254D3B] text-white text-xs font-bold px-2.5 py-0.5 rounded-full">
                      {val} 단계
                    </span>
                  </div>
                  <p className="text-[11px] text-stone-500">{flavor.desc}</p>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    value={val}
                    onChange={e => setPrefs({ ...prefs, [flavor.key]: parseInt(e.target.value) })}
                    className="w-full accent-[#254D3B] cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-stone-400 font-medium">
                    <span>1 (약함)</span>
                    <span>3 (보통)</span>
                    <span>5 (강함)</span>
                  </div>
                </div>
              );
            })}

          </div>
        )}

        {/* STEP 3: Texture & Portion */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="border-b border-[#E7D2AE] pb-3">
              <h2 className="text-lg font-bold text-[#29241F]">3단계: 식감과 양 선택</h2>
              <p className="text-xs text-[#4B3025]/70">버거를 깨물었을 때 가장 선호하시는 식감과 패티 용량을 선택해 주세요.</p>
            </div>

            {/* Texture */}
            <div>
              <label className="block text-xs font-bold text-[#29241F] mb-1.5">선호하는 식감 (중복 선택 가능)</label>
              <div className="grid grid-cols-2 gap-2">
                {['바삭함', '부드러움', '육즙', '쫄깃함'].map((tex) => {
                  const selected = prefs.textures.includes(tex);
                  return (
                    <button
                      key={tex}
                      type="button"
                      onClick={() => toggleArrayItem('textures', tex)}
                      className={`p-3 rounded-xl text-xs font-bold border flex items-center justify-between transition-colors ${
                        selected
                          ? 'bg-[#254D3B] text-white border-[#254D3B]'
                          : 'bg-white text-[#29241F] border-[#E7D2AE] hover:bg-[#E7D2AE]/30'
                      }`}
                    >
                      <span>{tex}</span>
                      {selected && <Check className="w-4 h-4 text-[#D6A637]" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Portion */}
            <div>
              <label className="block text-xs font-bold text-[#29241F] mb-1.5">선호하는 포만감 / 양</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'light', label: '가벼운 양', sub: '산뜻하고 적당한 한 끼' },
                  { id: 'normal', label: '보통 양', sub: '든든하게 딱 알맞은 기본' },
                  { id: 'generous', label: '푸짐한 양', sub: '육즙 폭발 대용량' }
                ].map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPrefs({ ...prefs, portion: p.id as any })}
                    className={`p-3 rounded-xl text-left border transition-colors ${
                      prefs.portion === p.id
                        ? 'bg-[#254D3B] text-white border-[#254D3B]'
                        : 'bg-white text-[#29241F] border-[#E7D2AE] hover:bg-[#E7D2AE]/30'
                    }`}
                  >
                    <span className="font-bold text-xs block">{p.label}</span>
                    <span className="text-[10px] opacity-80 block mt-0.5">{p.sub}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Patty Preference */}
            <div>
              <label className="block text-xs font-bold text-[#29241F] mb-1.5">패티 개수 선호</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'single', label: '싱글 패티 (기본)' },
                  { id: 'double', label: '더블 패티 (고기 풍성)' }
                ].map((pat) => (
                  <button
                    key={pat.id}
                    type="button"
                    onClick={() => setPrefs({ ...prefs, pattyPreference: pat.id as any })}
                    className={`p-3 rounded-xl text-xs font-bold border transition-colors ${
                      prefs.pattyPreference === pat.id
                        ? 'bg-[#D6A637] text-[#29241F] border-[#D6A637]'
                        : 'bg-white text-[#29241F] border-[#E7D2AE] hover:bg-[#E7D2AE]/30'
                    }`}
                  >
                    {pat.label}
                  </button>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* STEP 4: Ingredients */}
        {step === 4 && (
          <div className="space-y-6">
            <div className="border-b border-[#E7D2AE] pb-3">
              <h2 className="text-lg font-bold text-[#29241F]">4단계: 좋아하는 재료 & 제외 재료</h2>
              <p className="text-xs text-[#4B3025]/70">좋아하시는 토핑과 제외하고 싶은 식재료를 알려주세요.</p>
            </div>

            {/* Protein Preference */}
            <div>
              <label className="block text-xs font-bold text-[#29241F] mb-1.5">선호 메인 패티 종류 (중복 가능)</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {['소고기', '새우', '오징어', '떡갈비'].map((prot) => {
                  const selected = prefs.preferredProteins.includes(prot);
                  return (
                    <button
                      key={prot}
                      type="button"
                      onClick={() => toggleArrayItem('preferredProteins', prot)}
                      className={`p-2.5 rounded-xl text-xs font-bold border transition-colors ${
                        selected
                          ? 'bg-[#254D3B] text-white border-[#254D3B]'
                          : 'bg-white text-[#29241F] border-[#E7D2AE] hover:bg-[#E7D2AE]/30'
                      }`}
                    >
                      {prot}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Favorite Toppings */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setPrefs({ ...prefs, likesCheese: !prefs.likesCheese })}
                className={`p-3 rounded-xl text-xs font-bold border transition-colors ${
                  prefs.likesCheese ? 'bg-[#D6A637] text-[#29241F] border-[#D6A637]' : 'bg-white border-[#E7D2AE]'
                }`}
              >
                🧀 치즈 선호 {prefs.likesCheese && '✓'}
              </button>
              <button
                type="button"
                onClick={() => setPrefs({ ...prefs, likesBacon: !prefs.likesBacon })}
                className={`p-3 rounded-xl text-xs font-bold border transition-colors ${
                  prefs.likesBacon ? 'bg-[#D6A637] text-[#29241F] border-[#D6A637]' : 'bg-white border-[#E7D2AE]'
                }`}
              >
                🥓 베이컨 선호 {prefs.likesBacon && '✓'}
              </button>
              <button
                type="button"
                onClick={() => setPrefs({ ...prefs, likesAvocado: !prefs.likesAvocado })}
                className={`p-3 rounded-xl text-xs font-bold border transition-colors ${
                  prefs.likesAvocado ? 'bg-[#D6A637] text-[#29241F] border-[#D6A637]' : 'bg-white border-[#E7D2AE]'
                }`}
              >
                🥑 아보카도 선호 {prefs.likesAvocado && '✓'}
              </button>
            </div>

            {/* Excluded Ingredients */}
            <div>
              <label className="block text-xs font-bold text-[#29241F] mb-1.5">제외하고 싶은 재료 (선택)</label>
              <div className="flex flex-wrap gap-2">
                {['피클', '생양파', '할라피뇨', '토마토', '와사비', '계란'].map((ex) => {
                  const selected = prefs.excludedIngredients.includes(ex);
                  return (
                    <button
                      key={ex}
                      type="button"
                      onClick={() => toggleArrayItem('excludedIngredients', ex)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                        selected
                          ? 'bg-[#B65345] text-white border-[#B65345]'
                          : 'bg-white text-stone-600 border-[#E7D2AE]'
                      }`}
                    >
                      {selected ? `✕ ${ex} 제외` : `+ ${ex}`}
                    </button>
                  );
                })}
              </div>
            </div>

          </div>
        )}

        {/* STEP 5: Allergies, Budget & Consents */}
        {step === 5 && (
          <div className="space-y-6">
            <div className="border-b border-[#E7D2AE] pb-3">
              <h2 className="text-lg font-bold text-[#29241F]">5단계: 안전·예산 및 약관 동의</h2>
              <p className="text-xs text-[#4B3025]/70">안전한 AI 추천을 위해 알레르기 정보를 확인해 주세요.</p>
            </div>

            {/* Allergies */}
            <div className="bg-[#B65345]/10 p-4 rounded-2xl border border-[#B65345]/30 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#B65345]">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>알레르기 보유 항목 (해당 재료는 추천에서 최우선 제외)</span>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                {['새우/게', '오징어', '우유/치즈', '대두/콩', '밀/글루텐', '난류(계란)', '소고기', '돼지고기'].map((alg) => {
                  const selected = prefs.allergies.includes(alg);
                  return (
                    <button
                      key={alg}
                      type="button"
                      onClick={() => toggleArrayItem('allergies', alg)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                        selected
                          ? 'bg-[#B65345] text-white border-[#B65345]'
                          : 'bg-white text-[#29241F] border-[#E7D2AE]'
                      }`}
                    >
                      {selected && '⚠️ '} {alg}
                    </button>
                  );
                })}
              </div>
              <p className="text-[10px] text-stone-500 pt-1">
                * 매장 조리 환경 상 교차 접촉 가능성이 있으므로 심각한 알레르기가 있는 경우 주문 전 매장에 확인 부탁드립니다.
              </p>
            </div>

            {/* Budget Range */}
            <div>
              <label className="block text-xs font-bold text-[#29241F] mb-1.5">
                1인 예상 예산 범위: <span className="text-[#254D3B]">{prefs.budget.toLocaleString()}원</span>
              </label>
              <input
                type="range"
                min={9000}
                max={25000}
                step={1000}
                value={prefs.budget}
                onChange={e => setPrefs({ ...prefs, budget: parseInt(e.target.value) })}
                className="w-full accent-[#254D3B] cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-stone-500">
                <span>9,000원 (버거 단품)</span>
                <span>15,000원 (버거+세트)</span>
                <span>25,000원 (더블+풀세트)</span>
              </div>
            </div>

            {/* Consents */}
            <div className="bg-white p-4 rounded-2xl border border-[#E7D2AE] space-y-3 text-xs">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={prefs.consentPrivacy}
                  onChange={e => setPrefs({ ...prefs, consentPrivacy: e.target.checked })}
                  className="mt-0.5 accent-[#254D3B]"
                />
                <div>
                  <span className="font-bold text-[#29241F]">[필수] 개인정보 수집 및 이용 동의</span>
                  <p className="text-[11px] text-stone-500">
                    닉네임, 취향 설문값 및 알레르기 정보는 맞춤 메뉴 추천과 주문 처리를 위해서만 수집·보유됩니다.
                  </p>
                </div>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer border-t border-stone-100 pt-2">
                <input
                  type="checkbox"
                  checked={prefs.consentAI}
                  onChange={e => setPrefs({ ...prefs, consentAI: e.target.checked })}
                  className="mt-0.5 accent-[#254D3B]"
                />
                <div>
                  <span className="font-bold text-[#29241F]">[필수] 익명화된 AI 메뉴 추천 활용 동의</span>
                  <p className="text-[11px] text-stone-500">
                    이름 및 연락처를 포함하지 않는 익명화된 취향 수치값만 Gemini AI 엔진 분석에 전달됩니다.
                  </p>
                </div>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer border-t border-stone-100 pt-2">
                <input
                  type="checkbox"
                  checked={prefs.consentMarketing}
                  onChange={e => setPrefs({ ...prefs, consentMarketing: e.target.checked })}
                  className="mt-0.5 accent-[#254D3B]"
                />
                <div>
                  <span className="font-medium text-[#29241F]">[선택] 신메뉴 및 온천천 매장 이벤트 알림 동의</span>
                </div>
              </label>
            </div>

          </div>
        )}

        {/* Bottom Navigation Buttons */}
        <div className="flex justify-between items-center pt-4 border-t border-[#E7D2AE]">
          {step > 1 ? (
            <button
              onClick={handlePrev}
              className="bg-stone-200 hover:bg-stone-300 text-[#29241F] px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>이전 단계</span>
            </button>
          ) : (
            <div></div>
          )}

          <button
            onClick={handleNext}
            className="bg-[#254D3B] hover:bg-[#1c3a2c] text-[#F8F2E7] px-6 py-3 rounded-xl text-xs font-bold flex items-center gap-2 transition-transform active:scale-95 shadow-xs"
          >
            <span>{step === 5 ? 'AI 맞춤 분석 실행' : '다음 단계로'}</span>
            <ArrowRight className="w-4 h-4 text-[#D6A637]" />
          </button>
        </div>

      </div>

    </div>
  );
};
