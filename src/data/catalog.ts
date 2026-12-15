export type CollectionId = 'collection-eye' | 'collection-base';
export type NavCategory = 'NEW' | 'BEST' | 'EYES' | 'CUSHION';
export type ProductShape = 'palette' | 'glitter' | 'liner' | 'tint' | 'matte-tint' | 'lacquer' | 'foundation' | 'cushion' | 'concealer';
export type PersonalColorTone = 'SPRING_WARM' | 'SUMMER_COOL' | 'AUTUMN_WARM' | 'WINTER_COOL';

export interface PersonalColorMeta {
  id: PersonalColorTone;
  label: string;
  fullName: string;
  kicker: string;
  shortDesc: string;
  accentHex: string;
  heroProductId: string;
  heroColorId: string;
  heroCollectionId: CollectionId;
  heroSubtitle: string;
  rankedProductOrder: string[];
}

export const assetUrl = (assetPath: string): string => {
  const normalized = assetPath.replace(/^\/+/, '');
  const base = import.meta.env.BASE_URL || './';
  return `${base.endsWith('/') ? base : `${base}/`}${normalized}`;
};

export interface ProductColor {
  id: string;
  code: string;
  name: string;
  toneLabel: string;
  description: string;
  swatchHex: string;
  secondaryHex: string;
  finish: string;
  recommendedTones?: PersonalColorTone[];
  imageUrl?: string;
  swatchImageUrl?: string;
  palettePans?: string[];
}

export interface Product {
  id: string;
  name: string;
  englishName: string;
  category: 'EYES' | 'BASE';
  collectionId: CollectionId;
  shape: ProductShape;
  price: number;
  rating: number;
  reviewCount: number;
  rank?: 1 | 2 | 3;
  isNew?: boolean;
  isBest?: boolean;
  shortDesc: string;
  detailDesc: string;
  volume: string;
  colors: ProductColor[];
}

export interface CollectionMeta {
  id: CollectionId;
  kicker: string;
  title: string;
  subtitle: string;
  heroProductId: string;
  colorTypeTitle: string;
  colorTypeSummary: string;
  points: Array<{
    index: string;
    title: string;
    description: string;
  }>;
  accentBg: string;
}

