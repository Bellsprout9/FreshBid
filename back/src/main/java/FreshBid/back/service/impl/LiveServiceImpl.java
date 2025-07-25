package FreshBid.back.service.impl;

import FreshBid.back.dto.live.*;
import FreshBid.back.entity.Live;
import FreshBid.back.entity.User;
import FreshBid.back.exception.ForbiddenException;
import FreshBid.back.exception.LiveNotFoundException;
import FreshBid.back.repository.AuctionRepository;
import FreshBid.back.repository.LiveRepository;
import FreshBid.back.repository.LiveRepositorySupport;
import FreshBid.back.service.LiveService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class LiveServiceImpl implements LiveService {

    private final LiveRepository liveRepository;
    private final AuctionRepository auctionRepository;
    private final LiveRepositorySupport liveRepositorySupport;

    // TODO : Product 개발 완료 후 주석 해제
//    private final ProductRepository productRepository;

    @Override
    @Transactional
    public LiveResponseDto createLiveWithAuctions(LiveCreateRequestDto liveCreateRequestDto, User seller) {
        log.info("Live 및 경매 생성 시작 - 판매자 ID: {}, 경매 수: {}", seller.getId(), liveCreateRequestDto.getAuctions().size());
        // TODO : Product 개발 완료 후 주석 해제
//        // Product 임시 저장할 맵 생성
//        log.debug("Product 임시 저장용 맵 생성");
//        Map<Long, Product> productMap = new HashMap<>();

        // 1. Live에 대한 검증
        log.debug("Live 날짜 검증 시작 - 시작일: {}, 종료일: {}", liveCreateRequestDto.getStartDate(), liveCreateRequestDto.getEndDate());
        if (liveCreateRequestDto.getStartDate().isAfter(liveCreateRequestDto.getEndDate())) {
            log.warn("Live 날짜 검증 실패 - 종료 날짜가 시작 날짜보다 이전입니다");
            throw new IllegalArgumentException("종료 날짜는 시작 날짜 이후여야 합니다");
        }

        // 2. 각 Auction에 대한 검증
        log.debug("경매 데이터 검증 시작 - 총 {} 개 경매", liveCreateRequestDto.getAuctions().size());
        liveCreateRequestDto.getAuctions().forEach(auctionRequestDto -> {
            // 1. 시작 가격 검증
            if (auctionRequestDto.getStartPrice() <= 0) {
                log.warn("경매 시작 가격 검증 실패 - 상품 ID: {}, 시작 가격: {}", auctionRequestDto.getProductId(), auctionRequestDto.getStartPrice());
                throw new IllegalArgumentException("시작 가격은 0보다 커야 합니다");
            }

            // 2. 수량 검증
            if (auctionRequestDto.getAmount() <= 0) {
                log.warn("경매 수량 검증 실패 - 상품 ID: {}, 수량: {}", auctionRequestDto.getProductId(), auctionRequestDto.getAmount());
                throw new IllegalArgumentException("수량은 0보다 커야 합니다");
            }

            // 3. 상품 ID 검증
            if (auctionRequestDto.getProductId() <= 0) {
                log.warn("경매 상품 ID 검증 실패 - 상품 ID: {}", auctionRequestDto.getProductId());
                throw new IllegalArgumentException("유효하지 않은 상품 ID입니다");
            }

            // TODO : Product 개발 완료 후 주석 해제
//            // 4. 상품 검증 및 조회
//            log.debug("상품 조회 시작 - 상품 ID: {}", auctionRequestDto.getProductId());
//            Product product = productRepository.findById(auctionRequestDto.getProductId())
//                    .orElseThrow(() -> {
//                        log.warn("존재하지 않는 상품 - 상품 ID: {}", auctionRequestDto.getProductId());
//                        return new ProductNotFoundException("존재하지 않는 상품입니다");
//                    });
//            // 5. 삭제된 상품 검증
//            if (!product.isDeleted()){
//                log.warn("판매 불가능한 상품 - 상품 ID: {}, 삭제 상태: {}", product.getId(), product.isDeleted());
//                throw new IllegalArgumentException("판매 불가능한 상품입니다");
//            }
//            // 6. 상품 판매자 일치 검증
//            if (!seller.getId().equals(product.getSeller().getId())){
//                log.warn("상품 판매자 불일치 - 상품 ID: {}, 요청 판매자: {}, 실제 판매자: {}", 
//                         product.getId(), seller.getId(), product.getSeller().getId());
//                throw new ForbiddenException("상품 판매자가 일치하지 않습니다");
//            }
//            log.debug("상품 검증 완료 - 상품 ID: {}, 판매자 ID: {}", product.getId(), product.getSeller().getId());
//            productMap.put(auctionRequestDto.getProductId(), product);
        });

        // 3. Live 생성
        log.debug("Live 엔티티 생성 및 저장 시작");
        Live live = Live.of(liveCreateRequestDto);
        live.setSeller(seller);
        liveRepository.save(live);
        log.info("Live 생성 완료 - Live ID: {}", live.getId());

        // 4. Auction 생성
        log.debug("Auction 생성 시작 - 총 {} 개 경매", liveCreateRequestDto.getAuctions().size());
        liveCreateRequestDto.getAuctions().forEach(auctionRequestDto -> {
            // TODO : Product 개발 완료 후 주석 해제
//            Product product = productMap.get(auctionRequestDto.getProductId());
//            log.debug("Auction 엔티티 생성 - 상품 ID: {}, Live ID: {}", product.getId(), live.getId());
//            Auction auction = Auction.of(auctionRequestDto, product, live);
//            auctionRepository.save(auction);
//            log.debug("Auction 저장 완료 - Auction ID: {}", auction.getId());
//            live.addAuction(auction);
        });
        log.info("Live 및 경매 생성 완료 - Live ID: {}, 판매자 ID: {}", live.getId(), seller.getId());
        return LiveResponseDto.from(live);
    }

    @Override
    @Transactional(readOnly = true)
    public LiveResponseDto getLive(Long liveId) {
        log.info("Live 조회 시작 - Live ID: {}", liveId);
        // TODO : Product 개발 완료 후 주석 해제
//        log.debug("Live 및 연관 엔티티 조회 시작 - Live ID: {}", liveId);
//        Live live = liveRepositorySupport.findByIdWithAuctionsAndProducts(liveId)
//        if (live == null) {
//            log.warn("Live 조회 실패 - 존재하지 않는 Live ID: {}", liveId);
//            throw new LiveNotFoundException("존재하지 않는 Live입니다: " + liveId);
//        }
//        log.debug("Live 및 연관 엔티티 조회 완료 - Live ID: {}, Auction 수: {}", live.getId(), live.getAuctions().size());
//        return LiveResponseDto.from(live);

        // TODO : Product 개발 완료 후 제거
        Live live = liveRepository.findById(liveId)
                .orElseThrow(() -> {
                    log.warn("Live 조회 실패 - 존재하지 않는 Live ID: {}", liveId);
                    return new LiveNotFoundException("존재하지 않는 Live입니다: " + liveId);
                });
        log.debug("Live 조회 완료 - Live ID: {}, 제목: {}", live.getId(), live.getTitle());
        return LiveResponseDto.from(live);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<LiveSearchResponseDto> searchLives(LiveSearchRequestDto searchRequest) {
        log.info("Live 검색 시작 - 페이지: {}, 크기: {}, 정렬: {} {}",
                searchRequest.getPage(), searchRequest.getSize(),
                searchRequest.getSortBy(), searchRequest.getSortDirection());

        // Repository에서 검색 수행
        Page<Live> livePage = liveRepositorySupport.searchLives(searchRequest);

        // Live 엔티티를 LiveSearchResponseDto로 변환
        Page<LiveSearchResponseDto> result = livePage.map(live -> {
            LiveSearchResponseDto dto = new LiveSearchResponseDto();
            dto.setLiveId(live.getId());
            dto.setTitle(live.getTitle());
            dto.setStartDate(live.getStartDate());
            dto.setEndDate(live.getEndDate());

            // 판매자 정보 수집 - 현재는 Product 엔티티가 없어서 더미 데이터 또는 빈 리스트
            // TODO: Product 개발 완료 후 실제 판매자 정보로 수정
            List<SellerResponseDto> sellers = collectSellersFromLive(live);
            dto.setSellers(sellers);

            return dto;
        });

        log.info("Live 검색 완료 - 총 {}개 중 {}개 조회", livePage.getTotalElements(), livePage.getNumberOfElements());
        return result;
    }

    /**
     * Live에서 판매자 정보를 수집하는 메서드
     * TODO: Product 개발 완료 후 실제 로직으로 교체
     */
    private List<SellerResponseDto> collectSellersFromLive(Live live) {
        // 현재는 Product 엔티티가 없어서 빈 리스트 반환
        // TODO: Product 개발 완료 후 다음과 같이 구현
        /*
        Set<User> sellers = live.getAuctions().stream()
                .map(auction -> auction.getProduct().getSeller())
                .collect(Collectors.toSet());
        
        return sellers.stream()
                .map(SellerResponseDto::from)
                .collect(Collectors.toList());
        */

        return List.of(); // 임시로 빈 리스트 반환
    }

    @Override
    @Transactional
    public void updateLive(Long sellerId, Long liveId, LiveUpdateRequestDto liveUpdateRequestDto) {
        log.info("Live 수정 시작 - Live ID: {}, 요청 데이터: {}", liveId, liveUpdateRequestDto);

        // 1. liveId로 live 조회
        Live live = liveRepository.findById(liveId)
                .orElseThrow(() -> {
                    log.warn("존재하지 않는 Live - Live ID: {}", liveId);
                    return new LiveNotFoundException("존재하지 않는 Live입니다");
                });

        // 2. 판매자 일치 검증
        log.debug("Live 검증 시작 - Live ID: {}, 판매자 ID: {}", live.getId(), live.getSeller().getId());
        if (!sellerId.equals(live.getSeller().getId())) {
            log.warn("Live 판매자 ID 불일치 - Live ID: {}, 요청 판매자: {}, 실제 판매자: {}",
                    live.getId(), sellerId, live.getSeller().getId());
            throw new ForbiddenException("Live 판매자가 일치하지 않습니다");
        }

        // 3. 새로운 정보로 live 수정 및 null이면 무시
        Optional.ofNullable(liveUpdateRequestDto.getTitle()).ifPresent(live::setTitle);
        Optional.ofNullable(liveUpdateRequestDto.getStartDate()).ifPresent(live::setStartDate);
        Optional.ofNullable(liveUpdateRequestDto.getEndDate()).ifPresent(live::setEndDate);

        // 4. live 날짜 검증
        log.debug("Live 날짜 검증 시작 - 시작일: {}, 종료일: {}", live.getStartDate(), live.getEndDate());
        if (live.getStartDate().isAfter(live.getEndDate())) {
            log.warn("Live 날짜 검증 실패 - 종료 날짜가 시작 날짜보다 이전입니다");
            throw new IllegalArgumentException("종료 날짜는 시작 날짜 이후여야 합니다");
        }

        liveRepository.save(live);

        log.info("Live 수정 완료 - Live ID: {}", live.getId());
    }

    @Override
    @Transactional
    public void deleteLive(Long sellerId, Long liveId) {
        log.info("Live 삭제 시작 - Live ID: {}", liveId);

        // 1. liveId로 live 조회
        Live live = liveRepository.findById(liveId)
                .orElseThrow(() -> {
                    log.warn("존재하지 않는 Live - Live ID: {}", liveId);
                    return new LiveNotFoundException("존재하지 않는 Live입니다");
                });

        // 2. 판매자 일치 검증
        log.debug("Live 검증 시작 - Live ID: {}, 판매자 ID: {}", live.getId(), live.getSeller().getId());
        if (!sellerId.equals(live.getSeller().getId())) {
            log.warn("Live 판매자 ID 불일치 - Live ID: {}, 요청 판매자: {}, 실제 판매자: {}",
                    live.getId(), sellerId, live.getSeller().getId());
            throw new ForbiddenException("Live 판매자가 일치하지 않습니다");
        }

        liveRepository.delete(live);

        log.info("Live 삭제 완료 - Live ID: {}", live.getId());
    }
}
