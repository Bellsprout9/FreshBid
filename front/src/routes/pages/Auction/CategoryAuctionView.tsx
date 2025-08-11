// src/routes/pages/Category/CategoryLiveView.tsx

import { useEffect, useMemo, useState } from "react";
import axiosInstance from "../../../api/axiosInstance";
import LiveCard from "../../../components/Auction/LiveCard";
import SearchBar from "../../../components/Auction/SearchBar";
import { useSearchParams } from "react-router-dom";

type AuctionStatus = "scheduled" | "active" | "closed" | "failed";

type Auction = {
  auctionId: number;
  startPrice: number;
  currentPrice: number;
  likeCount: number;
  startTime: string;
  endTime: string;
  status: AuctionStatus | string;
  product: {
    title: string;
    imageUrl: string;
    category: string;
    deliveryDate: string;
  };
  farm: {
    id: number;
    name: string;
  };
};

type LiveListItem = {
  id: number;
  title: string;
  startDate: string;
  endDate: string;
  seller: {
    sellerId: number;
    nickname: string;
  };
  auctions: Auction[];
};

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: { content: T[] };
};

// function getDateISOString(date: Date) {
//   return date.toISOString().split(".")[0];
// }

type Category = {
  id: number;
  name: string;
}

export default function CategoryLiveView() {
  const [lives, setLives] = useState<LiveListItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(9);
  const [searchParams] = useSearchParams();
  const [majorCategories, setCategories] = useState<Category[]>([]);

  // DB에 저장된 카테고리 불러오기
  useEffect(() => {
    axiosInstance.get("/categories")
    .then(res => {
      setCategories(res.data.data)
      console.log(res.data.data)
    })
    .catch(err => {
      console.log(err)
      window.alert("카테고리 정보 조회 실패. 더미데이터가 출력됩니다.")
      setCategories([
        { id: 1, name: "채소류" },
        { id: 12, name: "과일류" },
        { id: 23, name: "곡물류" },
        { id: 34, name: "견과류" },
      ])
    })
  }, [])
  

  // 페이지 이동 시 스크롤을 맨 위로 이동
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // URL 파라미터에서 카테고리 ID 가져오기
  useEffect(() => {
    const categoryParam = searchParams.get('category');
    if (categoryParam) {
      const categoryId = parseInt(categoryParam);
      if (majorCategories.some(cat => cat.id === categoryId)) {
        setSelectedCategory(categoryId);
      }
    }
  }, [searchParams]);

  useEffect(() => {
    const now = new Date();
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(now.getMonth() - 1);

    const params: Record<string, string | number> = {
      page: 0,
      size: 30,
      // 지금 진행 중인 라이브가 뜨지 않아서 주석처리함. 삭제해도 될듯(조회 조건 파라미터에 endDateTo가 now로 즉 현재 시간 이후 종료되는 라이브는 조회하지 않도록 되어있어서인듯함)
      // startDateFrom: getDateISOString(oneMonthAgo),
      // endDateTo: getDateISOString(now),
    };

    if (selectedCategory !== null) {
      params.categoryId = selectedCategory;
    }

    axiosInstance
      .get<ApiResponse<LiveListItem>>("/auction/live", { params })
      .then((res) => {
        console.log(res)
        const normalized = res.data.data.content.map((live) => ({
          ...live,
          auctions: live.auctions.map((a) => {
            const s = a.status?.toLowerCase() || "";
            const status: AuctionStatus =
              s === "in_progress"
                ? "active"
                : s === "ended"
                ? "closed"
                : s === "failed"
                ? "failed"
                : "scheduled";
            return { ...a, status };
          }),
        }));
        setLives(normalized);
      })
      .catch((err) => {
        console.error("❌ 라이브 불러오기 실패:", err);
      });
  }, [selectedCategory]);

  const filteredLives = useMemo(() => {
    const statusPriority = {
      active: 0,
      scheduled: 1,
      closed: 2,
      failed: 3,
    };

    return lives
      .filter((live) => {
        const matchesSearch =
          live.title.includes(searchQuery) ||
          live.seller.nickname.includes(searchQuery) ||
          live.auctions.some(
            (a) =>
              a.product?.title?.includes(searchQuery) ||
              a.product?.category?.includes(searchQuery)
          );

        return matchesSearch;
      })
      .sort((a, b) => {
        // 라이브 자체의 상태를 기준으로 정렬 (LiveCard와 동일한 로직)
        const now = new Date();
        const startA = new Date(a.startDate);
        const endA = new Date(a.endDate);
        const startB = new Date(b.startDate);
        const endB = new Date(b.endDate);

        const statusA = now < startA ? "scheduled" : now > endA ? "closed" : "active";
        const statusB = now < startB ? "scheduled" : now > endB ? "closed" : "active";

        return (
          statusPriority[statusA as AuctionStatus] -
          statusPriority[statusB as AuctionStatus]
        );
      });
  }, [lives, searchQuery]);

  const visibleLives = filteredLives.slice(0, visibleCount);
  const hasMore = visibleCount < filteredLives.length;

  useEffect(() => {
    setVisibleCount(9);
  }, [selectedCategory, searchQuery]);

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 text-center">카테고리 목록</h1>
      <p className="text-gray-800 text-center">종류별로 원하는 상품을 구매하세요!</p>
      <div className="mt-6">
        <SearchBar onSearch={setSearchQuery} />
      </div>

      {/* <div className="mt-6 rounded-xl overflow-hidden shadow-sm">
        <img
          src="/banner.png"
          alt="배너"
          className="w-full h-auto object-cover"
        />
      </div> */}

      <div className="flex flex-wrap gap-4 mt-8 border-b justify-center">
        <button
          className={`pb-2 px-4 h-8 flex items-center justify-center border-b-2 text-sm font-semibold ${
            selectedCategory === null
              ? "border-orange-500 text-orange-500"
              : "border-transparent text-gray-500 hover:text-orange-400"
          }`}
          onClick={() => setSelectedCategory(null)}
        >
          전체
        </button>

        {majorCategories.map((cat) => (
          <button
            key={cat.id}
            className={`pb-2 px-4 h-8 flex items-center justify-center border-b-2 text-sm font-semibold ${
              selectedCategory === cat.id
                ? "border-orange-500 text-orange-500"
                : "border-transparent text-gray-500 hover:text-orange-400"
            }`}
            onClick={() => setSelectedCategory(cat.id)}
          >
            {cat.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mt-6">
        {visibleLives.length > 0 ? (
          visibleLives.map((live) => <LiveCard key={live.id} live={live} />)
        ) : (
          <p className="col-span-full text-center text-gray-400 mt-4">
            해당 카테고리의 검색 결과가 없습니다.
          </p>
        )}
      </div>

      {hasMore && (
        <div className="flex justify-center mt-8">
          <button
            onClick={() => setVisibleCount((prev) => prev + 9)}
            className="px-6 py-2 bg-green-500 text-white rounded-full hover:bg-green-600 transition"
          >
            더보기
          </button>
        </div>
      )}
    </div>
  );
}
