import React from 'react';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { CartItem } from '../../services/storage';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
  onProceedToReservation: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onProceedToReservation
}) => {
  if (!isOpen) return null;

  const totalAmount = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-xs transition-opacity" onClick={onClose} />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#F8F2E7] border-l border-[#E7D2AE] shadow-2xl flex flex-col justify-between">
          
          {/* Header */}
          <div className="p-5 bg-[#254D3B] text-[#F8F2E7] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[#D6A637]" />
              <h2 className="font-bold text-base text-white">나의 수제버거 장바구니</h2>
            </div>
            <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/10 text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Content */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {cartItems.length === 0 ? (
              <div className="py-20 text-center space-y-3 text-stone-500">
                <ShoppingBag className="w-12 h-12 text-stone-300 mx-auto" />
                <p className="text-xs">장바구니에 담긴 메뉴가 없습니다.</p>
                <p className="text-[11px] text-stone-400">AI 추천이나 전체 메뉴에서 버거를 담아보세요!</p>
              </div>
            ) : (
              <>
                <div className="flex justify-between items-center text-xs text-stone-500 pb-2 border-b border-[#E7D2AE]">
                  <span>담긴 메뉴 {cartItems.length}개</span>
                  <button onClick={onClearCart} className="text-[#B65345] hover:underline font-bold text-[11px]">
                    전체 비우기
                  </button>
                </div>

                <div className="space-y-3">
                  {cartItems.map((item) => (
                    <div key={item.id} className="bg-white p-4 rounded-2xl border border-[#E7D2AE] shadow-xs space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-bold text-sm text-[#29241F]">{item.name}</h3>
                          {item.customizations && item.customizations.length > 0 && (
                            <p className="text-[10px] text-stone-500 mt-0.5 leading-tight">
                              {item.customizations.join(', ')}
                            </p>
                          )}
                        </div>
                        <button
                          onClick={() => onRemoveItem(item.id)}
                          className="text-stone-400 hover:text-[#B65345] transition-colors p-1"
                          title="삭제"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex justify-between items-center pt-2 border-t border-stone-100 text-xs">
                        <div className="flex items-center gap-2 bg-stone-100 rounded-lg p-1">
                          <button
                            onClick={() => onUpdateQuantity(item.id, -1)}
                            className="p-1 hover:bg-white rounded transition-colors text-stone-700"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="font-bold text-[#29241F] min-w-[16px] text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => onUpdateQuantity(item.id, 1)}
                            className="p-1 hover:bg-white rounded transition-colors text-stone-700"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="font-extrabold text-[#254D3B]">
                          {(item.price * item.quantity).toLocaleString()}원
                        </span>
                      </div>

                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Footer Checkout Bar */}
          {cartItems.length > 0 && (
            <div className="p-5 bg-white border-t border-[#E7D2AE] space-y-3">
              <div className="flex justify-between items-center text-sm font-bold text-[#29241F]">
                <span>총 주문 금액</span>
                <span className="text-xl text-[#254D3B]">{totalAmount.toLocaleString()}원</span>
              </div>

              <button
                onClick={() => {
                  onClose();
                  onProceedToReservation();
                }}
                className="w-full bg-[#254D3B] hover:bg-[#1c3a2c] text-[#F8F2E7] font-bold text-sm py-3.5 rounded-xl flex items-center justify-center gap-2 transition-transform active:scale-95 shadow-md"
              >
                <span>방문·포장·배달 예약하기</span>
                <ArrowRight className="w-4 h-4 text-[#D6A637]" />
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
