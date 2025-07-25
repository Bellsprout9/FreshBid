package FreshBid.back.repository;

import FreshBid.back.entity.Live;
import com.querydsl.jpa.impl.JPAQueryFactory;
import org.springframework.data.jpa.repository.support.QuerydslRepositorySupport;
import org.springframework.stereotype.Repository;

import java.util.List;

import static FreshBid.back.entity.QLive.live;

/**
 * QueryDSL 사용
 * 기본적인 save, findById와 같은 jpaRepository에 없는 조회 쿼리 함수 작성 시 사용
 */
@Repository
public class  LiveRepositorySupport extends QuerydslRepositorySupport {

    private final JPAQueryFactory queryFactory;


    public LiveRepositorySupport(JPAQueryFactory queryFactory) {
        super(Live.class);
        this.queryFactory = queryFactory;
    }

    //모든 live 조회하는 임시 함수
    public List<Live> findAll(){
        return queryFactory.selectFrom(live).fetchAll().fetch();
    }
}
