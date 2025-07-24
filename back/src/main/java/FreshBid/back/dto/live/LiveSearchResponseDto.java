package FreshBid.back.dto.live;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;

@Schema(description = "Live 검색 결과 항목 DTO")
@Getter
@Setter
@NoArgsConstructor
public class LiveSearchResponseDto {
    
    @Schema(description = "라이브 ID", example = "1")
    private Long liveId;
    
    @Schema(description = "라이브 제목", example = "7월 20일 오후 라이브 경매")
    private String title;
    
    @Schema(description = "라이브 시작일시", example = "2025-07-20T10:00:00")
    private LocalDateTime startDate;
    
    @Schema(description = "라이브 종료일시", example = "2025-07-20T12:00:00")
    private LocalDateTime endDate;
    
    @Schema(description = "참여 판매자 목록")
    private List<SellerResponseDto> sellers;
}