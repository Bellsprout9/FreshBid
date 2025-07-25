package FreshBid.back.service;

import FreshBid.back.dto.auction.AuctionResponseDto;
import FreshBid.back.dto.auction.AuctionSearchRequestDto;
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
}
