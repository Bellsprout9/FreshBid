package FreshBid.back.exception;

import FreshBid.back.dto.common.CommonResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(DuplicateUserException.class)
    public ResponseEntity<CommonResponse<Void>> handleDuplicateUserException(DuplicateUserException e) {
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

        CommonResponse<Void> response = CommonResponse.<Void>builder()
                .success(false)
                .message(errorMessage)
                .data(null)
                .build();
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }

    @ExceptionHandler({UsernameNotFoundException.class, BadCredentialsException.class})
    public ResponseEntity<?> handleLoginException(Exception ex) {

        CommonResponse<Void> response = CommonResponse.<Void>builder()
                .success(false)
                .message("아이디 또는 비밀번호가 틀렸습니다.")
                .data(null)
                .build();
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
    }
    
    @ExceptionHandler(UnauthorizedException.class)
    public ResponseEntity<CommonResponse<Void>> handleUnauthorizedException(UnauthorizedException e) {
        CommonResponse<Void> response = CommonResponse.<Void>builder()
                .success(false)
                .message(e.getMessage())
                .data(null)
                .build();
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
    }
    
    @ExceptionHandler(LiveNotFoundException.class)
    public ResponseEntity<CommonResponse<Void>> handleLiveNotFoundException(LiveNotFoundException e) {
        CommonResponse<Void> response = CommonResponse.<Void>builder()
                .success(false)
                .message(e.getMessage())
                .data(null)
                .build();
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<CommonResponse<Void>> handleIllegalArgumentException(IllegalArgumentException e) {
        CommonResponse<Void> response = CommonResponse.<Void>builder()
                .success(false)
                .message(e.getMessage())
                .data(null)
                .build();
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<CommonResponse<Void>> handleException(Exception e) {
        CommonResponse<Void> response = CommonResponse.<Void>builder()
                .success(false)
                .message("Internal Server Error")
                .data(null)
                .build();
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
    }
}