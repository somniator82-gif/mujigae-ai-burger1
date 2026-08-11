import { UserPreferences, AIRecommendationResult, MenuItem, Table, AIIntegratedRecommendationResult } from '../types';
import { INITIAL_MENUS, INITIAL_TABLES } from '../data/initialData';

export interface RecommendationResponse {
  recommendations: AIRecommendationResult[];
  isAIGenerated: boolean;
  message?: string;
}

// 1. Integrated Seat + Time + Menu Fallback Recommendation Engine
export function generateIntegratedRecommendationFallback(
  partySize: number,
  visitDate: string,
  preferredTime: string,
  zonePreference: string,
  allergies: string,
  budget: number,
  tables: Table[] = INITIAL_TABLES,
  menus: MenuItem[] = INITIAL_MENUS
): AIIntegratedRecommendationResult {
  // 1. Filter seats suitable for partySize
  const suitableTables = tables.filter(t => t.capacity >= partySize && t.isActive);
  let targetTable = suitableTables.find(t => t.zone === zonePreference);
  if (!targetTable && suitableTables.length > 0) {
    targetTable = suitableTables[0];
  }
  if (!targetTable) {
    targetTable = tables[0];
  }

  // 2. Select menu for each visitor according to 1-person-1-menu rule
  const burgerMenus = menus.filter(m => m.category === 'burger' && !m.isSoldOut);
  const sideMenus = menus.filter(m => m.category === 'side' && !m.isSoldOut);
  const drinkMenus = menus.filter(m => m.category === 'drink' && !m.isSoldOut);

  // Filter out allergy
  const safeBurgers = burgerMenus.filter(b => {
    if (!allergies) return true;
    return !b.allergens.some(a => allergies.includes(a));
  });
  const poolBurgers = safeBurgers.length > 0 ? safeBurgers : burgerMenus;

  const guestSuggestions = [];
  let totalPrice = 0;
  let maxPrepMinutes = 10;

  for (let i = 1; i <= partySize; i++) {
    const selectedBurger = poolBurgers[(i - 1) % poolBurgers.length];
    guestSuggestions.push({
      guestLabel: `방문자 ${i}`,
      recommendedMenuName: selectedBurger.name,
      menuId: selectedBurger.id,
      price: selectedBurger.price,
      reason: `${selectedBurger.name}은(는) 100% 수제 패티의 조화와 ${allergies ? '알레르기 안전' : '풍성한 육즙'}을 극대화한 시그니처 추천 메뉴입니다.`
    });
    totalPrice += selectedBurger.price;
    if (selectedBurger.preparationTime > maxPrepMinutes) {
      maxPrepMinutes = selectedBurger.preparationTime;
    }
  }

  // Add shared side & drink if budget permits
  if (sideMenus.length > 0 && totalPrice + 4000 <= (budget || 50000)) {
    const side = sideMenus[0];
    guestSuggestions.push({
      guestLabel: '공용 사이드',
      recommendedMenuName: side.name,
      menuId: side.id,
      price: side.price,
      reason: `바삭하고 고소한 사이드 메뉴로 수제버거의 풍미를 더해줍니다.`
    });
    totalPrice += side.price;
  }

  if (drinkMenus.length > 0 && totalPrice + 4500 <= (budget || 50000)) {
    const drink = drinkMenus.find(d => d.name.includes('에이드')) || drinkMenus[0];
    guestSuggestions.push({
      guestLabel: '공용 음료',
      recommendedMenuName: drink.name,
      menuId: drink.id,
      price: drink.price,
      reason: `상큼한 에이드로 입안을 산뜻하게 가다듬어 주는 추천 조합입니다.`
    });
    totalPrice += drink.price;
  }

  // Alternatives
  const altTables = tables.filter(t => t.tableId !== targetTable?.tableId && t.capacity >= partySize);

  return {
    recommendedTableId: targetTable.tableId,
    recommendedTableName: targetTable.tableName,
    recommendedTime: preferredTime || '12:30',
    recommendedDurationMinutes: 60,
    reason: `${partySize}인 방문 시 ${targetTable.tableName}의 ${targetTable.features.join(', ')} 조건과 선호 분위기가 가장 잘 어우러지며, 1인 1메뉴 사전 조리로 입장 직후 따뜻하게 준비됩니다.`,
    guestMenuSuggestions: guestSuggestions,
    totalEstimatedPrice: totalPrice,
    estimatedPrepFinishTime: `${maxPrepMinutes}분 소요 (방문 시각 도착 직후 서빙)`,
    alternativeOptions: altTables.slice(0, 2).map(t => ({
      tableId: t.tableId,
      tableName: t.tableName,
      time: preferredTime || '12:30'
    }))
  };
}

