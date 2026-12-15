import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ImagePlus,
  Loader2,
  Palette,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  Upload,
} from 'lucide-react';
import {
  CollectionId,
  PERSONAL_COLOR_META,
  PERSONAL_COLOR_TONE_LIST,
  PRODUCTS,
  PersonalColorTone,
  Product,
  ProductColor,
} from '../data/catalog';

interface BestColorSwatch {
  name: string;
  hex: string;
}

interface ProductRecommendation {
  productId: string;
  colorId: string;
  reason: string;
}

interface DiagnosisResult {
  isPortraitSuitable: boolean;
  warningMessage?: string;
  seasonType: string;
  seasonCategory: string;
  undertone: string;
  skinToneLevel: string;
  lightingNote: string;
  summary: string;
  bestColors: BestColorSwatch[];
  avoidColors: string[];
  makeupTip: string;
  recommendations: ProductRecommendation[];
}

interface PersonalColorViewProps {
  selectedTone: PersonalColorTone | null;
  onSelectTone: (tone: PersonalColorTone | null) => void;
  onAddToCart: (product: Product, color: ProductColor, quantity?: number) => void;
  onSelectColor: (productId: string, colorId: string) => void;
  onOpenCollection: (collectionId: CollectionId) => void;
  onNavigateHome: () => void;
}

const DEFAULT_RECOMMENDATIONS: ProductRecommendation[] = [
  {
    productId: 'pro-eye-palette-air',
    colorId: 'roasted-chestnut-cappuccino',
    reason: '깊고 맑은 로스팅 브라운 12구 구성으로 가을 웜 톤부터 내추럴 음영 메이크업까지 폭넓게 어우러집니다.',
  },
  {
    productId: 'kill-cover-founwear-foundation',
    colorId: '19n-porcelain',
    reason: '붉은기와 노란기의 균형을 깔끔하게 잡아 웜·쿨 경계 피부에도 화사하고 자연스럽게 밀착됩니다.',
  },
  {
    productId: 'kill-cover-the-new-cushion',
    colorId: 'cushion-lingerie',
    reason: '화사한 로지 아이보리 베이스가 쿨 톤 피부의 칙칙함을 밝혀 맑고 매끈한 피부 표현을 완성합니다.',
  },
];

async function prepareImagePayload(
  file: File,
): Promise<{ imageBase64: string; mimeType: string; previewUrl: string }> {
  const previewUrl = URL.createObjectURL(file);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const imageEl = new Image();
      imageEl.onload = () => resolve(imageEl);
      imageEl.onerror = () => reject(new Error('이미지를 불러올 수 없습니다.'));
      imageEl.src = previewUrl;
    });

    const maxSide = 1024;
    const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
    const targetWidth = Math.max(1, Math.round(img.width * scale));
    const targetHeight = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('이미지 전처리 중 오류가 발생했습니다.');
    }
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
    const base64 = dataUrl.split(',')[1] ?? '';
    return {
      imageBase64: base64,
      mimeType: 'image/jpeg',
      previewUrl,
    };
  } catch (err) {
    URL.revokeObjectURL(previewUrl);
    throw err;
  }
}

const VALID_TONES: PersonalColorTone[] = [
  'SPRING_WARM',
  'SUMMER_COOL',
  'AUTUMN_WARM',
  'WINTER_COOL',
];

function isPersonalColorTone(value: string): value is PersonalColorTone {
  return VALID_TONES.includes(value as PersonalColorTone);
}

