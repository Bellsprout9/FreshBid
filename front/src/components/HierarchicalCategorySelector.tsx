import React, { useState, useEffect } from 'react';
import { getSuperCategories, getSubCategories } from '../data/chartDataManager';
import axiosInstance from '../api/axiosInstance';

interface CategoryData {
  categoryId: number;
  categoryName: string;
  superCategoryId?: number;
  superCategoryName?: string;
  grade?: string;
}

interface HierarchicalCategorySelectorProps {
  onCategorySelect: (categoryId: number, grade: string) => void;
}

const HierarchicalCategorySelector: React.FC<HierarchicalCategorySelectorProps> = ({ onCategorySelect }) => {
  const [superCategories, setSuperCategories] = useState<CategoryData[]>([]);
  const [subCategories, setSubCategories] = useState<CategoryData[]>([]);
  const [selectedSuperCategory, setSelectedSuperCategory] = useState<CategoryData | null>(null);
  const [selectedSubCategory, setSelectedSubCategory] = useState<CategoryData | null>(null);
  const [availableGrades, setAvailableGrades] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  // 상위 카테고리 로드
  useEffect(() => {
    const loadSuperCategories = async () => {
      try {
        setLoading(true);
        const data = await getSuperCategories();
        setSuperCategories(data);
      } catch (error) {
        console.error('상위 카테고리 로드 실패:', error);
      } finally {
        setLoading(false);
      }
    };

    loadSuperCategories();
  }, []);

  // 하위 카테고리 로드
  const loadSubCategories = async (superCategoryId: number) => {
    try {
      setLoading(true);
      const data = await getSubCategories(superCategoryId);
      setSubCategories(data);
    } catch (error) {
      console.error('하위 카테고리 로드 실패:', error);
    } finally {
      setLoading(false);
    }
  };

  // 상위 카테고리 선택
  const handleSuperCategorySelect = (category: CategoryData) => {
    setSelectedSuperCategory(category);
    setSelectedSubCategory(null);
    loadSubCategories(category.categoryId);
  };

  // 하위 카테고리 선택
  const handleSubCategorySelect = async (category: CategoryData) => {
    setSelectedSubCategory(category);
    setLoading(true);
    
    try {
      // 해당 카테고리의 사용 가능한 등급 조회 (백엔드 서버가 실행되지 않으면 기본 등급 사용)
      const response = await axiosInstance.get(`/price/available-grades/${category.categoryId}`);
      if (response.data.success) {
        setAvailableGrades(response.data.data);
      } else {
        setAvailableGrades([]);
      }
    } catch (error) {
      console.error('사용 가능한 등급 조회 실패:', error);
      // 백엔드 서버가 실행되지 않으면 기본 등급들 사용
      setAvailableGrades(['상', '중', '하']); // '특' 등급 제외
    } finally {
      setLoading(false);
    }
  };

  // 등급 선택
  const handleGradeSelect = (grade: string) => {
    if (selectedSubCategory) {
      onCategorySelect(selectedSubCategory.categoryId, grade);
    }
  };

  // 사용 가능한 등급이 없으면 기본 등급들 사용
  const grades = availableGrades.length > 0 ? availableGrades : ['특', '상', '중', '하'];

  return (
    <div className="hierarchical-category-selector">
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3">상위 카테고리</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {superCategories.map((category) => (
            <button
              key={category.categoryId}
              onClick={() => handleSuperCategorySelect(category)}
              className={`p-3 rounded-lg border transition-colors ${
                selectedSuperCategory?.categoryId === category.categoryId
                  ? 'bg-blue-500 text-white border-blue-500'
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
              }`}
            >
              {category.categoryName}
            </button>
          ))}
        </div>
      </div>

      {selectedSuperCategory && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-3">
            하위 카테고리 - {selectedSuperCategory.categoryName}
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {subCategories.map((category) => (
              <button
                key={category.categoryId}
                onClick={() => handleSubCategorySelect(category)}
                className={`p-3 rounded-lg border transition-colors ${
                  selectedSubCategory?.categoryId === category.categoryId
                    ? 'bg-green-500 text-white border-green-500'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                }`}
              >
                {category.categoryName}
              </button>
            ))}
          </div>
        </div>
      )}

      {selectedSubCategory && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-3">
            등급 선택 - {selectedSubCategory.categoryName}
          </h3>
          <div className="grid grid-cols-4 gap-3">
            {grades.map((grade) => (
              <button
                key={grade}
                onClick={() => handleGradeSelect(grade)}
                className="p-3 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 transition-colors"
              >
                {grade}
              </button>
            ))}
            {grades.length === 0 && (
              <div className="col-span-4 text-center text-gray-500 py-4">
                사용 가능한 등급 데이터가 없습니다.
              </div>
            )}
          </div>
        </div>
      )}

      {loading && (
        <div className="text-center py-4">
          <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
          <span className="ml-2">로딩 중...</span>
        </div>
      )}
    </div>
  );
};

export default HierarchicalCategorySelector;
