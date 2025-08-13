import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useUserStore } from "../stores/useUserStore";
import Logo from "/logo.png";
import axiosInstance from "../api/axiosInstance";
import SellerSearch from "./SellerSearch";

export default function Header() {
	const [activeMenu, setActiveMenu] = useState("home");
	const navigate = useNavigate();
	const location = useLocation();

	const menuItems = [
		{ id: "live-auction", label: "실시간 경매", href: "/live" },
		{ id: "category-auction", label: "카테고리별 경매", href: "/category" },
		{ id: "price-chart", label: "낙찰가차트", href: "/chart" },
		{ id: "seller-info", label: "판매자 조회", href: "" },
	];

	//로그인 사용자 정보 header
	const profileImageUrl = useUserStore((s) => s.profileImage);
	const nickname = useUserStore((s) => s.nickname);
	const accessToken = useUserStore((s) => s.accessToken);
	const isLoggedIn = useUserStore((s) => s.isLoggedIn);
	const Logout = useUserStore((s) => s.logout);
	const hasProfile = typeof profileImageUrl === "string" && profileImageUrl.trim().length > 0;

	const [dropDownOpen, setDropDownOpen] = useState(false);
	const toggleDropDown = () => setDropDownOpen((prev) => !prev);

	//판매자 검색창 open
	const [showSellerSearch, setShowSellerSearch] = useState(false);

	//판매자 검색창 open
	const [showSellerSearch, setShowSellerSearch] = useState(false);

	// 현재 경로를 기준으로 active 탭 결정
	useEffect(() => {
		// 사용자 헤더 갱신
		const fetchUserHeader = async () => {
			try {
				const response = await axiosInstance.get(`/my-page/header`);
				useUserStore.getState().setUserInfo(response.data.data);
			} catch (error) {
				console.error(error);
			}
		};
		if (isLoggedIn) fetchUserHeader();
	}, [accessToken, isLoggedIn]);

	useEffect(() => {
		const { pathname } = location;

		// 부분 경로 매칭 지원: pathname이 href로 시작하면 매칭 성공
		const match =
			menuItems.find((item) => pathname === item.href) ||
			menuItems.find((item) => pathname.startsWith(item.href + "/")) ||
			menuItems.find((item) => pathname.startsWith(item.href + "?")) ||
			menuItems.find((item) => pathname.startsWith(item.href + "#"));

		if (match) setActiveMenu(match.id);
		else setActiveMenu("");
	}, [location.pathname]); // pathname 바뀔 때마다 재계산

	return (
		<header className="bg-white shadow-md border-b sticky top-0 z-50 min-w-[500px] h-[64px]">
			<div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8">
				<div className="flex justify-between items-center h-16">
					{/* 로고 */}
					<div className="flex-none" onClick={() => navigate("/")}>
						<img src={Logo} className="w-full h-12 cursor-pointer" alt="Logo"></img>
					</div>

					{/* 네비게이션 메뉴 */}
					<nav className="flex gap-[2vw] mx-2 w-full">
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
								className={`max-w-33 flex-1 px-3 py-2 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
									activeMenu === item.id
										? "bg-green-400 text-white"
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
												src={hasProfile ? `data:image/jpeg;base64,${profileImageUrl}` : "/default-profile.png"}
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
