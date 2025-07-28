package FreshBid.back.service;

import FreshBid.back.dto.auth.LoginRequestDto;
import FreshBid.back.dto.auth.SignupRequestDto;

public interface AuthService {

    public void signup(SignupRequestDto signupRequestDto);

    public String login(LoginRequestDto loginRequestDto);
}
