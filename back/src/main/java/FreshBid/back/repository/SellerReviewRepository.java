package FreshBid.back.repository;

import FreshBid.back.entity.SellerReview;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface SellerReviewRepository extends JpaRepository<SellerReview, Long> {
    // ⚠️ 주의: 삭제된 리뷰도 포함하여 확인합니다. is_deleted 처리가 필요합니다.
    boolean existsByOrderId(Long orderId);
    
    // ✅ 권장: 삭제되지 않은 리뷰만 확인합니다.
    boolean existsByOrderIdAndIsDeletedFalse(Long orderId);
    
    // 삭제되지 않은 리뷰만 조회
    Optional<SellerReview> findByIdAndIsDeletedFalse(Long id);
}
