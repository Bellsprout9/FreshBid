package FreshBid.back.dto.live;

import FreshBid.back.dto.auction.AuctionRequestDto;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
public class LiveRequestDto {
    
    private String title;
    private LocalDateTime startDate;
    private LocalDateTime endDate;
    private List<AuctionRequestDto> auctions;
}
