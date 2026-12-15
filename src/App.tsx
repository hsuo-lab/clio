import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight, Menu, Search, ShoppingBag, Sparkles, X } from 'lucide-react';
import {
  COLLECTIONS,
  CollectionId,
  HERO_SLIDES,
  NavCategory,
  PERSONAL_COLOR_META,
  PERSONAL_COLOR_TONE_LIST,
  PRODUCTS,
  PersonalColorTone,
  Product,
  ProductColor,
  assetUrl,
} from './data/catalog';
import { ProductVisual } from './components/ProductVisual';
import { ProductCard } from './components/ProductCard';
import { CollectionView } from './components/CollectionView';
import { CartDrawer, CartItem } from './components/CartDrawer';
import { PersonalColorView } from './components/PersonalColorView';

const NAV_ITEMS: Array<{ id: NavCategory; label: string; href: string }> = [
  { id: 'NEW', label: 'NEW', href: '#new' },
  { id: 'BEST', label: 'BEST', href: '#best' },
  { id: 'EYES', label: 'EYES', href: '#eyes' },
  { id: 'CUSHION', label: 'CUSHION', href: '#cushion' },
];

const HERO_INTERVAL_MS = 5000;

export default function App() {
  const [activeCollection, setActiveCollection] = useState<CollectionId | null>(null);
  const [heroIndex, setHeroIndex] = useState(0);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);
  const [isHeroPaused, setIsHeroPaused] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const [activeNav, setActiveNav] = useState<NavCategory | null>(null);
  const [selectedColors, setSelectedColors] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const product of PRODUCTS) {
      initial[product.id] = product.colors[0].id;
    }
    return initial;
  });

  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [foundationBannerImgFailed, setFoundationBannerImgFailed] = useState(false);
  const [heroColorImgFailed, setHeroColorImgFailed] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [activePersonalColor, setActivePersonalColor] = useState(false);
  const [selectedTone, setSelectedTone] = useState<PersonalColorTone | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement | null>(null);

  // Sync URL hash for collection & section navigation
  useEffect(() => {
    const applyHash = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash === 'collection-eye' || hash === 'collection-base') {
        setActivePersonalColor(false);
        setActiveCollection(hash);
        setActiveNav(hash === 'collection-eye' ? 'EYES' : 'CUSHION');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (hash === 'personal-color') {
        setActiveCollection(null);
        setActivePersonalColor(true);
        setActiveNav(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (hash === 'new') {
        setActivePersonalColor(false);
        setActiveCollection(null);
        setActiveNav('NEW');
        setHeroIndex(0);
      } else if (hash === 'best') {
        setActivePersonalColor(false);
        setActiveCollection(null);
        setActiveNav('BEST');
      } else if (hash === 'eyes') {
        setActivePersonalColor(false);
        setActiveCollection('collection-eye');
        setActiveNav('EYES');
      } else if (hash === 'cushion') {
        setActivePersonalColor(false);
        setActiveCollection('collection-base');
        setActiveNav('CUSHION');
      } else if (hash === 'home' || hash === '') {
        setActivePersonalColor(false);
        setActiveCollection(null);
        setActiveNav(null);
      }
    };

    applyHash();
    window.addEventListener('hashchange', applyHash);
    return () => window.removeEventListener('hashchange', applyHash);
  }, []);

  // Auto-hide toast feedback
  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2400);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  // Close search dropdown on outside click or Escape key
  useEffect(() => {
    if (!searchOpen) return;
    const handleMouseDown = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setSearchOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [searchOpen]);

  // Auto-advance hero slide over time (pauses on hover/focus, overlays, or active tone filter)
  useEffect(() => {
    if (
      activeCollection ||
      activePersonalColor ||
      selectedTone ||
      cartOpen ||
      searchOpen ||
      isHeroPaused
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setSlideDirection(1);
      setHeroIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, HERO_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [
    activeCollection,
    activePersonalColor,
    selectedTone,
    cartOpen,
    searchOpen,
    isHeroPaused,
    heroIndex,
  ]);

  const handleSelectColor = (productId: string, colorId: string) => {
    setSelectedColors((prev) => ({ ...prev, [productId]: colorId }));
  };

  const handleSelectTone = (tone: PersonalColorTone | null) => {
    setSelectedTone(tone);
    if (tone) {
      const meta = PERSONAL_COLOR_META[tone];
      const targetSlideIdx = HERO_SLIDES.indexOf(meta.heroCollectionId);
      if (targetSlideIdx >= 0) {
        setSlideDirection(targetSlideIdx >= heroIndex ? 1 : -1);
        setHeroIndex(targetSlideIdx);
      }
      setSelectedColors((prev) => {
        const next = { ...prev };
        for (const product of PRODUCTS) {
          if (product.id === meta.heroProductId) {
            next[product.id] = meta.heroColorId;
          } else {
            const matched = product.colors.find((c) =>
              c.recommendedTones?.includes(tone),
            );
            next[product.id] = matched ? matched.id : product.colors[0].id;
          }
        }
        return next;
      });
    } else {
      setSelectedColors(() => {
        const reset: Record<string, string> = {};
        for (const product of PRODUCTS) {
          reset[product.id] = product.colors[0].id;
        }
        return reset;
      });
    }
  };

  const handleAddToCart = (
    product: Product,
    color: ProductColor,
    quantity = 1,
  ) => {
    setCartItems((prev) => {
      const existingIdx = prev.findIndex(
        (item) => item.product.id === product.id && item.color.id === color.id,
      );
      if (existingIdx >= 0) {
        const next = [...prev];
        next[existingIdx] = {
          ...next[existingIdx],
          quantity: next[existingIdx].quantity + quantity,
        };
        return next;
      }
      return [...prev, { product, color, quantity }];
    });
    setToastMessage(`${product.name} (${color.name}) 쇼핑백에 담았습니다.`);
  };

  const handleUpdateQuantity = (
    productId: string,
    colorId: string,
    delta: number,
  ) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.product.id === productId && item.color.id === colorId
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveItem = (productId: string, colorId: string) => {
    setCartItems((prev) =>
      prev.filter(
        (item) => !(item.product.id === productId && item.color.id === colorId),
      ),
    );
  };

  const handleNavigateHome = () => {
    setActivePersonalColor(false);
    setActiveCollection(null);
    setActiveNav(null);
    setMobileMenuOpen(false);
    window.history.replaceState(null, '', '#home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenCollection = (id: CollectionId) => {
    setActivePersonalColor(false);
    setActiveCollection(id);
    setActiveNav(id === 'collection-eye' ? 'EYES' : 'CUSHION');
    setMobileMenuOpen(false);
    window.history.replaceState(null, '', `#${id}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenPersonalColor = () => {
    setActiveCollection(null);
    setActivePersonalColor(true);
    setActiveNav(null);
    setMobileMenuOpen(false);
    window.history.replaceState(null, '', '#personal-color');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavClick = (navId: NavCategory) => {
    setActiveNav(navId);
    setMobileMenuOpen(false);
    if (navId === 'EYES') {
      handleOpenCollection('collection-eye');
      return;
    }
    if (navId === 'CUSHION') {
      handleOpenCollection('collection-base');
      return;
    }
    setActivePersonalColor(false);
    setActiveCollection(null);
    window.history.replaceState(null, '', `#${navId.toLowerCase()}`);
    if (navId === 'NEW') {
      setHeroIndex(0);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    window.setTimeout(() => {
      const el = document.getElementById('best-ranking');
      el?.scrollIntoView({ behavior: 'smooth' });
    }, 40);
  };

  const selectedToneMeta = selectedTone ? PERSONAL_COLOR_META[selectedTone] : null;

  const displayedRankingProducts = useMemo(() => {
    if (!selectedTone) {
      return PRODUCTS.filter((p) => p.rank !== undefined).sort(
        (a, b) => (a.rank ?? 99) - (b.rank ?? 99),
      );
    }

    const order = PERSONAL_COLOR_META[selectedTone].rankedProductOrder;
    return order
      .map((productId) => {
        const product = PRODUCTS.find((p) => p.id === productId);
        if (!product) return null;
        const matchedColors = product.colors.filter((c) =>
          c.recommendedTones?.includes(selectedTone),
        );
        return {
          ...product,
          colors: matchedColors.length > 0 ? matchedColors : product.colors,
        };
      })
      .filter((p): p is Product => p !== null);
  }, [selectedTone]);

  const currentHeroCollectionId = HERO_SLIDES[heroIndex];
  const currentHeroMeta = COLLECTIONS[currentHeroCollectionId];
  const currentHeroProduct =
    PRODUCTS.find((p) => p.id === currentHeroMeta.heroProductId) ?? PRODUCTS[0];
  const currentHeroColors = useMemo(() => {
    if (!selectedTone) return currentHeroProduct.colors;
    const matched = currentHeroProduct.colors.filter((c) =>
      c.recommendedTones?.includes(selectedTone),
    );
    return matched.length > 0 ? matched : currentHeroProduct.colors;
  }, [currentHeroProduct, selectedTone]);

  const currentHeroColorId = selectedColors[currentHeroProduct.id];
  const currentHeroColor =
    currentHeroColors.find((c) => c.id === currentHeroColorId) ??
    currentHeroColors[0];

  useEffect(() => {
    setHeroColorImgFailed(false);
  }, [currentHeroColor.imageUrl]);

  const currentHeroFullBleedImage =
    currentHeroCollectionId === 'collection-base' && !foundationBannerImgFailed
      ? assetUrl('assets/aistudio/image_c3528ab4.png')
      : currentHeroCollectionId === 'collection-eye' &&
          currentHeroColor.id === 'roasted-chestnut-cappuccino' &&
          currentHeroColor.imageUrl &&
          !heroColorImgFailed
        ? currentHeroColor.imageUrl
        : null;

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return PRODUCTS;
    return PRODUCTS.filter((product) => {
      const inProduct =
        product.name.toLowerCase().includes(q) ||
        product.englishName.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        product.shortDesc.toLowerCase().includes(q);
      const inColor = product.colors.some(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.code.toLowerCase().includes(q) ||
          c.toneLabel.toLowerCase().includes(q),
      );
      return inProduct || inColor;
    });
  }, [searchQuery]);

  const handleSelectSearchResult = (product: Product) => {
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      const matchedColor = product.colors.find(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.code.toLowerCase().includes(q) ||
          c.toneLabel.toLowerCase().includes(q),
      );
      if (matchedColor) {
        handleSelectColor(product.id, matchedColor.id);
      }
    }
    handleOpenCollection(product.collectionId);
    setSearchOpen(false);
  };

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div id="home" className="min-h-screen flex flex-col bg-[#FAF9F7] text-[#18171A]">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-[#FAF9F7]/95 backdrop-blur-sm border-b border-[#E6E1DA]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2.5 sm:gap-4 md:gap-6">
          {/* Zone 1: Mobile Hamburger + Brand Wordmark */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? '메뉴 닫기' : '메뉴 열기'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              className="md:hidden w-9 h-9 rounded-lg border border-[#E6E1DA] bg-white flex items-center justify-center text-[#18171A] hover:border-[#18171A] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Menu className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                handleNavigateHome();
              }}
              className="font-display text-lg sm:text-xl font-bold tracking-[0.08em] text-[#18171A] whitespace-nowrap shrink-0"
            >
              CLUB CLIO
            </a>
          </div>

          {/* Zone 2: Single-Line Nav Links */}
          <nav
            aria-label="주 메뉴"
            className="hidden md:flex items-center gap-6 text-xs font-semibold tracking-[0.12em] text-[#6A6560]"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.id);
                  }}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b ${
                    isActive
                      ? 'text-[#18171A] border-[#18171A]'
                      : 'border-transparent hover:text-[#18171A]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <a
              href="#personal-color"
              onClick={(e) => {
                e.preventDefault();
                handleOpenPersonalColor();
              }}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b ${
                activePersonalColor
                  ? 'text-[#18171A] border-[#18171A]'
                  : 'border-transparent hover:text-[#18171A]'
              }`}
            >
              퍼스널 컬러
            </a>
          </nav>

          {/* Zone 3: Search Bar & Primary Action */}
          <div className="flex items-center gap-2.5 sm:gap-3 flex-1 md:flex-initial justify-end min-w-0">
            <div
              ref={searchContainerRef}
              className="relative flex-1 max-w-[260px] md:w-56 lg:w-64"
            >
              <form
                role="search"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (searchResults.length > 0) {
                    handleSelectSearchResult(searchResults[0]);
                  }
                }}
                className="relative flex items-center"
              >
                <Search
                  className="w-3.5 h-3.5 text-[#6A6560] absolute left-3 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onFocus={() => setSearchOpen(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchOpen(true);
                  }}
                  placeholder="제품·컬러 검색"
                  aria-label="제품 및 컬러 검색"
                  className="w-full h-9 pl-9 pr-8 text-xs bg-white border border-[#E6E1DA] rounded-lg text-[#18171A] placeholder:text-[#8C857E] focus:outline-none focus:border-[#18171A] transition-colors [&::-webkit-search-cancel-button]:hidden"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSearchOpen(true);
                    }}
                    aria-label="검색어 지우기"
                    className="absolute right-2.5 text-[#6A6560] hover:text-[#18171A] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </form>

              {/* Search Results Popover */}
              {searchOpen && (
                <div className="absolute right-0 mt-2 w-[min(340px,calc(100vw-3rem))] bg-white border border-[#E6E1DA] rounded-xl shadow-[0_16px_40px_rgba(24,23,26,0.1)] overflow-hidden z-50">
                  <div className="px-4 py-2.5 border-b border-[#F0ECE6] flex items-center justify-between text-[11px] font-semibold tracking-wider text-[#6A6560]">
                    <span>
                      {searchQuery.trim()
                        ? `검색 결과 (${searchResults.length})`
                        : '추천 제품'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSearchOpen(false)}
                      className="text-[#6A6560] hover:text-[#18171A] cursor-pointer"
                    >
                      닫기
                    </button>
                  </div>

                  {searchResults.length === 0 ? (
                    <div className="px-4 py-8 text-center space-y-1">
                      <p className="text-xs font-medium text-[#18171A]">
                        검색 결과가 없습니다.
                      </p>
                      <p className="text-[11px] text-[#6A6560]">
                        팔레트, 파운데이션, 쿠션 또는 컬러명을 입력해보세요.
                      </p>
                    </div>
                  ) : (
                    <ul className="max-h-72 overflow-y-auto divide-y divide-[#F0ECE6]">
                      {searchResults.map((product) => {
                        const previewColor =
                          product.colors.find((c) => {
                            const q = searchQuery.trim().toLowerCase();
                            return (
                              q.length > 0 &&
                              (c.name.toLowerCase().includes(q) ||
                                c.code.toLowerCase().includes(q))
                            );
                          }) ?? product.colors[0];
                        return (
                          <li key={product.id}>
                            <button
                              type="button"
                              onClick={() => handleSelectSearchResult(product)}
                              className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#FAF9F7] transition-colors cursor-pointer"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <span
                                  className="w-6 h-6 rounded-full border border-black/10 shrink-0"
                                  style={{ backgroundColor: previewColor.swatchHex }}
                                />
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-[#18171A] truncate">
                                    {product.name}
                                  </p>
                                  <p className="text-[11px] text-[#6A6560] truncate">
                                    {product.category} · {previewColor.name}
                                  </p>
                                </div>
                              </div>
                              <span className="text-xs font-semibold text-[#18171A] tabular-nums shrink-0">
                                ₩{product.price.toLocaleString('ko-KR')}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 h-9 text-xs font-semibold bg-[#18171A] text-white rounded-lg hover:bg-[#B91C3C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="tabular-nums">쇼핑백 ({totalCartCount})</span>
            </button>
          </div>
        </div>

        {/* Mobile Hamburger Dropdown Menu */}
        {mobileMenuOpen && (
          <nav
            id="mobile-nav-drawer"
            aria-label="모바일 주 메뉴"
            className="md:hidden border-t border-[#E6E1DA] bg-white px-4 py-3 space-y-1"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.id);
                  }}
                  className={`block px-3 py-2.5 rounded-lg text-xs font-semibold tracking-[0.12em] transition-colors ${
                    isActive
                      ? 'bg-[#FAF9F7] text-[#18171A]'
                      : 'text-[#6A6560] hover:bg-[#FAF9F7] hover:text-[#18171A]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <a
              href="#personal-color"
              onClick={(e) => {
                e.preventDefault();
                handleOpenPersonalColor();
              }}
              className={`block px-3 py-2.5 rounded-lg text-xs font-semibold tracking-[0.12em] transition-colors ${
                activePersonalColor
                  ? 'bg-[#FAF9F7] text-[#B91C3C]'
                  : 'text-[#6A6560] hover:bg-[#FAF9F7] hover:text-[#18171A]'
              }`}
            >
              퍼스널 컬러
            </a>
          </nav>
        )}
      </header>

      {/* Main Content */}
      {activePersonalColor ? (
        <PersonalColorView
          selectedTone={selectedTone}
          onSelectTone={handleSelectTone}
          onAddToCart={handleAddToCart}
          onSelectColor={handleSelectColor}
          onOpenCollection={handleOpenCollection}
          onNavigateHome={handleNavigateHome}
        />
      ) : activeCollection ? (
        <CollectionView
          collectionId={activeCollection}
          selectedColors={selectedColors}
          onSelectColor={handleSelectColor}
          onAddToCart={(product, color) => handleAddToCart(product, color, 1)}
          onBuyNow={(product, color) => {
            handleAddToCart(product, color, 1);
            setCartOpen(true);
          }}
          onNavigateHome={handleNavigateHome}
          onSelectCollection={handleOpenCollection}
        />
      ) : (
        <main className="flex-1">
          {/* Personal Color Filter Bar */}
          <section
            aria-label="퍼스널 컬러 톤 선택"
            className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-5 sm:pt-6"
          >
            <div className="bg-white border border-[#E6E1DA] rounded-xl px-4 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span className="text-[11px] font-semibold tracking-[0.14em] text-[#B91C3C] shrink-0">
                  PERSONAL COLOR
                </span>
                <span className="text-xs text-[#6A6560]">
                  {selectedToneMeta
                    ? `${selectedToneMeta.fullName} · ${selectedToneMeta.shortDesc}`
                    : '퍼스널 컬러를 선택하면 배너와 랭킹이 톤에 맞게 추천됩니다'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSelectTone(null)}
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
                      onClick={() =>
                        handleSelectTone(isSelected ? null : tone.id)
                      }
                      aria-pressed={isSelected}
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
                <button
                  type="button"
                  onClick={handleOpenPersonalColor}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#E6E1DA] bg-white text-[#B91C3C] hover:border-[#B91C3C] transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>AI 사진 진단</span>
                </button>
              </div>
            </div>
          </section>

          {/* Section 1: Storefront Hero Campaign */}
          <section
            className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-5 pb-14"
            onMouseEnter={() => setIsHeroPaused(true)}
            onMouseLeave={() => setIsHeroPaused(false)}
            onFocusCapture={() => setIsHeroPaused(true)}
            onBlurCapture={() => setIsHeroPaused(false)}
          >
            <div className="bg-white border border-[#E6E1DA] rounded-2xl overflow-hidden">
              <AnimatePresence mode="wait" custom={slideDirection}>
                <motion.div
                  key={`${currentHeroCollectionId}-${selectedTone ?? 'all'}`}
                  custom={slideDirection}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, x: slideDirection * 32 }
                  }
                  animate={{ opacity: 1, x: 0 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, x: slideDirection * -32 }
                  }
                  transition={{
                    duration: 0.42,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="flex flex-col lg:grid lg:grid-cols-12 items-stretch"
                >
                  {/* Left Copy & Color Selector (2nd on mobile, 1st on desktop) */}
                  <div className="order-2 lg:order-1 lg:col-span-6 p-5 sm:p-8 md:p-12 flex flex-col justify-between gap-6 sm:gap-8">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold tracking-[0.18em] text-[#B91C3C]">
                          {selectedToneMeta &&
                          currentHeroCollectionId ===
                            selectedToneMeta.heroCollectionId
                            ? `${selectedToneMeta.kicker} · ${selectedToneMeta.fullName} 추천`
                            : selectedToneMeta
                              ? `${currentHeroMeta.kicker} · ${selectedToneMeta.label} 톤 맞춤`
                              : currentHeroMeta.kicker}
                        </p>
                        <span className="text-xs text-[#6A6560] tabular-nums shrink-0">
                          0{heroIndex + 1} / 0{HERO_SLIDES.length}
                        </span>
                      </div>

                      <h1 className="font-display text-2xl sm:text-4xl lg:text-5xl font-semibold text-[#18171A] leading-[1.15]">
                        {currentHeroMeta.title}
                      </h1>

                      <p className="text-sm sm:text-base text-[#6A6560] leading-relaxed max-w-md">
                        {selectedToneMeta &&
                        currentHeroCollectionId ===
                          selectedToneMeta.heroCollectionId
                          ? selectedToneMeta.heroSubtitle
                          : currentHeroCollectionId === 'collection-eye'
                            ? "가을 한정 풍년 다방 콜라보 신제품 출시! '굽굽밤푸치노'"
                            : currentHeroCollectionId === 'collection-base'
                              ? '얇고 부드러운 포뮬러로 빈틈없이 밀착'
                              : currentHeroMeta.subtitle}
                      </p>
                    </div>

                    {/* Live Color Swatch Preview inside Hero */}
                    <div className="space-y-4">
                      <div className="p-4 rounded-xl bg-[#FAF9F7] border border-[#E6E1DA] space-y-2.5">
                        <div className="flex items-center justify-between text-xs text-[#6A6560]">
                          <span className="font-semibold text-[#18171A]">
                            {selectedToneMeta
                              ? `${selectedToneMeta.label} 맞춤 COLORS`
                              : 'COLORS'}
                          </span>
                          <span>{currentHeroColor.toneLabel}</span>
                        </div>

                        <div
                          className={`grid gap-2.5 ${
                            currentHeroColors.length === 1
                              ? 'grid-cols-1'
                              : 'grid-cols-1 md:grid-cols-2'
                          }`}
                        >
                          {currentHeroColors.map((color) => {
                            const isSelected = color.id === currentHeroColor.id;
                            return (
                              <button
                                key={color.id}
                                type="button"
                                onClick={() =>
                                  handleSelectColor(currentHeroProduct.id, color.id)
                                }
                                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                                  isSelected
                                    ? 'border-[#18171A] bg-white'
                                    : 'border-[#E6E1DA] bg-white/60 hover:border-[#BDB5AC]'
                                }`}
                              >
                                <span
                                  className="w-5 h-5 rounded-full shrink-0 border border-black/10"
                                  style={{ backgroundColor: color.swatchHex }}
                                />
                                <span className="text-xs font-semibold text-[#18171A] truncate">
                                  {color.name}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <a
                          href={`#${currentHeroCollectionId}`}
                          onClick={(e) => {
                            e.preventDefault();
                            handleOpenCollection(currentHeroCollectionId);
                          }}
                          className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium bg-[#18171A] text-white rounded-lg hover:bg-[#B91C3C] transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>구매하러 가기</span>
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </a>

                        {/* Slide Controls */}
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setSlideDirection(-1);
                              setHeroIndex(
                                (prev) =>
                                  (prev - 1 + HERO_SLIDES.length) %
                                  HERO_SLIDES.length,
                              );
                            }}
                            aria-label="이전 컬렉션"
                            className="w-10 h-10 rounded-lg border border-[#E6E1DA] flex items-center justify-center text-[#18171A] hover:bg-[#FAF9F7] transition-colors cursor-pointer"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSlideDirection(1);
                              setHeroIndex(
                                (prev) => (prev + 1) % HERO_SLIDES.length,
                              );
                            }}
                            aria-label="다음 컬렉션"
                            className="w-10 h-10 rounded-lg border border-[#E6E1DA] flex items-center justify-center text-[#18171A] hover:bg-[#FAF9F7] transition-colors cursor-pointer"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Studio Product Stage (1st on mobile, 2nd on desktop) */}
                  <div
                    className={`order-1 lg:order-2 lg:col-span-6 relative w-full aspect-[4/3] sm:aspect-[16/10] lg:aspect-auto lg:min-h-[380px] transition-colors duration-300 cursor-pointer overflow-hidden ${
                      currentHeroFullBleedImage
                        ? 'flex flex-col justify-end'
                        : 'p-6 sm:p-10 flex flex-col items-center justify-center'
                    }`}
                    style={{ backgroundColor: currentHeroMeta.accentBg }}
                    onClick={() => handleOpenCollection(currentHeroCollectionId)}
                  >
                    {currentHeroFullBleedImage ? (
                      <>
                        <img
                          src={currentHeroFullBleedImage}
                          alt={`${currentHeroProduct.name} - ${currentHeroColor.name}`}
                          referrerPolicy="no-referrer"
                          onError={() => {
                            if (currentHeroCollectionId === 'collection-base') {
                              setFoundationBannerImgFailed(true);
                            } else {
                              setHeroColorImgFailed(true);
                            }
                          }}
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                        <div className="relative z-10 w-full px-6 pt-12 pb-5 bg-gradient-to-t from-black/75 via-black/35 to-transparent flex items-center justify-center gap-2 text-xs text-white/90">
                          <span className="font-semibold text-white">
                            {currentHeroProduct.name}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{currentHeroColor.name}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums font-medium text-white">
                            ₩{currentHeroProduct.price.toLocaleString('ko-KR')}
                          </span>
                        </div>
                      </>
                    ) : (
                      <>
                        <ProductVisual
                          product={currentHeroProduct}
                          selectedColor={currentHeroColor}
                          size="lg"
                        />
                        <div className="mt-5 flex items-center gap-2 text-xs text-[#6A6560]">
                          <span className="font-semibold text-[#18171A]">
                            {currentHeroProduct.name}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{currentHeroColor.name}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums font-medium text-[#18171A]">
                            ₩{currentHeroProduct.price.toLocaleString('ko-KR')}
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Clean Collection Quick Links Strip with Auto-Progress Indicator */}
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              {HERO_SLIDES.map((slideId, idx) => {
                const meta = COLLECTIONS[slideId];
                const isActive = idx === heroIndex;
                return (
                  <button
                    key={slideId}
                    type="button"
                    onClick={() => {
                      setSlideDirection(idx >= heroIndex ? 1 : -1);
                      setHeroIndex(idx);
                    }}
                    className={`relative overflow-hidden p-4 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      isActive
                        ? 'bg-white border-[#18171A]'
                        : 'bg-white/60 border-[#E6E1DA] hover:bg-white'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold tracking-wider text-[#B91C3C]">
                        {meta.kicker}
                      </p>
                      <p className="text-sm font-semibold text-[#18171A] truncate mt-0.5">
                        {meta.title}
                      </p>
                    </div>
                    <span className="text-xs text-[#6A6560] tabular-nums shrink-0">
                      0{idx + 1}
                    </span>
                    {isActive &&
                      !selectedTone &&
                      !isHeroPaused &&
                      !prefersReducedMotion && (
                        <motion.span
                          key={`progress-${heroIndex}`}
                          aria-hidden="true"
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{
                            duration: HERO_INTERVAL_MS / 1000,
                            ease: 'linear',
                          }}
                          className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#18171A] origin-left"
                        />
                      )}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Section 2: REAL-TIME RANKING (BEST RANKING Top 3) */}
          <section
            id="best-ranking"
            className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 space-y-8"
          >
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E6E1DA] pb-5">
              <div>
                <p className="text-xs font-semibold tracking-[0.16em] text-[#B91C3C]">
                  {selectedToneMeta
                    ? `${selectedToneMeta.kicker} · TONE RANKING`
                    : 'REAL-TIME RANKING'}
                </p>
                <h2 className="mt-1 font-display text-2xl md:text-3xl font-semibold text-[#18171A]">
                  {selectedToneMeta
                    ? `${selectedToneMeta.fullName} 맞춤 베스트 랭킹`
                    : '인기 랭킹 (BEST RANKING)'}
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-sm text-[#6A6560]">
                  {selectedToneMeta
                    ? `${selectedToneMeta.shortDesc}에 맞춰 추천된 베스트 제품과 쉐이드`
                    : '클럽 클리오 멤버들이 가장 사랑하는 베스트 제품'}
                </p>
                {selectedToneMeta && (
                  <button
                    type="button"
                    onClick={() => handleSelectTone(null)}
                    className="px-3 py-1.5 text-xs font-semibold border border-[#E6E1DA] bg-white text-[#18171A] rounded-lg hover:border-[#18171A] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    전체 보기
                  </button>
                )}
              </div>
            </div>

            <div
              className={`grid grid-cols-1 gap-6 ${
                displayedRankingProducts.length >= 3
                  ? 'md:grid-cols-3'
                  : 'md:grid-cols-2'
              }`}
            >
              {displayedRankingProducts.map((product, idx) => {
                const currentSelectedId = selectedColors[product.id];
                const resolvedColorId =
                  product.colors.some((c) => c.id === currentSelectedId)
                    ? currentSelectedId
                    : product.colors[0].id;
                return (
                  <ProductCard
                    key={`${product.id}-${selectedTone ?? 'all'}`}
                    product={product}
                    selectedColorId={resolvedColorId}
                    onSelectColor={handleSelectColor}
                    onAddToCart={(prod, col) => handleAddToCart(prod, col, 1)}
                    onOpenDetail={(prod) => handleOpenCollection(prod.collectionId)}
                    showRank
                    displayRank={selectedTone ? idx + 1 : undefined}
                  />
                );
              })}
            </div>
          </section>
        </main>
      )}

      {/* Clean Editorial Footer */}
      <footer className="mt-12 border-t border-[#E6E1DA] bg-white">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 space-y-8">
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-8">
            <div className="space-y-3">
              <span className="font-display text-lg font-bold tracking-[0.08em] text-[#18171A] block">
                CLUB CLIO
              </span>
              <div className="space-y-1 text-xs text-[#6A6560] leading-relaxed">
                <p>주소: 서울특별시 성동구 왕십리로 123 클리오 스튜디오 8층</p>
                <p>이메일: help@clubclio-store.example.com</p>
              </div>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setPrivacyOpen(true)}
                  className="text-xs font-semibold text-[#18171A] underline underline-offset-4 hover:text-[#B91C3C] transition-colors cursor-pointer"
                >
                  개인정보보호정책
                </button>
              </div>
            </div>

            <div className="space-y-1 text-left md:text-right">
              <p className="text-[11px] font-semibold tracking-[0.14em] text-[#6A6560]">
                고객센터
              </p>
              <p className="text-xl font-semibold text-[#18171A] tabular-nums tracking-tight">
                080-080-1510
              </p>
              <p className="text-xs text-[#6A6560]">
                평일 09:30 - 17:30 · 주말 및 공휴일 휴무
              </p>
            </div>
          </div>

          {/* Credits */}
          <div className="pt-6 border-t border-[#F0ECE6] space-y-3">
            <p className="text-[11px] font-semibold tracking-[0.14em] text-[#B91C3C]">
              CREDITS
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs leading-relaxed">
              <div className="p-4 rounded-xl bg-[#FAF9F7] border border-[#E6E1DA] space-y-1">
                <p className="font-semibold text-[#18171A]">내가 한 일</p>
                <p className="text-[#6A6560]">홈페이지 기획 및 디자인</p>
              </div>
              <div className="p-4 rounded-xl bg-[#FAF9F7] border border-[#E6E1DA] space-y-1">
                <p className="font-semibold text-[#18171A]">AI가 한 일</p>
                <p className="text-[#6A6560]">코딩 및 상호작용 동작 구현</p>
              </div>
              <div className="p-4 rounded-xl bg-[#FAF9F7] border border-[#E6E1DA] space-y-1">
                <p className="font-semibold text-[#18171A]">출처</p>
                <p className="text-[#6A6560]">
                  클럽 클리오 공식 홈페이지 (이미지, 가격, 제품명, 로고)
                </p>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* Slide-Over Shopping Bag */}
      <CartDrawer
        isOpen={cartOpen}
        items={cartItems}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCartItems([])}
      />

      {/* Subtle Bottom-Right Cart Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 px-5 py-3 bg-[#18171A] text-white text-xs font-medium rounded-lg shadow-lg flex items-center gap-3"
        >
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="underline underline-offset-4 text-white/90 hover:text-white cursor-pointer"
          >
            보기
          </button>
        </div>
      )}
      {/* Privacy Policy Modal */}
      {privacyOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="privacy-policy-title"
          onClick={() => setPrivacyOpen(false)}
        >
          <div
            className="relative w-full max-w-lg bg-white rounded-2xl border border-[#E6E1DA] shadow-2xl p-6 md:p-8 space-y-5 max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E6E1DA] pb-4">
              <h2
                id="privacy-policy-title"
                className="text-lg font-semibold text-[#18171A]"
              >
                개인정보보호정책
              </h2>
              <button
                type="button"
                onClick={() => setPrivacyOpen(false)}
                aria-label="개인정보보호정책 닫기"
                className="w-9 h-9 rounded-full border border-[#E6E1DA] flex items-center justify-center text-[#18171A] hover:bg-[#FAF9F7] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs text-[#6A6560] leading-relaxed">
              <p>
                CLUB CLIO는 고객의 개인정보를 소중하게 생각하며, 관련 법령에 따라 안전하게 보호하고 있습니다.
              </p>
              <p>
                <strong className="text-[#18171A] font-semibold">1. 수집 항목 및 이용 목적:</strong>{' '}
                주문 처리, 배송 안내 및 고객 문의 응대를 위해 필요한 최소한의 정보만을 수집·이용합니다.
              </p>
              <p>
                <strong className="text-[#18171A] font-semibold">2. 보유 및 이용 기간:</strong>{' '}
                수집 목적이 달성되거나 관련 법령에 따른 보존 기간이 경과한 경우 지체 없이 파기합니다.
              </p>
              <p>
                <strong className="text-[#18171A] font-semibold">3. 개인정보 보호 문의:</strong>{' '}
                고객센터(080-080-1510) 또는 이메일(help@clubclio-store.example.com)로 문의해 주세요.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
