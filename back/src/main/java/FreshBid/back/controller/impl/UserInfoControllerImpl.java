package FreshBid.back.controller.impl;

import FreshBid.back.controller.UserController;
import FreshBid.back.dto.common.CommonResponse;
import FreshBid.back.dto.user.UserInfoDto;
import FreshBid.back.dto.user.UserInfoUpdateRequestDto;
import FreshBid.back.exception.UnauthorizedException;
import FreshBid.back.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/my-page")
public class UserInfoControllerImpl implements UserController {

    private final UserService userService;

    @Override
    @GetMapping("")
    public ResponseEntity<CommonResponse<UserInfoDto>> getUserInfo(String authorizationHeader) {

        if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")) {
            throw new UnauthorizedException("유효하지 않은 토큰 형식입니다.");
        }
        String token = authorizationHeader.substring(7);

        if (token.isBlank()) {
            throw new UnauthorizedException("토큰 내용이 비어있습니다.");
        }

        UserInfoDto userInfo = userService.getUserInfo(token);
        CommonResponse<UserInfoDto> response = CommonResponse.<UserInfoDto>builder()
                .success(true)
                .message("사용자 조회에 성공했습니다.")
                .data(userInfo)
                .build();

        return ResponseEntity.ok(response);
    }

    @Override
    @PutMapping("")
    public ResponseEntity<CommonResponse> updateUserInfo(
            String authorizationHeader,
            @Valid @ModelAttribute UserInfoUpdateRequestDto updateRequestDto, // @RequestBody -> @ModelAttribute
            @RequestPart(value = "profile_image", required = false) MultipartFile profileImage) {

        if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")) {
            throw new UnauthorizedException("유효하지 않은 토큰 형식입니다.");
        }
        String token = authorizationHeader.substring(7);

        if (token.isBlank()) {
            throw new UnauthorizedException("토큰 내용이 비어있습니다.");
        }

        // 서비스 호출
        userService.updateUserInfo(token, updateRequestDto, profileImage);
        CommonResponse<UserInfoDto> response = CommonResponse.<UserInfoDto>builder()
                .success(true)
                .message("내 정보 수정 성공")
                .build();
        // 성공 응답 반환
        return ResponseEntity.ok(response);
    }
}
