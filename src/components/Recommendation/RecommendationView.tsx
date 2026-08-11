import React from 'react';
import { Sparkles, Check, AlertCircle, Clock, ShoppingBag, SlidersHorizontal, RefreshCw, ShieldAlert, ChevronRight } from 'lucide-react';
import { AIRecommendationResult, MenuItem, UserPreferences } from '../../types';

interface RecommendationViewProps {
  recommendations: AIRecommendationResult[];
  isAIGenerated: boolean;
  message?: string;
  allMenus: MenuItem[];
  userPrefs: UserPreferences;
  onSelectBurger: (menu: MenuItem, suggestedOption?: string) => void;
  onCustomizeBurger: (menu: MenuItem) => void;
  onReSurvey: () => void;
  isLoading: boolean;
}

export const RecommendationView: React.FC<RecommendationViewProps> = ({
  recommendations,
  isAIGenerated,
  message,
  allMenus,
  userPrefs,
  onSelectBurger,
  onCustomizeBurger,
  onReSurvey,
  isLoading
}) => {
  if (isLoading) {
    return (
      <div className="max-w-xl mx-auto py-20 text-center space-y-6">
        <div className="w-16 h-16 border-4 border-[#254D3B] border-t-[#D6A637] rounded-full animate-spin mx-auto"></div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-[#29241F]">AI가 {userPrefs.nickname || '손님'}님의 취향을 분석하고 있습니다...</h2>
          <p className="text-xs text-stone-500">
            매운맛({userPrefs.spice}/5), 고소함({userPrefs.sauceRichness}/5), 알레르기 수치를 반영하여 무지개 수제버거 메뉴와 대조 중입니다.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      
      {/* Header Banner */}
      <div className="bg-[#254D3B] text-[#F8F2E7] rounded-3xl p-6 sm:p-8 shadow-md border border-[#4B3025]/20 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 bg-[#D6A637] text-[#29241F] text-xs font-bold px-3 py-1 rounded-full mb-2">
              <Sparkles className="w-3.5 h-3.5 text-[#B65345]" />
              <span>{isAIGenerated ? 'Gemini 3.6 AI 맞춤 분석 완료' : '취향 규칙 매칭 추천'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white">
              {userPrefs.nickname || '고객'}님을 위한 추천 버거 TOP 3
            </h1>
            <p className="text-xs sm:text-sm text-[#E7D2AE] mt-1">
              {message || '설문하신 입맛과 안전 요건에 가장 완벽하게 부합하는 메뉴들입니다.'}
            </p>
          </div>

          <button
            onClick={onReSurvey}
            className="bg-[#E7D2AE] hover:bg-[#d8c099] text-[#29241F] text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-1.5 shrink-0 transition-colors shadow-xs"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>설문 다시 하기</span>
          </button>
        </div>
      </div>

      {/* Safety & Allergy Disclaimer */}
      <div className="bg-[#B65345]/10 border border-[#B65345]/30 rounded-2xl p-4 text-xs text-[#29241F] flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-[#B65345] shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-[#B65345] block mb-0.5">알레르기 안전 사전 확인</span>
          <p className="text-stone-700 leading-relaxed text-[11px]">
            AI 추천 시스템은 제출해주신 알레르기 항목({userPrefs.allergies.length > 0 ? userPrefs.allergies.join(', ') : '없음'})을 최우선으로 제외하였습니다. 
            매장 조리 환경 상 교차 접촉 가능성이 있으므로 심각한 알레르기가 있는 경우 주문 시 메모를 남겨주세요.
          </p>
        </div>
      </div>

      {/* Recommended Burger Cards List */}
      <div className="space-y-6">
        {recommendations.map((rec, index) => {
          const menu = allMenus.find(m => m.id === rec.menuId);
          if (!menu) return null;

          return (
            <div
              key={menu.id}
              className={`bg-[#F8F2E7] rounded-3xl border-2 p-6 transition-all shadow-sm ${
                index === 0 ? 'border-[#D6A637] ring-2 ring-[#D6A637]/20' : 'border-[#E7D2AE]'
              }`}
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                
                {/* Image & Match Rank */}
                <div className="md:col-span-4 relative rounded-2xl overflow-hidden h-56 md:h-full min-h-[220px] bg-stone-200">
                  <img
                    src={menu.image}
                    alt={menu.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3 bg-[#254D3B] text-[#F8F2E7] text-xs font-black px-3 py-1 rounded-full shadow-md flex items-center gap-1">
                    <span>TOP {index + 1}</span>
                  </div>
                  <div className="absolute top-3 right-3 bg-[#D6A637] text-[#29241F] text-xs font-extrabold px-3 py-1 rounded-full shadow-md">
                    취향 일치율 {rec.matchScore}%
                  </div>
                </div>

                {/* Details */}
                <div className="md:col-span-8 space-y-4">
                  <div>
                    <div className="flex items-center justify-between">
                      <h2 className="text-xl font-bold text-[#29241F]">{menu.name}</h2>
                      <span className="text-base font-extrabold text-[#254D3B]">{menu.price.toLocaleString()}원</span>
                    </div>
                    <p className="text-xs text-stone-600 mt-1 leading-relaxed">{menu.description}</p>
                  </div>

                  {/* Recommendation Reasons */}
                  <div className="bg-white p-3.5 rounded-2xl border border-[#E7D2AE] space-y-1.5">
                    <span className="text-[11px] font-bold text-[#254D3B] flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-[#D6A637]" /> 추천 이유:
                    </span>
                    <ul className="space-y-1 text-xs text-[#29241F]/90 font-medium">
                      {rec.reasons.map((r, rIdx) => (
                        <li key={rIdx} className="flex items-start gap-1.5">
                          <Check className="w-3.5 h-3.5 text-[#254D3B] shrink-0 mt-0.5" />
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Taste Summary & Options */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div className="bg-[#E7D2AE]/30 p-2.5 rounded-xl border border-[#E7D2AE]/60">
                      <span className="font-bold text-[#4B3025] block text-[10px] mb-0.5">예상 조리시간 & 포만감</span>
                      <span className="text-stone-700 font-medium">
                        조리 {menu.preparationTime}분 • {menu.portion === 'generous' ? '푸짐한 양' : menu.portion === 'light' ? '가벼운 양' : '보통 양'}
                      </span>
                    </div>

                    {rec.suggestedOptions && rec.suggestedOptions.length > 0 && (
                      <div className="bg-[#D6A637]/10 p-2.5 rounded-xl border border-[#D6A637]/30">
                        <span className="font-bold text-[#4B3025] block text-[10px] mb-0.5">추천 커스텀 조합</span>
                        <span className="text-stone-700 font-medium">{rec.suggestedOptions.join(', ')}</span>
                      </div>
                    )}
                  </div>

                  {/* Caution */}
                  {rec.caution && (
                    <p className="text-[10px] text-[#B65345] bg-[#B65345]/5 p-2 rounded-lg border border-[#B65345]/20 font-medium">
                      ⚠️ {rec.caution}
                    </p>
                  )}

                  {/* Action Buttons */}
                  <div className="flex flex-wrap sm:flex-nowrap gap-2 pt-2">
                    <button
                      onClick={() => onSelectBurger(menu, rec.suggestedOptions?.[0])}
                      className="flex-1 bg-[#254D3B] hover:bg-[#1c3a2c] text-[#F8F2E7] font-bold text-xs py-3 px-4 rounded-xl flex items-center justify-center gap-1.5 transition-transform active:scale-95 shadow-xs"
                    >
                      <ShoppingBag className="w-4 h-4 text-[#D6A637]" />
                      <span>이 메뉴로 바로 주문하기</span>
                    </button>

                    <button
                      onClick={() => onCustomizeBurger(menu)}
                      className="bg-[#E7D2AE] hover:bg-[#d8c099] text-[#29241F] font-bold text-xs py-3 px-4 rounded-xl flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <SlidersHorizontal className="w-4 h-4 text-[#254D3B]" />
                      <span>내 취향에 맞게 재료 수정</span>
                    </button>
                  </div>

                </div>

              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};
