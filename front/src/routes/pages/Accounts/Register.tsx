import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthInput from "../../../components/AuthInput";

interface RegisterForm {
  id: string;
  password: string;
  confirmPassword: string;
}

const Register = () => {
  const [form, setForm] = useState<RegisterForm>({
    id: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const { id, password, confirmPassword, } = form;
    if (!id || !password || !confirmPassword) {
      setError("모든 항목을 입력해주세요.");
      return;
    }
    if (password !== confirmPassword) {
      setError("비밀번호가 일치하지 않습니다.");
      return;
    }

    console.log("회원가입 시도", form);
    // axios로 REST API 서버 요청 보내기
    setError("");
    navigate("/login");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-md">
        <h2 className="text-2xl font-bold text-center mb-6">회원가입</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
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