export const PRODUCTS: Product[] = [
  {
    id: 'pro-eye-palette-air',
    name: '프로 아이 팔레트 에어',
    englishName: 'Pro Eye Palette Air',
    category: 'EYES',
    collectionId: 'collection-eye',
    shape: 'palette',
    price: 34000,
    rating: 4.9,
    reviewCount: 2840,
    rank: 1,
    isNew: true,
    isBest: true,
    shortDesc: '가벼운 텍스처와 뮤트 스펙트럼의 완벽한 섀도우 팔레트',
    detailDesc:
      '파우더 날림을 줄이고 눈가에 깃털처럼 밀착되는 고밀도 파인 피그먼트. 데일리 음영부터 포인트 글리터까지 12가지 맞춤 뮤트 스펙트럼을 담았습니다.',
    volume: '0.6g × 12',
    colors: [
      {
        id: 'roasted-chestnut-cappuccino',
        code: '01',
        name: '굽굽밤푸치노',
        toneLabel: 'Autumn Deep Warm',
        description: '가을 한정 풍년 다방 콜라보. 구운 밤과 진한 카푸치노의 깊은 로스팅 브라운 12구 팔레트',
        swatchHex: '#8B5A42',
        secondaryHex: '#5D3826',
        finish: '매트 · 쉬머 · 글리터',
        recommendedTones: ['AUTUMN_WARM'],
        imageUrl: assetUrl('assets/aistudio/image_c717e80b.png'),
        swatchImageUrl: assetUrl('assets/aistudio/image_31f2b153.png'),
        palettePans: [
          '#F4E6DA', '#E6C9B3', '#C99B7B', '#AD7456', '#8B5A42', '#5D3826',
          '#EFE0D0', '#D9AF89', '#BE835E', '#9B6549', '#774935', '#43271B',
        ],
      },
      {
        id: '02-rose-connect',
        code: '02',
        name: '02 로즈 커넥트',
        toneLabel: 'Warm Soft Rose',
        description: '포근한 로지 피치와 코랄 브라운, 맑은 스파클 글리터가 어우러진 12구 로즈 팔레트',
        swatchHex: '#DDA19E',
        secondaryHex: '#B7736F',
        finish: '매트 · 쉬머 · 글리터',
        recommendedTones: ['SPRING_WARM', 'AUTUMN_WARM'],
        imageUrl: assetUrl('assets/aistudio/image_0ad2fab3.png'),
        swatchImageUrl: assetUrl('assets/aistudio/image_7fd473b3.png'),
        palettePans: [
          '#F6DCD6', '#F8DFD1', '#F4C4BA', '#C6977D', '#DFB09A', '#DC9093',
          '#F5CFCB', '#E9ABA7', '#E09A98', '#C3877F', '#946B59', '#B98E86',
        ],
      },
      {
        id: '03-mute-library',
        code: '03',
        name: '03 뮤트 라이브러리',
        toneLabel: 'Neutral Mute Mauve',
        description: '차분한 뮤트 브라운과 모브 핑크 스펙트럼의 12구 올 매트 데일리 음영 팔레트',
        swatchHex: '#A6878B',
        secondaryHex: '#7B5D5F',
        finish: '올 매트',
        recommendedTones: ['SUMMER_COOL', 'AUTUMN_WARM'],
        imageUrl: assetUrl('assets/aistudio/image_41a6cf91.png'),
        swatchImageUrl: assetUrl('assets/aistudio/image_5984b775.png'),
        palettePans: [
          '#F6DFD2', '#E5BFA8', '#C8A795', '#B48F7B', '#927866', '#725C51',
          '#EFE0D9', '#CCADB0', '#BE9398', '#B17E86', '#AD8A82', '#896A6B',
        ],
      },
      {
        id: '04-pink-pairing',
        code: '04',
        name: '04 핑크 페어링',
        toneLabel: 'Cool Bright Pink',
        description: '맑은 베이비 핑크와 라벤더 크리스탈 글리터, 차가운 토프 브라운을 담은 12구 쿨톤 팔레트',
        swatchHex: '#E09FB4',
        secondaryHex: '#94727A',
        finish: '매트 · 글리터',
        recommendedTones: ['SUMMER_COOL', 'WINTER_COOL'],
        imageUrl: assetUrl('assets/aistudio/image_af1d46d9.png'),
        swatchImageUrl: assetUrl('assets/aistudio/image_4489b163.png'),
        palettePans: [
          '#F6D7DF', '#D9D2EA', '#D8A6A4', '#CE9BA2', '#B19385', '#745B4D',
          '#F5D6DA', '#F1BBC7', '#E69CAE', '#D397AC', '#D4A8AF', '#8E6D71',
        ],
      },
      {
        id: '22-sugar-afternoon',
        code: '22',
        name: '22 슈가 애프터눈',
        toneLabel: 'Cool Pastel Berry',
        description: '딸기 우유 핑크와 타로 라벤더 파우더, 영롱한 슈가 아이싱 글리터가 담긴 12구 파스텔 팔레트',
        swatchHex: '#E9B5CE',
        secondaryHex: '#825D58',
        finish: '매트 · 쉬머 · 글리터',
        recommendedTones: ['SUMMER_COOL', 'WINTER_COOL', 'SPRING_WARM'],
        imageUrl: assetUrl('assets/aistudio/image_be1e56d9.png'),
        swatchImageUrl: assetUrl('assets/aistudio/image_757932b1.png'),
        palettePans: [
          '#F3E4EA', '#F4D4DC', '#EEDBE3', '#E8BCC0', '#ECC1D8', '#E0A4BA',
          '#EFE1E6', '#E4C2D9', '#A87C73', '#BC8A98', '#7C5E53', '#563B34',
        ],
      },
    ],
  },
  {
    id: 'kill-cover-founwear-foundation',
    name: '킬커버 파운웨어 파운데이션',
    englishName: 'Kill Cover Founwear Foundation',
    category: 'BASE',
    collectionId: 'collection-base',
    shape: 'foundation',
    price: 34000,
    rating: 4.9,
    reviewCount: 3150,
    rank: 2,
    isBest: true,
    shortDesc: '숨 쉬듯 편안한 밀착력과 강력한 롱라스팅 커버',
    detailDesc:
      '얇고 균일한 마이크로 파우더 포뮬러가 모공과 잡티를 빈틈없이 커버하면서도 답답함 없이 72시간 매끈한 세미 매트 피부를 유지합니다.',
    volume: '38g · SPF30 PA+++',
    colors: [
      {
        id: '17c-cream',
        code: '17C',
        name: '17C 크림',
        toneLabel: '17C Cool Cream',
        description: '맑고 투명한 핑크 베이스로 화사하고 밝은 피부 톤을 연출하는 17호 크림 아이보리',
        swatchHex: '#F7E3D8',
        secondaryHex: '#E8CCBE',
        finish: '세미 매트 벨벳',
        recommendedTones: ['WINTER_COOL', 'SUMMER_COOL'],
      },
      {
        id: '19c-light',
        code: '19C',
        name: '19C 라이트',
        toneLabel: '19C Cool Light',
        description: '생기 있는 핑크빛이 칙칙함을 화사하게 밝혀주는 19호 쿨 라이트 베이지',
        swatchHex: '#F5DDD0',
        secondaryHex: '#E5C6B5',
        finish: '세미 매트 벨벳',
        recommendedTones: ['SUMMER_COOL', 'WINTER_COOL'],
      },
      {
        id: '19n-porcelain',
        code: '19N',
        name: '19N 포슬린',
        toneLabel: '19N Neutral Porcelain',
        description: '붉은기와 노란기의 균형을 깔끔하게 잡아주는 19호 뉴트럴 포슬린 베이지',
        swatchHex: '#F3DCC6',
        secondaryHex: '#E2C4A8',
        finish: '세미 매트 벨벳',
        recommendedTones: ['SPRING_WARM', 'SUMMER_COOL'],
      },
      {
        id: '21c-lingerie',
        code: '21C',
        name: '21C 란제리',
        toneLabel: '21C Cool Ivory',
        description: '화사한 핑크 베이스가 칙칙함을 밝혀주는 21호 로지 아이보리',
        swatchHex: '#F3D9CA',
        secondaryHex: '#E5C3B1',
        finish: '세미 매트 벨벳',
        recommendedTones: ['SUMMER_COOL', 'WINTER_COOL'],
      },
      {
        id: '21n-linen',
        code: '21N',
        name: '21N 리넨',
        toneLabel: '21N Natural Beige',
        description: '붉은기를 자연스럽게 보정해 주는 차분한 21호 내추럴 옐로우 베이지',
        swatchHex: '#EED3B8',
        secondaryHex: '#DFBC9B',
        finish: '세미 매트 벨벳',
        recommendedTones: ['AUTUMN_WARM', 'SPRING_WARM'],
      },
    ],
  },
  {
    id: 'twinkle-pop-gel-glitter',
    name: '트윙클 팝 젤 글리터',
    englishName: 'Twinkle Pop Gel Glitter',
    category: 'EYES',
    collectionId: 'collection-eye',
    shape: 'glitter',
    price: 16000,
    rating: 4.8,
    reviewCount: 840,
    isNew: true,
    shortDesc: '수분 젤 베이스로 가루 날림 없이 빛나는 포인트 글리터',
    detailDesc:
      '다각도 프리즘 펄이 조명에 따라 영롱하게 빛나며, 슬림한 브러시 팁으로 애교살과 눈두덩 중앙에 정교하게 밀착됩니다.',
    volume: '2.8g',
    colors: [
      {
        id: 'opal-sparkle',
        code: '01',
        name: '01 오팔 스파클',
        toneLabel: 'Champagne Gold',
        description: '은은한 샴페인 베이지 베이스에 투명 오팔 펄이 믹스된 데일리 글리터',
        swatchHex: '#EBD3BF',
        secondaryHex: '#D5B293',
        finish: '수분 젤 프리즘',
        recommendedTones: ['SPRING_WARM', 'AUTUMN_WARM'],
      },
      {
        id: 'fairy-pink',
        code: '02',
        name: '02 페어리 핑크',
        toneLabel: 'Crystal Pink',
        description: '맑은 베이비 핑크 펄과 블루 오팔 글리터가 어우러진 로맨틱 쉐이드',
        swatchHex: '#E9B2C5',
        secondaryHex: '#D18CA4',
        finish: '수분 젤 프리즘',
        recommendedTones: ['SUMMER_COOL', 'WINTER_COOL'],
      },
    ],
  },
  {
    id: 'sharp-so-simple-liner',
    name: '샤프 쏘 심플 워터프루프 펜슬 라이너',
    englishName: 'Sharp, So Simple Waterproof Pencil Liner',
    category: 'EYES',
    collectionId: 'collection-eye',
    shape: 'liner',
    price: 12000,
    rating: 4.7,
    reviewCount: 1640,
    isBest: true,
    shortDesc: '2mm 슬림 심으로 번짐 없이 또렷한 아이라인 연출',
    detailDesc:
      '부드럽게 그려지고 빠르게 픽싱되는 워터프루프 필름 포뮬러로 눈물과 유분에도 하루 종일 깔끔한 눈매를 유지합니다.',
    volume: '0.14g',
    colors: [
      {
        id: 'deep-black',
        code: '01',
        name: '01 블랙',
        toneLabel: 'Obsidian Black',
        description: '선명하고 또렷한 눈매를 완성하는 딥 리얼 블랙',
        swatchHex: '#232126',
        secondaryHex: '#121114',
        finish: '워터프루프 매트',
        recommendedTones: ['WINTER_COOL', 'SUMMER_COOL'],
      },
      {
        id: 'soft-brown',
        code: '02',
        name: '02 브라운',
        toneLabel: 'Espresso Brown',
        description: '부드럽고 깊은 음영감을 더해주는 내추럴 에스프레소 브라운',
        swatchHex: '#634335',
        secondaryHex: '#462D23',
        finish: '워터프루프 매트',
        recommendedTones: ['AUTUMN_WARM', 'SPRING_WARM'],
      },
    ],
  },
  {
    id: 'kill-cover-the-new-cushion',
    name: '킬커버 더 뉴 파운웨어 쿠션',
    englishName: 'Kill Cover The New Founwear Cushion',
    category: 'BASE',
    collectionId: 'collection-base',
    shape: 'cushion',
    price: 36000,
    rating: 4.9,
    reviewCount: 4210,
    isNew: true,
    isBest: true,
    shortDesc: '더 얇고 촘촘해진 밀착력으로 결점 없이 완성되는 킬커버 쿠션',
    detailDesc:
      '곡선형 커브드 퍼프가 코 옆과 눈 밑까지 세밀하게 터치해 주며, 덧발라도 뭉침 없는 고밀착 세미 매트 피니시를 구현합니다.',
    volume: '15g × 2 (리필 포함)',
    colors: [
      {
        id: 'cushion-lingerie',
        code: '21C',
        name: '21C 란제리',
        toneLabel: '21호 핑크 베이지',
        description: '화사하고 생기 있는 피부 톤을 연출하는 쿨 뉴트럴 아이보리',
        swatchHex: '#F1D6C8',
        secondaryHex: '#E0BCA9',
        finish: '얇은 세미 매트',
        recommendedTones: ['SUMMER_COOL', 'WINTER_COOL'],
      },
      {
        id: 'cushion-linen',
        code: '21N',
        name: '21N 리넨',
        toneLabel: '21호 옐로우 베이지',
        description: '붉은기와 노란기를 균형 있게 잡아주는 내추럴 베이지',
        swatchHex: '#ECD0B6',
        secondaryHex: '#D8B798',
        finish: '얇은 세미 매트',
        recommendedTones: ['SPRING_WARM', 'AUTUMN_WARM'],
      },
    ],
  },
  {
    id: 'kill-cover-fixing-concealer',
    name: '킬커버 픽싱 컨실러',
    englishName: 'Kill Cover Fixing Concealer',
    category: 'BASE',
    collectionId: 'collection-base',
    shape: 'concealer',
    price: 16000,
    rating: 4.8,
    reviewCount: 970,
    shortDesc: '소량으로도 국소 잡티와 다크서클을 깔끔히 가리는 픽싱 컨실러',
    detailDesc:
      '픽싱 폴리머가 피부 굴곡에 유연하게 밀착되어 마스크 착용이나 장시간 외출에도 끼임 없이 깔끔하게 유지됩니다.',
    volume: '6.5g',
    colors: [
      {
        id: 'concealer-lingerie',
        code: '02',
        name: '02 란제리',
        toneLabel: '21호 브라이트닝',
        description: '다크서클과 칙칙한 눈가 하이라이팅에 최적화된 밝은 아이보리',
        swatchHex: '#F3D9CA',
        secondaryHex: '#E4C1AE',
        finish: '하이 커버 픽싱',
        recommendedTones: ['SUMMER_COOL', 'WINTER_COOL', 'SPRING_WARM'],
      },
      {
        id: 'concealer-ginger',
        code: '04',
        name: '04 진저',
        toneLabel: '23호 미디엄 베이지',
        description: '여드름 흔적과 기미를 티 나지 않게 가려주는 차분한 미디엄 베이지',
        swatchHex: '#DFBE9F',
        secondaryHex: '#C7A17F',
        finish: '하이 커버 픽싱',
        recommendedTones: ['AUTUMN_WARM', 'SPRING_WARM'],
      },
    ],
  },
];

