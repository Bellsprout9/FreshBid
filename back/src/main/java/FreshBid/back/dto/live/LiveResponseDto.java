package FreshBid.back.dto.live;

import FreshBid.back.dto.auction.AuctionResponseDto;
import FreshBid.back.entity.Live;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Getter
@Setter
@NoArgsConstructor
public class LiveResponseDto {
    
    private Long id;
    private String title;
    private LocalDateTime startDate;
    private LocalDateTime endDate;
    private List<AuctionResponseDto> auctions;

    public static LiveResponseDto from(Live live) {
        LiveResponseDto dto = new LiveResponseDto();
        
        dto.id = live.getId();
        dto.title = live.getTitle();
        dto.startDate = live.getStartDate();
        dto.endDate = live.getEndDate();
        
        // @OneToMany 관계를 통해 Auction 목록 변환
        // QueryDSL Join Fetch로 이미 로드된 데이터 활용
        dto.auctions = live.getAuctions().stream()
                .map(AuctionResponseDto::from)
                .collect(Collectors.toList());
        
        return dto;
    }
}
