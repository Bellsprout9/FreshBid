package FreshBid.back.controller;

import FreshBid.back.dto.common.CommonResponse;
import FreshBid.back.dto.user.LoginRequestDto;
import FreshBid.back.dto.user.SignupRequestDto;
import FreshBid.back.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @Operation(summary = "회원가입", description = "각종 정보들을 받아 회원가입을 진행합니다.")
    @ApiResponses({ @ApiResponse(responseCode = "200", description = "회원가입 성공"),
            @ApiResponse(responseCode = "400", description = "중복 아이디, 닉네임 에러"),
            @ApiResponse(responseCode = "500", description = "인터넷 서버 오류")})
    @PostMapping("/signup")
    public ResponseEntity<?> signup(@Valid @RequestBody SignupRequestDto requestDto) {

        authService.signup(requestDto);

        CommonResponse<Void> response = CommonResponse.<Void>builder()
                .success(true)
                .message("회원가입에 성공했습니다.")
                .data(null)
                .build();
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }

    @Operation(summary = "로그인", description = "아이디, 비밀번호를 받아 로그인합니다.")
    @ApiResponses({ @ApiResponse(responseCode = "200", description = "로그인 성공"),
            @ApiResponse(responseCode = "404", description = "아이디 또는 비밀번호 에러"),
            @ApiResponse(responseCode = "500", description = "인터넷 서버 오류")})
    @PostMapping("/login")
    public ResponseEntity<?> signup(@Valid @RequestBody LoginRequestDto requestDto) {
        String accessToken = authService.login(requestDto);
        // AccessToken은 HTTP Header에 담아 전송.
        HttpHeaders httpHeaders = new HttpHeaders();
        httpHeaders.add(HttpHeaders.AUTHORIZATION, "Bearer " + accessToken);

        // return --> Server에서 Client로 데이터를 전송.
        return ResponseEntity.ok()
                .headers(httpHeaders)
                .build();
    }
}
