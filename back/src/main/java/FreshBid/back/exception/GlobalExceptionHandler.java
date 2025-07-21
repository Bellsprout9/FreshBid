package FreshBid.back.exception;

import FreshBid.back.dto.common.CommonResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(LiveNotFoundException.class)
    public ResponseEntity<CommonResponse<Void>> handleLiveNotFoundException(LiveNotFoundException e) {
        CommonResponse<Void> response = CommonResponse.<Void>builder()
                .success(false)
                .message(e.getMessage())
                .data(null)
                .build();
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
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