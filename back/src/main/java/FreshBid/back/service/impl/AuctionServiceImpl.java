package FreshBid.back.service.impl;

import FreshBid.back.dto.auction.AuctionResponseDto;
import FreshBid.back.dto.auction.AuctionSearchRequestDto;
import FreshBid.back.entity.Auction;
import FreshBid.back.repository.AuctionRepository;
import FreshBid.back.repository.AuctionRepositorySupport;
import FreshBid.back.service.AuctionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuctionServiceImpl implements AuctionService {

    private AuctionRepository auctionRepository;
    private AuctionRepositorySupport auctionRepositorySupport;

    @Override
    @Transactional(readOnly = true)
    public Page<AuctionResponseDto> searchAuctions(AuctionSearchRequestDto searchRequest) {
        log.info("경매 검색 시작 - 페이지: {}, 크기: {}, 정렬: {} {}",
                searchRequest.getPage(), searchRequest.getSize(),
                searchRequest.getSortBy(), searchRequest.getSortDirection());

        // Repository에서 검색 수행
        Page<Auction> auctionPage = auctionRepositorySupport.searchAuctions(searchRequest);

        // Auction 엔티티를 AuctionSearchResponseDto로 변환
        Page<AuctionResponseDto> result = auctionPage.map(AuctionResponseDto::from);

        log.info("경매 검색 완료 - 총 {}개 중 {}개 조회", auctionPage.getTotalElements(), auctionPage.getNumberOfElements());
        return result;
    }
}
