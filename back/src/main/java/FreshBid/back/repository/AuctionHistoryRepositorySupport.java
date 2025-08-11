package FreshBid.back.repository;

import static FreshBid.back.entity.QAuctionHistory.auctionHistory;
import static FreshBid.back.entity.QAuction.auction;
import static FreshBid.back.entity.QOrder.order;
import static FreshBid.back.entity.QProduct.product;
import static FreshBid.back.entity.QUser.user;

import FreshBid.back.dto.cart.CartProductDto;
import FreshBid.back.entity.Auction;
import FreshBid.back.entity.AuctionHistory.Action;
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

    public List<CartProductDto> findAuctionHistoryByUserId(Long userId) {
        return queryFactory
            .select(Projections.constructor(
                CartProductDto.class,
                product.name,
                product.reprImgSrc,
                product.weight,
                auction.amount,
                user.nickname,
                product.origin,
                auctionHistory.price,
                order.status,
                auctionHistory.actionTime
            ))
            .from(order)
            .join(order.auctionHistory, auctionHistory)
            .join(order.auction, auction)
            .join(auction.product, product)
            .join(order.seller, user)
            .where(
                order.customer.id.eq(userId)
            )
            .orderBy(auctionHistory.actionTime.desc())
            .fetch();
    }
}
