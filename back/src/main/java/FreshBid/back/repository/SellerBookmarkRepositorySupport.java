package FreshBid.back.repository;

import FreshBid.back.dto.bookmark.SellerBookmarkResponseDto;
import FreshBid.back.entity.SellerBookmark;
import com.querydsl.core.types.Projections;
import com.querydsl.jpa.impl.JPAQueryFactory;
import org.springframework.data.jpa.repository.support.QuerydslRepositorySupport;
import org.springframework.stereotype.Repository;

import java.util.List;

import static FreshBid.back.entity.QSellerBookmark.sellerBookmark;
import static FreshBid.back.entity.QUser.user;

@Repository
public class SellerBookmarkRepositorySupport extends QuerydslRepositorySupport {

    private final JPAQueryFactory queryFactory;

    public SellerBookmarkRepositorySupport(JPAQueryFactory queryFactory) {
        super(SellerBookmark.class);
        this.queryFactory = queryFactory;
    }

    public List<SellerBookmarkResponseDto> findByUserId(Long userId) {
        return queryFactory
                .select(Projections.fields(SellerBookmarkResponseDto.class,
                        sellerBookmark.id.as("id"),
                        sellerBookmark.user.id.as("userId"),
                        sellerBookmark.user.username.as("userInfo.username"),
                        sellerBookmark.user.nickname.as("userInfo.nickname"),
                        sellerBookmark.user.phoneNumber.as("userInfo.phoneNumber"),
                        sellerBookmark.user.email.as("userInfo.email"),
                        sellerBookmark.user.address.as("userInfo.address")
                        ))
                .from(sellerBookmark)
                .join(sellerBookmark.user, user)
                .where(sellerBookmark.user.id.eq(userId))
                .fetch();
    }
}
