package FreshBid.back.repository;

import FreshBid.back.dto.bookmark.LiveBookmarkResponseDto;
import FreshBid.back.entity.LiveBookmark;
import com.querydsl.core.types.Projections;
import com.querydsl.jpa.impl.JPAQueryFactory;
import org.springframework.data.jpa.repository.support.QuerydslRepositorySupport;
import org.springframework.stereotype.Repository;

import java.util.List;

import static FreshBid.back.entity.QLive.live;
import static FreshBid.back.entity.QLiveBookmark.liveBookmark;
import static FreshBid.back.entity.QUser.user;

@Repository
public class LiveBookmarkRepositorySupport extends QuerydslRepositorySupport {

    private final JPAQueryFactory queryFactory;

    public LiveBookmarkRepositorySupport(JPAQueryFactory queryFactory) {
        super(LiveBookmark.class);
        this.queryFactory = queryFactory;
    }

    public List<LiveBookmarkResponseDto> findByUserId(Long userId) {
        return queryFactory
                .select(Projections.fields(LiveBookmarkResponseDto.class,
                    liveBookmark.id.as("id"),
                    live.id.as("live.id"),
                    user.id.as("live.seller.sellerId"),
                    user.nickname.as("live.seller.nickname"),
                    live.title.as("live.title"),
                    live.startDate.as("live.startDate"),
                    live.endDate.as("live.endDate")
                ))
                .from(liveBookmark)
                .join(liveBookmark.live, live)
                .join(live.seller, user)
                .where(liveBookmark.user.id.eq(userId))
                .fetch();
    }
}
