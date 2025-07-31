package FreshBid.back.repository;

import FreshBid.back.dto.live.LiveResponseDto;
import FreshBid.back.entity.Live;
import FreshBid.back.entity.LiveBookmark;
import com.querydsl.jpa.impl.JPAQueryFactory;
import org.springframework.data.jpa.repository.support.QuerydslRepositorySupport;
import org.springframework.stereotype.Repository;

import java.util.List;

import static FreshBid.back.entity.QLive.live;
import static FreshBid.back.entity.QLiveBookmark.liveBookmark;

@Repository
public class LiveBookmarkRepositorySupport extends QuerydslRepositorySupport {

    private final JPAQueryFactory queryFactory;

    public LiveBookmarkRepositorySupport(JPAQueryFactory queryFactory) {
        super(LiveBookmark.class);
        this.queryFactory = queryFactory;
    }

    public List<LiveResponseDto> findByUserId(Long userId) {
        List<Live> lives = queryFactory
                .select(liveBookmark.live)
                .from(liveBookmark)
                .leftJoin(liveBookmark.live, live).fetchJoin()
                .where(liveBookmark.user.id.eq(userId))
                .fetch();

        return lives.stream().map(LiveResponseDto::from).toList();
    }
}
