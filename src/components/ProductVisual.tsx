import React from 'react';
import { Product, ProductColor } from '../data/catalog';

interface ProductVisualProps {
  product: Product;
  selectedColor: ProductColor;
  size?: 'sm' | 'md' | 'lg';
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  product,
  selectedColor,
  size = 'md',
}) => {
  const [imgFailed, setImgFailed] = React.useState(false);

  React.useEffect(() => {
    setImgFailed(false);
  }, [selectedColor.imageUrl]);

  if (selectedColor.imageUrl && !imgFailed) {
    const isPaletteCutout =
      product.id === 'pro-eye-palette-air' &&
      selectedColor.id !== 'roasted-chestnut-cappuccino';
    const imgSizeClass =
      size === 'lg'
        ? 'w-full max-w-[440px] aspect-[16/10]'
        : size === 'sm'
          ? 'w-full h-full'
          : 'w-full max-w-[260px] aspect-[16/10]';

    return (
      <div
        className={`relative overflow-hidden rounded-xl border border-[#E6E1DA] flex items-center justify-center shadow-sm ${
          isPaletteCutout ? 'bg-white' : 'bg-[#EDE5DD]'
        } ${imgSizeClass}`}
      >
        <img
          src={selectedColor.imageUrl}
          alt={`${product.name} - ${selectedColor.name}`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`w-full h-full ${
            isPaletteCutout
              ? size === 'sm'
                ? 'object-contain p-1'
                : 'object-contain p-3'
              : 'object-cover'
          }`}
        />
      </div>
    );
  }

  const scaleClass =
    size === 'lg' ? 'w-72 h-60 md:w-96 md:h-72' : size === 'sm' ? 'w-20 h-20' : 'w-56 h-44';

  const primary = selectedColor.swatchHex;
  const secondary = selectedColor.secondaryHex;

  return (
    <div
      className={`relative flex items-center justify-center select-none transition-transform duration-300 ${scaleClass}`}
      aria-label={`${product.name} - ${selectedColor.name}`}
    >
      {/* Subtle studio shadow */}
      <div
        className="absolute bottom-2 w-3/4 h-4 rounded-full blur-md opacity-20 transition-colors duration-300"
        style={{ backgroundColor: secondary }}
      />

      {product.shape === 'palette' && (
        <svg viewBox="0 0 320 220" className="w-full h-full drop-shadow-sm">
          <defs>
            <linearGradient id={`case-${product.id}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FDFCFB" />
              <stop offset="100%" stopColor="#ECE6E1" />
            </linearGradient>
          </defs>
          {/* Outer acrylic compact */}
          <rect
            x="20"
            y="24"
            width="280"
            height="172"
            rx="16"
            fill={`url(#case-${product.id})`}
            stroke="#DED7D0"
            strokeWidth="2"
          />
          {/* Inner tray */}
          <rect x="34" y="42" width="252" height="136" rx="10" fill="#F4EFEA" stroke="#E4DDD6" strokeWidth="1" />
          {/* 12 Shadow Pans (6x2) */}
          {(selectedColor.palettePans ?? Array(12).fill(primary)).map((panHex, idx) => {
            const col = idx % 6;
            const row = Math.floor(idx / 6);
            const x = 44 + col * 40;
            const y = 52 + row * 62;
            const isShimmer = idx === 2 || idx === 7 || idx === 9;
            return (
              <g key={idx}>
                <rect
                  x={x}
                  y={y}
                  width="32"
                  height="52"
                  rx="4"
                  fill={panHex}
                  style={{ transition: 'fill 260ms ease' }}
                />
                {isShimmer && (
                  <path
                    d={`M${x + 6} ${y + 8} L${x + 24} ${y + 26} M${x + 12} ${y + 6} L${x + 26} ${y + 20}`}
                    stroke="rgba(255,255,255,0.45)"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                )}
              </g>
            );
          })}
          {/* Subtle top engraving */}
          <text
            x="160"
            y="36"
            textAnchor="middle"
            fontSize="8"
            letterSpacing="3"
            fill="#6A6560"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontWeight="600"
          >
            CLIO PRO EYE AIR
          </text>
        </svg>
      )}

      {(product.shape === 'tint' || product.shape === 'lacquer') && (
        <svg viewBox="0 0 220 240" className="w-full h-full drop-shadow-sm">
          <defs>
            <linearGradient id={`tint-${product.id}-${selectedColor.id}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={primary} />
              <stop offset="100%" stopColor={secondary} />
            </linearGradient>
            <linearGradient id={`glass-${product.id}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="rgba(255,255,255,0.55)" />
              <stop offset="25%" stopColor="rgba(255,255,255,0.08)" />
              <stop offset="80%" stopColor="rgba(255,255,255,0.05)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0.35)" />
            </linearGradient>
          </defs>
          {/* Crystal Clear Cap */}
          <rect x="78" y="20" width="64" height="62" rx="10" fill="#F8F7F6" stroke="#DCD6D0" strokeWidth="1.5" />
          <rect x="88" y="28" width="44" height="46" rx="6" fill="none" stroke="#E8E3DE" strokeWidth="1" />
          {/* Neck */}
          <rect x="92" y="82" width="36" height="10" fill="#D4CCC4" />
          {/* Faceted Glass Vial */}
          <rect x="68" y="92" width="84" height="122" rx="14" fill="#FAF8F6" stroke="#D8D2CC" strokeWidth="1.5" />
          {/* Inner Tinted Serum */}
          <rect
            x="76"
            y="102"
            width="68"
            height="102"
            rx="10"
            fill={`url(#tint-${product.id}-${selectedColor.id})`}
          />
          {/* Specular Glass Overlay */}
          <rect x="68" y="92" width="84" height="122" rx="14" fill={`url(#glass-${product.id})`} />
          {/* Vertical CLIO mark */}
          <text
            x="110"
            y="157"
            textAnchor="middle"
            fontSize="11"
            letterSpacing="3.5"
            fill="#FFFFFF"
            fontWeight="700"
            opacity="0.92"
          >
            CLIO
          </text>
          {/* Swatch drop accent */}
          <circle cx="170" cy="186" r="14" fill={primary} stroke="#FFFFFF" strokeWidth="2.5" />
        </svg>
      )}

      {product.shape === 'matte-tint' && (
        <svg viewBox="0 0 220 240" className="w-full h-full drop-shadow-sm">
          {/* Frosted matte cap */}
          <rect x="80" y="24" width="60" height="58" rx="8" fill="#EAE4DF" stroke="#D5CEC7" strokeWidth="1.5" />
          {/* Frosted velvet body */}
          <rect
            x="72"
            y="84"
            width="76"
            height="128"
            rx="14"
            fill={primary}
            stroke="#E5DFDA"
            strokeWidth="2"
          />
          <rect x="72" y="84" width="76" height="128" rx="14" fill="rgba(255,255,255,0.16)" />
          <text
            x="110"
            y="152"
            textAnchor="middle"
            fontSize="10"
            letterSpacing="3"
            fill="#FFFFFF"
            fontWeight="700"
          >
            CHIFFON
          </text>
          <circle cx="168" cy="186" r="13" fill={primary} stroke="#FFFFFF" strokeWidth="2.5" />
        </svg>
      )}

      {product.shape === 'foundation' && (
        <svg viewBox="0 0 220 240" className="w-full h-full drop-shadow-sm">
          {/* Matte Black Cap */}
          <rect x="78" y="18" width="64" height="44" rx="5" fill="#18171A" />
          {/* Pump collar */}
          <rect x="88" y="62" width="44" height="10" fill="#323036" />
          {/* Heavy Frosted Glass Bottle */}
          <rect x="64" y="72" width="92" height="142" rx="10" fill="#F2EDE8" stroke="#D8D1C9" strokeWidth="1.5" />
          {/* Inner Foundation Liquid */}
          <rect x="72" y="80" width="76" height="122" rx="6" fill={primary} />
          {/* Black Architectural Label */}
          <rect x="78" y="108" width="64" height="62" rx="2" fill="#18171A" />
          <text x="110" y="132" textAnchor="middle" fontSize="9" letterSpacing="2.5" fill="#FFFFFF" fontWeight="700">
            KILL COVER
          </text>
          <text x="110" y="148" textAnchor="middle" fontSize="6.5" letterSpacing="1.5" fill="#C9C3BD">
            FOUNWEAR
          </text>
          <line x1="90" y1="156" x2="130" y2="156" stroke="#B91C3C" strokeWidth="1.5" />
          {/* Cream swatch smear */}
          <ellipse cx="170" cy="190" rx="16" ry="12" fill={primary} stroke="#FFFFFF" strokeWidth="2.5" />
        </svg>
      )}

      {product.shape === 'cushion' && (
        <svg viewBox="0 0 240 220" className="w-full h-full drop-shadow-sm">
          {/* Cushion Compact Base */}
          <rect x="44" y="42" width="152" height="136" rx="24" fill="#18171A" />
          <rect x="52" y="50" width="136" height="120" rx="19" fill="#232126" stroke="#36343B" strokeWidth="1" />
          {/* Inner Cushion Sponge with exact shade */}
          <circle cx="120" cy="110" r="44" fill={primary} stroke="#E4DDD6" strokeWidth="3" />
          {/* Cushion mesh texture dots */}
          <circle cx="106" cy="100" r="2" fill={secondary} opacity="0.45" />
          <circle cx="120" cy="96" r="2" fill={secondary} opacity="0.45" />
          <circle cx="134" cy="102" r="2" fill={secondary} opacity="0.45" />
          <circle cx="112" cy="114" r="2" fill={secondary} opacity="0.45" />
          <circle cx="128" cy="116" r="2" fill={secondary} opacity="0.45" />
          <circle cx="118" cy="126" r="2" fill={secondary} opacity="0.45" />
          <text x="120" y="188" textAnchor="middle" fontSize="7.5" letterSpacing="2.5" fill="#9A948E" fontWeight="600">
            KILL COVER CUSHION
          </text>
        </svg>
      )}

      {product.shape === 'concealer' && (
        <svg viewBox="0 0 220 240" className="w-full h-full drop-shadow-sm">
          <rect x="90" y="24" width="40" height="54" rx="6" fill="#18171A" />
          <rect x="86" y="78" width="48" height="132" rx="10" fill={primary} stroke="#D9D2CB" strokeWidth="1.5" />
          <rect x="92" y="114" width="36" height="52" rx="3" fill="#18171A" />
          <text x="110" y="138" textAnchor="middle" fontSize="6.5" letterSpacing="1.5" fill="#FFFFFF" fontWeight="700">
            FIXING
          </text>
          <text x="110" y="150" textAnchor="middle" fontSize="6" letterSpacing="1" fill="#D4CCC4">
            COVER
          </text>
          <circle cx="162" cy="186" r="13" fill={primary} stroke="#FFFFFF" strokeWidth="2.5" />
        </svg>
      )}

      {product.shape === 'glitter' && (
        <svg viewBox="0 0 220 240" className="w-full h-full drop-shadow-sm">
          <rect x="92" y="22" width="36" height="56" rx="8" fill="#EAE4E0" stroke="#D4CCC5" strokeWidth="1.5" />
          <rect x="84" y="78" width="52" height="130" rx="12" fill="#FBF9F8" stroke="#DDD6D0" strokeWidth="1.5" />
          <rect x="90" y="86" width="40" height="114" rx="8" fill={primary} />
          {/* Sparkle facets */}
          <polygon points="104,108 108,116 116,120 108,124 104,132 100,124 92,120 100,116" fill="#FFFFFF" opacity="0.85" />
          <circle cx="118" cy="150" r="4" fill="#FFFFFF" opacity="0.7" />
          <circle cx="102" cy="168" r="2.5" fill="#FFFFFF" opacity="0.8" />
          <circle cx="164" cy="186" r="13" fill={primary} stroke="#FFFFFF" strokeWidth="2.5" />
        </svg>
      )}

      {product.shape === 'liner' && (
        <svg viewBox="0 0 240 220" className="w-full h-full drop-shadow-sm">
          <g transform="rotate(-24 120 110)">
            {/* Sleek pencil body */}
            <rect x="34" y="98" width="144" height="18" rx="4" fill="#18171A" />
            {/* Shade indicator band */}
            <rect x="52" y="98" width="20" height="18" fill={primary} />
            {/* Metallic tip collar */}
            <polygon points="178,98 198,103 198,111 178,116" fill="#D5CEC7" />
            {/* Fine 2mm pencil tip */}
            <polygon points="198,104 214,107 198,110" fill={primary} />
            <text x="124" y="110" textAnchor="middle" fontSize="6.5" letterSpacing="2" fill="#F4EFEA" fontWeight="600">
              SHARP SO SIMPLE
            </text>
          </g>
          {/* Drawn line preview */}
          <path
            d="M46 184 Q 116 170 194 182"
            fill="none"
            stroke={primary}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </svg>
      )}
    </div>
  );
};
