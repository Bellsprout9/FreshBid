package FreshBid.back.service.impl;

import FreshBid.back.dto.auction.AuctionResponseDto;
import FreshBid.back.dto.auction.AuctionSearchRequestDto;
import FreshBid.back.dto.auction.AuctionUpdateRequestDto;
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

import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuctionServiceImpl implements AuctionService {

    private final AuctionRepository auctionRepository;
    private final AuctionRepositorySupport auctionRepositorySupport;
//    private final ProductRepositorySupport productRepositorySupport;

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
    @Transactional(readOnly = true)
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

    @Override
    @Transactional
    public void updateAuction(Long sellerId, Long auctionId, AuctionUpdateRequestDto request) {
        // TODO : Product 개발 완료 후 주석 해제
        // 1. auctionId로 경매 및 상품 조회
//        log.debug("경매 및 연관 엔티티 조회 시작 - 경매 ID: {}", auctionId);
//        Auction auction = auctionRepositorySupport.findByIdWithProducts(auctionId);
//        if (auction == null) {
//            log.warn("경매 조회 실패 - 존재하지 않는 경매 ID: {}", auctionId);
//            throw new NotFoundException("존재하지 않는 경매입니다: " + auctionId);
//        }
//        log.debug("경매 및 연관 엔티티 조회 완료 - 경매 ID: {}, 상품 ID: {}", auction.getId(), auction.getProduct().getId());

        // TODO : Product 개발 완료 후 제거
        // 1. auctionId로 경매 조회
        log.info("경매 수정 시작 - 경매 ID: {}, 요청 데이터: {}", auctionId, request);
        Auction auction = auctionRepository.findById(auctionId)
                .orElseThrow(() -> {
                    log.warn("존재하지 않는 경매 - 경매 ID: {}", auctionId);
                    return new NotFoundException("존재하지 않는 경매입니다");
                });

        // 2. 판매자 일치 검증
        // TODO : Product 개발 완료 이후 주석 해제
//        log.debug("경매 검증 시작 - 경매 ID: {}, 판매자 ID: {}", auction.getId(), auction.getProduct().getSeller().getId());
//        if (!sellerId.equals(auction.getProduct().getSeller().getId())) {
//            log.warn("경매 판매자 ID 불일치 - 경매 ID: {}, 요청 판매자: {}, 실제 판매자: {}",
//                    auction.getId(), sellerId, auction.getProduct().getSeller().getId());
//            throw new ForbiddenException("경매 상품 판매자가 일치하지 않습니다");
//        }

        // 3. 경매 수정 데이터 검증
        validateAuctionRequest(request, sellerId);

        // 4. 새로운 정보로 경매 수정
        auction.setStartPrice(request.getStartPrice());
        auction.setAmount(request.getAmount());

        // 상태 업데이트 (null이면 무시)
        Optional.ofNullable(request.getStatus()).ifPresent(auction::setStatus);

        auctionRepository.save(auction);

        log.info("경매 수정 완료 - 경매 ID: {}", auction.getId());
    }

    @Override
    @Transactional
    public void deleteAuction(Long sellerId, Long auctionId) {
        // TODO : Product 개발 완료 후 주석 해제
        // 1. auctionId로 경매 및 상품 조회
//        log.debug("경매 및 연관 엔티티 조회 시작 - 경매 ID: {}", auctionId);
//        Auction auction = auctionRepositorySupport.findByIdWithProducts(auctionId);
//        if (auction == null) {
//            log.warn("경매 조회 실패 - 존재하지 않는 경매 ID: {}", auctionId);
//            throw new NotFoundException("존재하지 않는 경매입니다: " + auctionId);
//        }
//        log.debug("경매 및 연관 엔티티 조회 완료 - 경매 ID: {}, 상품 ID: {}", auction.getId(), auction.getProduct().getId());

        // TODO : Product 개발 완료 후 제거
        // 1. auctionId로 경매 조회
        log.info("경매 삭제 시작 - 경매 ID: {}", auctionId);
        Auction auction = auctionRepository.findById(auctionId)
                .orElseThrow(() -> {
                    log.warn("존재하지 않는 경매 - 경매 ID: {}", auctionId);
                    return new NotFoundException("존재하지 않는 경매입니다");
                });

        // 2. 판매자 일치 검증
        // TODO : Product 개발 완료 이후 주석 해제
//        log.debug("경매 검증 시작 - 경매 ID: {}, 판매자 ID: {}", auction.getId(), auction.getProduct().getSeller().getId());
//        if (!sellerId.equals(auction.getProduct().getSeller().getId())) {
//            log.warn("경매 판매자 ID 불일치 - 경매 ID: {}, 요청 판매자: {}, 실제 판매자: {}",
//                    auction.getId(), sellerId, auction.getProduct().getSeller().getId());
//            throw new ForbiddenException("경매 상품 판매자가 일치하지 않습니다");
//        }

        // 3. 삭제
        auctionRepository.delete(auction);

        log.info("경매 삭제 완료 - 경매 ID: {}", auction.getId());
    }

    // TODO : Product 개발 완료 이후 주석 해제
//    @Override
//    public Product validateAuctionRequest(AuctionRequestDto auctionRequestDto, Long sellerId) {
//        log.debug("경매 생성 검증 시작 - 상품 ID: {}, 판매자 ID: {}", auctionRequestDto.getProduct().getId(), sellerId);

//        // 1. 시작 가격 검증
//        if (auctionRequestDto.getStartPrice() <= 0) {
//            log.warn("경매 시작 가격 검증 실패 - 시작 가격: {}", auctionRequestDto.getStartPrice());
//            throw new IllegalArgumentException("시작 가격은 0보다 커야 합니다");
//        }
//
//        // 2. 수량 검증
//        if (auctionRequestDto.getAmount() <= 0) {
//            log.warn("경매 수량 검증 실패 - 수량: {}", auctionRequestDto.getAmount());
//            throw new IllegalArgumentException("수량은 0보다 커야 합니다");
//        }
//        // 3. 상품 ID 검증
//        if (auctionRequestDto.getProduct().getId() <= 0) {
//            log.warn("경매 상품 ID 검증 실패 - 상품 ID: {}", auctionRequestDto.getProduct().getId());
//            throw new IllegalArgumentException("유효하지 않은 상품 ID입니다");
//        }
//
//        // 4. 상품 검증 및 조회
//        log.debug("상품 조회 시작 - 상품 ID: {}", auctionRequestDto.getProduct().getId());
//        Product product = productRepository.findById(auctionRequestDto.getProduct().getId())
//                .orElseThrow(() -> {
//                    log.warn("존재하지 않는 상품 - 상품 ID: {}", auctionRequestDto.getProduct().getId());
//                    return new ProductNotFoundException("존재하지 않는 상품입니다");
//                });
//        // 5. 삭제된 상품 검증
//        if (!product.isDeleted()){
//            log.warn("판매 불가능한 상품 - 상품 ID: {}, 삭제 상태: {}", product.getId(), product.isDeleted());
//            throw new IllegalArgumentException("판매 불가능한 상품입니다");
//        }
//        // 6. 상품 판매자 일치 검증
//        if (!sellerId.equals(product.getSeller().getId())){
//            log.warn("상품 판매자 불일치 - 상품 ID: {}, 요청 판매자: {}, 실제 판매자: {}", 
//                     product.getId(), sellerId, product.getSeller().getId());
//            throw new ForbiddenException("상품 판매자가 일치하지 않습니다");
//        }
//        log.debug("경매 생성 검증 완료 - 상품 ID: {}, 판매자 ID: {}", auctionRequestDto.getProduct().getId(), sellerId);
//        return product;
//    }

    @Override
    public void validateAuctionRequest(AuctionUpdateRequestDto auctionUpdateRequestDto, Long sellerId) {
        log.debug("경매 수정 검증 시작 - 판매자 ID: {}", sellerId);

        // 1. 시작 가격 검증
        if (auctionUpdateRequestDto.getStartPrice() <= 0) {
            log.warn("경매 시작 가격 검증 실패 - 시작 가격: {}", auctionUpdateRequestDto.getStartPrice());
            throw new IllegalArgumentException("시작 가격은 0보다 커야 합니다");
        }

        // 2. 수량 검증
        if (auctionUpdateRequestDto.getAmount() <= 0) {
            log.warn("경매 수량 검증 실패 - 수량: {}", auctionUpdateRequestDto.getAmount());
            throw new IllegalArgumentException("수량은 0보다 커야 합니다");
        }

        log.debug("경매 수정 검증 완료 - 판매자 ID: {}", sellerId);
    }

    // TODO : Product 개발 완료 후 주석 해제
//    @Override
//    public void createAuction(AuctionRequestDto auctionRequestDto, Product product, Live live) {
//        log.debug("경매 생성 시작 - 상품 ID: {}, Live ID: {}", product.getId(), live.getId());
//        Auction auction = Auction.of(auctionRequestDto, product, live);
//        auctionRepository.save(auction);
//        log.debug("Auction 저장 완료 - Auction ID: {}", auction.getId());
//        live.addAuction(auction);
//        log.debug("경매 생성 완료 - 상품 ID: {}, Live ID: {}", product.getId(), live.getId());
//    }
}
