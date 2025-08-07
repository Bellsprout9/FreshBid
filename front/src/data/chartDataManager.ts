// chartTS와 forecastTS 폴더의 TypeScript 데이터 관리 시스템
export interface ChartData {
  item: string;
  grade: string;
  actual: {
    dates: string[];
    prices: number[];
  };
  prediction: {
    dates: string[];
    prices: number[];
  };
  last_actual_date: string;
  last_actual_price: number;
}

export interface ForecastData {
  ds: string;
  yhat: number;
}

export interface ItemSummary {
  item: string;
  grade: string;
  latest_price: number;
  price_change: number;
  last_date: string;
  data_points: number;
  min_price: number;
  max_price: number;
}

// 동적으로 파일 목록을 생성하는 함수
const generateItemFileMap = (): { [key: string]: string } => {
  const itemFileMap: { [key: string]: string } = {};
  
  // chartTS 폴더의 모든 파일명을 기반으로 매핑 생성
  const fileNames = [
    '토마토_상', '토마토_중', '토마토_특', '토마토_하',
    '양파_상', '양파_중', '양파_특', '양파_하',
    '참외_상', '참외_중', '참외_특', '참외_하',
    '애호박_상', '애호박_중', '애호박_특', '애호박_하',
    '방울토마토_상', '방울토마토_중', '방울토마토_특', '방울토마토_하',
    '홍고추_상', '홍고추_중', '홍고추_특', '홍고추_하',
    '청양고추_상', '청양고추_중', '청양고추_특', '청양고추_하',
    '청피망_상', '청피망_중', '청피망_특', '청피망_하',
    '양배추_상', '양배추_중', '양배추_특', '양배추_하',
    '배추_상', '배추_중', '배추_특', '배추_하',
    '블루베리_상', '블루베리_중', '블루베리_특', '블루베리_하',
    '양송이_상', '양송이_중', '양송이_특', '양송이_하',
    '생표고_상', '생표고_중', '생표고_특', '생표고_하',
    '새송이버섯_상', '새송이버섯_중', '새송이버섯_특', '새송이버섯_하',
    '팽이버섯_상', '팽이버섯_중', '팽이버섯_특', '팽이버섯_하',
    '파슬리_상', '파슬리_중', '파슬리_하',
    '케일_상', '케일_중', '케일_하',
    '치커리_상', '치커리_중', '치커리_하',
    '취나물_상', '취나물_중', '취나물_하',
    '열무_상', '열무_중', '열무_하',
    '아욱_상', '아욱_중', '아욱_하',
    '아스파라거스_상', '아스파라거스_중', '아스파라거스_하',
    '쑥갓_상', '쑥갓_중', '쑥갓_하',
    '샐러리_상', '샐러리_중', '샐러리_하',
    '상추_상', '상추_중', '상추_하',
    '빨간파프리카_상', '빨간파프리카_하',
    '브로콜리_상', '브로콜리_중', '브로콜리_하',
    '부추_상', '부추_중', '부추_하',
    '배추얼갈이_상', '배추얼갈이_중', '배추얼갈이_하'
  ];
  
  fileNames.forEach(fileName => {
    itemFileMap[fileName] = fileName;
  });
  
  return itemFileMap;
};

const itemFileMap = generateItemFileMap();

// TypeScript 파일에서 데이터 로드 (실제 데이터 + 예측 데이터)
export const loadChartData = async (itemKey: string): Promise<ChartData | null> => {
  try {
    const fileName = itemFileMap[itemKey];
    if (!fileName) {
      console.error(`지원하지 않는 아이템: ${itemKey}`);
      return null;
    }

    // 실제 데이터 로드
    const actualModule = await import(`../../public/chartTS/${fileName}.ts`);
    const actualData = actualModule[fileName] as ChartData;
    
    // 예측 데이터 로드
    const forecastModule = await import(`../../public/forecastTS/${fileName}_forecast.ts`);
    const forecastData = forecastModule.default as ForecastData[];
    
    // 예측 데이터를 ChartData 형식으로 변환
    const prediction = {
      dates: forecastData.map(item => item.ds),
      prices: forecastData.map(item => Math.round(item.yhat))
    };
    
    return {
      ...actualData,
      prediction
    };
  } catch (error) {
    console.error(`차트 데이터 로드 실패: ${itemKey}`, error);
    return null;
  }
};

// 예측 데이터는 이미 forecastTS 파일에서 제공되므로 이 함수는 더 이상 사용하지 않음
// 대신 loadChartData에서 실제 데이터와 예측 데이터를 함께 로드

// 사용 가능한 상품 목록 가져오기
export const getAvailableItems = async (): Promise<ItemSummary[]> => {
  const items: ItemSummary[] = [];
  
  // 모든 아이템을 로드 (동적으로 생성된 파일 목록 사용)
  const allItems = Object.keys(itemFileMap);
  
  console.log(`총 ${allItems.length}개의 아이템을 로드합니다...`);
  
  for (const itemKey of allItems) {
    try {
      const data = await loadChartData(itemKey);
      if (data) {
        const prices = data.actual.prices;
        const latestPrice = data.last_actual_price;
        const previousPrice = prices.length > 1 ? prices[prices.length - 2] : latestPrice;
        
        const [item, grade] = itemKey.split('_');
        
        items.push({
          item,
          grade,
          latest_price: latestPrice,
          price_change: latestPrice - previousPrice,
          last_date: data.last_actual_date,
          data_points: prices.length,
          min_price: Math.min(...prices),
          max_price: Math.max(...prices)
        });
      }
    } catch (error) {
      console.error(`아이템 로드 실패: ${itemKey}`, error);
    }
  }
  
  console.log(`성공적으로 로드된 아이템 수: ${items.length}개`);
  return items;
};

// 특정 상품의 예측 데이터 생성 (실제 데이터 + 예측 데이터)
export const generatePredictionDataForItem = async (
  item: string, 
  grade: string
): Promise<ChartData | null> => {
  try {
    const itemKey = `${item}_${grade}`;
    const data = await loadChartData(itemKey);
    
    return data; // loadChartData에서 이미 실제 데이터와 예측 데이터를 함께 로드
  } catch (error) {
    console.error(`예측 데이터 생성 실패: ${item} ${grade}`, error);
    return null;
  }
};

// 아이템별로 그룹화
export const getItemsByCategory = async (): Promise<Map<string, ItemSummary[]>> => {
  const items = await getAvailableItems();
  const categories = new Map<string, ItemSummary[]>();
  
  items.forEach(item => {
    if (!categories.has(item.item)) {
      categories.set(item.item, []);
    }
    categories.get(item.item)!.push(item);
  });
  
  return categories;
};
