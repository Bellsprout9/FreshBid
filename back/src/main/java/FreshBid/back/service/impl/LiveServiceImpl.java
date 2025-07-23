package FreshBid.back.service.impl;

import FreshBid.back.dto.live.LiveRequestDto;
import FreshBid.back.dto.live.LiveResponseDto;
import FreshBid.back.entity.Live;
import FreshBid.back.exception.LiveNotFoundException;
import FreshBid.back.repository.AuctionRepository;
import FreshBid.back.repository.LiveRepository;
import FreshBid.back.repository.LiveRepositorySupport;
import FreshBid.back.service.LiveService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class LiveServiceImpl implements LiveService {

    private final AuctionRepository auctionRepository;

    private final LiveRepository liveRepository;

    private final LiveRepositorySupport liveRepositorySupport;

    // TODO : Product 개발 완료 후 주석 해제
//    private final ProductRepository productRepository;

    @Override
    @Transactional
    public LiveResponseDto createLiveWithAuctions(LiveRequestDto liveRequestDto) {
        // 1. Live 생성
        Live live = Live.of(liveRequestDto);
        liveRepository.save(live);

        // 2. 각 Auction에 대한 검증
        liveRequestDto.getAuctions().forEach(auctionRequestDto -> {
            // 1. 시작 가격 검증
            if (auctionRequestDto.getStartPrice() <= 0) {
                throw new IllegalArgumentException("시작 가격은 0보다 커야 합니다");
            }

            // 2. 수량 검증
            if (auctionRequestDto.getAmount() <= 0) {
                throw new IllegalArgumentException("수량은 0보다 커야 합니다");
            }

            // TODO : Product 개발 완료 후 주석 해제
//            // 3. Product 검증 및 조회
//            productRepository.findById(auctionRequestDto.getProductId())
//                    .orElseThrow(() -> new ProductNotFoundException("존재하지 않는 상품입니다"));
//            if (!product.isDeleted()){
//                throw new IllegalArgumentException("판매 불가능한 상품입니다");
//            }
//            Auction auction = Auction.of(auctionRequestDto, product, live);     // 단일 책임을 위해 Service는 검증, Entity는 생성 담당
//            auctionRepository.save(auction);
        });

        return LiveResponseDto.from(live);
    }

    @Override
    @Transactional(readOnly = true)
    public LiveResponseDto getLive(Long liveId) {
        // TODO : Product 개발 완료 후 주석 해제
//        Live live = liveRepositorySupport.findByIdWithAuctionsAndProducts(liveId)
//        if (live == null) {
//            throw new LiveNotFoundException("존재하지 않는 Live입니다: " + liveId);
//        }
//        return LiveResponseDto.from(live);

        // TODO : Product 개발 완료 후 제거
        Live live = liveRepository.findById(liveId)
                .orElseThrow(() -> new LiveNotFoundException("존재하지 않는 Live입니다: " + liveId));
        return LiveResponseDto.from(live);
    }
}
