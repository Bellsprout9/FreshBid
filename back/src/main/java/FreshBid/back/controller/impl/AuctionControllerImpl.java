package FreshBid.back.controller.impl;

import FreshBid.back.controller.AuctionController;
import FreshBid.back.dto.auction.AuctionResponseDto;
import FreshBid.back.dto.auction.AuctionSearchRequestDto;
import FreshBid.back.dto.common.CommonResponse;
import FreshBid.back.service.AuctionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/auction")
public class AuctionControllerImpl implements AuctionController {

    private final AuctionService auctionService;

    @Override
    @GetMapping("")
    public ResponseEntity<CommonResponse<Page<AuctionResponseDto>>> searchAuction(@Valid AuctionSearchRequestDto searchRequest) {
        log.info("경매 검색 요청 - 요청 정보 : {}", searchRequest.toString());

        // 검색 수행
        Page<AuctionResponseDto> searchResult = auctionService.searchAuctions(searchRequest);
        log.info("경매 검색 완료 - 총 {}개 중 {}개 조회", searchResult.getTotalElements(), searchResult.getNumberOfElements());

        CommonResponse<Page<AuctionResponseDto>> response = CommonResponse.<Page<AuctionResponseDto>>builder()
                .success(true)
                .message("경매 목록 조회에 성공했습니다.")
                .data(searchResult)
                .build();
        return ResponseEntity.ok(response);
    }

    @Override
    @GetMapping("/{auctionId}")
    public ResponseEntity<CommonResponse<AuctionResponseDto>> getAuction(@PathVariable("auctionId") Long auctionId) {
        log.info("경매 조회 요청 - 경매 ID: {}", auctionId);

        AuctionResponseDto auctionResponseDto = auctionService.getAuction(auctionId);
        log.debug("경매 조회 완료 - 경매 ID: {}", auctionId);

        CommonResponse<AuctionResponseDto> response = CommonResponse.<AuctionResponseDto>builder()
                .success(true)
                .message("경매 조회에 성공했습니다.")
                .data(auctionResponseDto)
                .build();
        return ResponseEntity.ok(response);
    }

    @Override
    @PutMapping("/{auctionId}")
    public ResponseEntity<CommonResponse<Void>> updateAuction(@PathVariable("auctionId") Long auctionId) {
        return null;
    }

    @Override
    @DeleteMapping("/{auctionId}")
    public ResponseEntity<CommonResponse<Void>> deleteAuction(@PathVariable("auctionId") Long auctionId) {
        return null;
    }
}
