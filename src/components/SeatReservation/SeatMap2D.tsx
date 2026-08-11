import React, { useState } from 'react';
import { Table } from '../../types';
import { Sparkles, Users, Zap, Baby, MapPin, CheckCircle, Clock, Lock, Info, ChevronRight, Eye } from 'lucide-react';

interface SeatMap2DProps {
  tables: Table[];
  selectedTableId: string | null;
  onSelectTable: (table: Table) => void;
  partySize: number;
  onOpenDetailModal: (table: Table) => void;
  heldTableIds?: string[];
  reservedTableIds?: string[];
}

export const SeatMap2D: React.FC<SeatMap2DProps> = ({
  tables,
  selectedTableId,
  onSelectTable,
  partySize,
  onOpenDetailModal,
  heldTableIds = [],
  reservedTableIds = []
}) => {
  const [hoveredTable, setHoveredTable] = useState<Table | null>(null);

  const getSeatStatus = (table: Table) => {
    if (!table.isActive) return 'maintenance';
    if (table.tableId === selectedTableId) return 'selected';
    if (reservedTableIds.includes(table.tableId)) return 'reserved';
    if (heldTableIds.includes(table.tableId)) return 'holding';
    return table.status || 'available';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'selected':
        return 'bg-[#D6A637] text-[#29241F] border-2 border-[#254D3B] ring-4 ring-[#D6A637]/30 shadow-lg font-bold scale-105';
      case 'available':
        return 'bg-[#254D3B] text-[#F8F2E7] border border-[#789178] hover:bg-[#1c3a2c] hover:scale-105 shadow-md';
      case 'holding':
        return 'bg-amber-500 text-white border border-amber-600 opacity-90 cursor-not-allowed';
      case 'reserved':
        return 'bg-stone-400 text-stone-700 border border-stone-500 opacity-70 cursor-not-allowed';
      case 'seated':
        return 'bg-blue-800 text-white border border-blue-900 opacity-80 cursor-not-allowed';
      case 'maintenance':
        return 'bg-red-200 text-red-800 border border-red-300 opacity-60 cursor-not-allowed';
      default:
        return 'bg-[#254D3B] text-white';
    }
  };

  const getZoneLabel = (zone: Table['zone']) => {
    switch (zone) {
      case 'window': return '전면 유리 창가';
      case 'center': return '매장 중앙 원목';
      case 'wall': return '벽면 소파';
      case 'inner': return '안쪽 프라이빗 룸';
      case 'shared': return '소규모 공용 석';
    }
  };

  return (
    <div className="space-y-4">
      {/* Map Header & Legend */}
      <div className="bg-[#F8F2E7] p-4 rounded-2xl border border-[#E7D2AE] flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-[#B65345]" />
          <span className="font-bold text-[#29241F]">무지개 온천천 매장 실시간 2D 좌석 배치도</span>
          <span className="text-[11px] text-[#4B3025]/70">(클릭하여 좌석 선택)</span>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-[#254D3B]"></span>
            <span className="text-[#29241F]">예약 가능</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-[#D6A637] border border-[#254D3B]"></span>
            <span className="font-bold text-[#29241F]">내 선택</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-amber-500"></span>
            <span className="text-stone-600">다른 손님 결제중(10분 임시선점)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-stone-400"></span>
            <span className="text-stone-600">예약 완료</span>
          </div>
        </div>
      </div>

      {/* 2D Interactive Floor Plan Canvas */}
      <div className="relative w-full aspect-[4/3] sm:aspect-[16/9] bg-[#3B281F] rounded-3xl border-4 border-[#4B3025] p-4 sm:p-6 shadow-2xl overflow-hidden select-none">
        
        {/* Floor Wood Texture Background */}
        <div 
          className="absolute inset-0 opacity-20 pointer-events-none" 
          style={{
            backgroundImage: `radial-gradient(#E7D2AE 1px, transparent 1px)`,
            backgroundSize: '20px 20px'
          }}
        />

        {/* Architectural Boundaries & Labels */}
        
        {/* TOP: Front Glass Window & Street View */}
        <div className="absolute top-0 left-0 right-0 h-10 bg-gradient-to-b from-cyan-900/40 to-transparent border-b-2 border-cyan-400/40 flex items-center justify-center">
          <span className="text-[10px] sm:text-xs font-bold text-cyan-200 uppercase tracking-widest flex items-center gap-1">
            🪟 전면 통유리 창가 • 온천천 가로수 산책로 View 🌿
          </span>
        </div>

        {/* ENTRANCE DOOR (Top Left) */}
        <div className="absolute top-2 left-4 bg-[#D6A637] text-[#29241F] font-bold text-[10px] sm:text-xs px-2.5 py-1 rounded-md border border-[#4B3025] flex items-center gap-1 z-10 shadow-md">
          <span>🚪 주출입문</span>
        </div>

        {/* KITCHEN AREA (Bottom Right) */}
        <div className="absolute bottom-2 right-2 w-36 sm:w-48 h-20 sm:h-24 bg-[#254D3B]/90 border-2 border-[#D6A637]/60 rounded-xl p-2 text-[#F8F2E7] flex flex-col justify-between z-0">
          <div className="flex items-center justify-between text-[10px] font-bold text-[#D6A637]">
            <span>🍳 오픈 수제 패티 주방</span>
            <span className="bg-[#B65345] text-white text-[8px] px-1 rounded">1인 운영</span>
          </div>
          <p className="text-[9px] text-stone-300 leading-tight">
            100% 소고기&오징어 패티 철판 구이 공간
          </p>
          <div className="text-[9px] text-[#E7D2AE] font-medium border-t border-white/10 pt-1">
            카운터 & 음료 제조대 ☕
          </div>
        </div>

        {/* RESTROOM / AISLE (Bottom Left) */}
        <div className="absolute bottom-2 left-2 text-[9px] text-stone-400 bg-stone-900/50 px-2 py-1 rounded border border-stone-700">
          🚻 화장실 & 행거 보관대
        </div>

        {/* INNER ROOM BOUNDARY (Top Right) */}
        <div className="absolute top-12 right-4 w-36 sm:w-48 h-28 sm:h-36 border-2 border-dashed border-[#E7D2AE]/40 rounded-2xl p-2 bg-[#254D3B]/10 pointer-events-none">
          <span className="text-[9px] font-bold text-[#E7D2AE] bg-[#4B3025]/80 px-2 py-0.5 rounded">
            🏡 개조주택 안쪽 독립 룸
          </span>
        </div>

        {/* Render Table Nodes */}
        {tables.map((table) => {
          const status = getSeatStatus(table);
          const isSelected = table.tableId === selectedTableId;
          const isCapacityMismatch = partySize > table.capacity;

          return (
            <div
              key={table.tableId}
              style={{
                left: `${table.positionX}%`,
                top: `${table.positionY}%`
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-20 transition-all duration-300"
              onMouseEnter={() => setHoveredTable(table)}
              onMouseLeave={() => setHoveredTable(null)}
            >
              <button
                type="button"
                disabled={status === 'holding' || status === 'reserved' || status === 'seated' || status === 'maintenance'}
                onClick={() => onSelectTable(table)}
                className={`group relative flex flex-col items-center justify-center rounded-2xl p-2 sm:p-3 transition-all cursor-pointer ${getStatusColor(status)} ${
                  table.capacity >= 4 ? 'w-24 h-20 sm:w-32 sm:h-24' : 'w-20 h-18 sm:w-24 sm:h-20'
                }`}
              >
                {/* Selected Star Badge */}
                {isSelected && (
                  <div className="absolute -top-2 -right-2 bg-[#B65345] text-white rounded-full p-1 shadow-md animate-bounce">
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                )}

                {/* Table Code & Name */}
                <span className="font-extrabold text-xs sm:text-sm tracking-tight text-center leading-tight">
                  {table.tableId}
                </span>

                {/* Capacity & Zone */}
                <div className="flex items-center gap-1 mt-1 text-[10px] sm:text-xs opacity-90">
                  <Users className="w-3 h-3" />
                  <span>{table.capacity}인석</span>
                </div>

                {/* Feature Icons */}
                <div className="flex items-center gap-1 mt-1">
                  {table.hasOutlet && (
                    <Zap className="w-3 h-3 text-amber-300" title="콘센트 지원" />
                  )}
                  {table.isChildFriendly && (
                    <Baby className="w-3 h-3 text-pink-300" title="유아 동반 적합" />
                  )}
                </div>

                {/* Status Badges */}
                {status === 'holding' && (
                  <span className="absolute bottom-1 bg-amber-600 text-[8px] px-1 rounded font-medium">
                    결제중
                  </span>
                )}
                {status === 'reserved' && (
                  <span className="absolute bottom-1 bg-stone-600 text-white text-[8px] px-1 rounded font-medium">
                    예약완료
                  </span>
                )}

                {/* Warning Badge if capacity is tight */}
                {isCapacityMismatch && status === 'available' && (
                  <span className="absolute -bottom-2 bg-red-500 text-white text-[8px] px-1.5 rounded-full font-bold">
                    인원 초과
                  </span>
                )}
              </button>

              {/* Quick Info Eye Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenDetailModal(table);
                }}
                className="absolute -top-2 -left-2 bg-stone-800 text-stone-200 hover:bg-[#D6A637] hover:text-[#29241F] rounded-full p-1 shadow-md border border-stone-600 transition-colors z-30"
                title="상세 정보 보기"
              >
                <Eye className="w-3 h-3" />
              </button>
            </div>
          );
        })}

        {/* Hover Tooltip Card */}
        {hoveredTable && (
          <div 
            className="absolute bottom-4 left-4 right-4 sm:right-auto sm:max-w-xs bg-[#29241F]/95 text-[#F8F2E7] p-3 rounded-xl border border-[#D6A637] shadow-xl z-30 backdrop-blur-md pointer-events-none animate-fadeIn"
          >
            <div className="flex items-center justify-between font-bold text-xs text-[#D6A637] mb-1">
              <span>{hoveredTable.tableName}</span>
              <span className="bg-[#254D3B] text-white text-[10px] px-2 py-0.5 rounded">
                {getZoneLabel(hoveredTable.zone)}
              </span>
            </div>
            <p className="text-[11px] text-stone-300 leading-snug mb-2">
              {hoveredTable.description}
            </p>
            <div className="flex flex-wrap gap-1 text-[10px]">
              {hoveredTable.features.map((feat, i) => (
                <span key={i} className="bg-[#4B3025] px-1.5 py-0.5 rounded text-stone-200">
                  #{feat}
                </span>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* Selected Table Summary Bar */}
      {selectedTableId && (
        <div className="bg-[#254D3B] text-[#F8F2E7] p-4 rounded-2xl border border-[#D6A637] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#D6A637] text-[#29241F] font-black flex items-center justify-center text-base shrink-0">
              {selectedTableId}
            </div>
            <div>
              <span className="text-xs text-[#E7D2AE] block">선택한 테이블 공간</span>
              <span className="font-bold text-sm text-white">
                {tables.find(t => t.tableId === selectedTableId)?.tableName}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              const t = tables.find(item => item.tableId === selectedTableId);
              if (t) onOpenDetailModal(t);
            }}
            className="text-xs font-bold text-[#D6A637] hover:underline flex items-center gap-1 self-end sm:self-auto"
          >
            좌석 특징 및 사진 보기 <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

    </div>
  );
};
