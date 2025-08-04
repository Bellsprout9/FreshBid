package FreshBid.back.repository;

import FreshBid.back.entity.SellerReview;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SellerReviewRepository extends JpaRepository<SellerReview, Long> {
    boolean existsByOrderId(Long orderId);
}