export const PersonalColorView: React.FC<PersonalColorViewProps> = ({
  selectedTone,
  onSelectTone,
  onAddToCart,
  onSelectColor,
  onOpenCollection,
  onNavigateHome,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const resultSectionRef = useRef<HTMLElement | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('image/jpeg');
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<DiagnosisResult | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileSelected = async (file: File | undefined) => {
    if (!file) return;
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setErrorMessage('JPG, PNG, WEBP 형식의 이미지 파일만 업로드할 수 있습니다.');
      return;
    }

    setErrorMessage(null);
    setResult(null);

    try {
      const prepared = await prepareImagePayload(file);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(prepared.previewUrl);
      setImageBase64(prepared.imageBase64);
      setMimeType(prepared.mimeType);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : '이미지를 불러오는 중 오류가 발생했습니다.',
      );
    }
  };

  const handleReset = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setImageBase64(null);
    setResult(null);
    setErrorMessage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDiagnose = async () => {
    if (!imageBase64 || isAnalyzing) return;
    setIsAnalyzing(true);
    setErrorMessage(null);
    setResult(null);

    try {
      const res = await fetch('/api/personal-color', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64, mimeType }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          typeof data?.error === 'string'
            ? data.error
            : '퍼스널 컬러 진단 요청에 실패했습니다.',
        );
      }
      const parsed = data as DiagnosisResult;
      setResult(parsed);
      if (parsed.isPortraitSuitable && isPersonalColorTone(parsed.seasonCategory)) {
        onSelectTone(parsed.seasonCategory);
      }
      window.setTimeout(() => {
        resultSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : '진단 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.',
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const toneCuratedRecommendations: ProductRecommendation[] | null = selectedTone
    ? PERSONAL_COLOR_META[selectedTone].rankedProductOrder
        .map((productId) => {
          const product = PRODUCTS.find((p) => p.id === productId);
          if (!product) return null;
          const color =
            product.colors.find((c) => c.recommendedTones?.includes(selectedTone)) ??
            product.colors[0];
          return {
            productId: product.id,
            colorId: color.id,
            reason: `${PERSONAL_COLOR_META[selectedTone].fullName}에 어울리는 ${color.name} 쉐이드 · ${color.description}`,
          };
        })
        .filter((item): item is ProductRecommendation => item !== null)
    : null;

  const activeRecommendationSource =
    result &&
    result.isPortraitSuitable &&
    result.recommendations.length > 0 &&
    (!selectedTone || result.seasonCategory === selectedTone)
      ? result.recommendations
      : toneCuratedRecommendations ?? DEFAULT_RECOMMENDATIONS;

  const resolvedRecommendations = activeRecommendationSource
    .map((rec) => {
      const product = PRODUCTS.find((p) => p.id === rec.productId);
      if (!product) return null;
      const color =
        product.colors.find((c) => c.id === rec.colorId) ?? product.colors[0];
      return { product, color, reason: rec.reason };
    })
    .filter(
      (item): item is { product: Product; color: ProductColor; reason: string } =>
        item !== null,
    );

  return (
    <main className="max-w-[1200px] mx-auto px-6 py-10 space-y-16">
      {/* Back link (same contract as EYES CollectionView) */}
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

      {/* Section 1: Personal Color Hero Split (mirrors CollectionView Section 1) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-white border border-[#E6E1DA] rounded-2xl overflow-hidden">
        <div className="lg:col-span-6 p-8 md:p-12 flex flex-col justify-between gap-8">
          <div className="space-y-4">
            <p className="text-xs font-semibold tracking-[0.18em] text-[#B91C3C]">
              PERSONAL COLOR STUDIO
            </p>
            <h1 className="font-display text-3xl md:text-5xl font-semibold text-[#18171A] leading-tight">
              퍼스널 컬러 진단
            </h1>
            <p className="text-base text-[#6A6560] leading-relaxed max-w-lg">
              얼굴 사진을 올리면 피부 언더톤·명도·채도를 정밀 분석하고, 가장 잘 어울리는 클리오 쉐이드를 추천해 드립니다.
            </p>
          </div>

          <div className="space-y-4 pt-6 border-t border-[#F0ECE6]">
            <div className="flex items-center justify-between text-xs text-[#6A6560]">
              <span className="font-semibold tracking-wider text-[#18171A]">
                IMAGE UPLOAD
              </span>
              <span>JPG · PNG · WEBP</span>
            </div>

            <div className="p-4 rounded-xl bg-[#FAF9F7] border border-[#E6E1DA] space-y-1.5 text-xs text-[#6A6560] leading-relaxed">
              <p className="font-semibold text-[#18171A]">
                {previewUrl
                  ? '사진이 준비되었습니다. 아래 버튼을 눌러 진단을 시작하세요.'
                  : '자연광 아래 메이크업이 진하지 않은 정면 사진을 올려주세요.'}
              </p>
              <p>업로드된 이미지는 퍼스널 컬러 분석에만 사용되며 저장되지 않습니다.</p>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="p-3.5 rounded-xl border border-[#B91C3C]/30 bg-[#FAF5F5] text-xs text-[#B91C3C] font-medium leading-relaxed"
              >
                {errorMessage}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              {!previewUrl ? (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium bg-[#18171A] text-white rounded-lg hover:bg-[#B91C3C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Upload className="w-4 h-4" aria-hidden="true" />
                  <span>이미지 선택하기</span>
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-3 w-full">
                  <button
                    type="button"
                    onClick={handleDiagnose}
                    disabled={isAnalyzing}
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium bg-[#18171A] text-white rounded-lg hover:bg-[#B91C3C] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {isAnalyzing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        <span>퍼스널 컬러 분석 중...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" aria-hidden="true" />
                        <span>퍼스널 컬러 진단하기</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isAnalyzing}
                    className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-medium border border-[#E6E1DA] bg-white text-[#18171A] rounded-lg hover:border-[#18171A] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>사진 변경</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Studio Image Stage (mirrors CollectionView right accent panel) */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center p-10 min-h-[360px] bg-[#F6F1EE]">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => handleFileSelected(e.target.files?.[0])}
            className="hidden"
          />

          {!previewUrl ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                handleFileSelected(e.dataTransfer.files?.[0]);
              }}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              className={`w-full max-w-[380px] aspect-square rounded-xl border-2 border-dashed bg-white/85 flex flex-col items-center justify-center p-8 text-center transition-colors cursor-pointer ${
                isDragging
                  ? 'border-[#B91C3C] bg-white'
                  : 'border-[#D8D1C9] hover:border-[#18171A]'
              }`}
            >
              <div className="w-12 h-12 rounded-full bg-[#FAF9F7] border border-[#E6E1DA] flex items-center justify-center text-[#18171A] mb-4">
                <ImagePlus className="w-5 h-5" aria-hidden="true" />
              </div>
              <p className="text-sm font-semibold text-[#18171A]">
                사진을 드래그하거나 클릭해 업로드
              </p>
              <p className="mt-1.5 text-xs text-[#6A6560] leading-relaxed">
                자연광 정면 사진 권장 · JPG, PNG, WEBP
              </p>
            </div>
          ) : (
            <div className="w-full max-w-[380px] aspect-square overflow-hidden rounded-xl border border-[#E6E1DA] bg-white shadow-sm flex items-center justify-center">
              <img
                src={previewUrl}
                alt="퍼스널 컬러 진단용 이미지"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <p className="mt-4 text-xs font-medium tracking-wider text-[#6A6560]">
            {result && result.isPortraitSuitable
              ? `${result.seasonType} · ${result.undertone}`
              : previewUrl
                ? '진단 대기 중 · 클릭하여 사진 변경 가능'
                : 'PERSONAL COLOR ANALYSIS'}
          </p>
        </div>
      </section>

      {/* Section 2: Unsuitable Image Notice OR Full Diagnosis Result */}
      {result && !result.isPortraitSuitable && (
        <section ref={resultSectionRef} className="space-y-6">
          <div className="border-b border-[#E6E1DA] pb-4">
            <p className="text-xs font-semibold tracking-[0.16em] text-[#B91C3C]">
              IMAGE CHECK
            </p>
            <h2 className="mt-1 font-display text-2xl md:text-3xl font-semibold text-[#18171A]">
              피부 톤을 판단하기 어려운 이미지입니다
            </h2>
          </div>

          <div className="p-6 md:p-8 bg-white border border-[#E6E1DA] rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-[#6A6560] leading-relaxed">
              {result.warningMessage ||
                '얼굴 또는 피부 톤이 잘 보이는 밝은 사진으로 다시 업로드해 주세요.'}
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-[#18171A] text-white rounded-lg hover:bg-[#B91C3C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>다른 사진 올리기</span>
            </button>
          </div>
        </section>
      )}

      {result && result.isPortraitSuitable && (
          <section ref={resultSectionRef} className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E6E1DA] pb-4">
              <div>
                <p className="text-xs font-semibold tracking-[0.16em] text-[#B91C3C]">
                  DIAGNOSIS RESULT
                </p>
                <h2 className="mt-1 font-display text-2xl md:text-3xl font-semibold text-[#18171A]">
                  {result.seasonType}
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-xs text-[#6A6560]">{result.lightingNote}</p>
                <button
                  type="button"
                  onClick={onNavigateHome}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#18171A] text-white rounded-lg hover:bg-[#B91C3C] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>내 톤 맞춤 배너·랭킹 보기</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Summary & Tone Badges */}
              <div className="lg:col-span-5 p-6 md:p-8 bg-white border border-[#E6E1DA] rounded-2xl flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2 text-xs">
                    <span className="px-3 py-1 rounded-md bg-[#FAF9F7] border border-[#E6E1DA] font-semibold text-[#18171A]">
                      {result.undertone}
                    </span>
                    <span className="px-3 py-1 rounded-md bg-[#FAF9F7] border border-[#E6E1DA] font-semibold text-[#18171A]">
                      추천 호수 · {result.skinToneLevel}
                    </span>
                  </div>
                  <p className="text-sm text-[#6A6560] leading-relaxed">
                    {result.summary}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#F0ECE6] space-y-2">
                  <p className="text-xs font-semibold tracking-wider text-[#18171A]">
                    MAKEUP STYLING TIP
                  </p>
                  <p className="text-xs text-[#6A6560] leading-relaxed">
                    {result.makeupTip}
                  </p>
                  {result.avoidColors.length > 0 && (
                    <p className="text-xs text-[#18171A] pt-1">
                      <span className="text-[#6A6560]">피하면 좋은 컬러 · </span>
                      <span className="font-medium">
                        {result.avoidColors.join(' · ')}
                      </span>
                    </p>
                  )}
                </div>
              </div>

              {/* Best Color Drapes */}
              <div className="lg:col-span-7 p-6 md:p-8 bg-white border border-[#E6E1DA] rounded-2xl space-y-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#18171A]">
                    <Palette className="w-4 h-4 text-[#B91C3C]" aria-hidden="true" />
                    <span>BEST COLOR DRAPES</span>
                  </div>
                  <span className="text-xs text-[#6A6560]">베스트 어울림 컬러 4종</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {result.bestColors.slice(0, 4).map((swatch, idx) => (
                    <div
                      key={`${swatch.name}-${idx}`}
                      className="rounded-xl border border-[#E6E1DA] overflow-hidden bg-[#FAF9F7]"
                    >
                      <div
                        className="h-28 w-full border-b border-black/5"
                        style={{ backgroundColor: swatch.hex }}
                      />
                      <div className="p-3">
                        <p className="text-xs font-semibold text-[#18171A] truncate">
                          {swatch.name}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#6A6560] uppercase tabular-nums">
                          {swatch.hex}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
      )}

      {/* Section: 제품 추천 */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E6E1DA] pb-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-[#6A6560]">
              {selectedTone ? `${PERSONAL_COLOR_META[selectedTone].kicker}` : 'CURATED SHADES'}
            </p>
            <h2 className="mt-1 font-display text-2xl md:text-3xl font-semibold text-[#18171A]">
              {selectedTone ? `${PERSONAL_COLOR_META[selectedTone].fullName} 제품 추천` : '제품 추천'}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {selectedTone && (
              <button
                type="button"
                onClick={onNavigateHome}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#18171A] text-white rounded-lg hover:bg-[#B91C3C] transition-colors cursor-pointer"
              >
                <span>홈에서 배너·랭킹 보기</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
            {result && result.isPortraitSuitable && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border border-[#E6E1DA] bg-white text-[#18171A] rounded-lg hover:border-[#18171A] transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>다른 사진으로 다시 진단하기</span>
              </button>
            )}
          </div>
        </div>

        {/* Manual Tone Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-white border border-[#E6E1DA]">
          <span className="text-xs font-semibold text-[#18171A]">
            톤 직접 선택하기
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectTone(null)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                selectedTone === null
                  ? 'bg-[#18171A] text-white border-[#18171A]'
                  : 'bg-[#FAF9F7] text-[#6A6560] border-[#E6E1DA] hover:text-[#18171A]'
              }`}
            >
              전체
            </button>
            {PERSONAL_COLOR_TONE_LIST.map((tone) => {
              const isSelected = selectedTone === tone.id;
              return (
                <button
                  key={tone.id}
                  type="button"
                  onClick={() => onSelectTone(tone.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#18171A] text-white border-[#18171A]'
                      : 'bg-[#FAF9F7] text-[#18171A] border-[#E6E1DA] hover:border-[#18171A]'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                    style={{ backgroundColor: tone.accentHex }}
                  />
                  <span>{tone.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {resolvedRecommendations.map(({ product, color, reason }) => (
            <div
              key={`${product.id}-${color.id}`}
              className="p-6 bg-white border border-[#E6E1DA] rounded-xl flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-[#6A6560]">
                  <span className="font-semibold tracking-wider text-[#B91C3C]">
                    {product.category}
                  </span>
                  <span className="tabular-nums font-semibold text-[#18171A]">
                    ₩{product.price.toLocaleString('ko-KR')}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className="w-10 h-10 rounded-full border border-black/15 shrink-0"
                    style={{ backgroundColor: color.swatchHex }}
                  />
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold text-[#18171A] truncate">
                      {product.name}
                    </h3>
                    <p className="text-xs font-medium text-[#6A6560] truncate">
                      {color.name} · {color.toneLabel}
                    </p>
                  </div>
                </div>

                <p className="text-sm text-[#6A6560] leading-relaxed">{reason}</p>
              </div>

              <div className="pt-4 border-t border-[#F0ECE6] flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onSelectColor(product.id, color.id);
                    onOpenCollection(product.collectionId);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium border border-[#E6E1DA] text-[#18171A] rounded-lg hover:border-[#18171A] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>보러가기</span>
                  <ArrowRight className="w-3 h-3" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onAddToCart(product, color, 1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#18171A] text-white rounded-lg hover:bg-[#B91C3C] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>담기</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
};
