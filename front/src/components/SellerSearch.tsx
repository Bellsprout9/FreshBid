import { useState } from "react";
import axiosInstance from "../api/axiosInstance";
import { useNavigate } from "react-router";
interface UserSearchResponse {
    id: number
    profileImage: string | null
    username: string
    nickname: string
}

interface SellerSearchProps {
    onClose: () => void;
}
export default function SellerSearch({onClose}: SellerSearchProps) {
    const [sellerQuery, setSellerQuery] = useState("");
    const [sellerList, setSellerList] = useState<UserSearchResponse[]>([]);
    const navigate = useNavigate();
    const [notFound, setNotFound] = useState<boolean>(false);
    const fetchSellers = async() => {
        if(sellerQuery.length < 2) {
            alert("검색어는 2글자 이상 입력해주세요.");
            return;
        }
        try{
            const response = await axiosInstance(`/seller-info/search?query=${sellerQuery}`);
            setSellerList(response.data.data);

            if(sellerList.length === 0) {
                setNotFound(true);
            }
        } catch (error) {
            console.error(error);
        }
    }
    return (
        <div className="bg-gray-50 border-b py-4"> 
            <div className="relative w-96 m-auto">
                <input
                type="text"
                placeholder="닉네임 또는 아이디 검색 (2자 이상 입력)"
                value={sellerQuery}
                onChange={(e) => setSellerQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && fetchSellers()}
                className="w-full border-b-2 border-gray-300 pl-10 pr-4 py-2 text-gray-700 
                       focus:outline-none focus:ring-green-500 focus:border-green-500"
                />
                {/* 돋보기 아이콘 */}
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-green-500"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    width={20}
                    height={20}
                >
                    <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-4.35-4.35M10 18a8 8 0 100-16 8 8 0 000 16z"
                    />
                </svg>
            </div>

            {/* 검색 결과 */}
            {sellerList.length > 0 ? (
            <div className="max-w-7xl mx-auto px-4 mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[250px] overflow-y-auto">
                {sellerList.map((seller: UserSearchResponse) => (
                    <div
                        key={seller.id}
                        className="border border-gray-300 rounded-lg p-4 bg-white shadow hover:border-green-500 transition cursor-pointer"
                        onClick={() => {
                            onClose?.()
                            navigate(`/seller/detail/${seller.id}`)
                        }}
                    >
                        <div className="flex items-center gap-3">
                        <img
                            src={seller.profileImage ? `data:image/jpeg;base64,${seller.profileImage}` : "/farmer-profile.png"}
                            alt="프로필"
                            className="w-12 h-12 rounded-full object-cover"
                        />
                        <div>
                            <p className="font-bold">{seller.nickname}</p>
                            <p className="text-sm text-gray-500">{seller.username}</p>
                        </div>
                        </div>
                    </div>
                ))}
            </div>
            ) : (
            notFound && <div className="text-2xl flex items-center justify-center h-48">
                검색 결과가 없습니다
            </div>
            )}
        </div>
    );
}