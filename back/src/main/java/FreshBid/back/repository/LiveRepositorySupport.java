package FreshBid.back.repository;

import FreshBid.back.entity.Live;
import com.querydsl.jpa.impl.JPAQueryFactory;
import org.springframework.data.jpa.repository.support.QuerydslRepositorySupport;
import org.springframework.stereotype.Repository;

import static FreshBid.back.entity.QLive.live;
import static FreshBid.back.entity.QAuction.auction;
// TODO: Product 개발 완료 후 주석 해제
// import static FreshBid.back.entity.QProduct.product;

/**
 * QueryDSL 사용
 * 기본적인 save, findById와 같은 jpaRepository에 없는 조회 쿼리 함수 작성 시 사용
 */
@Repository
public class LiveRepositorySupport extends QuerydslRepositorySupport {

    private final JPAQueryFactory queryFactory;


    public LiveRepositorySupport(JPAQueryFactory queryFactory) {
        super(Live.class);
        this.queryFactory = queryFactory;
    }

    // TODO: Product 개발 완료 후 주석 해제
    // Join Fetch를 사용하여 Live와 연관된 Auction, Product를 한 번에 조회
//    public Live findByIdWithAuctionsAndProducts(Long liveId) {
//        return queryFactory.selectFrom(live)
//                .leftJoin(live.auctions, auction).fetchJoin()
//                .leftJoin(auction.product, product).fetchJoin()
//                .where(live.id.eq(liveId))
//                .fetchOne();
//    }
}
