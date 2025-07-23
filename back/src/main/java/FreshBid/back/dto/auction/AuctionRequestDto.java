package FreshBid.back.dto.auction;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class AuctionRequestDto {
    
    private long productId;
    private long startPrice;
    private int amount;
}