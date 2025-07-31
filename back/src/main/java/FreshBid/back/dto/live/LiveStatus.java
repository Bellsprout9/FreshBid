package FreshBid.back.dto.live;

//라이브의 진행 상태 필터 enum
public enum LiveStatus {
    SCHEDULED("예정됨"),
    INPROGRESS("진행중"),
    EXPIRED("만료됨");
    private String description;

    LiveStatus(String description) {
        this.description = description;
    }
}
