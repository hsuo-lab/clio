import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const CATALOG_REFERENCE = `
[CLUB CLIO 제품 & 쉐이드 목록]
1. productId: "pro-eye-palette-air" (프로 아이 팔레트 에어)
   - colorId: "roasted-chestnut-cappuccino" | name: "굽굽밤푸치노" | tone: 가을 딥 웜 / 구운 밤과 카푸치노 로스팅 브라운 12구
   - colorId: "02-rose-connect" | name: "02 로즈 커넥트" | tone: 봄 웜·가을 웜 뉴트럴 로즈 / 로지 피치·코랄 브라운 12구
   - colorId: "03-mute-library" | name: "03 뮤트 라이브러리" | tone: 여름 쿨 뮤트·가을 뮤트 / 차분한 올 매트 모브·토프 브라운 12구
   - colorId: "04-pink-pairing" | name: "04 핑크 페어링" | tone: 여름 쿨·겨울 쿨 / 맑은 쿨 핑크·라벤더 글리터·토프 브라운 12구
   - colorId: "22-sugar-afternoon" | name: "22 슈가 애프터눈" | tone: 여름 쿨 라이트·겨울 쿨·봄 웜 라이트 / 파스텔 딸기우유 핑크·타로 라벤더 12구
2. productId: "twinkle-pop-gel-glitter" (트윙클 팝 젤 글리터)
   - colorId: "opal-sparkle" | name: "01 오팔 스파클" | tone: 샴페인 골드 웜 글리터
   - colorId: "fairy-pink" | name: "02 페어리 핑크" | tone: 베이비 핑크 · 블루 오팔 쿨 글리터
3. productId: "sharp-so-simple-liner" (샤프 쏘 심플 워터프루프 펜슬 라이너)
   - colorId: "deep-black" | name: "01 블랙" | tone: 선명한 딥 리얼 블랙 (쿨톤/겨울/선명한 이목구비)
   - colorId: "soft-brown" | name: "02 브라운" | tone: 부드러운 에스프레소 브라운 (웜톤/뮤트/자연스러운 음영)
4. productId: "kill-cover-founwear-foundation" (킬커버 파운웨어 파운데이션)
   - colorId: "17c-cream" | name: "17C 크림" | tone: 17호 밝은 쿨 핑크 베이스
   - colorId: "19c-light" | name: "19C 라이트" | tone: 19호 생기 있는 쿨 핑크 라이트
   - colorId: "19n-porcelain" | name: "19N 포슬린" | tone: 19호 뉴트럴 포슬린 베이지
   - colorId: "21c-lingerie" | name: "21C 란제리" | tone: 21호 화사한 쿨 로지 아이보리
   - colorId: "21n-linen" | name: "21N 리넨" | tone: 21호 차분한 내추럴 옐로우(웜) 베이지
5. productId: "kill-cover-the-new-cushion" (킬커버 더 뉴 파운웨어 쿠션)
   - colorId: "cushion-lingerie" | name: "21C 란제리" | tone: 21호 핑크 쿨 뉴트럴 아이보리
   - colorId: "cushion-linen" | name: "21N 리넨" | tone: 21호 옐로우 내추럴 웜 베이지
6. productId: "kill-cover-fixing-concealer" (킬커버 픽싱 컨실러)
   - colorId: "concealer-lingerie" | name: "02 란제리" | tone: 21호 밝은 아이보리 브라이트닝
   - colorId: "concealer-ginger" | name: "04 진저" | tone: 23호 차분한 미디엄 베이지
`;

const DIAGNOSIS_SYSTEM_INSTRUCTION = `
당신은 한국 퍼스널 컬러 전문 컨설턴트이자 CLUB CLIO 메이크업 아티스트입니다.
사용자가 업로드한 인물 사진의 피부 언더톤(붉은기/노란기/올리브·푸른기), 피부 명도(밝기), 채도(탁기/맑기), 머리카락·눈동자·입술과의 대비감을 종합적으로 관찰하여 퍼스널 컬러를 진단하세요.
또한 조명(따뜻한 실내등, 역광, 푸른 필터 등)의 영향을 감안해 lightingNote에 명시하고, 가장 잘 어울리는 CLUB CLIO 제품 및 쉐이드 3가지를 위 목록의 정확한 productId와 colorId로 추천하세요.

중요 규칙:
- 이미지에 사람 얼굴이나 피부 톤을 판단할 영역이 전혀 없는 경우(예: 풍경, 사물, 문자 등)에는 isPortraitSuitable를 false로 두고 warningMessage에 정중한 한국어 안내 문구를 작성하세요.
- 사람 얼굴 또는 피부 톤이 식별 가능하면 isPortraitSuitable를 true로 두고 모든 진단 항목을 한국어로 정성스럽게 작성하세요.
- bestColors는 해당 퍼스널 컬러에 가장 잘 어울리는 대표 드레이프 컬러 4개를 유효한 HEX 코드(#RRGGBB)와 한국어 컬러명으로 제공하세요.
- recommendations는 반드시 제공된 [CLUB CLIO 제품 & 쉐이드 목록] 안의 productId와 colorId 조합만 사용하며, 중복되지 않는 서로 다른 3개 제품으로 구성하세요 (베이스 1~2개, 아이 1~2개 권장).
`.trim();

