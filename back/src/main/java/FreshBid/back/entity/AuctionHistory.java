package FreshBid.back.entity;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "auction_history")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED) // JPA는 기본 생성자를 필요로 합니다.
public class AuctionHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY) // 성능 최적화를 위해 LAZY 로딩 사용
    @JoinColumn(name = "ac_id", nullable = false)
    private Auction auction; // 경매(Auction) 엔티티와의 관계

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "buy_id", nullable = false)
    private User user; // 구매자(User) 엔티티와의 관계

    @Enumerated(EnumType.STRING) // Enum 타입을 문자열로 DB에 저장
    @Column(nullable = false)
    private AuctionAction action;

    @CreationTimestamp // 엔티티 생성 시 현재 시간이 자동으로 저장됨
    @Column(name = "action_time", nullable = false, updatable = false)
    private LocalDateTime actionTime;

    @Column(nullable = false)
    private Long price;

    // 아래 순서대로 정렬되므로 수정시 주의
    public enum AuctionAction {
        입찰, 낙찰, 포기, 결제완료
    }

    @Builder
    public AuctionHistory(Auction auction, User user, AuctionAction action, Long price) {
        this.auction = auction;
        this.user = user;
        this.action = action;
        this.price = price;
    }
}
