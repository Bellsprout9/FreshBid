package FreshBid.back.controller.impl;

import FreshBid.back.controller.SellerInfoController;
import FreshBid.back.dto.SellerReview.SellerReviewResponseDto;
import FreshBid.back.dto.SellerReview.SellerReviewSearchRequestDto;
import FreshBid.back.dto.common.CommonResponse;
import FreshBid.back.dto.live.LiveBasicResponseDto;
import FreshBid.back.dto.live.LiveStatus;
import FreshBid.back.dto.live.SellerLiveFilterRequestDto;
import FreshBid.back.dto.user.SellerBasicInfoDto;
import FreshBid.back.service.SellerInfoService;
import FreshBid.back.service.SellerReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class SellerInfoControllerImpl implements SellerInfoController {

    private final SellerInfoService sellerInfoService;
    private final SellerReviewService sellerReviewService;
    @Override
    public ResponseEntity<?> getBasicInfo(Long sellerId) {
        SellerBasicInfoDto basicInfo = sellerInfoService.getBasicInfo(sellerId);
        CommonResponse<SellerBasicInfoDto> response
                = CommonResponse.<SellerBasicInfoDto>builder()
                .success(true).message("판매자 기본 정보 조회 완료.")
                .data(basicInfo).build();

        return ResponseEntity.ok(response);
    }

    //TODO: 판매자 등록 상품들 조회 (Product CRUD 완료 후)
    @Override
    public ResponseEntity<?> getProducts(Long sellerId) {

    }

    @Override
    public ResponseEntity<?> getLives(Long sellerId, Integer pageNo, LiveStatus status) {
        SellerLiveFilterRequestDto dto = new SellerLiveFilterRequestDto(sellerId, pageNo, 8, status);

        Page<LiveBasicResponseDto> livePages = sellerInfoService.getLives(dto);
        CommonResponse<Page<LiveBasicResponseDto>> response
                = CommonResponse.<Page<LiveBasicResponseDto>>builder()
                .success(true).message("판매자 기본 정보 조회 완료.")
                .data(livePages).build();

        return ResponseEntity.ok(response);
    }

    @Override
    public ResponseEntity<CommonResponse<Page<SellerReviewResponseDto>>> getReviewsBySeller(
            Long sellerId,
            SellerReviewSearchRequestDto searchDto
    ) {
        searchDto.setSellerId(sellerId);
        Page<SellerReviewResponseDto> reviews = sellerReviewService.getReviewsBySeller(searchDto);

        CommonResponse<Page<SellerReviewResponseDto>> response = CommonResponse.<Page<SellerReviewResponseDto>>builder()
                .success(true)
                .message("판매자 후기 목록 조회에 성공했습니다.")
                .data(reviews)
                .build();

        return ResponseEntity.ok(response);
    }
}
