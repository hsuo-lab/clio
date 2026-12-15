import React from 'react';
import { ShoppingBag, Star } from 'lucide-react';
import { Product, ProductColor, assetUrl } from '../data/catalog';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  selectedColorId: string;
  onSelectColor: (productId: string, colorId: string) => void;
  onAddToCart: (product: Product, color: ProductColor) => void;
  onOpenDetail: (product: Product) => void;
  showRank?: boolean;
  displayRank?: number;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  selectedColorId,
  onSelectColor,
  onAddToCart,
  onOpenDetail,
  showRank = false,
  displayRank,
}) => {
  const activeColor =
    product.colors.find((c) => c.id === selectedColorId) ?? product.colors[0];
  const [foundationCardImgFailed, setFoundationCardImgFailed] = React.useState(false);
  const [colorImgFailed, setColorImgFailed] = React.useState(false);

  React.useEffect(() => {
    setColorImgFailed(false);
  }, [activeColor.imageUrl]);

  const isPaletteCutout =
    product.id === 'pro-eye-palette-air' &&
    activeColor.id !== 'roasted-chestnut-cappuccino';

  const cardImageSrc =
    product.id === 'kill-cover-founwear-foundation' && !foundationCardImgFailed
      ? assetUrl('assets/aistudio/image_3ae64534.png')
      : activeColor.imageUrl && !colorImgFailed
        ? activeColor.imageUrl
        : null;

  return (
    <article className="group flex flex-col bg-white border border-[#E6E1DA] rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_32px_rgba(24,23,26,0.06)]">
      {/* Studio Image Stage (~65% visual height) */}
      <div
        onClick={() => onOpenDetail(product)}
        className={`relative aspect-[4/3] w-full flex items-center justify-center cursor-pointer overflow-hidden ${
          isPaletteCutout ? 'bg-white' : 'bg-[#F5F2EE]'
        } ${cardImageSrc ? '' : 'p-6'}`}
      >
        {cardImageSrc && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-16 z-10 bg-gradient-to-b from-white/75 via-white/25 to-transparent"
          />
        )}
        {showRank && (displayRank ?? product.rank) && (
          <span className="absolute top-4 left-4 z-20 text-xs font-semibold tracking-wider text-[#18171A] tabular-nums">
            {displayRank ?? product.rank}위
          </span>
        )}
        <span className="absolute top-4 right-4 z-20 text-[11px] font-medium tracking-wider text-[#18171A]/80">
          {product.colors.length} {product.colors.length === 1 ? 'COLOR' : 'COLORS'}
        </span>
        {cardImageSrc ? (
          <img
            src={cardImageSrc}
            alt={`${product.name} - ${activeColor.name}`}
            referrerPolicy="no-referrer"
            onError={() => {
              if (product.id === 'kill-cover-founwear-foundation') {
                setFoundationCardImgFailed(true);
              } else {
                setColorImgFailed(true);
              }
            }}
            className={`w-full h-full transition-transform duration-300 group-hover:scale-[1.03] ${
              isPaletteCutout ? 'object-contain p-4 pt-9' : 'object-cover'
            }`}
          />
        ) : (
          <div className="transition-transform duration-300 group-hover:scale-[1.03]">
            <ProductVisual product={product} selectedColor={activeColor} size="md" />
          </div>
        )}
      </div>

      {/* Editorial Product Body */}
      <div className="flex flex-col flex-1 p-5 gap-3">
        {/* Clean unboxed metadata */}
        <div className="flex items-center justify-between text-xs text-[#6A6560]">
          <div className="flex items-center gap-1.5">
            <span className="font-semibold tracking-wider text-[#18171A]">{product.category}</span>
            <span aria-hidden="true">·</span>
            <span>{activeColor.toneLabel}</span>
          </div>
          <div className="flex items-center gap-1 tabular-nums">
            <Star className="w-3.5 h-3.5 fill-[#18171A] text-[#18171A]" aria-hidden="true" />
            <span className="font-medium text-[#18171A]">{product.rating.toFixed(1)}</span>
          </div>
        </div>

        {/* Product Title */}
        <div>
          <button
            type="button"
            onClick={() => onOpenDetail(product)}
            className="text-left text-base font-semibold text-[#18171A] hover:text-[#B91C3C] transition-colors leading-snug"
          >
            {product.name}
          </button>
        </div>

        {/* 2-Color Selector Module */}
        <div className="pt-2 border-t border-[#F0ECE6] flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {product.colors.map((color) => {
                const isSelected = color.id === activeColor.id;
                return (
                  <button
                    key={color.id}
                    type="button"
                    onClick={() => onSelectColor(product.id, color.id)}
                    aria-label={`${product.name} ${color.name} 컬러 선택`}
                    aria-pressed={isSelected}
                    className={`relative w-7 h-7 rounded-full transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18171A] ${
                      isSelected
                        ? 'ring-2 ring-[#18171A] ring-offset-2 scale-105'
                        : 'ring-1 ring-[#D8D1C9] hover:scale-105'
                    }`}
                    style={{ backgroundColor: color.swatchHex }}
                    title={color.name}
                  />
                );
              })}
            </div>
            <span className="text-xs font-medium text-[#18171A] truncate max-w-[160px]">
              {activeColor.name}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6A6560]">
            {product.colors.map((color, index) => {
              const isSelected = color.id === activeColor.id;
              return (
                <React.Fragment key={color.id}>
                  {index > 0 && <span aria-hidden="true">/</span>}
                  <button
                    type="button"
                    onClick={() => onSelectColor(product.id, color.id)}
                    className={`truncate transition-colors ${
                      isSelected ? 'text-[#18171A] font-semibold underline underline-offset-4' : 'hover:text-[#18171A]'
                    }`}
                  >
                    {color.name}
                  </button>
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Price & Action Footer */}
        <div className="mt-auto pt-3 flex items-center justify-between gap-3">
          <span className="text-[15px] font-semibold text-[#18171A] tabular-nums">
            ₩{product.price.toLocaleString('ko-KR')}
          </span>
          <button
            type="button"
            onClick={() => onAddToCart(product, activeColor)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#18171A] text-white rounded-lg hover:bg-[#B91C3C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
            <span>담기</span>
          </button>
        </div>
      </div>
    </article>
  );
};
