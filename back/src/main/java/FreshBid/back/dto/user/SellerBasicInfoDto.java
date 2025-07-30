package FreshBid.back.dto.user;

import lombok.Data;

@Data
public class SellerBasicInfoDto {
    private Long id;
    private String profileImage;
    private String username;
    private String nickname;
    private String address;
    private String phoneNumber;
    private String introduction;
}