async function startServer() {
  const app = express();

  app.use(express.json({ limit: '15mb' }));

  app.post('/api/personal-color', async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY?.trim();
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        res.status(503).json({
          error:
            'Gemini API 키가 설정되지 않았습니다. Settings > Secrets에서 GEMINI_API_KEY를 확인해주세요.',
        });
        return;
      }

      const { imageBase64, mimeType } = req.body ?? {};
      if (
        typeof imageBase64 !== 'string' ||
        !imageBase64.trim() ||
        typeof mimeType !== 'string' ||
        !ALLOWED_MIME_TYPES.has(mimeType)
      ) {
        res.status(400).json({
          error: '유효한 이미지 파일(JPG, PNG, WEBP)을 업로드해주세요.',
        });
        return;
      }

      const cleanBase64 = imageBase64.replace(/^data:[^;]+;base64,/, '').trim();
      if (cleanBase64.length > 14 * 1024 * 1024) {
        res.status(400).json({
          error: '이미지 용량이 너무 큽니다. 10MB 이하의 사진을 선택해주세요.',
        });
        return;
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: cleanBase64,
              },
            },
            {
              text: `${CATALOG_REFERENCE}\n\n위 제품의 정확한 productId와 colorId를 참고해 업로드된 사진의 퍼스널 컬러를 진단하고 JSON으로 응답해주세요.`,
            },
          ],
        },
        config: {
          systemInstruction: DIAGNOSIS_SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isPortraitSuitable: {
                type: Type.BOOLEAN,
                description: '얼굴 또는 피부 톤 분석이 가능한 사진인지 여부',
              },
              warningMessage: {
                type: Type.STRING,
                description: '사진이 분석에 부적합하거나 조명이 아쉬울 때의 안내 메시지',
              },
              seasonType: {
                type: Type.STRING,
                description: '세부 퍼스널 컬러 타입 (예: 봄 웜 라이트, 여름 쿨 뮤트, 가을 웜 딥, 겨울 쿨 브라이트)',
              },
              seasonCategory: {
                type: Type.STRING,
                description: 'SPRING_WARM, SUMMER_COOL, AUTUMN_WARM, WINTER_COOL 중 하나',
              },
              undertone: {
                type: Type.STRING,
                description: '언더톤 분류 (예: 웜톤 (Warm), 쿨톤 (Cool), 뉴트럴 웜 등)',
              },
              skinToneLevel: {
                type: Type.STRING,
                description: '추천 피부 호수 (예: 17~19호 밝은 톤, 21호 내추럴 톤, 22~23호 차분한 톤)',
              },
              lightingNote: {
                type: Type.STRING,
                description: '사진의 조명 환경 및 분석 시 참고 사항',
              },
              summary: {
                type: Type.STRING,
                description: '피부 톤, 대비감, 색조 조화에 대한 2~3문장 전문가 진단 요약',
              },
              bestColors: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    hex: { type: Type.STRING },
                  },
                },
                description: '가장 잘 어울리는 베스트 드레이프 컬러 4가지',
              },
              avoidColors: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '피하면 좋은 컬러 특징 2~3가지',
              },
              makeupTip: {
                type: Type.STRING,
                description: '베이스와 아이 메이크업 연출 팁 1~2문장',
              },
              recommendations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    productId: { type: Type.STRING },
                    colorId: { type: Type.STRING },
                    reason: { type: Type.STRING },
                  },
                },
                description: '추천 CLUB CLIO 제품 및 쉐이드 3가지',
              },
            },
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({
          error: '진단 결과를 받아오지 못했습니다. 잠시 후 다시 시도해주세요.',
        });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (error) {
      console.error('Personal color diagnosis error:', error);
      const message = error instanceof Error ? error.message : String(error);
      if (message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID') || message.includes('403') || message.includes('400')) {
        res.status(401).json({
          error: 'Gemini API 키 인증에 실패했습니다. Settings > Secrets에서 API 키를 확인해주세요.',
        });
        return;
      }
      if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
        res.status(429).json({
          error: '요청 한도를 초과했습니다. 잠시 후 다시 시도해주세요.',
        });
        return;
      }
      res.status(500).json({
        error: '퍼스널 컬러 진단 중 오류가 발생했습니다. 다시 시도해주세요.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
