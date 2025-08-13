// src/routes/pages/Category/CategoryLiveView.tsx

import { useEffect, useMemo, useState } from "react";
import axiosInstance from "../../../api/axiosInstance";
import LiveCard from "../../../components/Auction/LiveCard";
import SearchBar from "../../../components/Auction/SearchBar";
import Pagination from "../../../components/pagination";
import { usePagination } from "../../../hooks/usePagination";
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
  liveStatus?: string;
  seller: {
    sellerId: number;
    nickname: string;
  };
  auctions: Auction[];
};

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: {
    content: T[];
    totalElements: number;
    totalPages: number;
    size: number;
    number: number;
    first: boolean;
    last: boolean;
    empty: boolean;
  };
};

type ViewMode = "loadMore" | "pagination";

// function getDateISOString(date: Date) {
//   return date.toISOString().split(".")[0];
// }

// type Category = {
//   id: number;
//   name: string;
// }

// export default function CategoryLiveView() {
//   const [lives, setLives] = useState<LiveListItem[]>([]);
//   const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [visibleCount, setVisibleCount] = useState(9);
//   const [searchParams] = useSearchParams();
//   const [majorCategories, setCategories] = useState<Category[]>([]);

//   // DB에 저장된 카테고리 불러오기
//   useEffect(() => {
//     axiosInstance.get("/categories")
//     .then(res => {
//       setCategories(res.data.data)
//       console.log(res.data.data)
//     })
//     .catch(err => {
//       console.log(err)
//       window.alert("카테고리 정보 조회 실패. 더미데이터가 출력됩니다.")
//       setCategories([
//         { id: 1, name: "채소류" },
//         { id: 12, name: "과일류" },
//         { id: 23, name: "곡물류" },
//         { id: 34, name: "견과류" },
//       ])
//     })
//   }, [])

const majorCategories = [
  { id: 1, name: "채소류" },
  { id: 2, name: "과일류" },
  { id: 3, name: "곡물류" },
  { id: 4, name: "견과류" },
  { id: 5, name: "버섯류" },
  { id: 6, name: "해조류" },
];

