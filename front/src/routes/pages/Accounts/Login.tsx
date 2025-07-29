import { useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { SiKakaotalk } from "react-icons/si";
import AuthInput from "../../../components/AuthInput";

interface LoginForm {
  id: string;
  password: string;
}

const Login = () => {
  const [form, setForm] = useState<LoginForm>({ id: "", password: "" });
  const [error, setError] = useState<string>("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { id, password } = form;

    if (!id || !password) {
      setError("이메일과 비밀번호를 모두 입력해주세요.");
      return;
    }

    console.log("로그인 시도:", form);
    setError("");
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
              name="id"
              value={form.id}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <AuthInput
              label="비밀번호"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              required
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
