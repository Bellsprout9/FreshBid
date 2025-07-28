package FreshBid.back.service;

import FreshBid.back.dto.user.UserInfoDto;
import FreshBid.back.dto.user.UserInfoUpdateRequestDto;
import jakarta.validation.Valid;
import org.springframework.web.multipart.MultipartFile;


public interface UserService {
	
	public UserInfoDto getUserInfo(String token);
	
	public void updateUserInfo(String token, UserInfoUpdateRequestDto dto,
		MultipartFile profileImage);
}
