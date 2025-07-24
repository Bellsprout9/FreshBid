package FreshBid.back.service.impl;

import FreshBid.back.dto.live.LiveRequestDto;
import FreshBid.back.dto.live.LiveResponseDto;
import FreshBid.back.entity.Live;
import FreshBid.back.entity.Auction;
import FreshBid.back.exception.LiveNotFoundException;
import FreshBid.back.repository.AuctionRepository;
import FreshBid.back.repository.LiveRepository;
import FreshBid.back.repository.LiveRepositorySupport;
import FreshBid.back.service.LiveService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.Map;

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
    public LiveResponseDto createLiveWithAuctions(LiveRequestDto liveRequestDto, Long sellerId) {
        // TODO : Product 개발 완료 후 주석 해제
//        // Product 임시 저장할 맵 생성
//        Map<Long, Product> productMap = new HashMap<>();

        // 1. Live에 대한 검증
        if (liveRequestDto.getStartDate().isAfter(liveRequestDto.getEndDate())) {
            throw new IllegalArgumentException("종료 날짜는 시작 날짜 이후여야 합니다");
        }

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

            // 3. 상품 ID 검증
            if (auctionRequestDto.getProductId() <= 0) {
                throw new IllegalArgumentException("유효하지 않은 상품 ID입니다");
            }

            // TODO : Product 개발 완료 후 주석 해제
//            // 4. 상품 검증 및 조회
//            Product product = productRepository.findById(auctionRequestDto.getProductId())
//                    .orElseThrow(() -> new ProductNotFoundException("존재하지 않는 상품입니다"));
//            // 5. 삭제된 상품 검증
//            if (!product.isDeleted()){
//                throw new IllegalArgumentException("판매 불가능한 상품입니다");
//            }
//            // 6. 상품 판매자 일치 검증
//            if (!sellerId.equals(product.getSeller().getId())){
//                throw new IllegalArgumentException("상품 판매자가 일치하지 않습니다");
//            }
//            productMap.put(auctionRequestDto.getProductId(), product);
        });

        // 3. Live 생성
        Live live = Live.of(liveRequestDto);
        liveRepository.save(live);

        // 4. Auction 생성
        liveRequestDto.getAuctions().forEach(auctionRequestDto -> {
            // TODO : Product 개발 완료 후 주석 해제
//            Product product = productMap.get(auctionRequestDto.getProductId());
//            Auction auction = Auction.of(auctionRequestDto, product, live);
//            auctionRepository.save(auction);
//            live.addAuction(auction);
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
