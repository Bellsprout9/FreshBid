package FreshBid.back.dto.auth;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class LoginRequestDto {

    private String username;
    private String password;
}
