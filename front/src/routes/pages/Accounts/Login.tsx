import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";
import { SiKakaotalk } from "react-icons/si";
import AuthInput from "../../../components/AuthInput";
import axios from "axios";
import { useUserStore } from "../../../stores/useUserStore";

interface LoginForm {
  username: string;
  password: string;
}

const Login = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState<LoginForm>({ username: "", password: "" });
  const [error, setError] = useState<string>("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { username, password } = form;

    if (!username || !password) {
      setError("이메일과 비밀번호를 모두 입력해주세요.");
      return;
    }

    const passwordRegEx = /^[A-Za-z0-9]{8,20}$/
    if (password.match(passwordRegEx) === null) {
      setError("비밀번호는 영문 또는 숫자 8자 이상 20자 이하로 입력해 주세요.");
      return;
    }
    
    // axios로 API 서버에 로그인 POST 요청 보내기
    axios.post("/auth/login", {
      username: username,
      password: password
    })
    .then(res => {
      if (res.status === 200) {
        setError("");
        const accessToken = res.headers.authorization;
        if (accessToken && accessToken.startsWith('Bearer ')) {
            const token = accessToken.split(' ')[1]
            useUserStore.getState().login(token)
            window.alert("로그인 성공!")
            navigate('/')
          }
        
      } else {
        setError("아이디 혹은 비밀번호가 올바르지 않습니다.");
      }
    })
    .catch(error => {
      console.log(error)
      setError("통신 에러 발생. 잠시 후 다시 시도해주세요");
    })
  };

  const handleSocialLogin = (provider: "google" | "kakao") => {
    console.log(`${provider} 로그인 버튼 클릭됨`);
    // 소셜 로그인 기능은 추후 구현 예정
  };


   return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-md">
        <h2 className="text-2xl font-bold text-center mb-6">로그인</h2>

        <div className="space-y-3 mb-6">
          <button
            onClick={() => handleSocialLogin("google")}
            className="flex items-center justify-center w-full py-2 px-4 border border-gray-300 rounded-md hover:bg-gray-50 transition"
          >
            <FcGoogle className="mr-2 text-xl" />
            <span>Google 계정으로 로그인</span>
          </button>

          <button
            onClick={() => handleSocialLogin("kakao")}
            className="flex items-center justify-center w-full py-2 px-4 rounded-md bg-yellow-300 hover:bg-yellow-400 text-black transition"
          >
            <SiKakaotalk className="mr-2 text-xl" />
            <span>Kakao 계정으로 로그인</span>
          </button>
        </div>

        <div className="relative mb-4">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="bg-white px-2 text-gray-500">또는 아이디 로그인</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <AuthInput
              label="아이디"
              name="username"
              value={form.username}
              onChange={handleChange}
            />
          </div>

          <div>
            <AuthInput
              label="비밀번호"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
            />
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <button
            type="submit"
            className="w-full py-2 px-4 bg-green-600 text-white rounded-md hover:bg-green-700 transition"
          >
            로그인
          </button>
          <p className="text-gray-500 text-sm text-center">아직 회원이 아니신가요?&nbsp;
            <a href="/register" className="text-green-500 hover:text-green-600">회원가입하기</a>
          </p>
        </form>
        
      </div>
    </div>
  );
};

export default Login;
