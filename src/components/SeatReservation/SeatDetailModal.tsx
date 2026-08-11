import React from 'react';
import { Table } from '../../types';
import { X, Users, Zap, Baby, MapPin, CheckCircle, AlertCircle, Info, Utensils } from 'lucide-react';

interface SeatDetailModalProps {
  table: Table | null;
  onClose: () => void;
  onSelect: (table: Table) => void;
  isSelected: boolean;
  partySize: number;
}

export const SeatDetailModal: React.FC<SeatDetailModalProps> = ({
  table,
  onClose,
  onSelect,
  isSelected,
  partySize
}) => {
  if (!table) return null;

  const getZoneBadge = (zone: Table['zone']) => {
    switch (zone) {
      case 'window': return { label: '전면 유리 창가', bg: 'bg-cyan-900 text-cyan-200' };
      case 'center': return { label: '매장 중앙 원목', bg: 'bg-emerald-900 text-emerald-200' };
      case 'wall': return { label: '벽면 빈티지 소파', bg: 'bg-amber-900 text-amber-200' };
      case 'inner': return { label: '안쪽 프라이빗 룸', bg: 'bg-purple-900 text-purple-200' };
      case 'shared': return { label: '소규모 공용 석', bg: 'bg-stone-800 text-stone-200' };
    }
  };

  const zoneBadge = getZoneBadge(table.zone);
  const isCapacityTight = partySize > table.capacity;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-[#F8F2E7] rounded-3xl max-w-lg w-full overflow-hidden border border-[#E7D2AE] shadow-2xl space-y-0">
        
        {/* Modal Header Image */}
        <div className="relative h-52 sm:h-60 bg-stone-900 overflow-hidden">
          <img 
            src={table.imageUrl || '/src/assets/images/mujigae_hero_shop_1786409297983.jpg'} 
            alt={table.tableName}
            className="w-full h-full object-cover" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

          <button
            onClick={onClose}
            className="absolute top-3 right-3 bg-black/40 text-white hover:bg-black/70 p-2 rounded-full backdrop-blur-xs transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-4 left-4 right-4 text-white space-y-1">
            <div className="flex items-center gap-2">
              <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${zoneBadge.bg}`}>
                {zoneBadge.label}
              </span>
              <span className="bg-[#D6A637] text-[#29241F] text-[11px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                <Users className="w-3 h-3" /> {table.capacity}인 전용석
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black">{table.tableName}</h3>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 max-h-[60vh] overflow-y-auto">
          
          {/* Capacity Alert */}
          {isCapacityTight && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex items-start gap-2 text-xs text-red-800">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">선택하신 인원({partySize}명)보다 권장 수용 인원({table.capacity}인)이 적습니다.</span>
                <p className="mt-0.5 text-red-700">식사 공간이 협소할 수 있으니 4인용 좌석(C1, D1) 선택을 권장합니다.</p>
              </div>
            </div>
          )}

          {/* Description */}
          <div>
            <h4 className="text-xs font-bold text-[#4B3025] uppercase tracking-wider mb-1">공간 설명</h4>
            <p className="text-sm text-[#29241F] leading-relaxed font-normal">
              {table.description}
            </p>
          </div>

          {/* Features Checklist */}
          <div>
            <h4 className="text-xs font-bold text-[#4B3025] uppercase tracking-wider mb-2">좌석 주요 옵션 & 편의</h4>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-2 bg-[#E7D2AE]/30 p-2 rounded-lg border border-[#E7D2AE]">
                <Zap className={`w-4 h-4 ${table.hasOutlet ? 'text-amber-600' : 'text-stone-400'}`} />
                <span>{table.hasOutlet ? '스마트폰/노트북 콘센트 구비' : '콘센트 없음'}</span>
              </div>
              <div className="flex items-center gap-2 bg-[#E7D2AE]/30 p-2 rounded-lg border border-[#E7D2AE]">
                <Baby className={`w-4 h-4 ${table.isChildFriendly ? 'text-pink-600' : 'text-stone-400'}`} />
                <span>{table.isChildFriendly ? '아기 의자 배치 가능' : '노키즈 zone 권장'}</span>
              </div>
            </div>
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-1.5 text-xs">
            {table.features.map((feat, idx) => (
              <span key={idx} className="bg-[#254D3B]/10 text-[#254D3B] font-medium px-2.5 py-1 rounded-lg">
                #{feat}
              </span>
            ))}
          </div>

          {/* Usage Notice */}
          {table.usageNotice && (
            <div className="bg-[#F8F2E7] p-3 rounded-xl border border-[#E7D2AE] flex items-start gap-2 text-xs text-[#4B3025]">
              <Info className="w-4 h-4 text-[#D6A637] shrink-0 mt-0.5" />
              <span>{table.usageNotice}</span>
            </div>
          )}

        </div>

        {/* Modal Footer Action */}
        <div className="p-4 bg-white border-t border-[#E7D2AE] flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="px-4 py-3 rounded-xl border border-stone-300 text-stone-700 text-xs font-bold hover:bg-stone-100 transition-colors"
          >
            닫기
          </button>

          <button
            onClick={() => {
              onSelect(table);
              onClose();
            }}
            className={`flex-1 py-3 px-6 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-transform active:scale-95 shadow-md ${
              isSelected
                ? 'bg-[#D6A637] text-[#29241F]'
                : 'bg-[#254D3B] text-white hover:bg-[#1c3a2c]'
            }`}
          >
            <CheckCircle className="w-4 h-4" />
            <span>{isSelected ? '선택 완료된 좌석입니다' : `${table.tableId} 좌석 선택하기`}</span>
          </button>
        </div>

      </div>
    </div>
  );
};
