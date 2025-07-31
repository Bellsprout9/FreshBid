import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useUserStore } from "../stores/useUserStore";
import Logo from "/logo.png";

export default function Header() {
  const [activeMenu, setActiveMenu] = useState("home");
  const navigate = useNavigate();

  const menuItems = [
    { id: "home", label: "홈", href: "/" },
    { id: "live-auction", label: "실시간 경매 조회", href: "/live" },
    { id: "category-auction", label: "카테고리별 경매 조회", href: "/category" },
    { id: "price-chart", label: "낙찰가차트", href: "/chart" },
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


  const isLoggedIn = useUserStore((state) => state.isLoggedIn);
  const Logout = useUserStore((state) => state.logout);

  return (
    <header className="bg-white shadow-md border-b">
      <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* 로고 */}
          <div 
		  className="flex-none"
		  onClick={() => navigate("/")}>
			<img src={ Logo } className="w-full h-12" alt="Logo"></img>
          </div>

          {/* 네비게이션 메뉴 */}
          <nav className="flex-none md:flex space-x-8">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveMenu(item.id);
                  navigate(item.href);
                }}
                className={`px-4 py-2 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  activeMenu === item.id
                    ? "bg-green-500 text-white"
                    : "text-gray-700 hover:text-green-600 hover:bg-green-50"
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* 사용자 메뉴 */}
          <div className="flex-none items-center">
            <div>
              {isLoggedIn ? (
                <>
                  <button
                    onClick={() => navigate("/mypage")}
                    className="text-gray-700 px-4 py-2 rounded-lg hover:text-green-600 hover:bg-green-50 font-medium transition duration-200"
                  >
                    마이페이지
                  </button>
                  <button
                    onClick={() => {
                      Logout();
                      navigate("/");
                    }}
                    className="text-gray-700 px-4 py-2 rounded-lg hover:text-green-600 hover:bg-green-50 font-medium transition duration-200"
                  >
                    로그아웃
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => navigate("/login")}
                    className="text-gray-700 px-4 py-2 rounded-lg hover:text-green-600 hover:bg-green-50 font-medium transition duration-200"
                  >
                    로그인
                  </button>
                  <button
                    onClick={() => navigate("/register")}
                    className="text-gray-700 px-4 py-2 rounded-lg hover:text-green-600 hover:bg-green-50 font-medium transition duration-200"
                  >
                    회원가입
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
