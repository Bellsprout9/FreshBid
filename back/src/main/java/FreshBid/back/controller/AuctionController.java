package FreshBid.back.controller;


import FreshBid.back.dto.auction.AuctionResponseDto;
import FreshBid.back.dto.auction.AuctionSearchRequestDto;
import FreshBid.back.dto.auction.AuctionUpdateRequestDto;
import FreshBid.back.dto.common.CommonResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;

@Tag(name = "경매 관리 API", description = "경매 조회, 수정, 삭제 관련 API")
public interface AuctionController {

    @Operation(summary = "경매 검색 및 페이징 조회", description = "다양한 조건으로 경매를 검색하고 페이징된 결과를 반환합니다.")
    ResponseEntity<CommonResponse<Page<AuctionResponseDto>>> getAllAuctions(
        AuctionSearchRequestDto searchRequest);

    @Operation(summary = "경매 정보 조회", description = "개별 경매 정보를 조회합니다.")
    ResponseEntity<CommonResponse<AuctionResponseDto>> getAuction(
        @PathVariable("auctionId") Long auctionId);

    @Operation(summary = "경매 정보 수정", description = "이미 생성된 경매 정보를 수정합니다.")
    ResponseEntity<CommonResponse<Void>> updateAuction(@PathVariable("auctionId") Long auctionId,
        @RequestBody AuctionUpdateRequestDto auctionUpdateRequestDto);

    @Operation(summary = "경매 삭제", description = "경매를 삭제합니다.")
    ResponseEntity<CommonResponse<Void>> deleteAuction(@PathVariable("auctionId") Long auctionId);
}
