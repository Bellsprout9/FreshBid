import React from 'react';
import Slider from 'react-slick';
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

export default function Home() {
  return (
    <div className="space-y-12">
      {/* 히어로 섹션 */}
      <section className="relative mx-auto">
        <div className="h-96 overflow-hidden">
          <div className="flex transition">
            <img src='img/01.jpg' className='h-96'></img>
            <img src='img/02.jpg' className='h-96'></img>
            <img src='img/03.jpg' className='h-96'></img>
            <img src='img/04.jpg' className='h-96'></img>

            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              특별한 상품을 발견하세요
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-blue-100">
              신뢰할 수 있는 온라인 경매 플랫폼에서 원하는 상품을 경매로 만나보세요
            </p>
            <div className="space-x-4">
              <button className="bg-white text-blue-600 px-8 py-3 rounded-lg text-lg font-semibold hover:bg-gray-100 transition duration-200">
                경매 시작하기
              </button>
              <button className="border border-white text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-white hover:text-blue-600 transition duration-200">
                상품 둘러보기
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 실시간 인기 경매 */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">🔥 실시간 인기 경매</h2>
          <p className="text-gray-600 text-lg">지금 가장 핫한 경매 상품들을 확인해보세요</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200">
              <div className="h-48 bg-gray-200 rounded-t-lg flex items-center justify-center">
                <span className="text-gray-500">상품 이미지</span>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-lg mb-2">경매 상품 {item}</h3>
                <div className="text-sm text-gray-600 mb-2">
                  <span className="block">현재가: ₩1,250,000</span>
                  <span className="block">종료: 2시간 30분 후</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded">
                    입찰 15회
                  </span>
                  <button className="text-blue-600 text-sm font-semibold hover:text-blue-800">
                    입찰하기
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 카테고리 섹션 */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">카테고리별 상품</h2>
            <p className="text-gray-600 text-lg">다양한 카테고리의 경매 상품을 만나보세요</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { name: '전자기기', icon: '📱' },
              { name: '패션/의류', icon: '👔' },
              { name: '홈/인테리어', icon: '🏠' },
              { name: '스포츠/레저', icon: '⚽' },
              { name: '도서/음반', icon: '📚' },
              { name: '자동차', icon: '🚗' },
              { name: '예술품', icon: '🎨' },
              { name: '기타', icon: '📦' }
            ].map((category) => (
              <div 
                key={category.name} 
                className="text-center p-6 border rounded-lg hover:shadow-md transition-shadow duration-200 cursor-pointer hover:border-blue-300"
              >
                <div className="text-4xl mb-3">{category.icon}</div>
                <h3 className="font-semibold text-gray-900">{category.name}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}