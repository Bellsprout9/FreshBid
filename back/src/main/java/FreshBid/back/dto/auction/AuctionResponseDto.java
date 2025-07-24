package FreshBid.back.dto.auction;

import FreshBid.back.entity.Auction;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Schema(description = "경매 조회 응답 DTO")
@Getter
@Setter
@NoArgsConstructor
public class AuctionResponseDto {
    
    @Schema(description = "경매 고유 ID", example = "1")
    private Long id;
    
    @Schema(description = "경매 시작 가격 (원)", example = "10000")
    private long startPrice;
    
    @Schema(description = "경매 수량 (개)", example = "5")
    private int amount;
    
    @Schema(description = "경매 상태", example = "WAITING", allowableValues = {"WAITING", "IN_PROGRESS", "COMPLETED", "CANCELLED"})
    private String status;
    
    @Schema(description = "경매 등록 일시", example = "2024-12-01T09:30:00")
    private LocalDateTime createdAt;
    
    // TODO: Product 개발 완료 후 주석 해제
    // @Schema(description = "경매 상품 정보")
    // private ProductResponseDto product;
    
    // TODO: Product 개발 완료 후 제거 (임시로 productId만 반환)
    @Schema(description = "상품 ID (임시)", example = "1")
    private long productId;
    
    public static AuctionResponseDto from(Auction auction) {
        AuctionResponseDto dto = new AuctionResponseDto();
        
        dto.id = auction.getId();
        dto.startPrice = auction.getStartPrice();
        dto.amount = auction.getAmount();
        dto.status = auction.getStatus().name();
        dto.createdAt = auction.getCreatedAt();
        
        // TODO: Product 개발 완료 후 주석 해제
        // dto.product = ProductResponseDto.from(auction.getProduct());
        
        // TODO: Product 개발 완료 후 제거
        dto.productId = auction.getProductId();
        
        return dto;
    }
}
