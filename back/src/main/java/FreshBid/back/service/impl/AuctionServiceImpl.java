package FreshBid.back.service.impl;

import FreshBid.back.dto.auction.AuctionResponseDto;
import FreshBid.back.dto.auction.AuctionSearchRequestDto;
import FreshBid.back.entity.Auction;
import FreshBid.back.exception.NotFoundException;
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

    private final AuctionRepository auctionRepository;
    private final AuctionRepositorySupport auctionRepositorySupport;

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

    @Override
    public AuctionResponseDto getAuction(Long auctionId) {
        // TODO : Product 개발 완료 후 주석 해제
//        log.debug("경매 및 연관 엔티티 조회 시작 - 경매 ID: {}", auctionId);
//        Auction auction = auctionRepositorySupport.findByIdWithProducts(auctionId);
//        if (auction == null) {
//            log.warn("경매 조회 실패 - 존재하지 않는 경매 ID: {}", auctionId);
//            throw new NotFoundException("존재하지 않는 경매입니다: " + auctionId);
//        }
//        log.debug("경매 및 연관 엔티티 조회 완료 - 경매 ID: {}, 상품 ID: {}", auction.getId(), auction.getProduct().getId());
//        return AuctionResponseDto.from(auction);

        // TODO : Product 개발 완료 후 제거
        log.info("경매 조회 시작 - 경매 ID: {}", auctionId);
        Auction auction = auctionRepository.findById(auctionId)
                .orElseThrow(() -> {
                    log.warn("존재하지 않는 경매 - 경매 ID: {}", auctionId);
                    return new NotFoundException("존재하지 않는 경매입니다: " + auctionId);
                });
        log.info("경매 조회 완료 - 경매 ID: {}", auctionId);
        return AuctionResponseDto.from(auction);
    }
}
