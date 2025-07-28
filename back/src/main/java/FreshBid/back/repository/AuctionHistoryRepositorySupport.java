package FreshBid.back.repository;

import FreshBid.back.entity.AuctionHistory;
import FreshBid.back.entity.AuctionHistory.AuctionAction; // 중첩 Enum 임포트
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AuctionHistoryRepositorySupport extends JpaRepository<AuctionHistory, Long> {

    /**
     * 특정 사용자의 특정 상태(action)에 해당하는 모든 경매 기록을 조회합니다.
     * 메소드 이름 규칙에 따라 Spring Data JPA가 자동으로 쿼리를 생성합니다.
     * findBy + Action (필드) + And + User_Id (User 엔티티의 Id 필드)
     *
     * @param action 경매 상태 (예: AuctionAction.SUCCESSFUL_BID)
     * @param userId 사용자 ID
     * @return 경매 기록 리스트
     */
    List<AuctionHistory> findByActionAndUser_Id(AuctionAction action, Long userId);

    List<AuctionHistory> findByUser_Id(Long userId);
}