// 1. Rule-Based Fallback Engine

export function generateRuleBasedRecommendations(
  prefs: UserPreferences,
  allMenus: MenuItem[] = INITIAL_MENUS
): AIRecommendationResult[] {
  const burgerMenus = allMenus.filter(m => m.category === 'burger');

  // Filter out strict allergens and excluded ingredients
  const allergyList = prefs.allergies || [];
  const excludedList = prefs.excludedIngredients || [];

  const candidateMenus = burgerMenus.filter(menu => {
    // Check allergens
    const hasAllergen = menu.allergens.some(allergen => 
      allergyList.some(userAlg => allergen.includes(userAlg) || userAlg.includes(allergen))
    );
    if (hasAllergen) return false;

    // Check excluded ingredients
    const hasExcluded = menu.ingredients.some(ing =>
      excludedList.some(ex => ing.includes(ex))
    );
    if (hasExcluded) return false;

    return true;
  });

  // If all filtered out (e.g. strict allergy), fallback to all burgers with allergy caution
  const pool = candidateMenus.length > 0 ? candidateMenus : burgerMenus;

  const scored = pool.map(menu => {
    let score = 70; // Base score

    // Protein preference
    if (prefs.preferredProteins && prefs.preferredProteins.length > 0) {
      const matchProtein = prefs.preferredProteins.some(prot =>
        menu.ingredients.some(ing => ing.includes(prot)) || menu.name.includes(prot)
      );
      if (matchProtein) score += 12;
    }

    // Spice level match
    const spiceDiff = Math.abs(menu.spiceLevel - prefs.spice);
    score += (5 - spiceDiff) * 2;

    // Sweetness / Richness
    const sweetDiff = Math.abs(menu.sweetnessLevel - prefs.sweetness);
    score += (5 - sweetDiff) * 1.5;

    const richnessDiff = Math.abs(menu.richnessLevel - prefs.sauceRichness);
    score += (5 - richnessDiff) * 1.5;

    // Texture match
    if (prefs.textures && prefs.textures.length > 0) {
      const textureMatches = menu.texture.filter(t => prefs.textures.includes(t)).length;
      score += textureMatches * 4;
    }

    // Portion match
    if (menu.portion === prefs.portion) {
      score += 5;
    }

    // Patty preference (Single vs Double)
    if (prefs.pattyPreference === 'double' && (menu.name.includes('더블') || menu.portion === 'generous')) {
      score += 6;
    }

    // Special ingredients
    if (prefs.likesAvocado && menu.name.includes('아보카도')) score += 8;
    if (prefs.likesCheese && (menu.name.includes('치즈') || menu.ingredients.includes('체다 치즈'))) score += 5;

    // Cap at 99%
    const finalScore = Math.min(99, Math.max(65, Math.round(score)));

    // Generate Reasons based on preferences
    const reasons: string[] = [];
    if (prefs.preferredProteins.some(p => menu.ingredients.some(i => i.includes(p)))) {
      reasons.push(`선호하시는 ${prefs.preferredProteins.join(', ')} 속재료와 완벽하게 어우러집니다.`);
    }
    if (menu.spiceLevel === prefs.spice) {
      reasons.push(`고객님이 원하시는 매운맛 강도(단계 ${prefs.spice})에 딱 맞춘 밸런스입니다.`);
    } else {
      reasons.push(`풍부한 고소함과 풍미가 인상적인 수제 조합입니다.`);
    }

    if (menu.texture.some(t => prefs.textures.includes(t))) {
      reasons.push(`원하시는 ${menu.texture.join(', ')} 식감을 충분히 느끼실 수 있습니다.`);
    } else {
      reasons.push(`온천천 무지개 매장의 베스트셀러 인기 레시피입니다.`);
    }

    // Taste Summary
    const tasteSummary = `${menu.name}은(는) 맵기 ${menu.spiceLevel}/5, 고소함·풍미 ${menu.richnessLevel}/5 수준으로 ${prefs.nickname || '고객'}님의 취향 수치와 최적의 합을 이룹니다.`;

    // Cautions
    const caution = menu.allergens.length > 0 
      ? `알레르기 유발 가능 재료: ${menu.allergens.join(', ')}. 교차 오염에 민감한 경우 주문 시 요청사항을 적어주세요.`
      : undefined;

    // Suggested Options
    const suggestedOptions: string[] = [];
    if (prefs.likesBacon && !menu.ingredients.includes('베이컨')) {
      suggestedOptions.push('크리스피 베이컨 2장 추가 (+1,500원)');
    }
    if (prefs.likesCheese && !menu.name.includes('치즈폭포')) {
      suggestedOptions.push('체다 치즈 추가 (+1,000원)');
    }
    if (prefs.sauceRichness >= 4) {
      suggestedOptions.push('무지개 시그니처 소스 듬뿍 요청');
    }

    return {
      menuId: menu.id,
      matchScore: finalScore,
      reasons,
      tasteSummary,
      caution,
      suggestedOptions: suggestedOptions.length > 0 ? suggestedOptions : ['감자튀김 세트 추가 (+2,000원)']
    };
  });

  // Sort by score descending and return top 3
  scored.sort((a, b) => b.matchScore - a.matchScore);
  return scored.slice(0, 3);
}

