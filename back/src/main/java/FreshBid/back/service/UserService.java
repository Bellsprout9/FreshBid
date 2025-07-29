package FreshBid.back.service;

import org.springframework.web.multipart.MultipartFile;

import FreshBid.back.dto.user.UserInfoDto;
import FreshBid.back.dto.user.UserInfoUpdateRequestDto;

public interface UserService {

	public UserInfoDto getUserInfo(Long userId);

	public void updateUserInfo(Long userId, UserInfoUpdateRequestDto dto,
			MultipartFile profileImage);
}
