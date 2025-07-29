package FreshBid.back.repository;

import static FreshBid.back.entity.QAuctionHistory.auctionHistory;
import static FreshBid.back.entity.QAuction.auction;
import static FreshBid.back.entity.QProduct.product;
import static FreshBid.back.entity.QUser.user;

import FreshBid.back.dto.cart.CartProductDto;
import FreshBid.back.entity.Auction;
import FreshBid.back.entity.AuctionHistory.AuctionAction;
import org.springframework.stereotype.Repository;

import org.springframework.data.jpa.repository.support.QuerydslRepositorySupport;

import com.querydsl.core.types.Projections;
import com.querydsl.jpa.impl.JPAQueryFactory;

import java.util.List;

@Repository
public class AuctionHistoryRepositorySupport extends QuerydslRepositorySupport {

    private final JPAQueryFactory queryFactory;

    public AuctionHistoryRepositorySupport(JPAQueryFactory queryFactory) {
        super(Auction.class);
        this.queryFactory = queryFactory;
    }

    public List<CartProductDto> findAuctionHistoryByUserId(AuctionAction action, Long userId) {

        return queryFactory
                .select(Projections.constructor(
                        CartProductDto.class,
                        product.name,
                        product.reprImgSrc,
                        product.weight,
                        user.username,
                        product.origin,
                        auctionHistory.price,
                        auctionHistory.action,
                        auctionHistory.actionTime))
                .from(auctionHistory)
                .join(auctionHistory.auction, auction)
                .join(auction.product, product)
                .join(product.user, user)
                .where(
                        auctionHistory.user.id.eq(userId),
                        auctionHistory.action.eq(action))
                .orderBy(auctionHistory.actionTime.desc())
                .fetch();
    }
}