// 2. Main Recommendation Fetcher (API + Rule Fallback)
export async function getAIRecommendations(
  prefs: UserPreferences,
  allMenus: MenuItem[] = INITIAL_MENUS
): Promise<RecommendationResponse> {
  try {
    // Strip personal details before sending to API (anonymization)
    const anonymousPayload = {
      ageGroup: prefs.ageGroup,
      frequentArea: prefs.frequentArea,
      preferredFulfillment: prefs.preferredFulfillment,
      spice: prefs.spice,
      sweetness: prefs.sweetness,
      saltiness: prefs.saltiness,
      savory: prefs.savory,
      sauceRichness: prefs.sauceRichness,
      textures: prefs.textures,
      portion: prefs.portion,
      pattyPreference: prefs.pattyPreference,
      preferredProteins: prefs.preferredProteins,
      likesCheese: prefs.likesCheese,
      likesBacon: prefs.likesBacon,
      likesAvocado: prefs.likesAvocado,
      preferredVeggies: prefs.preferredVeggies,
      excludedIngredients: prefs.excludedIngredients,
      allergies: prefs.allergies,
      budget: prefs.budget
    };

    const response = await fetch('/api/recommend', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ preferences: anonymousPayload })
    });

    if (response.ok) {
      const data = await response.json();
      if (data.recommendations && Array.isArray(data.recommendations) && data.recommendations.length > 0) {
        return {
          recommendations: data.recommendations,
          isAIGenerated: true,
          message: 'Gemini 3.6 AI가 분석한 최적의 버거 추천 결과입니다.'
        };
      }
    }
  } catch (err) {
    console.warn('Gemini API call failed or unavailable, resorting to rule-based fallback.', err);
  }

  // Fallback to Rule-based recommendation engine
  const fallbackResults = generateRuleBasedRecommendations(prefs, allMenus);
  return {
    recommendations: fallbackResults,
    isAIGenerated: false,
    message: '규칙 기반 추천 엔진이 고객님의 취향 설문을 분석해 최적의 메뉴를 선정했습니다.'
  };
}
