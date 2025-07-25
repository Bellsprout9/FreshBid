package FreshBid.back.entity;

import FreshBid.back.dto.auction.AuctionRequestDto;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "auction")
@Getter
@Setter
@NoArgsConstructor
public class Auction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // TODO : Product 개발 완료 후 주석 해제
//    @ManyToOne(fetch = FetchType.LAZY)
//    @JoinColumn(name = "product_id", nullable = false)
//    private Product product;

    // TODO : Product 개발 완료 후 제거
    @Column(name = "product_id", nullable = false)
    private long productId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "live_id", nullable = false)
    private Live live;

    @Column(name = "start_price", nullable = false)
    private long startPrice;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private Status status;

    @Column(name = "amount", nullable = false)
    private int amount;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @PrePersist
    public void prePersist() {
        this.createdAt = LocalDateTime.now();
    }

    // 아래 순서대로 정렬되므로 수정시 주의
    public enum Status {
        SCHEDULED,
        IN_PROGRESS,
        ENDED,
        FAILED
    }

    // TODO : Product 개발 완료 후 주석 해제
//    public static Auction of(AuctionRequestDto auctionRequestDto, Product product, Live live) {
//        Auction auction = new Auction();
//
//        auction.startPrice = auctionRequestDto.getStartPrice();
//        auction.amount = auctionRequestDto.getAmount();
//        auction.status = Status.진행중;
//        auction.product = product;
//        auction.live = live;
//
//        return auction;
//    }
}
