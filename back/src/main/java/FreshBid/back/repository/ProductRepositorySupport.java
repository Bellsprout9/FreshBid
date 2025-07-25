package FreshBid.back.repository;

import FreshBid.back.entity.Product;
import com.querydsl.jpa.impl.JPAQueryFactory;
import org.springframework.data.jpa.repository.support.QuerydslRepositorySupport;
import org.springframework.stereotype.Repository;

import java.util.List;

import static FreshBid.back.entity.QProduct.product;

@Repository
public class ProductRepositorySupport extends QuerydslRepositorySupport {

    private final JPAQueryFactory queryFactory;

    public ProductRepositorySupport(JPAQueryFactory queryFactory) {
        super(Product.class);
        this.queryFactory = queryFactory;
    }

    // 삭제되지 않은 모든 상품 조회
    public List<Product> findAllNotDeleted() {
        return queryFactory
                .selectFrom(product)
                .where(product.isDeleted.eq(false))
                .fetch();
    }

    // 특정 유저의 상품 조회
    public List<Product> findByUserId(Long userId) {
        return queryFactory
                .selectFrom(product)
                .where(product.user.id.eq(userId)
                        .and(product.isDeleted.eq(false)))
                .fetch();
    }
}

