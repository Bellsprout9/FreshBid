package FreshBid.back.controller.impl;

import FreshBid.back.controller.UserController;
import FreshBid.back.dto.user.FreshBidUserDetails;
import FreshBid.back.dto.common.CommonResponse;
import FreshBid.back.dto.user.UserInfoDto;
import FreshBid.back.dto.user.UserInfoUpdateRequestDto;
import FreshBid.back.entity.User;
import FreshBid.back.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/my-page")
public class UserControllerImpl implements UserController {

    private final UserService userService;

    @Override
    @GetMapping("")
    public ResponseEntity<CommonResponse<UserInfoDto>> getUserInfo(
            @AuthenticationPrincipal FreshBidUserDetails userDetails) {
        
        User user = userDetails.getUser();
        
        UserInfoDto userInfo = UserInfoDto.builder()
            .username(user.getUsername())
            .nickname(user.getNickname())
            .phoneNumber(user.getPhoneNumber())
            .email(user.getEmail())
            .address(user.getAddress())
            .build();
        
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
            @AuthenticationPrincipal FreshBidUserDetails userDetails,
            @Valid @ModelAttribute UserInfoUpdateRequestDto updateRequestDto, // @RequestBody -> @ModelAttribute
            @RequestPart(value = "profile_image", required = false) MultipartFile profileImage) {

        Long currentUserId = userDetails.getUser().getId();

        userService.updateUserInfo(currentUserId, updateRequestDto, profileImage);
        CommonResponse<UserInfoDto> response = CommonResponse.<UserInfoDto>builder()
                .success(true)
                .message("내 정보 수정 성공")
                .build();

        return ResponseEntity.ok(response);
    }
}
