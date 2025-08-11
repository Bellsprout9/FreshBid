package FreshBid.back.service.impl;

import FreshBid.back.dto.user.UserInfoUpdateRequestDto;
import FreshBid.back.entity.User;
import FreshBid.back.exception.DuplicateUserException;
import FreshBid.back.exception.UserNotFoundException;
import FreshBid.back.repository.UserRepository;
import FreshBid.back.repository.UserRepositorySupport;
import FreshBid.back.service.FileStorageService;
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
	public static final String MINIO_BUCKET = "profile-image";
	private final FileStorageService fileStorageService;
	@Transactional
	public void updateUserInfo(Long userId, UserInfoUpdateRequestDto dto) {

		User user = userRepositorySupport.findById(userId);
		if (user == null) {
			throw new UserNotFoundException(userId);
		}

		if (dto.getNickname() != null && !dto.getNickname().equals(user.getNickname())) {
			if (userRepositorySupport.findByNickname(dto.getNickname()) != null) {
				throw new DuplicateUserException("이미 사용 중인 닉네임입니다.");
			}
			user.setNickname(dto.getNickname());
		}

		 if (dto.getProfileImageFile() != null && !dto.getProfileImageFile().isEmpty()) {
			 // 기존 이미지가 있다면 삭제하는 로직 추가 가능
			 // fileStorageService.deleteFile(user.getProfileImageUrl());
			 //TODO: 사용자가 파일 명을 통해 파일 삭제 구현 가능??
			 String fileName = fileStorageService.uploadImage(dto.getProfileImageFile(), MINIO_BUCKET);
			 user.setProfileImage(fileName);
		 }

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

		userRepository.save(user);
	}
}