export const PERSONAL_COLOR_META: Record<PersonalColorTone, PersonalColorMeta> = {
  SPRING_WARM: {
    id: 'SPRING_WARM',
    label: '봄 웜',
    fullName: '봄 웜톤',
    kicker: 'SPRING WARM PICK',
    shortDesc: '맑고 화사한 뉴트럴·피치 글로우 톤',
    accentHex: '#E8997B',
    heroProductId: 'kill-cover-founwear-foundation',
    heroColorId: '19n-porcelain',
    heroCollectionId: 'collection-base',
    heroSubtitle: '봄 웜톤의 화사하고 맑은 피부 결을 살려주는 19N 포슬린 베이스와 샴페인 오팔 글리터 조합',
    rankedProductOrder: [
      'kill-cover-founwear-foundation',
      'pro-eye-palette-air',
      'twinkle-pop-gel-glitter',
    ],
  },
  SUMMER_COOL: {
    id: 'SUMMER_COOL',
    label: '여름 쿨',
    fullName: '여름 쿨톤',
    kicker: 'SUMMER COOL PICK',
    shortDesc: '투명하고 청량한 쿨 로지·핑크 톤',
    accentHex: '#E5A4BC',
    heroProductId: 'kill-cover-founwear-foundation',
    heroColorId: '19c-light',
    heroCollectionId: 'collection-base',
    heroSubtitle: '여름 쿨톤의 맑고 깨끗한 안색을 밝혀주는 19C 라이트 로지 베이스와 뮤트·핑크 아이 팔레트',
    rankedProductOrder: [
      'kill-cover-founwear-foundation',
      'pro-eye-palette-air',
      'kill-cover-the-new-cushion',
    ],
  },
  AUTUMN_WARM: {
    id: 'AUTUMN_WARM',
    label: '가을 웜',
    fullName: '가을 웜톤',
    kicker: 'AUTUMN WARM PICK',
    shortDesc: '깊이 있는 로스팅 브라운·내추럴 베이지 톤',
    accentHex: '#8B5A42',
    heroProductId: 'pro-eye-palette-air',
    heroColorId: 'roasted-chestnut-cappuccino',
    heroCollectionId: 'collection-eye',
    heroSubtitle: "가을 웜톤에 완벽하게 어우러지는 깊은 로스팅 브라운 12구! '굽굽밤푸치노'",
    rankedProductOrder: [
      'pro-eye-palette-air',
      'kill-cover-founwear-foundation',
      'sharp-so-simple-liner',
    ],
  },
  WINTER_COOL: {
    id: 'WINTER_COOL',
    label: '겨울 쿨',
    fullName: '겨울 쿨톤',
    kicker: 'WINTER COOL PICK',
    shortDesc: '선명한 대비감의 쿨 아이보리·블랙 톤',
    accentHex: '#2E2938',
    heroProductId: 'kill-cover-founwear-foundation',
    heroColorId: '17c-cream',
    heroCollectionId: 'collection-base',
    heroSubtitle: '겨울 쿨톤의 선명한 대비감을 극대화하는 17C 크림 베이스와 핑크 페어리 아이·딥 블랙 라인',
    rankedProductOrder: [
      'kill-cover-founwear-foundation',
      'pro-eye-palette-air',
      'sharp-so-simple-liner',
    ],
  },
};

