package FreshBid.back.socket;

import FreshBid.back.dto.bid.BidResponseDto;
import FreshBid.back.dto.bid.BidStatusDto;
import FreshBid.back.entity.Auction;
import FreshBid.back.entity.Auction.Status;
import FreshBid.back.service.AuctionService;
import FreshBid.back.service.BidService;
import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.google.gson.JsonObject;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.io.IOException;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

@Slf4j
@Component
public class BidHandler extends TextWebSocketHandler {

    @Autowired
    private BidService bidService;

    @Autowired
    private AuctionService auctionService;

    private static final Gson gson = new GsonBuilder()
        .registerTypeAdapter(LocalDateTime.class, (com.google.gson.JsonSerializer<LocalDateTime>) 
            (src, typeOfSrc, context) -> context.serialize(src.format(DateTimeFormatter.ISO_LOCAL_DATE_TIME)))
        .create();

    // roomId -> 참가자 세션 매핑
    private final ConcurrentHashMap<Long, Set<WebSocketSession>> auctionRooms = new ConcurrentHashMap<>();

    @Override
    public void handleTextMessage(WebSocketSession session, TextMessage message) {
        JsonObject jsonMessage = gson.fromJson(message.getPayload(), JsonObject.class);
        String type = jsonMessage.get("type").getAsString();
        Long roomId = jsonMessage.get("roomId").getAsLong();

        switch (type) {
            case "createAuction":
                createAuctionRoom(session, roomId, jsonMessage);
                break;
            case "deleteAuction":
                deleteAuctionRoom(session, roomId, jsonMessage);
                break;
            case "joinAuction":
                joinAuctionRoom(session, roomId);
                break;
            case "bidSubmit":
                handleBidSubmission(session, roomId, jsonMessage);
                break;
            case "leaveAuction":
                leaveAuctionRoom(session, roomId);
                break;
        }
    }

    private void handleBidSubmission(WebSocketSession session, Long roomId,
        JsonObject jsonMessage) {
        try {
            // 1. 입찰 정보 추출
            Long userId = jsonMessage.get("userId").getAsLong();
            Long auctionId = jsonMessage.get("auctionId").getAsLong();
            Long bidPrice = jsonMessage.get("bidPrice").getAsLong();

            // 2. 입찰 시도
            log.info("입찰 시도 - 사용자 ID: {}, 경매 ID: {}, 입찰가: {}", userId, auctionId, bidPrice);
            bidService.createBid(auctionId, userId, bidPrice);
            log.info("입찰 성공 - 사용자 ID: {}, 경매 ID: {}, 입찰가: {}", userId, auctionId, bidPrice);
            sendResponse(session, "bidResult", true, "입찰 성공", null);

            // 3. 입찰 성공 -> 입찰 현황 브로드캐스트(Top 10)
            try {
                log.info("브로드캐스트 준비 시작 - 경매 ID: {}", auctionId);
                BidStatusDto bidStatusDto = bidService.getBidStatus(auctionId, 10);
                log.info("입찰 현황 조회 성공, 브로드캐스트 메시지 생성 시작");
                JsonObject status = new JsonObject();
                status.addProperty("type", "bidStatus");
                status.addProperty("success", true);
                status.add("bidStatus", gson.toJsonTree(bidStatusDto));
                log.info("브로드캐스트 메시지 생성 완료 - 타입: {}, 방 ID: {}", status.get("type").getAsString(), roomId);
                broadcastToRoom(roomId, status);
                log.info("브로드캐스트 완료");
            } catch (Exception e) {
                log.error("브로드캐스트 중 오류 발생: {}", e.getMessage(), e);
            }

        } catch (RuntimeException e) {
            // SpringBoot의 globalExceptionHandler 사용 불가 -> 직접 처리
            sendResponse(session, "bidResult", false, e.getMessage(), null);
        }
    }

    private void createAuctionRoom(WebSocketSession session, Long roomId, JsonObject jsonMessage) {
        try {
            // AuctionController와 동일한 처리
            Long sellerId = jsonMessage.get("sellerId").getAsLong();

            auctionService.validateAndChangeAuctionStatus(Status.SCHEDULED, Status.IN_PROGRESS,
                sellerId, roomId);

            auctionRooms.put(roomId, ConcurrentHashMap.newKeySet());

            sendResponse(session, "createAuctionResult", true, "경매 시작 성공", roomId);
            log.info("경매방 생성 완료 - 경매 ID: {}, 판매자 ID: {}", roomId, sellerId);

        } catch (RuntimeException e) {
            handleException(session, "createAuctionResult", roomId, e);
        }
    }

