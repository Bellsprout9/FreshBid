package FreshBid.back.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "auction_history")
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuctionHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // 단순 이관을 위해 Join 생략
    @Column(name = "ac_id", nullable = false)
    private Long auctionId;

    // 단순 이관을 위해 Join 생략
    @Column(name = "buy_id", nullable = false)
    private Long userId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Action action;

    @Column(name = "action_time", nullable = false)
    private LocalDateTime actionTime;

    @Column(nullable = false)
    private Long price;

    @PrePersist
    public void prePersist() {
        if (this.actionTime == null) {
            this.actionTime = LocalDateTime.now();
        }
    }

    public enum Action {
        입찰, 낙찰, 포기, 결제완료
    }

    public static AuctionHistory fromBidRecord(BidRecord bidRecord) {
        return AuctionHistory.builder()
                .auctionId(bidRecord.getAuctionId())
                .userId(bidRecord.getUserId())
                .action(Action.valueOf(bidRecord.getAction()))
                .actionTime(bidRecord.getBidTime())
                .price(bidRecord.getBidPrice())
                .build();
    }
}