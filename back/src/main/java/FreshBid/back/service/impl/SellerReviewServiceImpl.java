package FreshBid.back.service.impl;

import FreshBid.back.dto.SellerReview.*;
import FreshBid.back.entity.Order;
import FreshBid.back.entity.SellerReview;
import FreshBid.back.entity.User;
import FreshBid.back.exception.ForbiddenException;
import FreshBid.back.exception.NotFoundException;
import FreshBid.back.repository.OrderRepository;
import FreshBid.back.repository.SellerReviewRepository;
import FreshBid.back.repository.SellerReviewRepositorySupport;
import FreshBid.back.service.SellerReviewService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class SellerReviewServiceImpl implements SellerReviewService {

    private final SellerReviewRepository reviewRepository;
    private final SellerReviewRepositorySupport reviewRepositorySupport;
    private final OrderRepository orderRepository;

    @Override
    @Transactional
    public void createReview(SellerReviewCreateRequestDto dto, User user) {
        log.info("[판매자 후기 등록 요청] 유저ID: {}, DTO: {}", user.getId(), dto);

        Order order = orderRepository.findById(dto.getOrderId())
                .orElseThrow(() -> new NotFoundException("존재하지 않는 주문입니다: " + dto.getOrderId()));

        SellerReview review = SellerReview.from(dto, user, order);
        reviewRepository.save(review);

        log.info("[판매자 후기 등록 완료] 후기ID: {}", review.getId());
    }

    @Override
    @Transactional
    public void updateReview(Long reviewId, SellerReviewUpdateRequestDto dto, Long userId) {
        log.info("[판매자 후기 수정 요청] 후기ID: {}, 요청자ID: {}", reviewId, userId);

        SellerReview review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new NotFoundException("존재하지 않는 후기입니다: " + reviewId));

        if (!review.getUser().getId().equals(userId)) {
            log.warn("후기 수정 권한 없음 - 요청자ID: {}, 작성자ID: {}", userId, review.getUser().getId());
            throw new ForbiddenException("후기 수정 권한이 없습니다.");
        }

        review.update(dto);
        reviewRepository.save(review);
        log.info("[판매자 후기 수정 완료] 후기ID: {}", reviewId);
    }

    @Override
    @Transactional
    public void deleteReview(Long reviewId, Long userId) {
        log.info("[판매자 후기 삭제 요청] 후기ID: {}, 요청자ID: {}", reviewId, userId);

        SellerReview review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new NotFoundException("존재하지 않는 후기입니다: " + reviewId));

        if (!review.getUser().getId().equals(userId)) {
            log.warn("후기 삭제 권한 없음 - 요청자ID: {}, 작성자ID: {}", userId, review.getUser().getId());
            throw new ForbiddenException("후기 삭제 권한이 없습니다.");
        }

        review.setDeleted(true);
        reviewRepository.save(review);
        log.info("[판매자 후기 삭제 완료] 후기ID: {}", reviewId);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<SellerReviewResponseDto> getReviewsBySeller(SellerReviewSearchRequestDto req) {
        log.info("[판매자 후기 목록 조회] 조건: {}", req);

        Page<SellerReview> page = reviewRepositorySupport.search(req);
        return page.map(SellerReviewResponseDto::from);
    }

    @Override
    @Transactional(readOnly = true)
    public SellerReviewResponseDto getReviewById(Long reviewId) {
        log.info("[판매자 후기 단건 조회] 후기ID: {}", reviewId);

        SellerReview review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new NotFoundException("존재하지 않는 후기입니다: " + reviewId));

        return SellerReviewResponseDto.from(review);
    }

    @Override
    @Transactional(readOnly = true)
    public boolean existsByOrderId(Long orderId) {
        log.info("[주문 기반 후기 존재 여부 확인] 주문ID: {}", orderId);
        return reviewRepository.existsByOrderId(orderId);
    }
}