export default function CategoryLiveView() {
  const [lives, setLives] = useState<LiveListItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(9);
  const [searchParams, setSearchParams] = useSearchParams();

  // 페이지네이션 관련 state
  const [viewMode, setViewMode] = useState<ViewMode>("loadMore");
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(false);

  // 종료된 경매 포함 여부
  const [includeEnded, setIncludeEnded] = useState(false);

  // 페이지네이션 훅 (viewMode가 pagination일 때만 사용)
  const pagination = usePagination(totalElements, {
    initialPage: 1,
    pageSize: 9,
    blockSize: 10,
    enableUrlSync: viewMode === "pagination",
  });

  // 페이지 이동 시 스크롤을 맨 위로 이동
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // 페이지네이션 모드에서 페이지 변경 시 스크롤을 맨 위로 이동
  useEffect(() => {
    if (viewMode === "pagination") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [viewMode, pagination.currentPage]);

  // 뷰 모드 변경 시 페이지를 1로 초기화
  useEffect(() => {
    if (viewMode === "pagination" && pagination.currentPage !== 1) {
      pagination.goToPage(1);
    }
    // 더보기 모드로 변경 시 visibleCount 초기화
    if (viewMode === "loadMore") {
      setVisibleCount(9);
    }
  }, [viewMode]);

  // URL에서 현재 선택된 카테고리 읽기
  const selectedCategory = useMemo(() => {
    const categoryParam = searchParams.get("category");
    if (categoryParam) {
      const categoryId = parseInt(categoryParam);
      if (majorCategories.some((cat) => cat.id === categoryId)) {
        return categoryId;
      }
    }
    return null;
  }, [searchParams]);

  // 카테고리, 뷰모드, 페이지 변경 시 API 호출
  useEffect(() => {
    const fetchLives = async () => {
      setLoading(true);
      try {
        const params: Record<string, string | number | string[]> = {
          page: viewMode === "pagination" ? pagination.currentPage - 1 : 0, // Spring Boot는 0부터 시작
          size: viewMode === "pagination" ? pagination.pageSize : 30,
          sortBy: "endDate",
          sortDirection: "ASC",
          endDateFrom: new Date().toISOString().replace('Z', '').split('.')[0], // 현재 시간 이후 종료되는 live만 조회
        };

        if (selectedCategory !== null) {
          params.categoryId = selectedCategory;
        }

        // 종료된 경매 포함 여부에 따른 상태 필터링
        if (!includeEnded) {
          params.statuses = ["SCHEDULED", "IN_PROGRESS"];
        }

        const response = await axiosInstance.get<ApiResponse<LiveListItem>>(
          "/auction/live",
          {
            params,
            paramsSerializer: function (params) {
              return Object.keys(params)
                .map((key) => {
                  const value = params[key];
                  if (Array.isArray(value)) {
                    return value
                      .map((v) => `${key}=${encodeURIComponent(v)}`)
                      .join("&");
                  }
                  return `${key}=${encodeURIComponent(value)}`;
                })
                .join("&");
            },
          }
        );
        console.log(response);

        const normalized = response.data.data.content.map((live) => ({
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

        if (viewMode === "loadMore") {
          // 더보기 모드에서는 한번에 많은 데이터를 가져와서 클라이언트에서 필터링
          setLives(normalized);
          setTotalElements(normalized.length);
        } else {
          // 페이지네이션 모드에서는 서버 페이징 사용
          setLives(normalized);
          setTotalElements(response.data.data.totalElements);
        }
      } catch (err) {
        console.error("❌ 라이브 불러오기 실패:", err);
        setLives([]);
        setTotalElements(0);
      } finally {
        setLoading(false);
      }
    };

    fetchLives();
  }, [
    selectedCategory,
    viewMode,
    pagination.currentPage,
    pagination.pageSize,
    includeEnded,
  ]);

  // 카테고리 선택 핸들러 - URL과 state 동시 업데이트
  const handleCategorySelect = (categoryId: number | null) => {
    setSearchParams(
      (params) => {
        if (categoryId === null) {
          params.delete("category");
        } else {
          params.set("category", categoryId.toString());
        }
        return params;
      },
      { replace: true } // 뒤로가기 히스토리 오염 방지
    );
  };

  const filteredLives = useMemo(() => {
    return lives.filter((live) => {
      const matchesSearch =
        live.title.includes(searchQuery) ||
        live.seller.nickname.includes(searchQuery) ||
        live.auctions.some(
          (a) =>
            a.product?.title?.includes(searchQuery) ||
            a.product?.category?.includes(searchQuery)
        );

      return matchesSearch;
    });
  }, [lives, searchQuery]);

  // 표시할 라이브 데이터
  const visibleLives = useMemo(() => {
    if (viewMode === "loadMore") {
      return filteredLives.slice(0, visibleCount);
    } else {
      // 페이지네이션 모드에서는 서버에서 페이징된 데이터를 그대로 사용
      return filteredLives;
    }
  }, [filteredLives, visibleCount, viewMode]);

  const hasMore =
    viewMode === "loadMore" && visibleCount < filteredLives.length;

  useEffect(() => {
    setVisibleCount(9);
  }, [selectedCategory, searchQuery]);

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 text-center">
        카테고리 목록
      </h1>
      <p className="text-gray-800 text-center">
        종류별로 원하는 상품을 구매하세요!
      </p>
      <div className="mt-6">
        <SearchBar onSearch={setSearchQuery} />
      </div>

      {/* 보기 방식 토글 및 필터 옵션 */}
      <div className="mt-4 flex justify-between items-center">
        <div></div> {/* 좌측 공간 */}
        {/* 가운데: 보기 방식 토글 */}
        <div className="bg-gray-100 rounded-lg p-1 flex">
          <button
            onClick={() => setViewMode("loadMore")}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              viewMode === "loadMore"
                ? "bg-white text-blue-600 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            더보기 방식
          </button>
          <button
            onClick={() => setViewMode("pagination")}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              viewMode === "pagination"
                ? "bg-white text-blue-600 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            페이지 방식
          </button>
        </div>
        {/* 우측: 종료된 경매 포함 체크박스 */}
        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="includeEnded"
            checked={includeEnded}
            onChange={(e) => setIncludeEnded(e.target.checked)}
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label htmlFor="includeEnded" className="text-sm text-gray-700">
            종료된 경매 포함
          </label>
        </div>
      </div>

      {/* <div className="mt-6 rounded-xl overflow-hidden shadow-sm">
				<img src="/banner.jpg" alt="배너" className="w-full h-auto object-cover" />
			</div> */}

      <div className="flex flex-wrap gap-4 mt-8 border-b justify-center">
        <button
          className={`pb-2 px-4 h-8 flex items-center justify-center border-b-2 text-sm font-semibold ${
            selectedCategory === null
              ? "border-orange-500 text-orange-500"
              : "border-transparent text-gray-500 hover:text-orange-400"
          }`}
          onClick={() => handleCategorySelect(null)}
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
            onClick={() => handleCategorySelect(cat.id)}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* 로딩 상태 */}
      {loading && (
        <div className="flex justify-center mt-6">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mt-6">
        {visibleLives.length > 0 ? (
          visibleLives.map((live) => <LiveCard key={live.id} live={live} />)
        ) : (
          <p className="col-span-full text-center text-gray-400 mt-4">
            {loading ? "로딩 중..." : "해당 카테고리의 검색 결과가 없습니다."}
          </p>
        )}
      </div>

      {/* 더보기 버튼 (더보기 모드일 때만 표시) */}
      {viewMode === "loadMore" && hasMore && (
        <div className="flex justify-center mt-8">
          <button
            onClick={() => setVisibleCount((prev) => prev + 9)}
            disabled={loading}
            className="px-6 py-2 bg-green-500 text-white rounded-full hover:bg-green-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "로딩 중..." : "더보기"}
          </button>
        </div>
      )}

      {/* 페이지네이션 (페이지네이션 모드일 때만 표시) */}
      {viewMode === "pagination" && pagination.totalPages > 1 && (
        <div className="flex justify-center mt-8">
          <Pagination
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
            onPageChange={pagination.goToPage}
            blockSize={10}
            goToPrevBlock={pagination.goToPrevBlock}
            goToNextBlock={pagination.goToNextBlock}
            hasPrevBlock={pagination.hasPrevBlock}
            hasNextBlock={pagination.hasNextBlock}
            getVisiblePages={pagination.getVisiblePages}
            disabled={loading}
            className="mt-4"
          />
        </div>
      )}
    </div>
  );
}
