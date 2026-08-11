import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // Initialize Gemini AI Client lazily/safely
  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return null;
    }
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  };

  // API Routes
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // AI Recommendation Endpoint
  app.post('/api/recommend', async (req, res) => {
    try {
      const { preferences } = req.body;
      if (!preferences) {
        return res.status(400).json({ error: 'Preferences are required' });
      }

      const ai = getGeminiClient();
      if (!ai) {
        console.warn('GEMINI_API_KEY environment variable missing or empty. Returning API fallback signal.');
        return res.status(503).json({ 
          error: 'Gemini API Key missing', 
          fallback: true 
        });
      }

      const prompt = `
You are the AI Chef & Sommelier for "MUJIGAE AI BURGER" in Oncheoncheon, Busan, Korea.
Analyze the user's taste preferences and allergy information, then recommend EXACTLY 3 burgers from the store's menu list.

Store Menus Available:
1. m1: 치즈버거 (9,000원) - 소고기패티, 체다치즈, 양상추, 토마토, 구운양파. 맵기 1/5, 고소함 4/5.
2. m2: 이까버거(오징어) (9,000원) - 오징어패티, 수제 와사비마요, 적양파. 맵기 3/5, 쫄깃함, 바삭함.
3. m3: 에비버거(새우) (9,000원) - 통새우패티, 타르타르소스, 로메인. 맵기 1/5, 바삭함, 쫄깃함.
4. m4: 더블치즈버거 (15,000원) - 더블 소고기패티, 더블 체다치즈, 베이컨. 맵기 2/5, 푸짐함, 육즙 5/5.
5. m5: 도쿄버거 (11,000원) - 소고기패티, 데리야끼, 와사비크림, 아보카도, 가쓰오부시. 맵기 2/5.
6. m6: 아보카도버거 (11,000원) - 소고기패티, 생아보카도, 스위스치즈, 요거트마요. 맵기 1/5, 부드러움.
7. m7: 치즈폭포버거 (13,500원) - 소고기패티, 폭포 멜팅치즈, 할라피뇨. 맵기 2/5, 고소함 5/5.
8. m8: 떡갈비버거 (9,600원) - 수제 떡갈비, 달콤간장소스, 구운대파, 계란후라이. 맵기 1/5, 달콤고소.

User Preference Data:
- Age / Area: ${preferences.ageGroup || '미상'} / ${preferences.frequentArea || '미상'}
- Fulfillment mode: ${preferences.preferredFulfillment || '미상'}
- Spice Level requested (1-5): ${preferences.spice || 1}
- Sweetness (1-5): ${preferences.sweetness || 2}
- Savory & Sauce richness (1-5): ${preferences.sauceRichness || 3}
- Textures wanted: ${(preferences.textures || []).join(', ') || '기본'}
- Portion preference: ${preferences.portion || 'normal'}
- Preferred proteins: ${(preferences.preferredProteins || []).join(', ') || '상관없음'}
- Likes Cheese/Bacon/Avocado: Cheese=${preferences.likesCheese}, Bacon=${preferences.likesBacon}, Avocado=${preferences.likesAvocado}
- Allergies: ${(preferences.allergies || []).join(', ') || '없음'}
- Excluded ingredients: ${(preferences.excludedIngredients || []).join(', ') || '없음'}
- Budget: ${preferences.budget || 15000}원

CRITICAL ALLERGY REQUIREMENT:
DO NOT recommend a burger that contains ingredients matching the user's listed allergies or excluded ingredients!

Return a json array of exactly 3 recommended items matching the required response schema.
`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              recommendations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    menuId: { type: Type.STRING, description: 'ID of the menu item e.g. m1, m2' },
                    matchScore: { type: Type.INTEGER, description: 'Match percentage from 70 to 99' },
                    reasons: { 
                      type: Type.ARRAY, 
                      items: { type: Type.STRING },
                      description: '2 to 3 tailored reasons in warm friendly Korean'
                    },
                    tasteSummary: { type: Type.STRING, description: 'Brief 1 sentence taste profile summary' },
                    caution: { type: Type.STRING, description: 'Allergy or spice warning if any' },
                    suggestedOptions: { 
                      type: Type.ARRAY, 
                      items: { type: Type.STRING },
                      description: '1 to 2 recommended options to add'
                    }
                  },
                  required: ['menuId', 'matchScore', 'reasons', 'tasteSummary']
                }
              }
            },
            required: ['recommendations']
          }
        }
      });

      const text = response.text || '';
      const parsed = JSON.parse(text);

      return res.json({
        recommendations: parsed.recommendations || [],
        isAIGenerated: true
      });
    } catch (err: any) {
      console.error('Error generating AI recommendation:', err);
      return res.status(500).json({ error: err.message || 'Internal AI Error', fallback: true });
    }
  });

  // Vite Middleware or Static Production Serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MUJIGAE AI BURGER Server running on http://localhost:${PORT}`);
  });
}

startServer();
