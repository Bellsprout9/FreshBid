import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import logo from '/logo.png'

interface MenuItem {
    id: string;
    label: string;
    href: string;
}

const Header: React.FC = () => {
    const location = useLocation();
    const [activeMenu, setActiveMenu] = useState<string>('home');

    // 세부 페이지 링크 정하면 바꾸기
    const menuItems: MenuItem[] = [
        { id: 'home', label: '홈', href: '/' },
        { id: 'live-auction', label: '실시간 경매 조회', href: '/live' },
        { id: 'category-auction', label: '카테고리별 경매 조회', href: '/category' },
        { id: 'price-chart', label: '낙찰가차트', href: '/chart' },
    ];

    // ✅ 현재 URL 경로에 따라 activeMenu 설정
    useEffect(() => {
        const match = menuItems.find((item) => item.href === location.pathname);
        if (match) {
            setActiveMenu(match.id);
        } else {
            setActiveMenu('');
        }
    }, [location.pathname]);

    return (
        <header className="bg-white shadow-md border-b">

        {/* 화면 영역 줄어들면 햄버거 메뉴로 반응형 구현해야 함... */}
        <div className="max-w-7xl mx-auto px-4">
            <div className="flex justify-between items-center h-16 space-x-4">
                {/* 로고 */}
                <div className="flex-none">
                    <a href="/">
                        <img src={logo} className="w-full h-12" alt="Logo"></img>
                    </a>
                </div>
            
                {/* 네비게이션 메뉴 */}
                <nav className="hidden sm:flex flex-grow justify-center space-x-6">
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
                <div className="flex-none flex items-center space-x-2">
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
};

export default Header;