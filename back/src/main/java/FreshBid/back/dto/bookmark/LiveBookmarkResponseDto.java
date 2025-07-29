package FreshBid.back.dto.bookmark;

import FreshBid.back.dto.live.LiveResponseDto;
import lombok.Data;

@Data
public class LiveBookmarkResponseDto {

    //bookmark id (삭제를 위해 필요)
    private Long id;

    private LiveResponseDto live;
}
