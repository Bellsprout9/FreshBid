import { useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";
import LiveCard from "../Auction/LiveCard";

type LiveListItem = {
  id: number;
  title: string;
  reprImgSrc: string | null;
  startDate: string;
  endDate: string;
  liveStatus: LiveStatus;
  seller: {
    sellerId: number;
    nickname: string;
  };
  auctions: {
    product: {
      imageUrl: string;
    };
  }[];
};

type LiveStatus = "SCHEDULED" | "IN_PROGRESS" | "ENDED";

// 드롭다운 컴포넌트
function LiveStatusDropdown({
  liveStatus,
  setLiveStatus,
}: {
  liveStatus: LiveStatus | null;
  setLiveStatus: (status: LiveStatus | null) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);

  const options: { value: LiveStatus | null; label: string }[] = [
    { value: null, label: "전체" },
    { value: "SCHEDULED", label: "예정됨" },
    { value: "IN_PROGRESS", label: "진행중" },
    { value: "ENDED", label: "종료됨" },
  ];

  const selectedLabel =
    options.find((opt) => opt.value === liveStatus)?.label ?? "전체";

  return (
    <div className="relative inline-block text-left">
      {/* 버튼 */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="appearance-none border border-gray-300 rounded-lg px-4 py-2 pr-10 text-gray-700 
                   focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500
                   hover:border-green-500 hover:text-green-500 transition-colors duration-200 cursor-pointer"
      >
        {selectedLabel}
      </button>

      {/* 드롭다운 메뉴 */}
      {isOpen && (
        <ul className="absolute z-10 mt-2 w-full bg-white border border-gray-200 rounded-lg shadow-lg">
          {options.map((opt) => (
            <li
              key={opt.label}
              className={`px-4 py-2 cursor-pointer hover:bg-green-100 hover:text-green-600 ${
                liveStatus === opt.value ? "bg-green-50 text-green-600" : ""
              }`}
              onClick={() => {
                setLiveStatus(opt.value);
                setIsOpen(false);
              }}
            >
              {opt.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function LiveList({ id }: { id: string }) {
  const [liveList, setLiveList] = useState<LiveListItem[]>([]);
  const [pageNo, setPageNo] = useState<number>(0);
  const [liveStatus, setLiveStatus] = useState<LiveStatus | null>(null);
  // 입력값
  const [titleSearch, setTitleSearch] = useState<string>("");
  // 실제 검색에 쓰일 값
  const [searchQuery, setSearchQuery] = useState<string>("");

  useEffect(() => {
    const fetchSellerLives = async () => {
      try {
        let url = `/seller-info/${id}/lives?pageNo=${pageNo}`;
        if (liveStatus) {
          url += `&status=${liveStatus}`;
        }
        if (searchQuery.trim()) {
          url += `&title=${encodeURIComponent(searchQuery.trim())}`;
        }
        const response = await axiosInstance(url);
        console.log(response.data.data);
        setLiveList(response.data.data.content);
      } catch (error) {
        console.error(error);
      }
    };
    fetchSellerLives();
  }, [location.href, pageNo, liveStatus, searchQuery]);

  return (
    <>
      {/* 상단 영역 */}
      <div className="flex items-center justify-between mb-4 gap-4">
        {/* 왼쪽 문구 */}
        <div className="relative w-96">
          <input
            type="text"
            value={titleSearch}
            onChange={(e) => setTitleSearch(e.target.value)}
            onKeyDown={(e) => {
                if(e.key === "Enter") {
                    setSearchQuery(titleSearch);
                }
            }}
            placeholder="제목으로 검색"
            className="w-full border border-gray-300 rounded-lg pl-10 pr-4 py-2 text-gray-700 
                       focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
          />
          {/* 돋보기 아이콘 */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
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
        {/* 오른쪽 드롭다운 */}
        <LiveStatusDropdown
          liveStatus={liveStatus}
          setLiveStatus={setLiveStatus}
        />
      </div>

      {liveList.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 justify-center px-2 mt-5">
            {liveList?.map((live) => (
            <LiveCard key={live.id} live={live} />
            ))}
        </div>
      ) : (
        <div className="text-2xl flex items-center justify-center h-72">
            라이브가 존재하지 않습니다
        </div>
            
      )}
    </>
  );
}
