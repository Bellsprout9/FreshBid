import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthInput from "../../../components/AuthInput";
import AuthRadioInput from "../../../components/AuthRadioInput"
import { useUserStore } from "../../../stores/useUserStore";
import axios from "axios";

interface RegisterForm {
  role: string;
  id: string;
  password: string;
  confirmPassword: string;
  nickname: string;
  email: string;
  phone: string;
  address: string;
}

const Register = () => {
  const [form, setForm] = useState<RegisterForm>({
    role: "",
    id: "",
    password: "",
    confirmPassword: "",
    nickname: "",
    email: "",
    phone: "",
    address: ""
  });

  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const { role, id, password, confirmPassword, nickname, email, phone, address } = form;
    if (!role || !id || !password || !confirmPassword || !nickname || !email || !phone) {
      setError("필수 항목을 입력해주세요.");
      return;
    }
    if (password !== confirmPassword) {
      setError("비밀번호가 일치하지 않습니다.");
      return;
    }

    const passwordRegEx = /^[A-Za-z0-9]{8,20}$/
    if (password.match(passwordRegEx) === null) {
      setError("비밀번호는 영문 또는 숫자 8자 이상 20자 이하로 설정해 주세요.");
      return;
    }

    const emailRegEx = /^[A-Za-z0-9]([-_.]?[A-Za-z0-9])*@[A-Za-z0-9]([-_.]?[A-Za-z0-9])*\.[A-Za-z]{2,3}$/;
    if (email.match(emailRegEx) === null) {
      setError("형식에 맞는 이메일 주소로 작성해 주세요.")
      return;
    }

    console.log("회원가입 시도", form);
    // axios로 REST API 서버에 POST 요청 보내기
    axios.post("/auth/signup", {
      role: role,
      username: id,
      password: password,
      nickname: nickname,
      email: email,
      phoneNumber: phone,
      address: address,
    })
    .then(res => {
      if (res.status === 200) {
        setError("");
        window.alert("회원가입 성공!");

        // axios로 API 서버에 로그인 POST 요청 보내기
        axios.post("/auth/login", {
          username: id,
          password: password
        })
        .then(response => {
          if (response.status === 200) {
            setError("");
            const accessToken = response.headers.authorization;
            if (accessToken && accessToken.startsWith('Bearer ')) {
                const token = accessToken.split(' ')[1]
                useUserStore.getState().login(token)
                navigate('/')
              }
          } else {
            console.log(response)
            setError("통신 에러 발생. 잠시 후 다시 시도해주세요")
          }
        })
        .catch(error => {
          console.log(error)
          setError("통신 에러 발생. 잠시 후 다시 시도해주세요");
        })
      } else {
        // 비밀번호, 이메일 정규식은 프론트 단에서 처리하니 필수 컬럼 unique 통과 실패시 이 에러가 뜰 것이다.
        setError("res.statusText");
      }
    })
    .catch(error => {
      console.log(error)
      setError("통신 에러 발생. 잠시 후 다시 시도해주세요");
    })
  };

  return (
    <div className="flex items-center justify-center bg-gray-100">
      <div className="w-full my-5 max-w-md bg-white p-8 rounded-2xl shadow-md">
        <h2 className="text-2xl font-bold text-center">회원가입</h2>
        <p className="text-sm text-center text-red-400 mb-6">*표는 필수 항목입니다.</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <AuthRadioInput
            label="회원 유형"
            name="role"
            type="radio"
            value={form.role}
            onChange={handleChange}
            required
          />
          <AuthInput
            label="아이디"
            name="id"
            value={form.id}
            onChange={handleChange}
            required
          />
          <AuthInput
            label="비밀번호"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            required
          />
          <AuthInput
            label="비밀번호 확인"
            name="confirmPassword"
            type="password"
            value={form.confirmPassword}
            onChange={handleChange}
            required
          />
          <AuthInput
            label="닉네임"
            name="nickname"
            value={form.nickname}
            onChange={handleChange}
            required
          />
          <AuthInput
            label="이메일"
            name="email"
            value={form.email}
            onChange={handleChange}
            required
          />
          <AuthInput
            label="전화번호"
            name="phone"
            value={form.phone}
            onChange={handleChange}
            required
          />
          <AuthInput
            label="주소"
            name="address"
            value={form.address}
            onChange={handleChange}
          />
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button
            type="submit"
            className="w-full py-2 px-4 bg-green-600 text-white rounded-md hover:bg-green-700 transition"
          >
            회원가입
          </button>
        </form>
      </div>
    </div>
  );
};

export default Register;