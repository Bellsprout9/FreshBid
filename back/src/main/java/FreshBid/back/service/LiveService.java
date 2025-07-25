package FreshBid.back.service;

import FreshBid.back.dto.live.*;
import org.springframework.data.domain.Page;

public interface LiveService {

    /**
     * Live와 연관된 Auction들을 함께 생성
     */
    LiveResponseDto createLiveWithAuctions(LiveCreateRequestDto liveCreateRequestDto, Long sellerId);

    /**
     * Live 조회 (Auction 포함)
     */
    LiveResponseDto getLive(Long liveId);

    /**
     * Live 검색 및 페이징 조회
     */
    Page<LiveSearchResponseDto> searchLives(LiveSearchRequestDto searchRequest);

    /**
     * Live 수정
     */
    void updateLive(Long liveId, LiveUpdateRequestDto liveUpdateRequestDto);
}