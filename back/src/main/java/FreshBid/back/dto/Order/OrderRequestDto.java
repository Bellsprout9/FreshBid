package FreshBid.back.dto.Order;

import FreshBid.back.entity.Order.OrderStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class OrderRequestDto {

    @Schema(description = "경매 낙찰 히스토리 ID", example = "5")
    private Long auctionHistoryId;

    @Schema(description = "주문 상태", example = "결제완료")
    private OrderStatus status;
}
