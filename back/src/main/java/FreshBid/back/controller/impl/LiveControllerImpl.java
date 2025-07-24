package FreshBid.back.controller.impl;

import FreshBid.back.controller.LiveController;
import FreshBid.back.dto.common.CommonResponse;
import FreshBid.back.dto.live.LiveRequestDto;
import FreshBid.back.dto.live.LiveResponseDto;
import FreshBid.back.dto.user.FreshBidUserDetails;
import FreshBid.back.exception.UnauthorizedException;
import FreshBid.back.service.LiveService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

/**
 * Live 및 경매 API 구현체
 */
@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/auction/live")
public class LiveControllerImpl implements LiveController {

    private final LiveService liveService;

    @Override
    @PostMapping("")
    public ResponseEntity<CommonResponse<LiveResponseDto>> registerLive(@RequestBody LiveRequestDto liveRequestDto) {
        log.info("Live 등록 요청 - 요청 데이터: {}", liveRequestDto);

        // 현재 인증된 사용자 정보 가져오기
        Long currentUserId = null;
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        // 인증된 사용자 정보가 있는 경우 사용자 ID(PK) 가져오기
        if (authentication != null && authentication.getPrincipal() instanceof FreshBidUserDetails) {
            currentUserId = ((FreshBidUserDetails) authentication.getPrincipal()).getUser().getId();
            log.debug("인증된 사용자 ID: {}", currentUserId);
        } else {
            log.warn("인증되지 않은 사용자의 Live 등록 시도");
            throw new UnauthorizedException("인증된 사용자가 없습니다.");
        }

        LiveResponseDto liveResponseDto = liveService.createLiveWithAuctions(liveRequestDto, currentUserId);
        log.info("Live 등록 완료 - Live ID: {}, 사용자 ID: {}", liveResponseDto.getId(), currentUserId);

        CommonResponse<LiveResponseDto> response = CommonResponse.<LiveResponseDto>builder()
                .success(true)
                .message("Success")
                .data(liveResponseDto)
                .build();
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @Override
    @GetMapping("/{liveId}")
    public ResponseEntity<CommonResponse<LiveResponseDto>> getLive(@PathVariable("liveId") Long liveId) {
        log.info("Live 조회 요청 - Live ID: {}", liveId);

        LiveResponseDto liveResponseDto = liveService.getLive(liveId);
        log.debug("Live 조회 완료 - Live ID: {}", liveId);

        CommonResponse<LiveResponseDto> response = CommonResponse.<LiveResponseDto>builder()
                .success(true)
                .message("Success")
                .data(liveResponseDto)
                .build();
        return ResponseEntity.ok(response);
    }
}
