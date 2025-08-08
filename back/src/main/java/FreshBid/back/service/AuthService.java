package FreshBid.back.service;

import FreshBid.back.dto.user.LoginRequestDto;
import FreshBid.back.dto.user.LoginResponseDto;
import FreshBid.back.dto.user.SignupRequestDto;

import java.util.Map;

public interface AuthService {

    public void signup(SignupRequestDto signupRequestDto);

    public LoginResponseDto login(LoginRequestDto loginRequestDto);
}
