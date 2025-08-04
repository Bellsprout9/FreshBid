package FreshBid.back.socket;

import FreshBid.back.dto.bid.BidResponseDto;
import FreshBid.back.entity.Auction;
import FreshBid.back.entity.Auction.Status;
import FreshBid.back.service.AuctionService;
import FreshBid.back.service.BidService;
import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.google.gson.JsonObject;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

@Slf4j
@Component
public class BidHandler {

    @Autowired
    private BidService bidService;

    @Autowired
    private AuctionService auctionService;

    private static final Gson gson = new GsonBuilder()
        .registerTypeAdapter(LocalDateTime.class, (com.google.gson.JsonSerializer<LocalDateTime>)
            (src, typeOfSrc, context) -> context.serialize(
                src.format(DateTimeFormatter.ISO_LOCAL_DATE_TIME)))
        .create();

    public JsonObject submitBid(JsonObject jsonMessage) {
        try {
            // 1. 입찰 정보 추출
            Long userId = jsonMessage.get("userId").getAsLong();
            Long auctionId = jsonMessage.get("auctionId").getAsLong();
            Long bidPrice = jsonMessage.get("bidPrice").getAsLong();

            // 2. 입찰 시도
            log.info("입찰 시도 - 사용자 ID: {}, 경매 ID: {}, 입찰가: {}", userId, auctionId, bidPrice);
            bidService.createBid(auctionId, userId, bidPrice);
            log.info("입찰 성공 - 사용자 ID: {}, 경매 ID: {}, 입찰가: {}", userId, auctionId, bidPrice);
            return createResponse("submitBidResult", true, "입찰 성공");

        } catch (RuntimeException e) {
            // SpringBoot의 globalExceptionHandler 사용 불가 -> 직접 처리
            return createResponse("submitBidResult", false, e.getMessage());
        }
    }

    public JsonObject startAuction(JsonObject jsonMessage) {
        try {
            // AuctionController와 동일한 처리
            Long sellerId = jsonMessage.get("sellerId").getAsLong();
            Long auctionId = jsonMessage.get("auctionId").getAsLong();
            log.info("경매 시작 요청 - 경매 ID: {}", auctionId);

            auctionService.validateAndChangeAuctionStatus(Status.SCHEDULED, Status.IN_PROGRESS,
                sellerId, auctionId);

            log.info("경매방 생성 완료 - 경매 ID: {}, 판매자 ID: {}", auctionId, sellerId);
            return createResponse("startAuctionResult", true, "경매 시작 성공");

        } catch (RuntimeException e) {
            return createResponse("startAuctionResult", false, e.getMessage());
        }
    }

    public JsonObject stopAuction(JsonObject jsonMessage) {
        try {
            // AuctionController와 동일한 처리
            Long sellerId = jsonMessage.get("sellerId").getAsLong();
            Long auctionId = jsonMessage.get("auctionId").getAsLong();
            log.info("경매 종료 요청 - 경매 ID: {}", auctionId);

            auctionService.validateAndChangeAuctionStatus(Auction.Status.IN_PROGRESS,
                Auction.Status.ENDED, sellerId, auctionId);
            log.debug("경매 종료 완료 - 경매 ID: {}", auctionId);

            BidResponseDto result = bidService.finalizeBid(auctionId);
            StringBuilder message = new StringBuilder("경매 종료에 성공했습니다.");
            if (result == null) {
                message.append(" 입찰 내역이 존재하지 않습니다.");
            }

            log.info("경매방 삭제 완료 - 경매 ID: {}, 판매자 ID: {}", auctionId, sellerId);
            return createResponse("auctionEnded", true, message.toString());

        } catch (RuntimeException e) {
            return createResponse("deleteAuctionResult", false, e.toString());
        }
    }

    public JsonObject createResponse(String type, boolean success, String message) {
        JsonObject response = new JsonObject();
        response.addProperty("type", type);
        response.addProperty("success", success);
        response.addProperty("message", message);
        return response;
    }

}