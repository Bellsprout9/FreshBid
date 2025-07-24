package FreshBid.back.repository;

import FreshBid.back.dto.live.LiveSearchRequestDto;
import FreshBid.back.entity.Live;
import com.querydsl.core.BooleanBuilder;
import com.querydsl.core.types.OrderSpecifier;
import com.querydsl.jpa.impl.JPAQuery;
import com.querydsl.jpa.impl.JPAQueryFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.support.QuerydslRepositorySupport;
import org.springframework.stereotype.Repository;
import org.springframework.util.StringUtils;

import java.util.List;

import static FreshBid.back.entity.QAuction.auction;
import static FreshBid.back.entity.QLive.live;
import static FreshBid.back.entity.QUser.user;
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

    /**
     * Live 검색 및 페이징 조회
     * 판매자 정보를 포함하여 조회하기 위해 auction과 user를 조인
     */
    public Page<Live> searchLives(LiveSearchRequestDto searchRequest) {
        Pageable pageable = PageRequest.of(searchRequest.getPage(), searchRequest.getSize());

        BooleanBuilder whereClause = buildWhereClause(searchRequest);
        OrderSpecifier<?> orderSpecifier = buildOrderSpecifier(searchRequest);

        // 검색 쿼리 - distinct를 사용하여 중복 제거
        JPAQuery<Live> query = queryFactory
                .selectFrom(live)
                .distinct()
                .leftJoin(live.auctions, auction)
                // TODO: Product 개발 완료 후 다음과 같이 수정
                // .leftJoin(auction.product, product)
                // .leftJoin(product.seller, user)
                .where(whereClause)
                .orderBy(orderSpecifier);

        // 페이징 적용하여 결과 조회
        List<Live> content = query
                .offset(pageable.getOffset())
                .limit(pageable.getPageSize())
                .fetch();
        
        // 총 개수 조회 - count 쿼리를 별도로 실행
        JPAQuery<Long> countQuery = queryFactory
                .select(live.countDistinct())
                .from(live)
                .leftJoin(live.auctions, auction)
                .where(whereClause);
        
        Long total = countQuery.fetchOne();
        if (total == null) {
            total = 0L;
        }

        return new PageImpl<>(content, pageable, total);
    }

    /**
     * 검색 조건을 BooleanBuilder로 구성
     */
    private BooleanBuilder buildWhereClause(LiveSearchRequestDto searchRequest) {
        BooleanBuilder builder = new BooleanBuilder();

        // 삭제되지 않은 라이브만 조회
        builder.and(live.isDeleted.eq(false));

        // 판매자 ID 필터
        if (searchRequest.getSellerId() != null) {
            // TODO: Product 개발 완료 후 수정 필요 - 현재는 auction 테이블을 통해 판매자 접근이 어려움
            // builder.and(auction.product.seller.id.eq(searchRequest.getSellerId()));
        }

        // 판매자 닉네임 검색 (부분 일치)
        if (StringUtils.hasText(searchRequest.getSellerNickname())) {
            // TODO: Product 개발 완료 후 수정 필요
            // builder.and(auction.product.seller.nickname.containsIgnoreCase(searchRequest.getSellerNickname()));
        }

        // 상품 카테고리 필터
        if (searchRequest.getCategoryId() != null) {
            // TODO: Product 개발 완료 후 수정 필요
            // builder.and(auction.product.category.id.eq(searchRequest.getCategoryId()));
        }

        // 상품명 검색 (부분 일치)
        if (StringUtils.hasText(searchRequest.getProductName())) {
            // TODO: Product 개발 완료 후 수정 필요
            // builder.and(auction.product.name.containsIgnoreCase(searchRequest.getProductName()));
        }

        // 라이브 시작일 범위 필터
        if (searchRequest.getStartDateFrom() != null) {
            builder.and(live.startDate.goe(searchRequest.getStartDateFrom()));
        }
        if (searchRequest.getStartDateTo() != null) {
            builder.and(live.startDate.loe(searchRequest.getStartDateTo()));
        }

        // 라이브 종료일 범위 필터
        if (searchRequest.getEndDateFrom() != null) {
            builder.and(live.endDate.goe(searchRequest.getEndDateFrom()));
        }
        if (searchRequest.getEndDateTo() != null) {
            builder.and(live.endDate.loe(searchRequest.getEndDateTo()));
        }

        return builder;
    }

    /**
     * 정렬 조건을 OrderSpecifier로 구성
     */
    private OrderSpecifier<?> buildOrderSpecifier(LiveSearchRequestDto searchRequest) {
        String sortBy = searchRequest.getSortBy();
        String sortDirection = searchRequest.getSortDirection();
        boolean isAsc = "ASC".equalsIgnoreCase(sortDirection);

        switch (sortBy) {
            case "startDate":
                return isAsc ? live.startDate.asc() : live.startDate.desc();
            case "title":
                return isAsc ? live.title.asc() : live.title.desc();
            case "endDate":
            default:
                return isAsc ? live.endDate.asc() : live.endDate.desc();
        }
    }
}
