import React, { useMemo, useState } from 'react';
import { ArrowLeft, ShoppingBag, Star } from 'lucide-react';
import {
  COLLECTION_REVIEWS,
  COLLECTIONS,
  CollectionId,
  PRODUCTS,
  Product,
  ProductColor,
  ProductReview,
  assetUrl,
} from '../data/catalog';
import { ProductVisual } from './ProductVisual';

interface CollectionViewProps {
  collectionId: CollectionId;
  selectedColors: Record<string, string>;
  onSelectColor: (productId: string, colorId: string) => void;
  onAddToCart: (product: Product, color: ProductColor) => void;
  onBuyNow?: (product: Product, color: ProductColor) => void;
  onOpenDetail: (product: Product) => void;
  onNavigateHome: () => void;
  onSelectCollection?: (id: CollectionId) => void;
}

export const CollectionView: React.FC<CollectionViewProps> = ({
  collectionId,
  selectedColors,
  onSelectColor,
  onAddToCart,
  onBuyNow,
  onOpenDetail,
  onNavigateHome,
}) => {
  const meta = COLLECTIONS[collectionId];
  const heroProduct = PRODUCTS.find((p) => p.id === meta.heroProductId) ?? PRODUCTS[0];
  const activeHeroColorId = selectedColors[heroProduct.id] ?? heroProduct.colors[0].id;
  const activeHeroColor =
    heroProduct.colors.find((c) => c.id === activeHeroColorId) ?? heroProduct.colors[0];

  const [reviewFilterColorId, setReviewFilterColorId] = useState<string>('ALL');
  const [customReviews, setCustomReviews] = useState<ProductReview[]>([]);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewSkinTone, setReviewSkinTone] = useState('');
  const [reviewColorId, setReviewColorId] = useState(heroProduct.colors[0].id);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewContent, setReviewContent] = useState('');
  const [baseHeroImgFailed, setBaseHeroImgFailed] = useState(false);
  const [baseSecondCardImgFailed, setBaseSecondCardImgFailed] = useState(false);

  React.useEffect(() => {
    setReviewFilterColorId('ALL');
    setReviewColorId(heroProduct.colors[0].id);
    setShowReviewForm(false);
  }, [collectionId, heroProduct]);

  const allReviews = useMemo(() => {
    const base = COLLECTION_REVIEWS[collectionId] ?? [];
    const added = customReviews.filter((r) => r.collectionId === collectionId);
    return [...added, ...base];
  }, [collectionId, customReviews]);

  const filteredReviews = useMemo(() => {
    if (reviewFilterColorId === 'ALL') return allReviews;
    return allReviews.filter((r) => r.colorId === reviewFilterColorId);
  }, [allReviews, reviewFilterColorId]);

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTitle.trim() || !reviewContent.trim()) return;
    const chosenColor =
      heroProduct.colors.find((c) => c.id === reviewColorId) ?? heroProduct.colors[0];
    const newReview: ProductReview = {
      id: `rev-custom-${Date.now()}`,
      collectionId,
      author: reviewAuthor.trim() || '클럽 클리오 멤버',
      skinTone: reviewSkinTone.trim() || chosenColor.toneLabel,
      colorId: chosenColor.id,
      colorName: chosenColor.name,
      colorHex: chosenColor.swatchHex,
      rating: reviewRating,
      date: '2026.11.16',
      title: reviewTitle.trim(),
      content: reviewContent.trim(),
    };
    setCustomReviews((prev) => [newReview, ...prev]);
    setReviewTitle('');
    setReviewContent('');
    setReviewAuthor('');
    setReviewSkinTone('');
    setShowReviewForm(false);
  };

  return (
    <main className="max-w-[1200px] mx-auto px-6 py-10 space-y-16">
      {/* Back link */}
      <div>
        <button
          type="button"
          onClick={onNavigateHome}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#6A6560] hover:text-[#18171A] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>홈으로</span>
        </button>
      </div>

      {/* Section 1: Collection Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-white border border-[#E6E1DA] rounded-2xl overflow-hidden">
        <div className="lg:col-span-6 p-8 md:p-12 flex flex-col justify-between gap-8">
          <div className="space-y-4">
            <p className="text-xs font-semibold tracking-[0.18em] text-[#B91C3C]">
              {meta.kicker}
            </p>
            <h1 className="font-display text-3xl md:text-5xl font-semibold text-[#18171A] leading-tight">
              {meta.title}
            </h1>
            <p className="text-base text-[#6A6560] border-[#47403e] leading-relaxed max-w-lg">
              {collectionId === 'collection-eye'
                ? '톤에 맞게 쓰는 프로 아이 팔레트 에어'
                : meta.subtitle}
            </p>
          </div>

          <div className="space-y-4 pt-6 border-t border-[#F0ECE6]">
            <div className="flex items-center justify-between text-xs text-[#6A6560]">
              <span className="font-semibold tracking-wider text-[#18171A]">COLOR SELECTION</span>
            </div>

            <div
              className={`grid grid-cols-1 gap-3 ${
                heroProduct.colors.length === 1
                  ? 'sm:grid-cols-1 max-w-xs'
                  : heroProduct.colors.length >= 3
                    ? 'sm:grid-cols-3'
                    : 'sm:grid-cols-2'
              }`}
            >
              {heroProduct.colors.map((color) => {
                const isSelected = color.id === activeHeroColor.id;
                return (
                  <button
                    key={color.id}
                    type="button"
                    onClick={() => onSelectColor(heroProduct.id, color.id)}
                    className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#18171A] bg-[#FAF9F7]'
                        : 'border-[#E6E1DA] bg-white hover:border-[#BDB5AC]'
                    }`}
                  >
                    <span
                      className="w-8 h-8 rounded-full shrink-0 border border-black/10"
                      style={{ backgroundColor: color.swatchHex }}
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#18171A] truncate">{color.name}</p>
                      <p className="text-xs text-[#6A6560] truncate">{color.toneLabel}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-semibold text-[#18171A] tabular-nums">
                  ₩{heroProduct.price.toLocaleString('ko-KR')}
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  onBuyNow
                    ? onBuyNow(heroProduct, activeHeroColor)
                    : onAddToCart(heroProduct, activeHeroColor)
                }
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium bg-[#18171A] text-white rounded-lg hover:bg-[#B91C3C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                <span>구매하기</span>
              </button>
            </div>
          </div>
        </div>

        <div
          className="lg:col-span-6 flex flex-col items-center justify-center p-10 min-h-[340px] transition-colors duration-300 cursor-pointer"
          style={{ backgroundColor: meta.accentBg }}
          onClick={() => onOpenDetail(heroProduct)}
        >
          {collectionId === 'collection-base' && !baseHeroImgFailed ? (
            <div className="w-full max-w-[380px] aspect-square overflow-hidden rounded-xl border border-[#E6E1DA] bg-white shadow-sm flex items-center justify-center">
              <img
                src={assetUrl('assets/aistudio/image_3ae64534.png')}
                alt={`${heroProduct.name} - ${activeHeroColor.name}`}
                referrerPolicy="no-referrer"
                onError={() => setBaseHeroImgFailed(true)}
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <ProductVisual product={heroProduct} selectedColor={activeHeroColor} size="lg" />
          )}
          <p className="mt-4 text-xs font-medium tracking-wider text-[#6A6560]">
            {activeHeroColor.name} · {activeHeroColor.finish}
          </p>
        </div>
      </section>

      {/* Section 2: COLOR TYPE — Vertical Layout (상품 이미지 → 각 컬러 발색 → 설명) */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E6E1DA] pb-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-[#6A6560]">COLOR TYPE</p>
            <h2 className="mt-1 font-display text-2xl md:text-3xl font-semibold text-[#18171A]">
              컬러별 발색
            </h2>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          {heroProduct.colors.map((color, idx) => {
            if (collectionId === 'collection-base' && idx < 4) {
              return null;
            }
            const isSelected = color.id === activeHeroColor.id;
            return (
              <article
                key={color.id}
                onClick={() => onSelectColor(heroProduct.id, color.id)}
                className={`p-6 md:p-8 rounded-2xl border bg-white transition-all cursor-pointer flex flex-col gap-6 ${
                  isSelected
                    ? 'border-[#18171A]'
                    : 'border-[#E6E1DA] hover:border-[#BDB5AC]'
                }`}
              >
                {/* 1. 컬러 헤더 */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0ECE6] pb-4">
                  {collectionId !== 'collection-base' && (
                    <div className="flex items-center gap-3">
                      <span
                        className="w-6 h-6 rounded-full border border-black/10 shrink-0"
                        style={{ backgroundColor: color.swatchHex }}
                      />
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-[#B91C3C] tabular-nums">
                          COLOR 0{idx + 1}
                        </span>
                        <h3 className="text-lg font-semibold text-[#18171A]">{color.name}</h3>
                      </div>
                    </div>
                  )}
                  <span className="text-xs text-[#6A6560]">
                    {color.toneLabel} · {color.finish}
                  </span>
                </div>

                {/* 2. 상품 이미지 (세로 배치) */}
                {collectionId === 'collection-base' &&
                color.id === '21n-linen' &&
                !baseSecondCardImgFailed ? (
                  <div className="w-fit max-w-full mx-auto overflow-hidden rounded-xl border border-[#E6E1DA] bg-white shadow-sm">
                    <img
                      src={assetUrl('assets/aistudio/image_8bd6f3b1.png')}
                      alt={`${heroProduct.name} ${color.name} 쉐이드 발색`}
                      referrerPolicy="no-referrer"
                      onError={() => setBaseSecondCardImgFailed(true)}
                      className="block max-w-full max-h-[540px] w-auto h-auto"
                    />
                  </div>
                ) : (
                  <div className="w-full rounded-xl bg-[#F5F2EE] py-8 px-6 flex items-center justify-center">
                    <ProductVisual product={heroProduct} selectedColor={color} size="lg" />
                  </div>
                )}

                {!(collectionId === 'collection-base' && color.id === '21n-linen') && (
                  <>
                    {/* 3. 발색 스와치 (세로 배치) */}
                    <div className="space-y-3">
                      <p className="text-xs font-semibold tracking-wider text-[#18171A]">
                        발색 · SHADE SWATCH
                      </p>
                      {color.swatchImageUrl ? (
                        <div className="w-full overflow-hidden rounded-xl border border-[#E6E1DA] bg-[#FAF5F0]">
                          <img
                            src={color.swatchImageUrl}
                            alt={`${color.name} 전 컬러 발색 스와치`}
                            referrerPolicy="no-referrer"
                            className="w-full h-auto block object-cover"
                          />
                        </div>
                      ) : color.palettePans ? (
                        <div className="grid grid-cols-6 sm:grid-cols-12 gap-2">
                          {color.palettePans.map((hex, pIdx) => (
                            <div key={pIdx} className="flex flex-col items-center gap-1.5">
                              <div
                                className="w-full aspect-square rounded-md border border-black/10"
                                style={{ backgroundColor: hex }}
                                title={`${color.name} ${pIdx + 1}호`}
                              />
                              <span className="text-[11px] text-[#6A6560] tabular-nums">
                                {String(pIdx + 1).padStart(2, '0')}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="flex items-center gap-3 p-3 rounded-lg bg-[#FAF9F7] border border-[#E6E1DA]">
                            <span
                              className="w-12 h-8 rounded-md border border-black/10 shrink-0"
                              style={{ backgroundColor: color.swatchHex }}
                            />
                            <div className="text-xs">
                              <p className="font-semibold text-[#18171A]">메인 발색</p>
                              <p className="text-[#6A6560]">{color.toneLabel}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3 p-3 rounded-lg bg-[#FAF9F7] border border-[#E6E1DA]">
                            <span
                              className="w-12 h-8 rounded-md border border-black/10 shrink-0"
                              style={{
                                background: `linear-gradient(90deg, ${color.swatchHex} 0%, ${color.secondaryHex} 100%)`,
                              }}
                            />
                            <div className="text-xs">
                              <p className="font-semibold text-[#18171A]">레이어링 딥 톤</p>
                              <p className="text-[#6A6560]">{color.finish}</p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* 4. 컬러 설명 (세로 배치) */}
                    <div className="pt-4 border-t border-[#F0ECE6]">
                      <p className="text-sm text-[#6A6560] leading-relaxed">
                        {color.description}
                      </p>
                    </div>
                  </>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Section 3: COLLECTION POINT */}
      <section className="space-y-6">
        <div className="border-b border-[#E6E1DA] pb-4">
          <h2 className="font-display text-2xl md:text-3xl font-semibold text-[#18171A]">
            COLLECTION POINT
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {meta.points.map((pt) => (
            <div
              key={pt.index}
              className="p-6 bg-white border border-[#E6E1DA] rounded-xl space-y-3"
            >
              <span className="text-xs font-semibold tracking-widest text-[#B91C3C] tabular-nums">
                {pt.index}.
              </span>
              <h3 className="text-base font-semibold text-[#18171A]">{pt.title}</h3>
              <p className="text-sm text-[#6A6560] leading-relaxed">{pt.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 4: REVIEWS (고객 리뷰) */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E6E1DA] pb-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-[#6A6560]">REVIEWS</p>
            <h2 className="mt-1 font-display text-2xl md:text-3xl font-semibold text-[#18171A]">
              멤버 리뷰
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-1.5 text-sm text-[#18171A] tabular-nums">
              <Star className="w-4 h-4 fill-[#18171A] text-[#18171A]" aria-hidden="true" />
              <span className="font-semibold">{heroProduct.rating.toFixed(1)}</span>
              <span className="text-[#6A6560]">
                · {(heroProduct.reviewCount + customReviews.filter((r) => r.collectionId === collectionId).length).toLocaleString('ko-KR')}개 리뷰
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowReviewForm((prev) => !prev)}
              className="px-4 py-2 text-xs font-medium border border-[#18171A] text-[#18171A] rounded-lg hover:bg-[#18171A] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {showReviewForm ? '작성 닫기' : '리뷰 작성'}
            </button>
          </div>
        </div>

        {/* Color Filter Tabs for Reviews */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F0ECE6] rounded-lg w-fit">
          <button
            type="button"
            onClick={() => setReviewFilterColorId('ALL')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              reviewFilterColorId === 'ALL'
                ? 'bg-white text-[#18171A] shadow-xs'
                : 'text-[#6A6560] hover:text-[#18171A]'
            }`}
          >
            전체 컬러
          </button>
          {heroProduct.colors.map((color) => {
            const isActive = reviewFilterColorId === color.id;
            return (
              <button
                key={color.id}
                type="button"
                onClick={() => setReviewFilterColorId(color.id)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-white text-[#18171A] shadow-xs'
                    : 'text-[#6A6560] hover:text-[#18171A]'
                }`}
              >
                {color.name}
              </button>
            );
          })}
        </div>

        {/* Interactive Review Form */}
        {showReviewForm && (
          <form
            onSubmit={handleSubmitReview}
            className="p-6 bg-white border border-[#E6E1DA] rounded-xl space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#18171A]">
                  구매 컬러
                </label>
                <select
                  value={reviewColorId}
                  onChange={(e) => setReviewColorId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#E6E1DA] rounded-lg bg-[#FAF9F7] text-[#18171A]"
                >
                  {heroProduct.colors.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#18171A]">
                  작성자
                </label>
                <input
                  type="text"
                  value={reviewAuthor}
                  onChange={(e) => setReviewAuthor(e.target.value)}
                  placeholder="닉네임 (선택)"
                  className="w-full px-3 py-2 text-sm border border-[#E6E1DA] rounded-lg bg-[#FAF9F7] text-[#18171A]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#18171A]">
                  퍼스널 톤 / 피부 타입
                </label>
                <input
                  type="text"
                  value={reviewSkinTone}
                  onChange={(e) => setReviewSkinTone(e.target.value)}
                  placeholder="예: 가을 웜 뮤트"
                  className="w-full px-3 py-2 text-sm border border-[#E6E1DA] rounded-lg bg-[#FAF9F7] text-[#18171A]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="sm:col-span-3 space-y-1.5">
                <label className="block text-xs font-semibold text-[#18171A]">
                  한 줄 요약
                </label>
                <input
                  type="text"
                  required
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  placeholder="사용 후기를 한 줄로 남겨주세요"
                  className="w-full px-3 py-2 text-sm border border-[#E6E1DA] rounded-lg bg-[#FAF9F7] text-[#18171A]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#18171A]">
                  평점
                </label>
                <select
                  value={reviewRating}
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm border border-[#E6E1DA] rounded-lg bg-[#FAF9F7] text-[#18171A]"
                >
                  {[5, 4, 3, 2, 1].map((score) => (
                    <option key={score} value={score}>
                      {score}점
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#18171A]">
                상세 리뷰
              </label>
              <textarea
                required
                rows={3}
                value={reviewContent}
                onChange={(e) => setReviewContent(e.target.value)}
                placeholder="발색, 밀착력, 지속력에 대한 솔직한 후기를 작성해주세요."
                className="w-full px-3 py-2 text-sm border border-[#E6E1DA] rounded-lg bg-[#FAF9F7] text-[#18171A]"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-5 py-2.5 text-xs font-medium bg-[#18171A] text-white rounded-lg hover:bg-[#B91C3C] transition-colors cursor-pointer"
              >
                리뷰 등록
              </button>
            </div>
          </form>
        )}

        {/* Review Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredReviews.map((review) => (
            <article
              key={review.id}
              className="p-6 bg-white border border-[#E6E1DA] rounded-xl flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-[#6A6560]">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                      style={{ backgroundColor: review.colorHex }}
                    />
                    <span className="font-semibold text-[#18171A]">
                      {review.colorName}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 tabular-nums text-[#18171A] font-medium">
                    <Star className="w-3.5 h-3.5 fill-[#18171A]" aria-hidden="true" />
                    <span>{review.rating.toFixed(1)}</span>
                  </div>
                </div>

                <h3 className="text-base font-semibold text-[#18171A]">
                  {review.title}
                </h3>
                <p className="text-sm text-[#6A6560] leading-relaxed">
                  {review.content}
                </p>
              </div>

              <div className="pt-3 border-t border-[#F0ECE6] flex items-center justify-between text-xs text-[#6A6560]">
                <span>
                  {review.author} · {review.skinTone}
                </span>
                <span className="tabular-nums">{review.date}</span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
};
