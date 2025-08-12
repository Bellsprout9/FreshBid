import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useUserStore } from "../stores/useUserStore";
import Logo from "/logo.png";
import axiosInstance from "../api/axiosInstance";
import SellerSearch from "./SellerSearch";

export default function Header() {
	const [activeMenu, setActiveMenu] = useState("home");
	const navigate = useNavigate();

	const menuItems = [
		{ id: "live-auction", label: "실시간 경매 조회", href: "/live" },
		{ id: "category-auction", label: "카테고리별 경매 조회", href: "/category" },
		{ id: "price-chart", label: "낙찰가차트", href: "/chart" },
		{ id: "seller-info", label: "판매자 조회", href: "" },
	];

	//로그인 사용자 정보 header
	const profileImageUrl = useUserStore((state) => state.profileImage);
	const nickname = useUserStore((state) => state.nickname);
	const accessToken = useUserStore((state) => state.accessToken);
	// const username = useUserStore((state) => state.username);
	const [dropDownOpen, setDropDownOpen] = useState<boolean>(false);
	const toggleDropDown = () => setDropDownOpen((prev) => !prev);

	//판매자 검색창 open
	const [showSellerSearch, setShowSellerSearch] = useState(false);
	const [sellerQuery, setSellerQuery] = useState("");
	const [sellerList, setSellerList] = useState([]);

	// ✅ 현재 URL 경로에 따라 activeMenu 설정
	useEffect(() => {
		//사용자 기본 정보 로드
		const fetchUserHeader = async() => {
			try {
				const response = await axiosInstance.get(`/my-page/header`);
				useUserStore.getState().setUserInfo(response.data.data);
			} catch (error) {
				console.error(error);
			}
		}
		if(isLoggedIn) fetchUserHeader();
		const match = menuItems.find((item) => item.href === location.pathname);
		if (match) {
			setActiveMenu(match.id);
		} else {
			setActiveMenu("");
		}
	}, [location.pathname, accessToken]);


  const isLoggedIn = useUserStore((state) => state.isLoggedIn);
  const Logout = useUserStore((state) => state.logout);
  const handleLogout = () => {
    navigate("/");
    Logout();
  }
  return (
    <header className="bg-white shadow-md border-b">
      <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* 로고 */}
          <div 
		  className="flex-none"
		  onClick={() => navigate("/")}>
			<img src={ Logo } className="w-full h-12 cursor-pointer" alt="Logo"></img>
          </div>

					{/* 네비게이션 메뉴 */}
					<nav className="flex-none md:flex space-x-8">
						{menuItems.map((item) => (
							<button
								key={item.id}
								onClick={() => {
									if(item.id === 'seller-info'){
										setShowSellerSearch(!showSellerSearch);
									} else {
										setActiveMenu(item.id);
										navigate(item.href);
									}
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
									<div className="relative inline-block text-left">
										<button
											onClick={toggleDropDown}
											className="flex items-center gap-2 focus:outline-none hover:bg-gray-100 p-2 rounded-md cursor-pointer"
										>
											<img
												// eslint-disable-next-line no-constant-binary-expression
												src={`data:image/jpeg;base64,${profileImageUrl}` || "/default-profile.png"}
												alt="프로필"
												className="w-8 h-8 rounded-full object-cover"
											/>
											<span className="text-sm font-medium">
												<span className="text-blue-500 font-bold">{nickname}</span> 님 반갑습니다!
											</span>
										</button>

										{dropDownOpen && (
											<div className="absolute right-0 mt-2 w-36 bg-white border border-gray-200 rounded-md shadow-lg z-50">
												<ul className="py-1 text-sm">
													<li>
														<button
															onClick={() => {
																toggleDropDown();
																navigate("/mypage");
															}}
															className="w-full text-left px-4 py-2 hover:bg-gray-100 cursor-pointer"
														>
															마이페이지
														</button>
													</li>
													<li>
														<button
															onClick={() => {
																Logout();
																window.alert("성공적으로 로그아웃 하였습니다.");
																navigate("/");
															}}
															className="w-full text-left px-4 py-2 text-red-500 hover:bg-gray-100 cursor-pointer"
														>
															로그아웃
														</button>
													</li>
												</ul>
											</div>
										)}
									</div>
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
			{showSellerSearch && <SellerSearch onClose={() => {setShowSellerSearch(false)} }/>}
		</header>
	);
}
