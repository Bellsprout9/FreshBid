import React from 'react';
import { useState } from 'react';

export default function Header() {
    const [activeMenu, setActiveMenu] = useState('home');
    // const []

    // 세부 페이지 링크 정하면 바꾸기
    const menuItems = [
        { id: 'home', label: '홈', href: '/' },
        { id: 'live-auction', label: '실시간 경매 조회', href: '/live' },
        { id: 'category-auction', label: '카테고리별 경매 조회', href: '/category' },
        { id: 'price-chart', label: '낙찰가차트', href: '/chart' },
    ];

    return (
        <header className="bg-white shadow-md border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
                {/* 로고 */}
                <div className="flex items-center">
                    <a href="/" className="text-2xl font-bold text-green-600">FreshBid</a>
                </div>
            
                {/* 네비게이션 메뉴 */}
                <nav className="hidden md:flex space-x-8">
                    {menuItems.map((item) => (
                        <a
                            key={item.id}
                            href={item.href}
                            className={`px-4 py-2 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                            activeMenu === item.id
                                ? 'bg-green-500 text-white'
                                : 'text-gray-700 hover:text-green-600 hover:bg-green-50'
                            }`}
                            onClick={() => setActiveMenu(item.id)}
                        >
                            {item.label}
                        </a>
                        ))
                    }
                </nav>
                
                {/* 사용자 메뉴 */}
                <div className="flex items-center space-x-4">
                    <a href="/mypage" className="text-gray-700 hover:text-green-600">
                        <i className="ri-user-line w-5 h-5"></i>
                    </a>
                    <a href="/login" className="text-gray-700 px-4 py-2 rounded-lg hover:text-green-600 hover:bg-green-50 font-medium transition duration-200">
                    로그인
                    </a>
                    <a href="/register" className="text-gray-700 px-4 py-2 rounded-lg hover:text-green-600 hover:bg-green-50 font-medium transition duration-200">
                    회원가입
                    </a>
                </div>
            </div>
        </div>
    </header>
  );
}