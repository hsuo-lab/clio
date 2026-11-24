import React, { useState } from 'react';
import { Check, Minus, Plus, Trash2, X } from 'lucide-react';
import { Product, ProductColor } from '../data/catalog';
import { ProductVisual } from './ProductVisual';

export interface CartItem {
  product: Product;
  color: ProductColor;
  quantity: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (productId: string, colorId: string, delta: number) => void;
  onRemoveItem: (productId: string, colorId: string) => void;
  onClearCart: () => void;
}

const FREE_SHIPPING_THRESHOLD = 30000;

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}) => {
  const [orderedId, setOrderedId] = useState<string | null>(null);

  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );
  const shippingFee = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 3000;
  const total = subtotal + shippingFee;

  const handleCheckout = () => {
    const orderNum = `CLIO-${Math.floor(1000 + Math.random() * 9000)}`;
    setOrderedId(orderNum);
    onClearCart();
  };

  const handleClose = () => {
    setOrderedId(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40"
      role="dialog"
      aria-modal="true"
      aria-label="쇼핑백"
      onClick={handleClose}
    >
      <aside
        className="w-full max-w-md bg-white h-full flex flex-col border-l border-[#E6E1DA] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#E6E1DA]">
          <h2 className="text-base font-semibold text-[#18171A]">
            쇼핑백 ({items.reduce((acc, i) => acc + i.quantity, 0)})
          </h2>
          <button
            type="button"
            onClick={handleClose}
            aria-label="쇼핑백 닫기"
            className="w-10 h-10 rounded-lg flex items-center justify-center text-[#6A6560] hover:text-[#18171A] hover:bg-[#FAF9F7] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {orderedId ? (
            <div className="py-12 text-center space-y-4">
              <div className="w-12 h-12 mx-auto rounded-full bg-[#18171A] text-white flex items-center justify-center">
                <Check className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-semibold tracking-wider text-[#B91C3C]">
                  ORDER CONFIRMED
                </p>
                <h3 className="text-lg font-semibold text-[#18171A]">
                  주문이 접수되었습니다
                </h3>
                <p className="text-sm text-[#6A6560] tabular-nums">
                  주문번호 {orderedId} · 출고 준비 중
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="px-6 py-2.5 text-sm font-medium bg-[#18171A] text-white rounded-lg hover:bg-[#B91C3C] transition-colors cursor-pointer"
              >
                쇼핑 계속하기
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center space-y-2">
              <p className="text-sm font-medium text-[#18171A]">
                쇼핑백이 비어 있습니다.
              </p>
              <p className="text-xs text-[#6A6560]">
                원하는 제품과 컬러를 선택해 담아보세요.
              </p>
            </div>
          ) : (
            <>
              <div className="p-3 rounded-lg bg-[#FAF9F7] border border-[#E6E1DA] text-xs text-[#6A6560]">
                {subtotal >= FREE_SHIPPING_THRESHOLD ? (
                  <span className="font-medium text-[#18171A]">
                    무료배송 대상 주문입니다 (₩30,000 이상 무료배송)
                  </span>
                ) : (
                  <span className="tabular-nums">
                    ₩{(FREE_SHIPPING_THRESHOLD - subtotal).toLocaleString('ko-KR')} 추가 시 무료배송
                  </span>
                )}
              </div>

              <ul className="divide-y divide-[#F0ECE6]">
                {items.map((item) => (
                  <li
                    key={`${item.product.id}-${item.color.id}`}
                    className="py-4 flex items-center gap-4"
                  >
                    <div className="w-20 h-20 rounded-lg bg-[#F5F2EE] flex items-center justify-center shrink-0 p-1">
                      <ProductVisual
                        product={item.product}
                        selectedColor={item.color}
                        size="sm"
                      />
                    </div>
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold text-[#18171A] truncate">
                          {item.product.name}
                        </p>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.product.id, item.color.id)}
                          aria-label={`${item.product.name} 삭제`}
                          className="text-[#6A6560] hover:text-[#B91C3C] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-[#6A6560]">
                        <span
                          className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: item.color.swatchHex }}
                        />
                        <span className="truncate">{item.color.name}</span>
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <div className="flex items-center border border-[#E6E1DA] rounded-md">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQuantity(item.product.id, item.color.id, -1)
                            }
                            aria-label="수량 감소"
                            className="w-7 h-7 flex items-center justify-center text-[#18171A] hover:bg-[#FAF9F7] cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-7 text-center text-xs font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQuantity(item.product.id, item.color.id, 1)
                            }
                            aria-label="수량 증가"
                            className="w-7 h-7 flex items-center justify-center text-[#18171A] hover:bg-[#FAF9F7] cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="text-sm font-semibold text-[#18171A] tabular-nums">
                          ₩{(item.product.price * item.quantity).toLocaleString('ko-KR')}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        {items.length > 0 && !orderedId && (
          <div className="px-6 py-5 border-t border-[#E6E1DA] space-y-3 bg-[#FAF9F7]">
            <div className="flex items-center justify-between text-xs text-[#6A6560] tabular-nums">
              <span>상품 금액</span>
              <span>₩{subtotal.toLocaleString('ko-KR')}</span>
            </div>
            <div className="flex items-center justify-between text-xs text-[#6A6560] tabular-nums">
              <span>배송비</span>
              <span>{shippingFee === 0 ? '무료' : `₩${shippingFee.toLocaleString('ko-KR')}`}</span>
            </div>
            <div className="flex items-center justify-between text-base font-semibold text-[#18171A] pt-2 border-t border-[#E6E1DA] tabular-nums">
              <span>총 결제 예정 금액</span>
              <span>₩{total.toLocaleString('ko-KR')}</span>
            </div>
            <button
              type="button"
              onClick={handleCheckout}
              className="w-full py-3.5 px-6 bg-[#18171A] text-white text-sm font-medium rounded-lg hover:bg-[#B91C3C] transition-colors cursor-pointer"
            >
              주문하기
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
