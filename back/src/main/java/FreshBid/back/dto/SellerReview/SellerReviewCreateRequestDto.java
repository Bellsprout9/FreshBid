package FreshBid.back.dto.SellerReview;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Schema(description = "판매자 후기 등록 요청 DTO")
@Getter
@Setter
@NoArgsConstructor
public class SellerReviewCreateRequestDto {

    @Schema(description = "리뷰 대상 판매자 ID", example = "301")
    @NotNull(message = "판매자 ID는 필수입니다.")
    private Long sellerId;

    @Schema(description = "리뷰가 달릴 주문 ID", example = "101")
    @NotNull(message = "주문 ID는 필수입니다.")
    private Long orderId;

    @Schema(description = "리뷰 내용", example = "빠른 배송 감사합니다. 신선해요!")
    @NotBlank(message = "리뷰 내용은 비어있을 수 없습니다.")
    private String content;

    @Schema(description = "리뷰 평점 (1~5점)", example = "5")
    @Min(value = 1, message = "최소 평점은 1점입니다.")
    @Max(value = 5, message = "최대 평점은 5점입니다.")
    private Integer rate;

    @Schema(description = "리뷰 이미지 파일명 또는 URL", example = "review_abc123.jpg")
    private String reviewImage;
}
