import React, { useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { loadChartDataById, type ChartData } from '../data/chartDataManager';
import HierarchicalCategorySelector from './HierarchicalCategorySelector';

const PriceChart: React.FC = () => {
  const [chartData, setChartData] = useState<ChartData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');

  // 카테고리 선택 핸들러
  const handleCategorySelect = async (categoryId: number, grade: string) => {
    setLoading(true);
    setError('');
    
    try {
      // 카테고리 ID를 사용하여 차트 데이터 로드
      const data = await loadChartDataById(categoryId, grade);
      if (data) {
        setChartData(data);
      } else {
        setError('차트 데이터를 불러올 수 없습니다.');
      }
    } catch (err) {
      console.error('차트 데이터 로드 실패:', err);
      setError('차트 데이터를 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  // 차트 데이터 준비
  const prepareChartData = (): any[] => {
    if (!chartData) return [];

    const chartDataPoints: any[] = [];

    // 실제 데이터 추가
    chartData.actual.dates.forEach((date, index) => {
      chartDataPoints.push({
        date: new Date(date).toLocaleDateString('ko-KR'),
        actual: chartData.actual.prices[index],
        prediction: null,
      });
    });

    // 예측 데이터 추가
    chartData.prediction.dates.forEach((date, index) => {
      chartDataPoints.push({
        date: new Date(date).toLocaleDateString('ko-KR'),
        actual: null,
        prediction: chartData.prediction.prices[index],
      });
    });

    return chartDataPoints.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  };

  return (
    <div className="price-chart-container p-6">
      <h2 className="text-2xl font-bold mb-6">가격 예측 차트</h2>
      
      {/* 계층적 카테고리 선택기 */}
      <div className="mb-8">
        <HierarchicalCategorySelector onCategorySelect={handleCategorySelect} />
      </div>

      {/* 로딩 상태 */}
      {loading && (
        <div className="text-center py-8">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          <p className="mt-2 text-gray-600">차트 데이터를 불러오는 중...</p>
        </div>
      )}

      {/* 에러 메시지 */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* 차트 */}
      {chartData && !loading && (
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <div className="mb-4">
            <h3 className="text-xl font-semibold">
              {chartData.item} - {chartData.grade}등급
            </h3>
            <p className="text-gray-600">
              현재 가격: {chartData.last_actual_price?.toLocaleString()}원/kg
            </p>
            <p className="text-gray-600">
              최근 업데이트: {chartData.last_actual_date}
            </p>
          </div>

          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={prepareChartData()}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="date" 
                angle={-45}
                textAnchor="end"
                height={80}
                interval={Math.ceil(prepareChartData().length / 10)}
              />
              <YAxis 
                domain={['dataMin - 1000', 'dataMax + 1000']}
                tickFormatter={(value) => `${value.toLocaleString()}원`}
              />
              <Tooltip 
                formatter={(value: any, name: string) => [
                  value ? `${value.toLocaleString()}원` : '데이터 없음',
                  name === 'actual' ? '실제 가격' : '예측 가격'
                ]}
                labelFormatter={(label) => `날짜: ${label}`}
              />
              <Legend />
                                      <Line
                          type="monotone"
                          dataKey="actual"
                          stroke="#8884d8"
                          strokeWidth={2}
                          dot={false}
                          name="실제 가격"
                          connectNulls={true}
                        />
                        <Line
                          type="monotone"
                          dataKey="prediction"
                          stroke="#FFD700"
                          strokeWidth={2}
                          strokeDasharray="5 5"
                          dot={false}
                          name="예측 가격"
                          connectNulls={true}
                        />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* 초기 안내 메시지 */}
      {!chartData && !loading && !error && (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <div className="text-gray-400 text-6xl mb-4">📊</div>
          <h3 className="text-xl font-semibold text-gray-600 mb-2">
            가격 예측 차트
          </h3>
          <p className="text-gray-500">
            위에서 상위 카테고리를 선택하여 차트를 확인하세요.
          </p>
        </div>
      )}
    </div>
  );
};

export default PriceChart;
