import React, { useState, useEffect } from 'react';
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
    const [availableGrades, setAvailableGrades] = useState<string[]>([]);
    const [selectedSuperCategory, setSelectedSuperCategory] = useState<CategoryData | null>(null);
    const [selectedSubCategory, setSelectedSubCategory] = useState<CategoryData | null>(null);
    const [selectedGrade, setSelectedGrade] = useState<string>('');
    const [loadingSuper, setLoadingSuper] = useState(false);
    const [loadingSub, setLoadingSub] = useState(false);
    const [loadingGrades, setLoadingGrades] = useState(false);

    // 모든 상위 카테고리 로드 (데이터 유무 관계없이)
    const loadSuperCategories = async () => {
        setLoadingSuper(true);
        try {
            const response = await axiosInstance.get('/price/super-categories');
            if (response.data.success) {
                setSuperCategories(response.data.data);
            }
        } catch (error) {
            console.error('상위 카테고리 로드 실패:', error);
        } finally {
            setLoadingSuper(false);
        }
    };

    // 상위 카테고리 선택 시 하위 카테고리 로드
    const handleSuperCategorySelect = async (category: CategoryData) => {
        // 이미 선택된 카테고리를 다시 클릭하면 선택 해제
        if (selectedSuperCategory?.categoryId === category.categoryId) {
            setSelectedSuperCategory(null);
            setSelectedSubCategory(null);
            setSelectedGrade('');
            setSubCategories([]);
            return;
        }
        
        setSelectedSuperCategory(category);
        setSelectedSubCategory(null);
        setSelectedGrade('');
        setLoadingSub(true);
        
        try {
            // 데이터가 있는 하위 카테고리만 로드
            const response = await axiosInstance.get(`/price/sub-categories-with-data/${category.categoryId}`);
            if (response.data.success) {
                setSubCategories(response.data.data);
            } else {
                setSubCategories([]);
            }
        } catch (error) {
            console.error('하위 카테고리 로드 실패:', error);
            setSubCategories([]);
        } finally {
            setLoadingSub(false);
        }
    };

    // 하위 카테고리 선택 시 등급 로드
    const handleSubCategorySelect = async (category: CategoryData) => {
        setSelectedSubCategory(category);
        setSelectedGrade('');
        setLoadingGrades(true);
        
        try {
            const response = await axiosInstance.get(`/price/available-grades/${category.categoryId}`);
            if (response.data.success && response.data.data.length > 0) {
                setAvailableGrades(response.data.data);
            } else {
                // 데이터가 없으면 기본 등급들 표시
                setAvailableGrades(['특', '상', '중', '하']);
            }
        } catch (error) {
            console.error('사용 가능한 등급 조회 실패:', error);
            setAvailableGrades(['특', '상', '중', '하']);
        } finally {
            setLoadingGrades(false);
        }
    };

    // 등급 선택 시 차트 데이터 로드
    const handleGradeSelect = (grade: string) => {
        setSelectedGrade(grade);
        if (selectedSubCategory) {
            onCategorySelect(selectedSubCategory.categoryId, grade);
        }
    };

    useEffect(() => {
        loadSuperCategories();
    }, []);

    return (
        <div className="p-6 md:p-8 max-w-6xl mx-auto">
            <h1 className="text-2xl font-bold text-gray-800 text-center mt-5">낙찰가 차트</h1>
            <p className="text-gray-800 text-center my-2">카테고리와 등급을 선택하여 가격 추이를 확인하세요!</p>

            {/* 상위 카테고리 선택 */}
            <div className="flex flex-wrap gap-4 mt-8 border-b justify-center">
                <button
                    className={`pb-2 px-4 h-8 flex items-center justify-center border-b-2 text-sm font-semibold ${
                        selectedSuperCategory === null
                            ? "border-orange-500 text-orange-500"
                            : "border-transparent text-gray-500 hover:text-orange-400"
                    }`}
                    onClick={() => {
                        setSelectedSuperCategory(null);
                        setSelectedSubCategory(null);
                        setSelectedGrade('');
                    }}
                >
                    전체
                </button>

                {superCategories.map((cat) => (
                    <button
                        key={cat.categoryId}
                        className={`pb-2 px-4 h-8 flex items-center justify-center border-b-2 text-sm font-semibold ${
                            selectedSuperCategory?.categoryId === cat.categoryId
                                ? "border-orange-500 text-orange-500"
                                : "border-transparent text-gray-500 hover:text-orange-400"
                        }`}
                        onClick={() => handleSuperCategorySelect(cat)}
                    >
                        {cat.categoryName}
                    </button>
                ))}
            </div>

            {/* 하위 카테고리와 등급 선택 */}
            {selectedSuperCategory && (
                <div className="mt-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* 하위 카테고리 선택 */}
                        <div>
                            <h3 className="text-lg font-semibold text-gray-800 mb-4 text-center">
                                {selectedSuperCategory.categoryName} 품목 선택
                            </h3>
                            {loadingSub ? (
                                <div className="flex justify-center">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
                                </div>
                            ) : (
                                <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto">
                                    {subCategories.map((category) => (
                                        <button
                                            key={category.categoryId}
                                            className={`p-2 rounded-lg font-medium transition-all duration-200 text-sm ${
                                                selectedSubCategory?.categoryId === category.categoryId
                                                    ? "bg-orange-500 text-white shadow-lg"
                                                    : "bg-white hover:bg-orange-50 text-gray-700 hover:shadow-md border border-gray-200"
                                            }`}
                                            onClick={() => handleSubCategorySelect(category)}
                                        >
                                            {category.categoryName}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* 등급 선택 */}
                        <div>
                            <h3 className="text-lg font-semibold text-gray-800 mb-4 text-center">
                                등급 선택
                            </h3>
                            {loadingGrades ? (
                                <div className="flex justify-center">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
                                </div>
                            ) : selectedSubCategory ? (
                                <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto">
                                    {availableGrades.map((grade) => (
                                        <button
                                            key={grade}
                                            className={`p-4 rounded-lg font-semibold transition-all duration-200 ${
                                                selectedGrade === grade
                                                    ? "bg-orange-500 text-white shadow-lg"
                                                    : "bg-white hover:bg-orange-50 text-gray-700 hover:shadow-md border border-gray-200"
                                            }`}
                                            onClick={() => handleGradeSelect(grade)}
                                        >
                                            {grade}
                                        </button>
                                    ))}
                                </div>
                            ) : (
                                <div className="flex items-center justify-center h-32 text-gray-500">
                                    품목을 선택해주세요
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* 선택된 정보 표시 */}
            {(selectedSuperCategory || selectedSubCategory || selectedGrade) && (
                <div className="mt-8 p-4 bg-orange-50 rounded-lg border border-orange-200">
                    <div className="flex items-center justify-center space-x-2 text-gray-700">
                        {selectedSuperCategory && (
                            <span className="bg-white px-3 py-1 rounded-full text-sm font-medium border border-orange-200">
                                {selectedSuperCategory.categoryName}
                            </span>
                        )}
                        {selectedSubCategory && (
                            <>
                                <span className="text-orange-400">→</span>
                                <span className="bg-white px-3 py-1 rounded-full text-sm font-medium border border-orange-200">
                                    {selectedSubCategory.categoryName}
                                </span>
                            </>
                        )}
                        {selectedGrade && (
                            <>
                                <span className="text-orange-400">→</span>
                                <span className="bg-white px-3 py-1 rounded-full text-sm font-medium border border-orange-200">
                                    {selectedGrade}
                                </span>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default HierarchicalCategorySelector;
