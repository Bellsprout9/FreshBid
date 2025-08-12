import React, { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import LiveAuctionCard from "../../../components/Live/LiveAuctionCard";
import BidList from "../../../components/Live/BidList";
import AuctionList from "../../../components/Live/AuctionList";
import BidModal from "../../../components/Live/BidModal";
import ParticipantGuideModal from "../../../components/Live/ParticipantGuideModal";
import axiosInstance from "../../../api/axiosInstance";
import { useWebRTC } from "../../../hooks/useWebRTC";
import { useGestureModel, type GestureResult } from "../../../hooks/useGestureModel";
import { HAND_CONNECTIONS, Hands, type Results } from "@mediapipe/hands";
import { drawConnectors, drawLandmarks } from "@mediapipe/drawing_utils";
import { Camera } from "@mediapipe/camera_utils";

interface Product {
	id: number;
	name: string;
	origin: string;
	weight: string;
	reprImgSrc: string;
	description: string;
	grade: string;
	createdAt: string;
	userId: number;
	username: string;
	categoryId: number;
	categoryName: string;
}

interface Auction {
	id: number;
	startPrice: number;
	amount: number;
	status: string;
	createdAt: string;
	product: Product;
}

interface Seller {
	sellerId: number;
	nickname: string;
}

interface LiveData {
	id: number;
	seller: Seller;
	title: string;
	startDate: string;
	endDate: string;
	auctions: Auction[];
}

interface ApiResponse {
	success: boolean;
	message: string;
	data: LiveData;
}

interface BidListItem {
	userNickName: string;
	bidPrice: number;
	bidTime?: string;
}

const LiveParticipantView: React.FC = () => {
	const { id } = useParams();
	const roomId = Number(id);
	const navigate = useNavigate();

	const [liveData, setLiveData] = useState<LiveData | null>(null);
	const [loading, setLoading] = useState<boolean>(true);
	const [error, setError] = useState<string | null>(null);
	const [bids, setBids] = useState<BidListItem[]>([]);
	const [showModal, setShowModal] = useState<boolean>(false);
	// AI 입찰 확인 모달 상태 추가
	const [showAIBidModal, setShowAIBidModal] = useState<boolean>(false);
	const [aiBidAmount, setAiBidAmount] = useState<number>(0);
	// 안내 모달 상태 추가
	const [showGuideModal, setShowGuideModal] = useState<boolean>(false);

	// AI 제스처 입찰 성공 여부를 추적하는 ref
	const aiBidSuccessRef = useRef<boolean>(false);
	const aiBidAmountRef = useRef<number>(0); // AI 입찰 금액을 저장

	const { localVideoRef, remoteVideoRef, sendMessage, disconnect } = useWebRTC(roomId, "participant", (msg) => {
		console.log("💰 WebSocket 메시지 수신:", msg);
		if (msg.type === "bidStatusUpdate") {
			console.log("📊 bidStatusUpdate 수신 - 전체 메시지:", msg);
			if (Array.isArray(msg.bidList)) {
				console.log("✅ bidList 직접 사용:", msg.bidList);
				console.log("📈 currentHighestPrice:", msg.currentHighestPrice);
				console.log("🏷️ auctionId:", msg.auctionId);
				
				// 중복 입찰 필터링 (같은 사용자의 같은 금액 입찰은 하나만 유지)
				const uniqueBids = msg.bidList.filter((bid, index, self) => 
					index === self.findIndex(b => 
						b.userNickName === bid.userNickName && 
						b.bidPrice === bid.bidPrice
					)
				);
				
				console.log("🔍 중복 필터링 후 입찰 수:", uniqueBids.length, "원본:", msg.bidList.length);
				console.log("🔍 필터링된 입찰 목록:", uniqueBids);
				setBids(uniqueBids);
			} else {
				console.warn("⚠️ bidList가 없습니다:", msg);
			}
		} else if (msg.type === "submitBidResult") {
			console.log("🎯 [PARTICIPANT] 입찰 결과 수신:", msg);
			if (msg.success) {
				console.log("✅ [PARTICIPANT] 입찰 성공");
				console.log("🎉 입찰 성공 후 현재 시간:", new Date().toLocaleTimeString());
				// AI 제스처 입찰 성공 시 알림
				if (aiBidSuccessRef.current && aiBidAmountRef.current > 0) {
					alert(`수신호 입찰 성공! 🎯\n입찰가: ${aiBidAmountRef.current.toLocaleString()}원`);
					aiBidSuccessRef.current = false; // 리셋
					aiBidAmountRef.current = 0; // 리셋
				}
			} else {
				console.log("❌ [PARTICIPANT] 입찰 실패:", msg.message);
				console.log("💥 입찰 실패 후 현재 시간:", new Date().toLocaleTimeString());
				alert("입찰에 실패했습니다: " + msg.message);
				aiBidSuccessRef.current = false; // 실패 시 리셋
				aiBidAmountRef.current = 0; // 실패 시 리셋
			}
		} else if (msg.type === "startAuctionResult") {
			console.log("🎯 [PARTICIPANT] 경매 시작 결과 수신:", msg);
			if (msg.success) {
				console.log("✅ [PARTICIPANT] 경매 시작 성공 - 알림 표시");
				alert("경매가 시작되었습니다!");
				// 라이브 데이터 새로고침
				refreshLiveData();
			} else {
				console.log("❌ [PARTICIPANT] 경매 시작 실패:", msg.message);
				alert("경매 시작에 실패했습니다: " + msg.message);
			}
		} else if (msg.type === "stopAuctionResult") {
			console.log("🎯 [PARTICIPANT] 경매 종료 결과 수신:", msg);
			if (msg.success) {
				console.log("✅ [PARTICIPANT] 경매 종료 성공 - 알림 표시");
				alert("경매가 종료되었습니다!");
				// 라이브 데이터 새로고침
				refreshLiveData();
			} else {
				console.log("❌ [PARTICIPANT] 경매 종료 실패:", msg.message);
				alert("경매 종료에 실패했습니다: " + msg.message);
			}
		} else {
			console.log("📝 [PARTICIPANT] 기타 메시지:", msg.type);
		}
	});

	const refreshLiveData = () => {
		setLoading(true);
		axiosInstance
			.get<ApiResponse>(`/auction/live/${roomId}`)
			.then((response) => {
				setLiveData(response.data.data);
				setLoading(false);
			})
			.catch((err) => {
				console.error("❌ 라이브 정보 새로고침 실패:", err);
				setLoading(false);
			});
	};

	useEffect(() => {
		setLoading(true);
		axiosInstance
			.get<ApiResponse>(`/auction/live/${roomId}`)
			.then((response) => {
				setLiveData(response.data.data);
				setLoading(false);
				// 라이브 정보 로드 완료 후 안내 모달 표시
				setShowGuideModal(true);
			})
			.catch((err) => {
				console.error("❌ 라이브 정보 불러오기 실패:", err);
				setError("라이브 정보를 불러오는데 실패했습니다.");
				setLoading(false);
			});
	}, [roomId]);

	const leaveRoom = () => {
		disconnect();
		navigate("/live");
	};

	const handleSubmitBid = (amount: number) => {
		console.log("💰 입찰 전송: ", amount);
		console.log("🔍 현재 경매 정보:", currentAuction);
		console.log("🔍 현재 bids 상태:", bids);
		console.log("🔍 현재 latestBidPrice:", latestBidPrice);
		
		if (!currentAuction) {
			alert("경매 정보를 찾을 수 없습니다.");
			return;
		}
		if (currentAuction.status !== "IN_PROGRESS") {
			alert("진행 중인 경매가 아닙니다.");
			return;
		}
		sendMessage({
			type: "submitBid",
			roomId,
			auctionId: currentAuction.id,
			bidPrice: amount,
		});
	};

	const currentAuction = liveData?.auctions.find((a) => a.status === "IN_PROGRESS") || liveData?.auctions[0];
	

	const latestBidPrice = bids.length > 0 ? Math.max(...bids.map((b) => b.bidPrice)) : currentAuction?.startPrice ?? 0;

	console.log("🟡 최신 입찰가 latestBidPrice:", latestBidPrice);
	console.log("📋 bids 배열 길이:", bids.length);
	console.log("📋 bids 배열 내용:", bids);
	console.log("🏷️ currentAuction?.startPrice:", currentAuction?.startPrice);

	// AI Gesture hooks
	const { ready, infer } = useGestureModel("/models/best.onnx");
	const canvasRef = useRef<HTMLCanvasElement>(null);
	
	// AI 제스처 입찰 관련 상태
	const [currentGesture, setCurrentGesture] = useState<string | null>(null);
	const [gestureStartTime, setGestureStartTime] = useState<number>(0);
	const [lastBidTime, setLastBidTime] = useState<number>(0);
	const currentGestureRef = useRef<string | null>(null);
	const gestureStartTimeRef = useRef<number>(0);
	const GESTURE_HOLD_TIME = 1500; // 1.5초 유지하면 입찰
	const BID_COOLDOWN = 3000; // 3초 쿨다운

	// MediaPipe + ONNX inference
	useEffect(() => {
		const video = localVideoRef.current;
		if (!video || !ready) return;

		const hands = new Hands({
			locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
		});
		hands.setOptions({
			maxNumHands: 1,
			modelComplexity: 1,
			minDetectionConfidence: 0.7,
			minTrackingConfidence: 0.5,
		});
		hands.onResults(async (results: Results) => {
			if (!canvasRef.current) return;
			const ctx = canvasRef.current.getContext("2d")!;
			canvasRef.current.width = video.videoWidth;
			canvasRef.current.height = video.videoHeight;
			ctx.clearRect(0, 0, video.videoWidth, video.videoHeight);

			if (!results.multiHandLandmarks?.length) return;
			const lm = results.multiHandLandmarks[0];
			const xs = lm.map((p) => p.x * video.videoWidth);
			const ys = lm.map((p) => p.y * video.videoHeight);
			const pad = 30;
			const x1 = Math.max(0, Math.min(...xs) - pad);
			const y1 = Math.max(0, Math.min(...ys) - pad);
			const x2 = Math.min(video.videoWidth, Math.max(...xs) + pad);
			const y2 = Math.min(video.videoHeight, Math.max(...ys) + pad);
			const w = x2 - x1;
			const h = y2 - y1;

			// Crop & resize
			const off = document.createElement("canvas");
			off.width = video.videoWidth;
			off.height = video.videoHeight;
			off.getContext("2d")!.drawImage(video, 0, 0);
			const crop = document.createElement("canvas");
			crop.width = w;
			crop.height = h;
			crop.getContext("2d")!.drawImage(off, x1, y1, w, h, 0, 0, w, h);
			const rz = document.createElement("canvas");
			rz.width = 160;
			rz.height = 160;
			rz.getContext("2d")!.drawImage(crop, 0, 0, w, h, 0, 0, 160, 160);
			const imageData = rz.getContext("2d")!.getImageData(0, 0, 160, 160);

			// ONNX inference
			const dets: GestureResult[] = await infer(imageData);

			// AI 제스처 입찰 처리
			if (dets.length) {
				const gesture = dets[0];
				const now = Date.now();
				
				// 제스처가 바뀌었거나 처음 감지된 경우
				if (gesture.className !== currentGestureRef.current) {
					currentGestureRef.current = gesture.className;
					setCurrentGesture(gesture.className);
					gestureStartTimeRef.current = now; // 시작 시간 기록
					setGestureStartTime(now);
					console.log(`🎯 새로운 제스처 감지: ${gesture.className} (${new Date().toLocaleTimeString()})`);
				}
				
				// 제스처 유지 시간 계산
				const holdTime = now - gestureStartTimeRef.current;
				
				// 1.5초 이상 유지하고, 쿨다운이 지난 경우
				if (holdTime >= GESTURE_HOLD_TIME && (now - lastBidTime >= BID_COOLDOWN)) {
					// 제스처 이름을 숫자로 변환 (one~ten 지원)
					let gestureNumber;
					if (gesture.className === "one") gestureNumber = 1;
					else if (gesture.className === "two") gestureNumber = 2;
					else if (gesture.className === "three") gestureNumber = 3;
					else if (gesture.className === "four") gestureNumber = 4;
					else if (gesture.className === "five") gestureNumber = 5;
					else if (gesture.className === "six") gestureNumber = 6;
					else if (gesture.className === "seven") gestureNumber = 7;
					else if (gesture.className === "eight") gestureNumber = 8;
					else if (gesture.className === "nine") gestureNumber = 9;
					else if (gesture.className === "ten") gestureNumber = 10;
					else if (gesture.className === "zero") gestureNumber = 0;
					else gestureNumber = parseInt(gesture.className);
					
					if (isNaN(gestureNumber)) {
						console.log(`⚠️ 지원하지 않는 제스처 감지: ${gesture.className}`);
						return;
					}
					const gestureAmount = gestureNumber * 1000; // 제스처 숫자 * 1000원
					// 현재 최신 입찰가를 latestBidPrice에서 가져오기 (실시간 업데이트됨)
					const bidAmount = latestBidPrice + gestureAmount;
					
					console.log(`💰 AI 제스처 입찰: ${gesture.className} (유지시간: ${holdTime}ms) → ${gestureAmount}원 추가 → ${latestBidPrice} + ${gestureAmount} = ${bidAmount}원`);
					
					// 수동 입찰과 정확히 동일한 방식으로 전송 (handleSubmitBid 함수 사용)
					if (currentAuction && currentAuction.status === "IN_PROGRESS") {
						console.log("💰 AI 제스처 입찰 전송 시작:", bidAmount);
						console.log("🔍 currentAuction 확인:", currentAuction);
						console.log("🔍 roomId 확인:", roomId);
						console.log("🔍 currentAuction.id 확인:", currentAuction.id);
						aiBidSuccessRef.current = true; // AI 제스처 입찰 플래그 설정
						aiBidAmountRef.current = bidAmount; // AI 입찰 금액 저장
						setAiBidAmount(bidAmount); // 모달에 표시할 금액 상태 업데이트
						setShowAIBidModal(true); // 모달 표시
						setLastBidTime(now); // 쿨다운 시간 업데이트
						gestureStartTimeRef.current = 0; // 시작 시간 리셋
						setGestureStartTime(0);
						console.log(`✅ AI 제스처 입찰 모달 표시: ${bidAmount}원`);
					}
				}
			} else {
				// 제스처가 사라진 경우
				if (currentGestureRef.current) {
					currentGestureRef.current = null;
					setCurrentGesture(null);
					gestureStartTimeRef.current = 0; // 시작 시간 리셋
					setGestureStartTime(0);
					console.log("🔄 제스처 사라짐");
				}
			}

			// Draw overlays
			ctx.strokeStyle = "#00F";
			ctx.lineWidth = 4;
			ctx.strokeRect(x1, y1, w, h);
			drawConnectors(ctx, lm, HAND_CONNECTIONS, { color: "#0F0", lineWidth: 2 });
			drawLandmarks(ctx, lm, { color: "#F00", lineWidth: 2 });
			if (dets.length) {
				const b = dets[0];
				ctx.fillStyle = "#F00";
				ctx.font = "24px Arial";
				ctx.fillText(`${b.className}: ${(b.confidence * 100).toFixed(1)}%`, x1, y1 - 10);
				
				// 제스처 유지 시간 표시
				if (currentGesture === b.className && gestureStartTime > 0) {
					const holdTime = Date.now() - gestureStartTime;
					const progress = Math.min(holdTime / GESTURE_HOLD_TIME, 1);
					ctx.fillStyle = progress >= 1 ? "#00FF00" : "#FFFF00";
					ctx.fillText(`Hold: ${(holdTime / 1000).toFixed(1)}s/${(GESTURE_HOLD_TIME / 1000).toFixed(1)}s`, x1, y1 - 35);
				}
			}
		});

		const camera = new Camera(video, {
			onFrame: async () => {
				await hands.send({ image: video });
			},
			width: 1280,
			height: 720,
		});
		camera.start();

		return () => {
			hands.close();
			camera.stop();
		};
	}, [ready, infer, latestBidPrice]);

	return (
		<div style={{ display: "flex", padding: "20px", gap: "20px" }}>
			<div style={{ flex: 2 }}>
				<div style={{ position: "relative" }}>
					<video
						ref={remoteVideoRef}
						autoPlay
						playsInline
						style={{
							width: "100%",
							height: "400px",
							borderRadius: "12px",
							backgroundColor: "#000",
							objectFit: "cover",
						}}
						onLoadedMetadata={() => console.log("✅ 원격 비디오 메타데이터 로드됨")}
						onCanPlay={() => console.log("✅ 원격 비디오 재생 가능")}
						onPlay={() => console.log("🎬 원격 비디오 재생 시작됨")}
						onError={(e) => console.error("❌ 원격 비디오 에러:", e)}
					/>
					<div
						style={{
							position: "absolute",
							top: 10,
							left: 10,
							background: "red",
							color: "white",
							padding: "5px 10px",
							borderRadius: "8px",
							fontWeight: "bold",
						}}
					>
						호스트 화면
					</div>
				</div>

				<div style={{ padding: "10px 0" }}>
					{loading ? (
						<p>라이브 정보 로딩 중...</p>
					) : error ? (
						<p style={{ color: "red" }}>{error}</p>
					) : liveData ? (
						<>
							<p>라이브 제목: {liveData.title}</p>
							<p style={{ fontSize: "14px", color: "#666" }}>수신호로 편하게 입찰해보세요!</p>
							{currentAuction && (
								<LiveAuctionCard
									productName={currentAuction.product.name}
									weight={Number(currentAuction.product.weight)}
									amount={currentAuction.amount}
									grade={currentAuction.product.grade}
									origin={currentAuction.product.origin}
									startPrice={currentAuction.startPrice}
								/>
							)}
							<p style={{ marginTop: "8px", fontSize: "16px" }}>
								🔁 최신 입찰가: <strong>{latestBidPrice.toLocaleString()}원</strong>
							</p>
						</>
					) : (
						<p>라이브 정보가 없습니다.</p>
					)}
				</div>

				<div>
					<button
						onClick={() => setShowModal(true)}
						disabled={!currentAuction || currentAuction.status !== "IN_PROGRESS"}
						style={{
							backgroundColor: !currentAuction || currentAuction.status !== "IN_PROGRESS" ? "#9CA3AF" : "#6B7280",
							color: "white",
							width: "100%",
							padding: "12px",
							borderRadius: "8px",
							fontSize: "16px",
							cursor: !currentAuction || currentAuction.status !== "IN_PROGRESS" ? "not-allowed" : "pointer",
						}}
					>
						{!currentAuction 
							? "경매가 곧 시작됩니다!" 
							: currentAuction.status === "IN_PROGRESS" 
								? "수동 입찰" 
								: currentAuction.status === "SCHEDULED" 
									? "경매가 곧 시작됩니다!" 
									: "모든 경매가 종료되었습니다"}
					</button>
					<button
						onClick={leaveRoom}
						style={{
							backgroundColor: "#F87171",
							color: "white",
							width: "100%",
							padding: "12px",
							borderRadius: "8px",
							marginTop: "10px",
							fontSize: "16px",
						}}
					>
						라이브 나가기
					</button>
				</div>
			</div>

			<div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "20px" }}>
				<div>
					<h4 className="mb-2 text-base font-bold">내 화면</h4>
					<div className="relative">
						<video
							ref={localVideoRef}
							autoPlay
							playsInline
							muted
							className="w-full border-2 border-gray-300 rounded-lg bg-black"
							onLoadedMetadata={() => console.log("✅ 로컬 비디오 메타데이터 로드됨")}
							onCanPlay={() => console.log("✅ 로컬 비디오 재생 가능")}
							onError={(e) => console.error("❌ 로컬 비디오 에러:", e)}
						/>
						<canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full pointer-events-none rounded-lg" />
					</div>
				</div>

				<BidList bids={bids} />

				{liveData && (
					<div>
						<h4 className="text-lg font-bold mb-2">경매 리스트</h4>
						<AuctionList auctions={liveData.auctions} />
					</div>
				)}
			</div>

			{showModal && currentAuction && (
				<BidModal
					key={`modal-${latestBidPrice}`} // 중요!
					currentPrice={latestBidPrice}
					productName={currentAuction.product.name}
					weight={Number(currentAuction.product.weight)}
					product_amount={currentAuction.amount}
					onClose={() => setShowModal(false)}
					onSubmit={handleSubmitBid}
				/>
			)}

			{showAIBidModal && aiBidAmount > 0 && currentAuction && (
				<BidModal
					key={`ai-bid-modal-${aiBidAmount}`}
					currentPrice={latestBidPrice}
					productName={currentAuction.product.name}
					weight={Number(currentAuction.product.weight) * (currentAuction.amount || 1)}
					product_amount={currentAuction.amount}
					onClose={() => {
						setShowAIBidModal(false);
						setAiBidAmount(0);
						aiBidSuccessRef.current = false; // 모달 닫을 때 리셋
						aiBidAmountRef.current = 0; // 모달 닫을 때 리셋
					}}
					onSubmit={(amount) => {
						handleSubmitBid(amount);
						setShowAIBidModal(false);
						setAiBidAmount(0);
						aiBidSuccessRef.current = false; // 모달 닫을 때 리셋
						aiBidAmountRef.current = 0; // 모달 닫을 때 리셋
					}}
					isAIBid={true}
					aiBidAmount={aiBidAmount}
				/>
			)}

			{/* 안내 모달 */}
			<ParticipantGuideModal
				isOpen={showGuideModal}
				onClose={() => setShowGuideModal(false)}
			/>
		</div>
	);
};

export default LiveParticipantView;
