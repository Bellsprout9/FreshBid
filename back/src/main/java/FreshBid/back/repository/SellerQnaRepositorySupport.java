package FreshBid.back.repository;

import static FreshBid.back.entity.QSellerQna.sellerQna;

import FreshBid.back.dto.SellerQna.SellerQnaSearchRequestDto;
import FreshBid.back.entity.SellerQna;
import FreshBid.back.entity.QUser;
import com.querydsl.core.BooleanBuilder;
import com.querydsl.core.types.OrderSpecifier;
import com.querydsl.jpa.impl.JPAQueryFactory;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
@RequiredArgsConstructor
public class SellerQnaRepositorySupport {

    private final JPAQueryFactory queryFactory;

    public Page<SellerQna> search(SellerQnaSearchRequestDto dto) {
        Pageable pageable = PageRequest.of(dto.getPage(), dto.getSize());

        BooleanBuilder where = new BooleanBuilder();

        // 판매자 필터링
        if (dto.getSellerId() != null) {
            where.and(sellerQna.seller.id.eq(dto.getSellerId()));
        }

        // 최상위 문의만 조회 (답변 제외)
        where.and(sellerQna.superQna.isNull());

        // 키워드 검색
        if (dto.getKeyword() != null && !dto.getKeyword().trim().isEmpty()) {
            where.and(sellerQna.content.containsIgnoreCase(dto.getKeyword()));
        }

        OrderSpecifier<?> orderSpecifier = getOrderSpecifier(dto.getSortBy(), dto.getSortDirection());

        // ✅ 별칭 충돌 해결: 각각 QUser 별도로 선언
        QUser sellerUser = new QUser("sellerUser");
        QUser writerUser = new QUser("writerUser");

        List<SellerQna> content = queryFactory
                .selectFrom(sellerQna)
                .leftJoin(sellerQna.seller, sellerUser).fetchJoin()
                .leftJoin(sellerQna.writer, writerUser).fetchJoin()
                .where(where.and(sellerQna.isDeleted.isFalse()))
                .orderBy(orderSpecifier)
                .offset(pageable.getOffset())
                .limit(pageable.getPageSize())
                .fetch();

        long total = queryFactory
                .select(sellerQna.count())
                .from(sellerQna)
                .where(where.and(sellerQna.isDeleted.isFalse()))
                .fetchOne();

        return new PageImpl<>(content, pageable, total);
    }

    private OrderSpecifier<?> getOrderSpecifier(String sortBy, String sortDirection) {
        boolean isAsc = "ASC".equalsIgnoreCase(sortDirection);

        switch (sortBy) {
            case "createdAt":
            default:
                return isAsc ? sellerQna.createdAt.asc() : sellerQna.createdAt.desc();
        }
    }
}
