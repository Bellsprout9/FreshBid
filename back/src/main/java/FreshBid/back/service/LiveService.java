package FreshBid.back.service;

import FreshBid.back.dto.live.LiveRequestDto;
import FreshBid.back.dto.live.LiveResponseDto;

public interface LiveService {
    
    /**
     * Live와 연관된 Auction들을 함께 생성
     */
    LiveResponseDto createLiveWithAuctions(LiveRequestDto liveRequestDto, Long sellerId);
    
    /**
     * Live 조회 (Auction 포함)
     */
    LiveResponseDto getLive(Long liveId);
    
    /**
     * Live 목록 조회
     */
    // List<LiveResponseDto> getLiveList();
}