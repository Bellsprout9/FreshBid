package FreshBid.back.dto.bookmark;

import FreshBid.back.dto.user.UserInfoDto;
import lombok.Data;

@Data
public class SellerBookmarkResponseDto {

    private Long id;

    private Long userId;    //판매자 페이지로 연결하기 위함

    private UserInfoDto userInfo;
}
