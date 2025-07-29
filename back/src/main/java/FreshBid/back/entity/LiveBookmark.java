package FreshBid.back.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name="live_bookmark")
@Getter
@NoArgsConstructor
public class LiveBookmark {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(referencedColumnName = "id", name = "live_id", nullable = false)
    private Live live;

    //찜한 소비자
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(referencedColumnName = "id", name = "user_id", nullable = false)
    private User user;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    public void prePersist() {
        this.createdAt = LocalDateTime.now();
    }

    public static LiveBookmark of(Live live, User user) {
        LiveBookmark liveBookmark = new LiveBookmark();

        liveBookmark.live = live;
        liveBookmark.user = user;
        return liveBookmark;
    }
}
