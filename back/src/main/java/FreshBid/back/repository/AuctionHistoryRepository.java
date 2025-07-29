package FreshBid.back.repository;

import FreshBid.back.entity.AuctionHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AuctionHistoryRepository extends JpaRepository<AuctionHistory, Long> {

    List<AuctionHistory> findByAuctionIdOrderByActionTimeDesc(Long auctionId);

    List<AuctionHistory> findByAuctionIdAndActionOrderByPriceDesc(Long auctionId, AuctionHistory.Action action);

    AuctionHistory findTopByAuctionIdAndActionOrderByPriceDesc(Long auctionId, AuctionHistory.Action action);

    boolean existsByAuctionIdAndAction(Long auctionId, AuctionHistory.Action action);
}