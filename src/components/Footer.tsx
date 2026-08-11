import React from 'react';
import { MapPin, Clock, Phone, AlertCircle, ExternalLink, ShieldAlert } from 'lucide-react';

interface FooterProps {
  onOpenMap?: () => void;
}

export const Footer: React.FC<FooterProps> = () => {
  return (
    <footer className="bg-[#29241F] text-[#E7D2AE] pt-10 pb-20 lg:pb-12 border-t border-[#4B3025]/50 mt-16">
      <div className="max-w-6xl mx-auto px-4">
        
        {/* Top Store Notice Box */}
        <div className="bg-[#4B3025]/60 border border-[#D6A637]/30 rounded-2xl p-4 mb-8 text-xs text-[#F8F2E7]/90 leading-relaxed flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-[#D6A637] shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-[#D6A637] block mb-0.5">매장 이용 안내 & 알레르기 주의사항</span>
              <p className="text-stone-300">
                무지개는 1인이 운영하는 온천천 소규모 수제버거 매장입니다. 1인 1메뉴 주문 필수, 외부 음식물 반입은 불가합니다.
                매장 조리 환경 상 교차 접촉 가능성이 있으므로 심각한 알레르기가 있는 경우 주문 전 매장에 확인해 주세요.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8 text-sm">
          
          {/* Store Info */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="bg-[#254D3B] text-[#F8F2E7] px-2 py-0.5 rounded text-xs font-bold">수제버거 전문점</span>
              <h3 className="font-bold text-lg text-white">무지개 온천천카페거리</h3>
            </div>
            <p className="text-stone-400 text-xs mb-4 leading-relaxed">
              오래된 주택의 따뜻한 감성과 나의 취향으로 완성하는 수제버거.
              온천천 산책길 끝에서 만나는 가장 정겨운 버거 한 그릇.
            </p>
            <div className="space-y-2 text-xs text-stone-300">
              <p className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#D6A637]" />
                <span>부산광역시 동래구 온천천로471번가길 38, 안락동 1층</span>
              </p>
              <p className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#D6A637]" />
                <span>매일 11:00 ~ 21:00 (주문마감 20:00)</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#D6A637]" />
                <span>051-789-4710 (매장 예약 문의)</span>
              </p>
            </div>
          </div>

          {/* Quick External Map Link */}
          <div>
            <h4 className="font-bold text-white mb-3 text-sm">오시는 길 & 네이버 지도</h4>
            <p className="text-xs text-stone-400 mb-3">
              안락동 온천천 카페거리 안쪽 골목 위치. 동해선 안락역 1번 출구 도보 8분 거리.
            </p>
            <a
              href="https://map.naver.com/v5/search/%EB%B6%80%EC%82%B0%20%EB%8F%99%EB%9E%98%EA%B5%AC%20%EC%92%A8%EC%B2%9C%EC%B2%84%EB%A1%9C471%EB%B2%88%EA%B0%80%EA%B8%B8%2038"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#03C75A] text-white font-bold text-xs px-4 py-2.5 rounded-xl hover:bg-[#02b350] transition-colors shadow-sm"
            >
              <span>네이버 지도 길찾기 열기</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Service Policies */}
          <div>
            <h4 className="font-bold text-white mb-3 text-sm">운영 정책 & AI 안내</h4>
            <ul className="text-xs text-stone-400 space-y-1.5">
              <li>• 사전 예약 가능 수량 및 시간대 제한 (혼잡 방지)</li>
              <li>• 결제 방식: 매장 및 웹 데모 선결제 지원</li>
              <li>• AI 추천 서비스는 고객 익명 취향값 기반 분석</li>
              <li>• 개인정보 및 AI 동의는 마이페이지에서 철회 가능</li>
              <li>• 특별 모양 버거는 사전 상담 확정 후 제작 진행</li>
            </ul>
          </div>

        </div>

        {/* Bottom Copyright */}
        <div className="pt-6 border-t border-stone-800 flex flex-col sm:flex-row justify-between items-center text-[11px] text-stone-500 gap-2">
          <p>© 2026 MUJIGAE AI BURGER. All rights reserved. 온천천카페거리 무지개 수제버거</p>
          <p className="text-[#D6A637]/80 font-medium">나의 취향으로 완성하는 오늘의 수제버거 MVP</p>
        </div>

      </div>
    </footer>
  );
};
