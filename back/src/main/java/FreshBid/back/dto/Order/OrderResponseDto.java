package FreshBid.back.dto.Order;

import FreshBid.back.entity.Order;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class OrderResponseDto {

    @Schema(description = "주문 ID", example = "1")
    private Long id;

    @Schema(description = "경매 히스토리 ID", example = "5")
    private Long auctionHistoryId;

    @Schema(description = "판매자 ID", example = "101") // ✅ sellerId 추가
    private Long sellerId;

    @Schema(description = "주문 상태", example = "결제완료")
    private String status;

    @Schema(description = "주문 생성 시간", example = "2025-08-04T12:34:56")
    private LocalDateTime createdTime;

    public static OrderResponseDto from(Order order) {
        return OrderResponseDto.builder()
                .id(order.getId())
                .auctionHistoryId(order.getAuctionHistory().getId())
                .sellerId(order.getSeller().getId()) // ✅ 이 줄 추가
                .status(order.getStatus().name())
                .createdTime(order.getCreatedTime())
                .build();
    }
}
