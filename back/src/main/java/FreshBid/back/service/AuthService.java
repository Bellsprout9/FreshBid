package FreshBid.back.service;

import FreshBid.back.dto.user.LoginRequestDto;
import FreshBid.back.dto.user.SignupRequestDto;

public interface AuthService {

    public void signup(SignupRequestDto signupRequestDto);

    public String login(LoginRequestDto loginRequestDto);
}
