package FreshBid.back.dto.live;


import lombok.Data;

import java.time.LocalDateTime;

@Data
public class LiveBasicResponseDto {
    private Long id;
    private String title;
    private LocalDateTime startDate;
    private LocalDateTime endDate;
    private String liveStatus;
}
