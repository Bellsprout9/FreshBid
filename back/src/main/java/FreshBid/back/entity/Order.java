package FreshBid.back.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "`order`") // 'order'는 예약어이므로 백틱 필요
@Getter
@NoArgsConstructor
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ac_history_id", nullable = false)
    private AuctionHistory auctionHistory;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "seller_id") // DB에 없어도 문제 없음
    private User seller;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private OrderStatus status;

    @Column(name = "created_time", nullable = false, updatable = false)
    private LocalDateTime createdTime;

    @PrePersist
    public void prePersist() {
        this.createdTime = LocalDateTime.now();
    }

    public enum OrderStatus {
        결제완료, 배송중, 완료, 취소
    }
}