    private void deleteAuctionRoom(WebSocketSession session, Long roomId, JsonObject jsonMessage) {
        try {
            // AuctionController와 동일한 처리
            Long sellerId = jsonMessage.get("sellerId").getAsLong();
            log.info("경매 종료 요청 - 경매 ID: {}", roomId);

            auctionService.validateAndChangeAuctionStatus(Auction.Status.IN_PROGRESS,
                Auction.Status.ENDED, sellerId, roomId);
            log.debug("경매 종료 완료 - 경매 ID: {}", roomId);

            BidResponseDto result = bidService.finalizeBid(roomId);
            StringBuilder message = new StringBuilder("경매 종료에 성공했습니다.");
            if (result == null) {
                message.append(" 입찰 내역이 존재하지 않습니다.");
            }

            JsonObject endNotice = createResponse("auctionEnded", true, message.toString(), roomId);
            broadcastToRoom(roomId, endNotice);

            auctionRooms.remove(roomId);

            sendResponse(session, "deleteAuctionResult", true, "경매 종료 성공", roomId);
            log.info("경매방 삭제 완료 - 경매 ID: {}, 판매자 ID: {}", roomId, sellerId);

        } catch (RuntimeException e) {
            handleException(session, "deleteAuctionResult", roomId, e);
        }
    }

    private void joinAuctionRoom(WebSocketSession session, Long roomId) {
        Set<WebSocketSession> sessionsInRoom = auctionRooms.get(roomId);

        if (sessionsInRoom == null) {
            sendResponse(session, "joinResult", false, "존재하지 않는 경매방입니다", roomId);
            log.warn("존재하지 않는 경매방 입장 시도 - 경매 ID: {}", roomId);
            return;
        }

        log.info("경매방 입장 시도 - 세션 ID: {}, 경매 ID: {}, 현재 세션 수: {}", 
            session.getId(), roomId, sessionsInRoom.size());
        sessionsInRoom.add(session);
        log.info("경매방 입장 완료 - 세션 ID: {}, 경매 ID: {}, 현재 세션 수: {}", 
            session.getId(), roomId, sessionsInRoom.size());
        sendResponse(session, "joinResult", true, "경매방 입장 성공", roomId);
    }

    private void leaveAuctionRoom(WebSocketSession session, Long roomId) {
        Set<WebSocketSession> sessionsInRoom = auctionRooms.get(roomId);

        if (sessionsInRoom != null) {
            sessionsInRoom.remove(session);
        }

        sendResponse(session, "leaveResult", true, "경매방 퇴장 성공", roomId);
        log.info("경매방 퇴장 완료 - 세션 ID: {}, 경매 ID: {}", session.getId(), roomId);
    }

    // ===== 여기부터 헬퍼 메소드 =====

    private JsonObject createResponse(String type, boolean success, String message, Long roomId) {
        JsonObject response = new JsonObject();
        response.addProperty("type", type);
        response.addProperty("success", success);
        response.addProperty("message", message);
        if (roomId != null) {
            response.addProperty("roomId", roomId);
        }
        return response;
    }

    private void sendResponse(WebSocketSession session, String type, boolean success,
        String message, Long roomId) {
        JsonObject response = createResponse(type, success, message, roomId);
        sendMessage(session, response);
    }

    private void handleException(WebSocketSession session, String responseType, Long roomId,
        RuntimeException e) {
        sendResponse(session, responseType, false, e.getMessage(), roomId);
        log.error("WebSocket 오류 발생 - 응답 타입: {}, 경매 ID: {}, 오류: {}", responseType, roomId,
            e.getMessage());
    }

    private void sendMessage(WebSocketSession session, JsonObject message) {
        try {
            if (session.isOpen()) {
                synchronized (session) { // 동기화로 동시에 write 방지
                    session.sendMessage(new TextMessage(message.toString()));
                }
            } else {
                log.warn("WebSocket 세션이 이미 종료됨, 메시지 전송 생략");
            }
        } catch (IOException e) {
            log.error("메시지 전송 중 오류 발생", e);
        }
    }

    private void broadcastToRoom(Long roomId, JsonObject message) {
        Set<WebSocketSession> sessionsInRoom = auctionRooms.get(roomId);

        if (sessionsInRoom != null) {
            log.info("브로드캐스트 시작 - 방 ID: {}, 세션 수: {}, 메시지 타입: {}", 
                roomId, sessionsInRoom.size(), message.get("type").getAsString());
            // 해당 방의 모든 세션에 대해 메시지 전송
            sessionsInRoom.forEach(session -> {
                log.info("브로드캐스트 전송 - 세션 ID: {}, 메시지 타입: {}", 
                    session.getId(), message.get("type").getAsString());
                sendMessage(session, message);
            });
        } else {
            log.warn("다른 세션이 존재하지 않습니다. Room ID: {}", roomId);
        }
    }
}
