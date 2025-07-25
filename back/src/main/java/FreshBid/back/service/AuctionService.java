package FreshBid.back.service;

import FreshBid.back.dto.auction.AuctionResponseDto;
import FreshBid.back.dto.auction.AuctionSearchRequestDto;
import FreshBid.back.dto.auction.AuctionUpdateRequestDto;
import org.springframework.data.domain.Page;

public interface AuctionService {

    /**
     * 경매 페이징 조회
     *
     * @param auctionSearchRequestDto
     * @return
     */
    Page<AuctionResponseDto> searchAuctions(AuctionSearchRequestDto searchRequest);

    /**
     * 경매 조회
     *
     * @param auctionId 조회할 경매 ID
     * @return
     */
    AuctionResponseDto getAuction(Long auctionId);

    /**
     * 경매 정보 수정
     * @param sellerId 로그인한 사용자 ID (상품 판매자 ID와 일치해야 함)
     * @param auctionId
     * @param auctionUpdateRequestDto
     */
    void updateAuction(Long sellerId, Long auctionId, AuctionUpdateRequestDto auctionUpdateRequestDto);
}
