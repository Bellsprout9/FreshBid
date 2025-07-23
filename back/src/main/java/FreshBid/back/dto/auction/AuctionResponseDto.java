package FreshBid.back.dto.auction;

import FreshBid.back.entity.Auction;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
public class AuctionResponseDto {
    
    private Long id;
    private long startPrice;
    private int amount;
    private String status;
    private LocalDateTime createdAt;
    
    // TODO: Product 개발 완료 후 주석 해제
    // private ProductResponseDto product;
    
    // TODO: Product 개발 완료 후 제거 (임시로 productId만 반환)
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