export const PERSONAL_COLOR_TONE_LIST: PersonalColorMeta[] = [
  PERSONAL_COLOR_META.SPRING_WARM,
  PERSONAL_COLOR_META.SUMMER_COOL,
  PERSONAL_COLOR_META.AUTUMN_WARM,
  PERSONAL_COLOR_META.WINTER_COOL,
];

export const COLLECTIONS: Record<CollectionId, CollectionMeta> = {
  'collection-eye': {
    id: 'collection-eye',
    kicker: 'NEW COLLECTION',
    title: '프로 아이 팔레트 에어',
    subtitle: '더 가벼워진 텍스처와 갓벽한 컬러 조합. 나만의 맞춤 뮤트 스펙트럼을 완성하세요.',
    heroProductId: 'pro-eye-palette-air',
    colorTypeTitle: '굽굽밤푸치노 · 02 로즈 커넥트 · 03 뮤트 라이브러리 · 04 핑크 페어링 · 22 슈가 애프터눈',
    colorTypeSummary:
      '가을 한정 굽굽밤푸치노부터 로즈 커넥트, 뮤트 라이브러리, 핑크 페어링, 슈가 애프터눈까지 퍼스널 컬러별 맞춤 12구 스펙트럼을 완성합니다.',
    points: [
      {
        index: '01',
        title: '맑은 색감',
        description: '입자 크기를 미세하게 정제해 뭉침 없이 가볍게 스며들며, 여러 번 레이어링해도 맑은 음영감을 유지합니다.',
      },
      {
        index: '02',
        title: '퍼스널 톤 맞춤 12구 스펙트럼',
        description: '웜·뉴트럴·쿨 톤에 따라 세밀하게 설계한 5가지 12구 조합으로 버릴 컬러 없이 데일리부터 포인트까지 소화합니다.',
      },
      {
        index: '03',
        title: '멀티 텍스처 밸런스',
        description: '실키 매트 베이스부터 영롱한 습식 글리터까지 데일리와 스페셜 룩을 하나의 팔레트로 소화합니다.',
      },
    ],
    accentBg: '#F6F1EE',
  },
  'collection-base': {
    id: 'collection-base',
    kicker: 'KILL COVER LINE',
    title: '킬커버 파운웨어 파운데이션',
    subtitle: '숨쉬듯 편안한 밀착력과 강력한 롱라스팅. 결점 없이 매끈하게 빛나는 프로페셔널 SKIN.',
    heroProductId: 'kill-cover-founwear-foundation',
    colorTypeTitle: '17C 크림 · 19C 라이트 · 19N 포슬린 · 21C 란제리 · 21N 리넨',
    colorTypeSummary:
      '17호부터 21호까지 쿨·뉴트럴·웜 톤을 세밀하게 나눈 5가지 쉐이드로 다크닝 없이 맑은 피부 표현을 완성합니다.',
    points: [
      {
        index: '01',
        title: '초경량 세미 매트 밀착',
        description: '얇게 펴 발라도 즉각적으로 모공과 피부 요철을 보정하며, 덧바를수록 자연스럽게 커버력이 높아집니다.',
      },
      {
        index: '02',
        title: '72시간 롱라스팅 & 다크닝 프리',
        description: '피지 흡착 파우더가 유분기를 정돈해 무너짐이나 칙칙함 없이 처음 메이크업한 듯한 톤을 유지합니다.',
      },
      {
        index: '03',
        title: '피부 톤 맞춤 5가지 쉐이드',
        description: '17C 크림, 19C 라이트, 19N 포슬린, 21C 란제리, 21N 리넨까지 세분화된 5가지 컬러로 내 피부처럼 자연스러운 세미 매트 스킨을 완성합니다.',
      },
    ],
    accentBg: '#F4F1EC',
  },
};

