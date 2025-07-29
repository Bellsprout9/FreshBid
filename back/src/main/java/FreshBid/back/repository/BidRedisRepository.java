package FreshBid.back.repository;

import FreshBid.back.entity.BidRecord;
import java.util.List;
import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface BidRedisRepository extends CrudRepository<BidRecord, String> {

    List<BidRecord> findByAuctionIdOrderByBidPriceDescBidTimeAsc(Long auctionId);

    BidRecord findTopByAuctionIdOrderByBidPriceDescBidTimeAsc(Long auctionId);

    void deleteByAuctionId(Long auctionId);
}