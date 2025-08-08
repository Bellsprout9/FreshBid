package FreshBid.back.dto.user;

import FreshBid.back.entity.User;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class LoginResponseDto {
    private String nickname;
    private String username;
    private User.Role role;
    private String profileImage;
    private String accessToken;
    private String refreshToken;
}
