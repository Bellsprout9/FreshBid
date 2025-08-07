import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import PurchasedList from "../../../components/Mypage/PurchasedList";
import Wishlist from "../../../components/Mypage/WishList";
import EditProfile from "../../../components/Mypage/EditProfile";
import StoreManagement from "../../../components/Mypage/StoreManagement";

const TABS = ["구매한 목록", "찜 목록", "회원정보 수정", "스토어 관리"] as const;
type TabType = (typeof TABS)[number];

const MyPage = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>("구매한 목록");

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* 유저 프로필 */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <img
            src="/profile-user.png"
            alt="사용자 프로필"
            className="w-16 h-16 rounded-full object-cover"
          />
          <div>
            <h2 className="text-xl font-bold text-gray-800">홍길동님</h2>
            <p className="text-sm text-gray-500">안녕하세요, 반가워요!</p>
          </div>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => navigate("/product/register")}
            className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 transition"
          >
            경매 상품 등록
          </button>
          <button
            onClick={() => navigate("/auction/create")}
            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition"
          >
            실시간 라이브 시작하기
          </button>
        </div>
      </div>

      {/* 탭 바 */}
      <div className="border-b mb-6 flex justify-center">
        <ul className="flex space-x-6 text-gray-600 font-medium">
          {TABS.map((tabItem) => (
            <li
              key={tabItem}
              onClick={() => setActiveTab(tabItem)}
              className={`pb-2 cursor-pointer ${
                activeTab === tabItem
                  ? "border-b-2 border-green-500 text-green-500"
                  : "hover:text-green-500"
              }`}
            >
              {tabItem}
            </li>
          ))}
        </ul>
      </div>

      {/* 탭 내용 */}
      <div className="min-h-32 text-gray-800 text-sm">
        {activeTab === "구매한 목록" && <PurchasedList />}
        {activeTab === "찜 목록" && <Wishlist />}
        {activeTab === "회원정보 수정" && <EditProfile />}
        {activeTab === "스토어 관리" && <StoreManagement />}
      </div>
    </div>
  );
};

export default MyPage;