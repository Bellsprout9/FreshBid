package FreshBid.back.exception;

public class LiveNotFoundException extends RuntimeException {
    public LiveNotFoundException(String message) {
        super(message);
    }

    public LiveNotFoundException(String message, Throwable cause) {
        super(message, cause);
    }
}
