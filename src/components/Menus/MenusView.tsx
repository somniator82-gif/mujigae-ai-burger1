import React, { useState } from 'react';
import { Utensils, Search, Filter, ShoppingBag, SlidersHorizontal, AlertCircle } from 'lucide-react';
import { MenuItem } from '../../types';

interface MenusViewProps {
  menus: MenuItem[];
  onAddToCart: (menu: MenuItem) => void;
  onCustomize: (menu: MenuItem) => void;
}

export const MenusView: React.FC<MenusViewProps> = ({
  menus,
  onAddToCart,
  onCustomize
}) => {
  const [activeCategory, setActiveCategory] = useState<'all' | 'burger' | 'side' | 'drink'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedAllergenFilter, setSelectedAllergenFilter] = useState<string>('all');

  const categories = [
    { id: 'all', label: '전체 보기' },
    { id: 'burger', label: '수제버거' },
    { id: 'side', label: '사이드' },
    { id: 'drink', label: '음료 & 밀크쉐이크' }
  ];

  const allergensList = ['all', '새우', '오징어', '우유', '대두', '밀', '계란', '소고기'];

  const filteredMenus = menus.filter(m => {
    const matchesCategory = activeCategory === 'all' || m.category === activeCategory;
    const matchesSearch = m.name.toLowerCase().includes(searchQuery.toLowerCase()) || m.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesAllergen = selectedAllergenFilter === 'all' || !m.allergens.includes(selectedAllergenFilter);
    return matchesCategory && matchesSearch && matchesAllergen;
  });

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-16">
      
      {/* Title Banner */}
      <div className="bg-[#254D3B] text-[#F8F2E7] rounded-3xl p-6 sm:p-8 shadow-md border border-[#4B3025]/20 text-center">
        <div className="inline-flex items-center gap-1.5 bg-[#D6A637] text-[#29241F] text-xs font-bold px-3 py-1 rounded-full mb-2">
          <Utensils className="w-3.5 h-3.5" />
          <span>무지개 전체 메뉴</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-white">온천천 수제버거 메뉴판</h1>
        <p className="text-xs sm:text-sm text-[#E7D2AE] mt-1 max-w-lg mx-auto">
          매일 아침 직접 손질하는 양상추와 신선한 소고기·오징어·새우 패티의 감동을 느껴보세요.
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-[#F8F2E7] p-4 rounded-2xl border border-[#E7D2AE] space-y-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          
          {/* Category Tabs */}
          <div className="flex bg-[#E7D2AE]/40 p-1 rounded-xl text-xs font-bold w-full sm:w-auto overflow-x-auto">
            {categories.map(c => (
              <button
                key={c.id}
                onClick={() => setActiveCategory(c.id as any)}
                className={`px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap ${
                  activeCategory === c.id ? 'bg-[#254D3B] text-white shadow-xs' : 'text-[#29241F] hover:bg-[#E7D2AE]'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="메뉴명 또는 재료 검색..."
              className="w-full bg-white border border-[#E7D2AE] rounded-xl pl-9 pr-3 py-2 text-xs text-[#29241F]"
            />
          </div>

        </div>

        {/* Allergen Filter Excluded dropdown */}
        <div className="flex items-center gap-2 text-xs text-stone-600 pt-2 border-t border-[#E7D2AE]/60">
          <Filter className="w-3.5 h-3.5 text-[#254D3B]" />
          <span className="font-bold">특정 알레르기 제외 필터:</span>
          <select
            value={selectedAllergenFilter}
            onChange={e => setSelectedAllergenFilter(e.target.value)}
            className="bg-white border border-[#E7D2AE] rounded-lg px-2 py-1 text-xs text-[#29241F]"
          >
            <option value="all">필터 없음 (전체)</option>
            <option value="새우">새우 포함 제외</option>
            <option value="오징어">오징어 포함 제외</option>
            <option value="우유">우유/치즈 포함 제외</option>
            <option value="대두">대두 포함 제외</option>
            <option value="밀">밀 포함 제외</option>
            <option value="계란">계란 포함 제외</option>
          </select>
        </div>
      </div>

      {/* Menus Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredMenus.map((menu) => (
          <div
            key={menu.id}
            className="bg-[#F8F2E7] rounded-3xl border border-[#E7D2AE] p-5 flex flex-col justify-between shadow-xs hover:shadow-md transition-all group"
          >
            <div>
              <div className="relative h-48 rounded-2xl overflow-hidden mb-4 bg-stone-200">
                <img
                  src={menu.image}
                  alt={menu.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-3 right-3 bg-[#254D3B] text-white text-xs font-black px-3 py-1 rounded-full shadow-xs">
                  {menu.price.toLocaleString()}원
                </div>
                {menu.isSoldOut && (
                  <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center text-white font-bold text-sm">
                    품절 (SOLDOUT)
                  </div>
                )}
              </div>

              <div className="flex justify-between items-start mb-1">
                <h3 className="font-bold text-base text-[#29241F]">{menu.name}</h3>
                <span className="text-[10px] bg-[#D6A637]/20 text-[#4B3025] px-2 py-0.5 rounded font-bold">
                  {menu.portion === 'generous' ? '푸짐함' : '기본'}
                </span>
              </div>

              <p className="text-xs text-stone-600 leading-relaxed mb-3 line-clamp-2">
                {menu.description}
              </p>
            </div>

            <div className="space-y-3 pt-3 border-t border-[#E7D2AE]/60">
              <div className="flex flex-wrap gap-1 text-[10px] text-stone-500">
                {menu.ingredients.map((ing, idx) => (
                  <span key={idx} className="bg-white px-2 py-0.5 rounded border border-[#E7D2AE]">
                    {ing}
                  </span>
                ))}
              </div>

              <div className="flex gap-2">
                {menu.category === 'burger' && (
                  <button
                    onClick={() => onCustomize(menu)}
                    className="bg-[#E7D2AE] hover:bg-[#d8c099] text-[#29241F] text-xs font-bold py-2.5 px-3 rounded-xl flex items-center gap-1 transition-colors"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5 text-[#254D3B]" />
                    <span>커스텀</span>
                  </button>
                )}

                <button
                  disabled={menu.isSoldOut}
                  onClick={() => onAddToCart(menu)}
                  className={`flex-1 text-xs font-bold py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-transform active:scale-95 shadow-xs ${
                    menu.isSoldOut
                      ? 'bg-stone-300 text-stone-500 cursor-not-allowed'
                      : 'bg-[#254D3B] hover:bg-[#1c3a2c] text-[#F8F2E7]'
                  }`}
                >
                  <ShoppingBag className="w-4 h-4 text-[#D6A637]" />
                  <span>장바구니 담기</span>
                </button>
              </div>
            </div>

          </div>
        ))}
      </div>

    </div>
  );
};
