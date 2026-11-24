import React, { useState } from 'react';
import { Minus, Plus, ShoppingBag, Star, X } from 'lucide-react';
import { Product, ProductColor, assetUrl } from '../data/catalog';
import { ProductVisual } from './ProductVisual';

interface ProductDetailModalProps {
  product: Product | null;
  selectedColorId: string;
  onSelectColor: (productId: string, colorId: string) => void;
  onAddToCart: (product: Product, color: ProductColor, quantity: number) => void;
  onClose: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  selectedColorId,
  onSelectColor,
  onAddToCart,
  onClose,
}) => {
  const [quantity, setQuantity] = useState(1);
  const [foundationModalImgFailed, setFoundationModalImgFailed] = useState(false);

  if (!product) return null;

  const activeColor =
    product.colors.find((c) => c.id === selectedColorId) ?? product.colors[0];

  const showFoundationModalPhoto =
    product.id === 'kill-cover-founwear-foundation' && !foundationModalImgFailed;

  const handleAdd = () => {
    onAddToCart(product, activeColor, quantity);
    setQuantity(1);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-white rounded-2xl border border-[#E6E1DA] overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-12 max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="상세 정보 닫기"
          className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/90 border border-[#E6E1DA] flex items-center justify-center text-[#18171A] hover:bg-[#FAF9F7] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Visual Stage */}
        <div
          className={`md:col-span-6 bg-[#F5F2EE] relative min-h-[320px] overflow-hidden ${
            showFoundationModalPhoto
              ? 'flex flex-col justify-end'
              : 'p-8 flex flex-col items-center justify-center'
          }`}
        >
          {showFoundationModalPhoto ? (
            <>
              <img
                src={assetUrl('assets/aistudio/image_db5d0fee.png')}
                alt={`${product.name} - ${activeColor.name}`}
                referrerPolicy="no-referrer"
                onError={() => setFoundationModalImgFailed(true)}
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="relative z-10 w-full px-6 pt-12 pb-5 bg-gradient-to-t from-black/75 via-black/35 to-transparent flex items-center justify-center gap-2 text-xs text-white/90">
                <span
                  className="w-3 h-3 rounded-full border border-white/40"
                  style={{ backgroundColor: activeColor.swatchHex }}
                />
                <span className="font-medium text-white">{activeColor.name}</span>
                <span aria-hidden="true">·</span>
                <span>{activeColor.finish}</span>
              </div>
            </>
          ) : (
            <>
              <ProductVisual product={product} selectedColor={activeColor} size="lg" />
              <div className="mt-4 flex items-center gap-2 text-xs text-[#6A6560]">
                <span
                  className="w-3 h-3 rounded-full border border-black/15"
                  style={{ backgroundColor: activeColor.swatchHex }}
                />
                <span className="font-medium text-[#18171A]">{activeColor.name}</span>
                <span aria-hidden="true">·</span>
                <span>{activeColor.finish}</span>
              </div>
            </>
          )}
        </div>

        {/* Right Contiguous Purchase Module */}
        <div className="md:col-span-6 p-7 md:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs text-[#6A6560]">
              <span className="font-semibold tracking-wider text-[#B91C3C]">
                {product.category}
              </span>
              <span aria-hidden="true">·</span>
              <span>{product.volume}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-[#18171A] font-medium tabular-nums">
                <Star className="w-3.5 h-3.5 fill-[#18171A]" aria-hidden="true" />
                {product.rating.toFixed(1)} ({product.reviewCount.toLocaleString('ko-KR')})
              </span>
            </div>

            <div>
              <h2 id="pdp-title" className="text-2xl font-semibold text-[#18171A]">
                {product.name}
              </h2>
              <p className="text-xs tracking-wider text-[#6A6560] mt-0.5">
                {product.englishName}
              </p>
            </div>

            <p className="text-sm text-[#6A6560] leading-relaxed">{product.detailDesc}</p>

            {/* 2-Color Option Picker */}
            <div className="pt-2 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#18171A]">
                  컬러 옵션 ({product.colors.length} {product.colors.length === 1 ? 'COLOR' : 'COLORS'})
                </span>
                <span className="text-[#6A6560]">{activeColor.toneLabel}</span>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {product.colors.map((color) => {
                  const isSelected = color.id === activeColor.id;
                  return (
                    <button
                      key={color.id}
                      type="button"
                      onClick={() => onSelectColor(product.id, color.id)}
                      className={`flex items-start gap-3 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#18171A] bg-[#FAF9F7]'
                          : 'border-[#E6E1DA] bg-white hover:border-[#BDB5AC]'
                      }`}
                    >
                      <span
                        className="w-7 h-7 rounded-full shrink-0 mt-0.5 border border-black/15"
                        style={{ backgroundColor: color.swatchHex }}
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-[#18171A]">
                            {color.name}
                          </span>
                          <span className="text-xs text-[#6A6560]">{color.toneLabel}</span>
                        </div>
                        <p className="text-xs text-[#6A6560] mt-0.5 leading-relaxed">
                          {color.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Price + Stepper + Buy CTA */}
          <div className="pt-4 border-t border-[#E6E1DA] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center border border-[#E6E1DA] rounded-lg">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="수량 감소"
                  className="w-10 h-10 flex items-center justify-center text-[#18171A] hover:bg-[#FAF9F7] cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-10 text-center text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="수량 증가"
                  className="w-10 h-10 flex items-center justify-center text-[#18171A] hover:bg-[#FAF9F7] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              <span className="text-xl font-semibold text-[#18171A] tabular-nums">
                ₩{(product.price * quantity).toLocaleString('ko-KR')}
              </span>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className="w-full py-3.5 px-6 bg-[#18171A] text-white text-sm font-medium rounded-lg hover:bg-[#B91C3C] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span>쇼핑백에 담기</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
