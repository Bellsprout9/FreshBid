package FreshBid.back.controller.impl;

import FreshBid.back.controller.SellerInfoController;
import FreshBid.back.dto.common.CommonResponse;
import FreshBid.back.dto.live.LiveBasicResponseDto;
import FreshBid.back.dto.live.LiveStatus;
import FreshBid.back.dto.live.SellerLiveFilterRequestDto;
import FreshBid.back.dto.user.SellerBasicInfoDto;
import FreshBid.back.service.SellerInfoService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class SellerInfoControllerImpl implements SellerInfoController {

    private final SellerInfoService sellerInfoService;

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
        return null;
    }

    @Override
    public ResponseEntity<?> getLives(Long sellerId, Integer pageNo, Integer pageSize, LiveStatus status) {
        SellerLiveFilterRequestDto dto = new SellerLiveFilterRequestDto(sellerId, pageNo, pageSize, status);

        Page<LiveBasicResponseDto> livePages = sellerInfoService.getLives(dto);
        CommonResponse<Page<LiveBasicResponseDto>> response
                = CommonResponse.<Page<LiveBasicResponseDto>>builder()
                .success(true).message("판매자 기본 정보 조회 완료.")
                .data(livePages).build();

        return ResponseEntity.ok(response);
    }

    //TODO: 판매자 리뷰 조회
    @Override
    public ResponseEntity<?> getReviews(Long sellerId) {
        return null;
    }
}