export const HERO_SLIDES: CollectionId[] = [
  'collection-eye',
  'collection-base',
];

export interface ProductReview {
  id: string;
  collectionId: CollectionId;
  author: string;
  skinTone: string;
  colorId: string;
  colorName: string;
  colorHex: string;
  rating: number;
  date: string;
  title: string;
  content: string;
}

export const COLLECTION_REVIEWS: Record<CollectionId, ProductReview[]> = {
  'collection-eye': [
    {
      id: 'rev-eye-1',
      collectionId: 'collection-eye',
      author: '김서연',
      skinTone: '가을 웜 뮤트',
      colorId: 'roasted-chestnut-cappuccino',
      colorName: '굽굽밤푸치노',
      colorHex: '#8B5A42',
      rating: 5,
      date: '2026.11.12',
      title: '군밤 음영 컬러감이 독보적이에요',
      content:
        '풍년 다방 콜라보 패키지부터 취향 저격이었는데 발색이 진짜 맑고 텁텁하지 않아요. 윗줄 베이스로 눈두덩 정리하고 아랫줄 에스프레소 컬러로 아이라인 풀어주면 데일리 음영 끝입니다.',
    },
    {
      id: 'rev-eye-2',
      collectionId: 'collection-eye',
      author: '박지민',
      skinTone: '가을 웜 딥',
      colorId: 'roasted-chestnut-cappuccino',
      colorName: '굽굽밤푸치노',
      colorHex: '#8B5A42',
      rating: 5,
      date: '2026.11.09',
      title: '가루 날림 없이 얇게 밀착되는 로스팅 브라운',
      content:
        '굽굽밤푸치노는 매트 섀도우가 뭉침 없이 부드럽게 블렌딩돼요. 딥 브라운 컬러가 붉은기나 노란기 치우침 없이 고급스럽게 올라옵니다.',
    },
    {
      id: 'rev-eye-3',
      collectionId: 'collection-eye',
      author: '이하은',
      skinTone: '봄 웜 라이트',
      colorId: 'roasted-chestnut-cappuccino',
      colorName: '굽굽밤푸치노',
      colorHex: '#8B5A42',
      rating: 5,
      date: '2026.11.04',
      title: '데일리부터 가을 포인트 메이크업까지 한 번에',
      content:
        '밝은 라떼 베이스부터 영롱한 쉬머 글리터까지 버릴 컬러가 하나도 없어요. 출근 메이크업할 때 5분 만에 분위기 있는 눈매가 완성됩니다.',
    },
    {
      id: 'rev-eye-4',
      collectionId: 'collection-eye',
      author: '최유진',
      skinTone: '여름 쿨 뮤트',
      colorId: '03-mute-library',
      colorName: '03 뮤트 라이브러리',
      colorHex: '#A6878B',
      rating: 5,
      date: '2026.11.18',
      title: '모브·토프 올 매트 조합의 정석',
      content:
        '펄 없이 차분한 음영만 필요했는데 03 뮤트 라이브러리는 붉은기나 노란기가 과하지 않아서 눈 부어 보임 없이 깔끔하게 음영이 잡혀요.',
    },
    {
      id: 'rev-eye-5',
      collectionId: 'collection-eye',
      author: '정민아',
      skinTone: '봄 웜 라이트',
      colorId: '02-rose-connect',
      colorName: '02 로즈 커넥트',
      colorHex: '#DDA19E',
      rating: 5,
      date: '2026.11.17',
      title: '포근한 로지 피치와 글리터가 너무 예뻐요',
      content:
        '소프트한 로즈 음영 위에 코지 네스트 펄 살짝 얹어주면 데이트 메이크업으로 딱이에요. 12색 전부 활용도가 높습니다.',
    },
    {
      id: 'rev-eye-6',
      collectionId: 'collection-eye',
      author: '강수현',
      skinTone: '여름 쿨 브라이트',
      colorId: '04-pink-pairing',
      colorName: '04 핑크 페어링',
      colorHex: '#E09FB4',
      rating: 5,
      date: '2026.11.16',
      title: '쿨톤 핑크에 라벤더 글리터 조합이 찰떡이에요',
      content:
        '투게더 베리랑 가든 플레이 컬러가 얼굴에 형광등 켠 듯 맑게 올라와요. 라스트 토크로 아이라인 풀어주면 눈매도 또렷해집니다.',
    },
    {
      id: 'rev-eye-7',
      collectionId: 'collection-eye',
      author: '오하린',
      skinTone: '여름 쿨 페일',
      colorId: '22-sugar-afternoon',
      colorName: '22 슈가 애프터눈',
      colorHex: '#E9B5CE',
      rating: 5,
      date: '2026.11.15',
      title: '딸기우유 핑크·타로 파우더 색감 최고예요',
      content:
        '파스텔 톤 핑크가 탁하지 않고 맑게 발색돼요. 슈가 아이싱 글리터를 애교살에 바르면 반짝임이 정말 영롱합니다.',
    },
  ],
  'collection-base': [
    {
      id: 'rev-base-1',
      collectionId: 'collection-base',
      author: '한수빈',
      skinTone: '21호 쿨 톤',
      colorId: '21c-lingerie',
      colorName: '21C 란제리',
      colorHex: '#F3D9CA',
      rating: 5,
      date: '2026.11.10',
      title: '얇게 발리는데 커버력이 확실해요',
      content:
        '소량만 펴 발라도 모공이랑 잡티 커버가 깔끔하고 다크닝이 거의 없어요. 퇴근할 때까지 화사한 핑크 베이스 톤이 유지됩니다.',
    },
    {
      id: 'rev-base-2',
      collectionId: 'collection-base',
      author: '송다은',
      skinTone: '21호 뉴트럴 웜',
      colorId: '21n-linen',
      colorName: '21N 리넨',
      colorHex: '#EED3B8',
      rating: 5,
      date: '2026.11.02',
      title: '붉은기 커버에 딱 좋은 내추럴 21호',
      content:
        '볼 쪽 홍조가 있는 편인데 리넨 컬러로 얇게 레이어링하면 붉은기가 자연스럽게 정돈되면서 속건조 없이 세미 매트로 마무리돼요.',
    },
    {
      id: 'rev-base-3',
      collectionId: 'collection-base',
      author: '윤지아',
      skinTone: '19호 뉴트럴 톤',
      colorId: '19n-porcelain',
      colorName: '19N 포슬린',
      colorHex: '#F3DCC6',
      rating: 5,
      date: '2026.11.15',
      title: '19호 뉴트럴 피부에 딱 맞는 화사함',
      content:
        '21호는 살짝 어둡고 17호는 밝았는데 19N 포슬린이 딱 내 피부처럼 자연스럽게 맞아요. 얇고 부드럽게 밀착돼서 들뜸이 없습니다.',
    },
  ],
};

