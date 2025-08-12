import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthInput from "../../../components/AuthInput";
import AuthRadioInput from "../../../components/AuthRadioInput";
import { useUserStore } from "../../../stores/useUserStore";
import axiosInstance from "../../../api/axiosInstance";
import axios from "axios";

interface RegisterForm {
	role: string;
	id: string;
	password: string;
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
		nickname: "",
		email: "",
		phone: "",
		address: "",
	});

	const [error, setError] = useState("");
	const navigate = useNavigate();

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { name, value } = e.target;
		setForm((prev) => ({ ...prev, [name]: value }));
	};

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();

		const { role, id, password, nickname, email, phone, address } = form;
		if (!role || !id || !password || !nickname || !email || !phone) {
			setError("필수 항목을 입력해주세요.");
			return;
		}

		const passwordRegEx = /^.{8,}$/;
		if (password.match(passwordRegEx) === null) {
			setError("비밀번호는 8자 이상으로 작성해 주세요.");
			return;
		}

		const emailRegEx = /^[A-Za-z0-9]([-_.]?[A-Za-z0-9])*@[A-Za-z0-9]([-_.]?[A-Za-z0-9])*\.[A-Za-z]{2,3}$/;
		if (email.match(emailRegEx) === null) {
			setError("형식에 맞는 이메일 주소로 작성해 주세요.");
			return;
		}

		console.log("회원가입 시도", form);
		// axiosInstance로 REST API 서버에 POST 요청 보내기
		axiosInstance
			.post<{ message?: string }>("auth/signup", {
				role: role,
				username: id,
				password: password,
				nickname: nickname,
				email: email,
				phoneNumber: phone,
				address: address,
			})
			.then((res) => {
				if (res.status === 200) {
					setError("");
					window.alert("회원가입 성공!");

					axiosInstance
						.post<{ data: any; message?: string }>("auth/login", {
							username: id,
							password: password,
						})
						.then((response) => {
							if (response.status === 200) {
								console.log(response.data.data);
								setError("");
								useUserStore.getState().login(response.data.data);
								navigate("/");
							} else {
								console.log(response);
								setError("통신 에러 발생. 잠시 후 다시 시도해주세요");
							}
						})
						.catch((error) => {
							if (axios.isAxiosError(error)) {
								setError(error.response?.data?.message || "통신 에러 발생. 잠시 후 다시 시도해주세요");
							} else if (error instanceof Error) {
								setError(error.message || "통신 에러 발생. 잠시 후 다시 시도해주세요");
							} else {
								setError("통신 에러 발생. 잠시 후 다시 시도해주세요");
							}
							console.log(error);
						});
				} else {
					setError(res.statusText || "통신 에러 발생. 잠시 후 다시 시도해주세요");
				}
			})
			.catch((error) => {
				if (axios.isAxiosError(error)) {
					setError(error.response?.data?.message || "통신 에러 발생. 잠시 후 다시 시도해주세요");
				} else if (error instanceof Error) {
					setError(error.message || "통신 에러 발생. 잠시 후 다시 시도해주세요");
				} else {
					setError("통신 에러 발생. 잠시 후 다시 시도해주세요");
				}
				console.log(error);
			});
	};

	return (
		<div className="flex min-h-[calc(100vh-64px)] items-center justify-center bg-gray-100">
			<div className="w-full my-5 max-w-md bg-white p-8 rounded-2xl shadow-md">
				<h2 className="text-2xl font-bold text-center">회원가입</h2>
				<p className="text-sm text-center text-red-400 mb-6">*표는 필수 항목입니다.</p>

				<div className="relative mb-4">
					<div className="w-full border-t border-gray-300" />
				</div>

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
						placeholder="아이디를 입력해주세요"
						onChange={handleChange}
						required
					/>
					<div>
						<AuthInput
							label="비밀번호"
							name="password"
							type="password"
							value={form.password}
							placeholder="비밀번호를 입력해주세요"
							onChange={handleChange}
							required
						/>
						<span className="p-0 m-0 text-xs text-gray-500">
							비밀번호는 8자 이상 20자 이하의 영문, 숫자만 가능합니다.
						</span>
					</div>

					<AuthInput
						label="닉네임"
						name="nickname"
						value={form.nickname}
						placeholder="비밀번호를 입력해주세요"
						onChange={handleChange}
						required
					/>
					<AuthInput
						label="이메일"
						name="email"
						value={form.email}
						placeholder="이메일을 입력해주세요"
						onChange={handleChange}
						required
					/>
					<AuthInput
						label="전화번호"
						name="phone"
						value={form.phone}
						placeholder="전화번호를 입력해주세요"
						onChange={handleChange}
						required
					/>
					<AuthInput
						label="주소"
						name="address"
						value={form.address}
						placeholder="주소를 입력해주세요"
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
