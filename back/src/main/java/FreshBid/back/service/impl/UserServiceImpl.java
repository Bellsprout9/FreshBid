package FreshBid.back.service.impl;

import FreshBid.back.dto.user.UserInfoDto;
import FreshBid.back.dto.user.UserInfoUpdateRequestDto;
import FreshBid.back.entity.User;
import FreshBid.back.exception.DuplicateUserException;
import FreshBid.back.repository.AuctionRepository;
import FreshBid.back.repository.AuctionRepositorySupport;
import FreshBid.back.repository.UserRepository;
import FreshBid.back.repository.UserRepositorySupport;
import FreshBid.back.service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {
	
	private final UserRepository userRepository;
	private final UserRepositorySupport userRepositorySupport;
	private final FreshBid.back.util.JwtTokenProvider jwtTokenProvider;
	
	public UserInfoDto getUserInfo(String token) {
		
		String username = jwtTokenProvider.extractUsername(token);
		log.info("Extracted username: {}", username);
		
		User user = userRepositorySupport.findByUsername(username);
		if (user == null) {
			throw new IllegalArgumentException("해당 사용자를 찾을 수 없습니다.");
		}
		
		return UserInfoDto.builder()
			.username(user.getUsername())
			.nickname(user.getNickname())
			.phoneNumber(user.getPhoneNumber())
			.email(user.getEmail())
			.address(user.getAddress())
			.build();
	}
	
	@Transactional
	public void updateUserInfo(String token, UserInfoUpdateRequestDto dto,
		MultipartFile profileImage) {
		String username = jwtTokenProvider.extractUsername(token);
		log.info("Extracted username: {}", username);
		
		User user = userRepositorySupport.findByUsername(username);
		if (user == null) {
			throw new IllegalArgumentException("해당 사용자를 찾을 수 없습니다.");
		}
		
		if (dto.getNickname() != null && !dto.getNickname().equals(user.getNickname())) {
			if (userRepositorySupport.findByNickname(dto.getNickname()) != null) {
				throw new DuplicateUserException("이미 사용 중인 닉네임입니다.");
			}
			user.setNickname(dto.getNickname());
		}
		
		// if (profileImage != null && !profileImage.isEmpty()) {
		// // 기존 이미지가 있다면 삭제하는 로직 추가 가능
		// // fileStorageService.deleteFile(user.getProfileImageUrl());
		// String imageUrl = fileStorageService.storeFile(profileImage);
		// user.updateProfileImage(imageUrl);
		// }
        
        if (dto.getPhoneNumber() != null) {
            user.setPhoneNumber(dto.getPhoneNumber());
        }
        if (dto.getAddress() != null) {
            user.setAddress(dto.getAddress());
        }
        if (dto.getEmail() != null) {
            user.setEmail(dto.getEmail());
        }
		if (dto.getIntroduction() != null)
			user.setIntroduction(dto.getIntroduction());
	}
}
