package FreshBid.back.service;

import FreshBid.back.dto.auction.AuctionResponseDto;
import FreshBid.back.dto.auction.AuctionSearchRequestDto;
import org.springframework.data.domain.Page;

public interface AuctionService {

    /**
     * 경매 페이징 조회
     * @param auctionSearchRequestDto
     * @return
     */
    Page<AuctionResponseDto> searchAuctions(AuctionSearchRequestDto searchRequest);
}
