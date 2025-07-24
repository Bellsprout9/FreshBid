package FreshBid.back.controller;

import FreshBid.back.dto.common.CommonResponse;
import FreshBid.back.dto.live.LiveRequestDto;
import FreshBid.back.dto.live.LiveResponseDto;
import FreshBid.back.dto.user.FreshBidUserDetails;
import FreshBid.back.exception.UnauthorizedException;
import FreshBid.back.service.LiveService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

/**
 * Live 및 경매 API
 */
@Tag(name = "Live 및 경매 관리 API", description = "Live 및 경매 등록, 조회, 수정, 삭제 관련 API")
@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/auction/live")
public class LiveController {

    private final LiveService liveService;

    /**
     * Live 및 경매 등록
     *
     * @param liveRequestDto
     * @return 등록된 Live 및 경매, 상품 정보
     */
    @Operation(summary = "Live 및 경매 등록", description = "Live 및 Live에서 진행할 경매 정보를 등록합니다.")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "Live 및 경매 등록 성공"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "잘못된 요청 데이터 (날짜, 가격, 수량, 상품 ID, 판매자 불일치 등)"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "인증되지 않은 사용자"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "존재하지 않는 상품"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "서버 내부 오류")
    })
    @PostMapping("")
    public ResponseEntity<CommonResponse<LiveResponseDto>> registerLive(@RequestBody LiveRequestDto liveRequestDto) {

        // 현재 인증된 사용자 정보 가져오기
        Long currentUserId = null;
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        // 인증된 사용자 정보가 있는 경우 사용자 ID(PK) 가져오기
        if (authentication != null && authentication.getPrincipal() instanceof FreshBidUserDetails) {
            currentUserId = ((FreshBidUserDetails) authentication.getPrincipal()).getUser().getId();
        } else {
            throw new UnauthorizedException("인증된 사용자가 없습니다.");
        }

        LiveResponseDto liveResponseDto = liveService.createLiveWithAuctions(liveRequestDto, currentUserId);

        CommonResponse<LiveResponseDto> response = CommonResponse.<LiveResponseDto>builder()
                .success(true)
                .message("Success")
                .data(liveResponseDto)
                .build();
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/{liveId}")
    public ResponseEntity<CommonResponse<LiveResponseDto>> getLive(@PathVariable("liveId") Long liveId) {

        LiveResponseDto liveResponseDto = liveService.getLive(liveId);

        CommonResponse<LiveResponseDto> response = CommonResponse.<LiveResponseDto>builder()
                .success(true)
                .message("Success")
                .data(liveResponseDto)
                .build();
        return ResponseEntity.ok(response);
    }
}
