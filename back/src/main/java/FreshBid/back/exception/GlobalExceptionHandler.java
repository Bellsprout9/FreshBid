package FreshBid.back.exception;

import FreshBid.back.dto.common.CommonResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(DuplicateUserException.class)
    public ResponseEntity<CommonResponse<Void>> handleDuplicateUserException(DuplicateUserException e) {
        log.warn("중복 사용자 예외 발생: {}", e.getMessage());
        CommonResponse<Void> response = CommonResponse.<Void>builder()
                .success(false)
                .message(e.getMessage())
                .data(null)
                .build();
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }

    /**
     * @param ex RequestDto의 유효성 Annotation 관련 Exception
     * @return
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<?> handleValidationException(MethodArgumentNotValidException ex) {
        String errorMessage = ex.getBindingResult().getFieldErrors().get(0).getDefaultMessage();
        log.warn("유효성 검증 실패: {}", errorMessage);

        CommonResponse<Void> response = CommonResponse.<Void>builder()
                .success(false)
                .message(errorMessage)
                .data(null)
                .build();
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }

    @ExceptionHandler({UsernameNotFoundException.class, BadCredentialsException.class})
    public ResponseEntity<?> handleLoginException(Exception ex) {
        log.warn("로그인 실패: {}", ex.getClass().getSimpleName());

        CommonResponse<Void> response = CommonResponse.<Void>builder()
                .success(false)
                .message("아이디 또는 비밀번호가 틀렸습니다.")
                .data(null)
                .build();
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
    }
    
    @ExceptionHandler(UnauthorizedException.class)
    public ResponseEntity<CommonResponse<Void>> handleUnauthorizedException(UnauthorizedException e) {
        log.warn("인증 실패: {}", e.getMessage());
        CommonResponse<Void> response = CommonResponse.<Void>builder()
                .success(false)
                .message(e.getMessage())
                .data(null)
                .build();
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
    }
    
    @ExceptionHandler(ForbiddenException.class)
    public ResponseEntity<CommonResponse<Void>> handleForbiddenException(ForbiddenException e) {
        log.warn("권한 실패: {}", e.getMessage());
        CommonResponse<Void> response = CommonResponse.<Void>builder()
                .success(false)
                .message(e.getMessage())
                .data(null)
                .build();
        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(response);
    }
    
    @ExceptionHandler(LiveNotFoundException.class)
    public ResponseEntity<CommonResponse<Void>> handleLiveNotFoundException(LiveNotFoundException e) {
        log.info("Live 조회 실패: {}", e.getMessage());
        CommonResponse<Void> response = CommonResponse.<Void>builder()
                .success(false)
                .message(e.getMessage())
                .data(null)
                .build();
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<CommonResponse<Void>> handleIllegalArgumentException(IllegalArgumentException e) {
        log.warn("비즈니스 로직 위반: {}", e.getMessage());
        CommonResponse<Void> response = CommonResponse.<Void>builder()
                .success(false)
                .message(e.getMessage())
                .data(null)
                .build();
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<CommonResponse<Void>> handleException(Exception e) {
        log.error("예상치 못한 오류 발생: {}", e.getMessage(), e);
        CommonResponse<Void> response = CommonResponse.<Void>builder()
                .success(false)
                .message("Internal Server Error")
                .data(null)
                .build();
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
    }
}