import React, { useState } from 'react';
import { SlidersHorizontal, Check, AlertTriangle, Plus, Minus, ShoppingBag, Sparkles, RefreshCw, Flame } from 'lucide-react';
import { MenuItem, CustomOption, CustomBurger } from '../../types';
import { CUSTOM_OPTIONS } from '../../data/initialData';

interface CustomBuilderViewProps {
  baseMenus: MenuItem[];
  preselectedMenu?: MenuItem | null;
  onSaveAndAddToCart: (customBurger: CustomBurger) => void;
}

export const CustomBuilderView: React.FC<CustomBuilderViewProps> = ({
  baseMenus,
  preselectedMenu,
  onSaveAndAddToCart
}) => {
  const burgerMenus = baseMenus.filter(m => m.category === 'burger');
  const [selectedBase, setSelectedBase] = useState<MenuItem>(preselectedMenu || burgerMenus[0]);

  // Options selections
  const [selectedPatty, setSelectedPatty] = useState<string>('opt_p1');
  const [selectedCheeses, setSelectedCheeses] = useState<string[]>(['opt_c1']);
  const [selectedVeggies, setSelectedVeggies] = useState<string[]>(['opt_v1', 'opt_v2', 'opt_v3']);
  const [selectedSauces, setSelectedSauces] = useState<string[]>(['opt_s1']);
  const [selectedToppings, setSelectedToppings] = useState<string[]>([]);
  const [selectedSide, setSelectedSide] = useState<string>('s3'); // default french fries
  const [selectedDrink, setSelectedDrink] = useState<string>('d4'); // default coca-cola

  const patties = CUSTOM_OPTIONS.filter(o => o.category === 'patty');
  const cheeses = CUSTOM_OPTIONS.filter(o => o.category === 'cheese');
  const veggies = CUSTOM_OPTIONS.filter(o => o.category === 'vegetable');
  const sauces = CUSTOM_OPTIONS.filter(o => o.category === 'sauce');
  const toppings = CUSTOM_OPTIONS.filter(o => o.category === 'topping');

  const sideMenus = baseMenus.filter(m => m.category === 'side');
  const drinkMenus = baseMenus.filter(m => m.category === 'drink');

  const toggleMultiSelect = (list: string[], setList: (v: string[]) => void, id: string) => {
    if (list.includes(id)) {
      setList(list.filter(item => item !== id));
    } else {
      setList([...list, id]);
    }
  };

  // Calculate Total Price, Calories, Prep Time, Allergens
  const currentPattyOpt = CUSTOM_OPTIONS.find(o => o.id === selectedPatty);
  const currentCheeseOpts = CUSTOM_OPTIONS.filter(o => selectedCheeses.includes(o.id));
  const currentVeggieOpts = CUSTOM_OPTIONS.filter(o => selectedVeggies.includes(o.id));
  const currentSauceOpts = CUSTOM_OPTIONS.filter(o => selectedSauces.includes(o.id));
  const currentToppingOpts = CUSTOM_OPTIONS.filter(o => selectedToppings.includes(o.id));
  const currentSideMenu = sideMenus.find(m => m.id === selectedSide);
  const currentDrinkMenu = drinkMenus.find(m => m.id === selectedDrink);

  const basePrice = selectedBase ? selectedBase.price : 9000;
  const pattyExtraPrice = currentPattyOpt ? currentPattyOpt.price - 3500 : 0;
  const cheesePrice = currentCheeseOpts.reduce((a, b) => a + b.price, 0);
  const veggiePrice = currentVeggieOpts.reduce((a, b) => a + b.price, 0);
  const toppingPrice = currentToppingOpts.reduce((a, b) => a + b.price, 0);
  const sidePrice = currentSideMenu ? currentSideMenu.price : 0;
  const drinkPrice = currentDrinkMenu ? currentDrinkMenu.price : 0;

  const totalPrice = Math.max(9000, basePrice + pattyExtraPrice + cheesePrice + veggiePrice + toppingPrice + sidePrice + drinkPrice);

  const estimatedCalories = 450 + 
    (currentPattyOpt?.calories || 200) + 
    currentCheeseOpts.reduce((a, b) => a + b.calories, 0) + 
    currentToppingOpts.reduce((a, b) => a + b.calories, 0);

  const prepTime = Math.max(12, selectedBase.preparationTime + (selectedToppings.length > 0 ? 2 : 0));

  // Collect All Allergens
  const allCollectedAllergens = Array.from(new Set([
    ...selectedBase.allergens,
    ...(currentPattyOpt?.allergens || []),
    ...currentCheeseOpts.flatMap(c => c.allergens),
    ...currentToppingOpts.flatMap(t => t.allergens)
  ]));

  // Harmony Evaluation Check
  const checkHarmony = () => {
    let score = 100;
    const warnings: string[] = [];

    if (currentPattyOpt?.name.includes('새우') && currentCheeseOpts.some(c => c.name.includes('폭포'))) {
      score -= 20;
      warnings.push('새우 패티와 헤비한 치즈폭포는 새우 고유의 깔끔한 식감을 덮을 수 있어요.');
    }

    if (selectedSauces.length >= 3) {
      score -= 15;
      warnings.push('소스를 3가지 이상 섞으면 특제 버거 본연의 고소한 풍미가 옅어질 수 있어요.');
    }

    if (selectedVeggies.length === 0) {
      score -= 10;
      warnings.push('채소를 모두 제외하시면 리치할 수 있습니다. 양상추나 구운 양파 추가를 추천합니다.');
    }

    return { score, warnings };
  };

  const harmony = checkHarmony();

  const handleFinishCustom = () => {
    const customBurger: CustomBurger = {
      id: `custom_${Date.now()}`,
      name: `나만의 ${selectedBase.name} 커스텀`,
      baseMenuId: selectedBase.id,
      baseMenuName: selectedBase.name,
      patty: currentPattyOpt?.name || '기본 패티',
      cheese: currentCheeseOpts.map(c => c.name),
      vegetables: currentVeggieOpts.map(v => v.name),
      sauces: currentSauceOpts.map(s => s.name),
      toppings: currentToppingOpts.map(t => t.name),
      side: currentSideMenu?.name,
      drink: currentDrinkMenu?.name,
      totalPrice,
      estimatedCalories,
      prepTime,
      allergens: allCollectedAllergens,
      createdAt: new Date().toISOString()
    };

    onSaveAndAddToCart(customBurger);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-16">
      
      {/* Title Banner */}
      <div className="bg-[#254D3B] text-[#F8F2E7] rounded-3xl p-6 sm:p-8 shadow-md border border-[#4B3025]/20 text-center">
        <div className="inline-flex items-center gap-1.5 bg-[#D6A637] text-[#29241F] text-xs font-bold px-3 py-1 rounded-full mb-2">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>단계별 수제버거 빌더</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-white">나만의 커스텀 버거 만들기</h1>
        <p className="text-xs sm:text-sm text-[#E7D2AE] mt-1 max-w-lg mx-auto">
          패티, 치즈, 채소, 소스, 사이드까지 내 입맛대로 하나하나 조합해보세요!
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Options Selector Steps */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* STEP 1: Base Menu */}
          <div className="bg-[#F8F2E7] p-5 rounded-3xl border border-[#E7D2AE] space-y-3">
            <h3 className="font-bold text-sm text-[#29241F] flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-[#254D3B] text-white text-xs flex items-center justify-center font-bold">1</span>
              <span>기본 버거 도우/베이스 선택</span>
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {burgerMenus.map(burger => (
                <button
                  key={burger.id}
                  onClick={() => setSelectedBase(burger)}
                  className={`p-2.5 rounded-2xl text-left border transition-all text-xs ${
                    selectedBase.id === burger.id
                      ? 'bg-[#254D3B] text-white border-[#254D3B] shadow-xs'
                      : 'bg-white text-[#29241F] border-[#E7D2AE] hover:bg-[#E7D2AE]/30'
                  }`}
                >
                  <span className="font-bold block truncate">{burger.name}</span>
                  <span className="text-[10px] opacity-80 block mt-0.5">{burger.price.toLocaleString()}원</span>
                </button>
              ))}
            </div>
          </div>

          {/* STEP 2: Patty */}
          <div className="bg-[#F8F2E7] p-5 rounded-3xl border border-[#E7D2AE] space-y-3">
            <h3 className="font-bold text-sm text-[#29241F] flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-[#254D3B] text-white text-xs flex items-center justify-center font-bold">2</span>
              <span>메인 패티 선택</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {patties.map(pat => (
                <button
                  key={pat.id}
                  onClick={() => setSelectedPatty(pat.id)}
                  className={`p-3 rounded-2xl border flex items-center justify-between text-xs transition-colors ${
                    selectedPatty === pat.id
                      ? 'bg-[#254D3B] text-white border-[#254D3B]'
                      : 'bg-white text-[#29241F] border-[#E7D2AE]'
                  }`}
                >
                  <div>
                    <span className="font-bold block">{pat.name}</span>
                    <span className="text-[10px] opacity-80">{pat.calories} kcal</span>
                  </div>
                  {selectedPatty === pat.id && <Check className="w-4 h-4 text-[#D6A637]" />}
                </button>
              ))}
            </div>
          </div>

          {/* STEP 3: Cheese */}
          <div className="bg-[#F8F2E7] p-5 rounded-3xl border border-[#E7D2AE] space-y-3">
            <h3 className="font-bold text-sm text-[#29241F] flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-[#254D3B] text-white text-xs flex items-center justify-center font-bold">3</span>
              <span>치즈 선택 (복수 가능)</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {cheeses.map(ch => {
                const isSel = selectedCheeses.includes(ch.id);
                return (
                  <button
                    key={ch.id}
                    onClick={() => toggleMultiSelect(selectedCheeses, setSelectedCheeses, ch.id)}
                    className={`p-2.5 rounded-2xl border text-xs text-left transition-colors ${
                      isSel ? 'bg-[#D6A637] text-[#29241F] font-bold border-[#D6A637]' : 'bg-white border-[#E7D2AE]'
                    }`}
                  >
                    <span className="block truncate">{ch.name}</span>
                    <span className="text-[10px] opacity-80 block mt-0.5">+{ch.price.toLocaleString()}원</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* STEP 4: Vegetables */}
          <div className="bg-[#F8F2E7] p-5 rounded-3xl border border-[#E7D2AE] space-y-3">
            <h3 className="font-bold text-sm text-[#29241F] flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-[#254D3B] text-white text-xs flex items-center justify-center font-bold">4</span>
              <span>신선 채소 토핑</span>
            </h3>
            <div className="flex flex-wrap gap-2">
              {veggies.map(veg => {
                const isSel = selectedVeggies.includes(veg.id);
                return (
                  <button
                    key={veg.id}
                    onClick={() => toggleMultiSelect(selectedVeggies, setSelectedVeggies, veg.id)}
                    className={`px-3 py-2 rounded-xl border text-xs font-medium transition-colors ${
                      isSel
                        ? 'bg-[#254D3B] text-white border-[#254D3B]'
                        : 'bg-white text-stone-600 border-[#E7D2AE]'
                    }`}
                  >
                    {isSel ? '✓ ' : '+ '} {veg.name} ({veg.price === 0 ? '기본' : `+${veg.price}원`})
                  </button>
                );
              })}
            </div>
          </div>

          {/* STEP 5: Sauces */}
          <div className="bg-[#F8F2E7] p-5 rounded-3xl border border-[#E7D2AE] space-y-3">
            <h3 className="font-bold text-sm text-[#29241F] flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-[#254D3B] text-white text-xs flex items-center justify-center font-bold">5</span>
              <span>수제 소스 선택</span>
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {sauces.map(s => {
                const isSel = selectedSauces.includes(s.id);
                return (
                  <button
                    key={s.id}
                    onClick={() => toggleMultiSelect(selectedSauces, setSelectedSauces, s.id)}
                    className={`p-2.5 rounded-2xl border text-xs font-medium transition-colors ${
                      isSel ? 'bg-[#254D3B] text-white border-[#254D3B]' : 'bg-white border-[#E7D2AE]'
                    }`}
                  >
                    {isSel ? '✓ ' : ''} {s.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* STEP 6: Toppings */}
          <div className="bg-[#F8F2E7] p-5 rounded-3xl border border-[#E7D2AE] space-y-3">
            <h3 className="font-bold text-sm text-[#29241F] flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-[#254D3B] text-white text-xs flex items-center justify-center font-bold">6</span>
              <span>추가 특별 토핑</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {toppings.map(t => {
                const isSel = selectedToppings.includes(t.id);
                return (
                  <button
                    key={t.id}
                    onClick={() => toggleMultiSelect(selectedToppings, setSelectedToppings, t.id)}
                    className={`p-2.5 rounded-2xl border text-xs transition-colors ${
                      isSel ? 'bg-[#D6A637] text-[#29241F] font-bold border-[#D6A637]' : 'bg-white border-[#E7D2AE]'
                    }`}
                  >
                    <span className="block">{t.name}</span>
                    <span className="text-[10px] opacity-80 block">+{t.price.toLocaleString()}원</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* STEP 7 & 8: Side & Drink */}
          <div className="bg-[#F8F2E7] p-5 rounded-3xl border border-[#E7D2AE] space-y-4">
            <h3 className="font-bold text-sm text-[#29241F] flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-[#254D3B] text-white text-xs flex items-center justify-center font-bold">7</span>
              <span>사이드 & 음료 세트 구성</span>
            </h3>

            {/* Side */}
            <div>
              <label className="block text-[11px] font-bold text-[#4B3025] mb-1">사이드 선택</label>
              <select
                value={selectedSide}
                onChange={e => setSelectedSide(e.target.value)}
                className="w-full bg-white border border-[#E7D2AE] rounded-xl p-2.5 text-xs text-[#29241F]"
              >
                {sideMenus.map(s => (
                  <option key={s.id} value={s.id}>{s.name} (+{s.price.toLocaleString()}원)</option>
                ))}
              </select>
            </div>

            {/* Drink */}
            <div>
              <label className="block text-[11px] font-bold text-[#4B3025] mb-1">음료 선택</label>
              <select
                value={selectedDrink}
                onChange={e => setSelectedDrink(e.target.value)}
                className="w-full bg-white border border-[#E7D2AE] rounded-xl p-2.5 text-xs text-[#29241F]"
              >
                {drinkMenus.map(d => (
                  <option key={d.id} value={d.id}>{d.name} (+{d.price.toLocaleString()}원)</option>
                ))}
              </select>
            </div>
          </div>

        </div>

        {/* Right Column: Live Burger Stack Visualizer & Summary Sticky Box */}
        <div className="lg:col-span-5 sticky top-20 space-y-6">
          
          {/* Visual Layer Stack Representation */}
          <div className="bg-[#4B3025] text-[#F8F2E7] rounded-3xl p-6 shadow-md border border-[#D6A637]/30 text-center space-y-4">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#D6A637] bg-black/30 px-3 py-1 rounded-full">
              LIVE BURGER STACK VISUALIZER
            </span>

            {/* Simulated Graphic Burger Layer */}
            <div className="py-4 space-y-1.5 max-w-[200px] mx-auto transition-all">
              {/* Top Bun */}
              <div className="bg-[#D6A637] h-8 rounded-t-full shadow-xs flex items-center justify-center text-[10px] font-bold text-[#29241F] border-b border-[#4B3025]/30">
                🍔 참깨 브리오슈 상단 번
              </div>

              {/* Sauces */}
              {currentSauceOpts.map(s => (
                <div key={s.id} className="bg-[#B65345] h-2 rounded-full text-[8px] text-white flex items-center justify-center font-bold opacity-90">
                  {s.name}
                </div>
              ))}

              {/* Toppings */}
              {currentToppingOpts.map(t => (
                <div key={t.id} className="bg-[#D6A637]/80 h-3 rounded text-[9px] text-black font-extrabold flex items-center justify-center">
                  ✨ {t.name}
                </div>
              ))}

              {/* Veggies */}
              {currentVeggieOpts.map(v => (
                <div key={v.id} className="bg-[#789178] h-3 rounded-xs text-[9px] text-white flex items-center justify-center font-bold">
                  🥬 {v.name}
                </div>
              ))}

              {/* Cheese */}
              {currentCheeseOpts.map(c => (
                <div key={c.id} className="bg-[#D6A637] h-2.5 rounded-xs text-[8px] text-[#29241F] font-black flex items-center justify-center">
                  🧀 {c.name}
                </div>
              ))}

              {/* Patty */}
              <div className="bg-[#29241F] h-7 rounded-lg border-2 border-[#4B3025] flex items-center justify-center text-[10px] font-bold text-[#E7D2AE] shadow-inner">
                🥩 {currentPattyOpt?.name || '수제 소고기 패티'}
              </div>

              {/* Bottom Bun */}
              <div className="bg-[#D6A637]/90 h-6 rounded-b-xl shadow-xs flex items-center justify-center text-[10px] font-bold text-[#29241F]">
                브리오슈 하단 번
              </div>
            </div>

            <p className="text-[11px] text-stone-300 font-medium">
              기본 {selectedBase.name} 도우 위에 선택하신 수제 재료가 레이어링됩니다.
            </p>
          </div>

          {/* Harmony Checker & Summary Box */}
          <div className="bg-[#F8F2E7] rounded-3xl p-6 border-2 border-[#E7D2AE] shadow-md space-y-4">
            
            {/* Harmony Alert */}
            {harmony.score < 90 && (
              <div className="bg-[#D6A637]/20 border border-[#D6A637]/50 rounded-2xl p-3 text-xs text-[#29241F] space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-[#4B3025]">
                  <AlertTriangle className="w-4 h-4 text-[#B65345]" />
                  <span>맛의 조화 안내 (적정도 {harmony.score}%)</span>
                </div>
                {harmony.warnings.map((w, idx) => (
                  <p key={idx} className="text-[11px] text-stone-700 leading-tight">• {w}</p>
                ))}
              </div>
            )}

            {/* Real-time Stats */}
            <div className="space-y-2 text-xs border-b border-[#E7D2AE] pb-3">
              <div className="flex justify-between text-stone-600">
                <span>예상 칼로리 범위</span>
                <span className="font-bold text-[#29241F] flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 text-[#B65345]" /> 약 {estimatedCalories} kcal
                </span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>예상 조리시간</span>
                <span className="font-bold text-[#29241F]">약 {prepTime}분 소요</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>알레르기 유발 가능 재료</span>
                <span className="font-bold text-[#B65345] truncate max-w-[150px]">
                  {allCollectedAllergens.length > 0 ? allCollectedAllergens.join(', ') : '없음'}
                </span>
              </div>
            </div>

            {/* Selected Summary List */}
            <div className="space-y-1 text-xs">
              <span className="font-bold text-[#29241F] block text-[11px]">선택 조합 요약:</span>
              <p className="text-stone-600 text-[11px] leading-relaxed">
                {selectedBase.name} + {currentPattyOpt?.name} + {currentCheeseOpts.map(c => c.name).join(', ') || '치즈 없음'} + {currentSideMenu?.name} + {currentDrinkMenu?.name}
              </p>
            </div>

            {/* Total Price & Complete Button */}
            <div className="pt-2">
              <div className="flex justify-between items-center mb-4">
                <span className="text-xs font-bold text-[#4B3025]">총 커스텀 금액</span>
                <span className="text-2xl font-black text-[#254D3B]">{totalPrice.toLocaleString()}원</span>
              </div>

              <button
                onClick={handleFinishCustom}
                className="w-full bg-[#254D3B] hover:bg-[#1c3a2c] text-[#F8F2E7] font-bold text-sm py-4 rounded-2xl flex items-center justify-center gap-2 transition-transform active:scale-95 shadow-md"
              >
                <ShoppingBag className="w-5 h-5 text-[#D6A637]" />
                <span>커스텀 버거 장바구니에 담기</span>
              </button>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};
