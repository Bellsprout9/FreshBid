import React, { useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';
import { 
  getAvailableItems, 
  generatePredictionDataForItem, 
  getItemsByCategory,
  type ChartData as PredictionData,
  type ItemSummary 
} from '../../data/chartDataManager';

const PredictionChart: React.FC = () => {
  const [items, setItems] = useState<ItemSummary[]>([]);
  const [selectedItem, setSelectedItem] = useState<string>('');
  const [selectedGrade, setSelectedGrade] = useState<string>('');
  const [predictionData, setPredictionData] = useState<PredictionData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [categories, setCategories] = useState<Map<string, ItemSummary[]>>(new Map());

  // 아이템 목록 가져오기
  useEffect(() => {
    const loadItems = async () => {
      try {
        const availableItems = await getAvailableItems();
        setItems(availableItems);
        
        const categoryMap = await getItemsByCategory();
        setCategories(categoryMap);
      } catch (err) {
        setError('아이템 목록을 불러오는데 실패했습니다.');
      }
    };
    
    loadItems();
  }, []);

  // 예측 데이터 가져오기
  const fetchPredictionData = async (item: string, grade: string) => {
    setLoading(true);
    setError('');
    
    try {
      const data = await generatePredictionDataForItem(item, grade);
      if (data) {
        setPredictionData(data);
      } else {
        setError('예측 데이터를 생성할 수 없습니다.');
      }
    } catch (err) {
      setError('예측 데이터를 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  // 아이템 선택 핸들러
  const handleItemSelect = (item: string, grade: string) => {
    setSelectedItem(item);
    setSelectedGrade(grade);
    fetchPredictionData(item, grade);
  };

  // 카테고리 선택 핸들러
  const handleCategorySelect = (category: string) => {
    setSelectedCategory(category);
    setSelectedItem('');
    setSelectedGrade('');
    setPredictionData(null);
  };

  // 차트 데이터 준비
  const prepareChartData = (): any[] => {
    if (!predictionData) return [];

    const chartData: any[] = [];

    // 실제 데이터와 예측 데이터의 날짜 범위 확인
    const actualDates = predictionData.actual.dates;
    const predictionDates = predictionData.prediction.dates;
    
    const actualStartDate = new Date(actualDates[0]);
    const actualEndDate = new Date(actualDates[actualDates.length - 1]);
    const predictionStartDate = new Date(predictionDates[0]);
    const predictionEndDate = new Date(predictionDates[predictionDates.length - 1]);
    
    console.log('실제 데이터 범위:', actualStartDate.toISOString().split('T')[0], '~', actualEndDate.toISOString().split('T')[0]);
    console.log('예측 데이터 범위:', predictionStartDate.toISOString().split('T')[0], '~', predictionEndDate.toISOString().split('T')[0]);

    // 실제 데이터 추가 (일별 평균으로 집계)
    const dailyData = new Map<string, number[]>();
    
    predictionData.actual.dates.forEach((date, index) => {
      if (!dailyData.has(date)) {
        dailyData.set(date, []);
      }
      dailyData.get(date)!.push(predictionData.actual.prices[index]);
    });

    // 일별 평균 계산하여 실제 데이터 추가
    dailyData.forEach((prices, date) => {
      const avgPrice = Math.round(prices.reduce((sum, price) => sum + price, 0) / prices.length);
      chartData.push({
        date,
        actual: avgPrice,
        prediction: null
      });
    });

    // 예측 데이터 추가
    predictionData.prediction.dates.forEach((date, index) => {
      chartData.push({
        date,
        actual: null,
        prediction: predictionData.prediction.prices[index]
      });
    });

    // 날짜순으로 정렬
    const sortedData = chartData.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    // 실제 데이터의 마지막 값과 예측 데이터의 첫 번째 값을 연결하기 위한 브리지 포인트 추가
    const actualDataPoints = sortedData.filter(d => d.actual !== null);
    const predictionDataPoints = sortedData.filter(d => d.prediction !== null);
    
    if (actualDataPoints.length > 0 && predictionDataPoints.length > 0) {
      const lastActual = actualDataPoints[actualDataPoints.length - 1];
      const firstPrediction = predictionDataPoints[0];
      
      // 마지막 실제 데이터에 예측 시작점 추가
      lastActual.prediction = firstPrediction.prediction;
    }
    
    // 디버깅을 위한 로그 추가
    console.log('실제 데이터 포인트 수:', actualDataPoints.length);
    console.log('예측 데이터 포인트 수:', predictionDataPoints.length);
    console.log('전체 차트 데이터 수:', sortedData.length);
    console.log('실제 데이터 샘플:', actualDataPoints.slice(0, 3));
    console.log('예측 데이터 샘플:', predictionDataPoints.slice(0, 3));
    console.log('전체 차트 데이터 샘플:', sortedData.slice(0, 5));
    
    return sortedData;
  };

  const chartData = prepareChartData();

  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
                     <h2 style={{ textAlign: 'center', marginBottom: '30px', color: '#333' }}>
          📊 실제 데이터와 AI 예측 데이터 비교 차트
        </h2>

      {/* 카테고리 선택 */}
      <div style={{ marginBottom: '30px' }}>
        <h3 style={{ marginBottom: '15px', color: '#555' }}>상품 카테고리를 선택하세요:</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '15px', marginBottom: '20px' }}>
          {Array.from(categories.keys()).map((category) => (
            <button
              key={category}
              onClick={() => handleCategorySelect(category)}
              style={{
                padding: '15px 25px',
                border: '2px solid #7DD87D',
                borderRadius: '12px',
                backgroundColor: selectedCategory === category ? '#7DD87D' : 'white',
                color: selectedCategory === category ? 'white' : '#7DD87D',
                cursor: 'pointer',
                fontWeight: 'bold',
                transition: 'all 0.3s ease',
                fontSize: '16px',
                minWidth: '120px'
              }}
              onMouseEnter={(e) => {
                if (selectedCategory !== category) {
                  e.currentTarget.style.transform = 'scale(1.05)';
                  e.currentTarget.style.backgroundColor = '#f0f8f0';
                }
              }}
              onMouseLeave={(e) => {
                if (selectedCategory !== category) {
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.backgroundColor = 'white';
                }
              }}
            >
              {category}
            </button>
          ))}
        </div>

        {/* 등급별 선택 버튼들 */}
        {selectedCategory && (
          <div>
            <h4 style={{ marginBottom: '15px', color: '#555' }}>{selectedCategory} 등급별 선택:</h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              {categories.get(selectedCategory)?.map((item, index) => (
                <button
                  key={index}
                  onClick={() => handleItemSelect(item.item, item.grade)}
                  style={{
                    padding: '12px 18px',
                    border: '2px solid #7DD87D',
                    borderRadius: '8px',
                    backgroundColor: 
                      selectedItem === item.item && selectedGrade === item.grade 
                        ? '#7DD87D' 
                        : 'white',
                    color: 
                      selectedItem === item.item && selectedGrade === item.grade 
                        ? 'white' 
                        : '#7DD87D',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                    transition: 'all 0.3s ease',
                    fontSize: '14px'
                  }}
                  onMouseEnter={(e) => {
                    if (!(selectedItem === item.item && selectedGrade === item.grade)) {
                      e.currentTarget.style.transform = 'scale(1.05)';
                      e.currentTarget.style.backgroundColor = '#f0f8f0';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!(selectedItem === item.item && selectedGrade === item.grade)) {
                      e.currentTarget.style.transform = 'scale(1)';
                      e.currentTarget.style.backgroundColor = 'white';
                    }
                  }}
                >
                  {item.grade}
                  <div style={{ fontSize: '12px', marginTop: '5px' }}>
                    {item.latest_price.toLocaleString()}원
                    <span style={{ 
                      color: item.price_change >= 0 ? '#ff6b6b' : '#4ecdc4',
                      marginLeft: '5px'
                    }}>
                      {item.price_change >= 0 ? '↗' : '↘'} {Math.abs(item.price_change).toLocaleString()}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 로딩 상태 */}
      {loading && (
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <div style={{ fontSize: '18px', color: '#666' }}>
            AI가 예측 데이터를 생성하고 있습니다... 🤖
          </div>
        </div>
      )}

      {/* 에러 메시지 */}
      {error && (
        <div style={{ 
          textAlign: 'center', 
          padding: '20px', 
          backgroundColor: '#ffebee', 
          color: '#c62828',
          borderRadius: '8px',
          marginBottom: '20px'
        }}>
          {error}
        </div>
      )}

      {/* 차트 */}
      {predictionData && !loading && (
        <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
          <h3 style={{ textAlign: 'center', marginBottom: '20px', color: '#333' }}>
            {predictionData.item} ({predictionData.grade}) 가격 예측
          </h3>
          
          <div style={{ marginBottom: '20px', textAlign: 'center' }}>
            <div style={{ display: 'inline-block', margin: '0 20px' }}>
              <span style={{ fontWeight: 'bold', color: '#333' }}>현재 가격: </span>
              <span style={{ color: '#7DD87D', fontSize: '18px', fontWeight: 'bold' }}>
                {predictionData.last_actual_price.toLocaleString()}원
              </span>
            </div>
            <div style={{ display: 'inline-block', margin: '0 20px' }}>
              <span style={{ fontWeight: 'bold', color: '#333' }}>마지막 업데이트: </span>
              <span style={{ color: '#666' }}>{predictionData.last_actual_date}</span>
            </div>
          </div>

                     <ResponsiveContainer width="100%" height={400}>
             <LineChart data={chartData}>
               <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                               <XAxis 
                  dataKey="date" 
                  stroke="#666"
                  tick={{ fontSize: 12 }}
                  angle={-45}
                  textAnchor="end"
                  height={80}
                  domain={['dataMin', 'dataMax']}
                  type="category"
                />
                               <YAxis 
                  stroke="#666"
                  tick={{ fontSize: 12 }}
                  tickFormatter={(value) => `${value?.toLocaleString()}원`}
                  domain={['dataMin - 1000', 'dataMax + 1000']}
                />
               <Tooltip 
                 contentStyle={{ 
                   backgroundColor: 'white', 
                   border: '1px solid #ccc',
                   borderRadius: '8px'
                 }}
                                   formatter={(value: any, name: string) => [
                    `${value?.toLocaleString()}원`, 
                    name === 'actual' ? '실제 가격' : '예측 가격'
                  ]}
                 labelFormatter={(label) => `날짜: ${label}`}
               />
               <Legend />
               
                                               {/* 실제 데이터 (파란색 실선) */}
                 <Line
                   type="monotone"
                   dataKey="actual"
                   stroke="#2196F3"
                   strokeWidth={3}
                   name="실제 가격"
                   dot={false}
                   connectNulls={true}
                   activeDot={{ r: 4 }}
                 />
                 
                 {/* 예측 데이터 (노란색 점선) */}
                 <Line
                   type="monotone"
                   dataKey="prediction"
                   stroke="#FFD700"
                   strokeWidth={3}
                   strokeDasharray="5 5"
                   name="예측 가격"
                   dot={false}
                   connectNulls={true}
                   activeDot={{ r: 4 }}
                 />
             </LineChart>
           </ResponsiveContainer>

                     {/* 예측 정보 */}
           <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
             <h4 style={{ marginBottom: '10px', color: '#333' }}>📊 예측 정보</h4>
                           <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
                <div>
                  <strong>예측 기간:</strong> {predictionData.prediction.dates.length}일
                </div>
                <div>
                  <strong>예측 모델:</strong> Prophet AI
                </div>
                <div>
                  <strong>실제 데이터:</strong> {new Set(predictionData.actual.dates).size}일
                </div>
                <div>
                  <strong>최저 가격:</strong> {Math.min(...predictionData.actual.prices).toLocaleString()}원
                </div>
                <div>
                  <strong>최고 가격:</strong> {Math.max(...predictionData.actual.prices).toLocaleString()}원
                </div>
                <div>
                  <strong>예측 시작일:</strong> {predictionData.prediction.dates[0]}
                </div>
               </div>
           </div>
        </div>
      )}

      {/* 선택 안된 상태 */}
      {!predictionData && !loading && !error && (
        <div style={{ 
          textAlign: 'center', 
          padding: '50px', 
          backgroundColor: '#f8f9fa', 
          borderRadius: '12px',
          color: '#666'
        }}>
          <div style={{ fontSize: '24px', marginBottom: '10px' }}>📈</div>
          <div style={{ fontSize: '18px', marginBottom: '10px' }}>
            {!selectedCategory 
              ? '위에서 상품 카테고리를 선택해주세요' 
              : '위에서 등급을 선택하면 AI 예측 차트를 확인할 수 있습니다'
            }
          </div>
                                 <div style={{ fontSize: '14px', color: '#999' }}>
              파란색: 실제 거래 데이터, 노란색: AI 예측 데이터
            </div>
        </div>
      )}
    </div>
  );
};

export default PredictionChart;
