package FreshBid.back.controller.impl;

import FreshBid.back.controller.AuctionController;
import FreshBid.back.dto.auction.AuctionResponseDto;
import FreshBid.back.dto.auction.AuctionSearchRequestDto;
import FreshBid.back.dto.auction.AuctionUpdateRequestDto;
import FreshBid.back.dto.common.CommonResponse;
import FreshBid.back.dto.user.FreshBidUserDetails;
import FreshBid.back.entity.User;
import FreshBid.back.exception.UnauthorizedException;
import FreshBid.back.service.AuctionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/auction")
public class AuctionControllerImpl implements AuctionController {

    private final AuctionService auctionService;

    @Override
    @GetMapping("")
    public ResponseEntity<CommonResponse<Page<AuctionResponseDto>>> getAllAuctions(
        @Valid AuctionSearchRequestDto searchRequest) {
        log.info("경매 검색 요청 - 요청 정보 : {}", searchRequest.toString());

        // 검색 수행
        Page<AuctionResponseDto> searchResult = auctionService.searchAuctions(searchRequest);
        log.info("경매 검색 완료 - 총 {}개 중 {}개 조회", searchResult.getTotalElements(),
            searchResult.getNumberOfElements());

        CommonResponse<Page<AuctionResponseDto>> response = CommonResponse.<Page<AuctionResponseDto>>builder()
            .success(true).message("경매 목록 조회에 성공했습니다.").data(searchResult).build();
        return ResponseEntity.ok(response);
    }

    @Override
    @GetMapping("/{auctionId}")
    public ResponseEntity<CommonResponse<AuctionResponseDto>> getAuction(
        @PathVariable("auctionId") Long auctionId) {
        log.info("경매 조회 요청 - 경매 ID: {}", auctionId);

        AuctionResponseDto auctionResponseDto = auctionService.getAuction(auctionId);
        log.debug("경매 조회 완료 - 경매 ID: {}", auctionId);

        CommonResponse<AuctionResponseDto> response = CommonResponse.<AuctionResponseDto>builder()
            .success(true).message("경매 조회에 성공했습니다.").data(auctionResponseDto).build();
        return ResponseEntity.ok(response);
    }

    @Override
    @PutMapping("/{auctionId}")
    public ResponseEntity<CommonResponse<Void>> updateAuction(
        @AuthenticationPrincipal FreshBidUserDetails userDetails,
        @PathVariable("auctionId") Long auctionId,
        @RequestBody AuctionUpdateRequestDto auctionUpdateRequestDto) {
        log.info("경매 수정 요청 - 경매 ID: {}", auctionId);

        Long currentUserId = userDetails.getUser().getId();

        auctionService.updateAuction(currentUserId, auctionId, auctionUpdateRequestDto);
        log.debug("경매 수정 완료 - 경매 ID: {}", auctionId);

        CommonResponse<Void> response = CommonResponse.<Void>builder().success(true)
            .message("경매 수정에 성공했습니다.").data(null).build();
        return ResponseEntity.ok(response);
    }

    @Override
    @DeleteMapping("/{auctionId}")
    public ResponseEntity<CommonResponse<Void>> deleteAuction(
        @AuthenticationPrincipal FreshBidUserDetails userDetails,
        @PathVariable("auctionId") Long auctionId) {
        log.info("경매 삭제 요청 - 경매 ID: {}", auctionId);

        Long currentUserId = userDetails.getUser().getId();

        auctionService.deleteAuction(currentUserId, auctionId);

        log.debug("경매 삭제 완료 - 경매 ID: {}", auctionId);

        CommonResponse<Void> response = CommonResponse.<Void>builder().success(true)
            .message("경매 삭제에 성공했습니다.").data(null).build();
        return ResponseEntity.ok(response);
    }
}
