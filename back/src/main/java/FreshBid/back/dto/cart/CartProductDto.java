package FreshBid.back.dto.cart;

import FreshBid.back.entity.Auction;
import FreshBid.back.entity.AuctionHistory;
import FreshBid.back.entity.Product;
import FreshBid.back.entity.User;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Builder // DTO 생성을 위해 Builder 패턴을 사용합니다.
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "찜한 상품 정보 DTO")

public class CartProductDto {

    @Schema(description = "상품명", example = "사과")
    private String name;

    @Schema(description = "상품 이미지 URL", example = "https://example.com/images/apple.jpg")
    private String img;

    @Schema(description = "규격(kg)", example = "4")
    private BigDecimal spec;

    @Schema(description = "농장명(판매자 닉네임)", example = "싸피 과수원")
    private String farmName;

    @Schema(description = "원산지", example = "국내산")
    private String origin;

    @Schema(description = "입찰가(낙찰가)", example = "30000")
    private Long price;

    @Schema(description = "경매상태", example = "낙찰")
    private AuctionHistory.AuctionAction status; // 최종 응답은 String이므로 Enum의 설명으로 변환

    @Schema(description = "입찰일시", example = "2025-07-18T15:14:00")
    private LocalDateTime regDate;

    /**
     * AuctionHistory 엔티티와 그와 연관된 엔티티들로부터 DTO를 생성하는 정적 팩토리 메소드.
     * 리플렉션 대신 안전한 Getter를 사용합니다.
     */
    public static CartProductDto fromEntity(AuctionHistory history) {
        Auction auction = history.getAuction();
        Product product = auction.getProduct();
        User seller = product.getUser();

        return CartProductDto.builder()
                .name(product.getName())
                .img(product.getReprImgSrc())
                .spec(product.getWeight())
                .farmName(seller.getNickname())
                .origin(product.getOrigin())
                .price(history.getPrice())
                .status(history.getAction())
                .regDate(history.getActionTime())
                .build();
    }
}
