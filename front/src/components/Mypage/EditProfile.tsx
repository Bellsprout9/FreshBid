// components/Mypage/EditProfile.tsx

import { useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";

interface UserProfile {
	username: string;
	nickname: string;
	phoneNumber: string;
	email: string;
	address: string;
}
interface EditProfileProps {
	userInfo: UserProfile | null;
	onSuccess?: () => void; // 수정 성공 후 콜백
	onCancel?: () => void; // 취소 시 콜백
}

const EditProfile = ({ userInfo, onSuccess, onCancel }: EditProfileProps) => {
	const [form, setForm] = useState<UserProfile | null>(userInfo);
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		setForm(userInfo);
	}, [userInfo]);

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (!form) return;
		const { name, value } = e.target;
		setForm({ ...form, [name]: value });
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!form) return;

		try {
			setLoading(true);

			// FormData 객체 생성
			const formData = new FormData();
			formData.append("nickname", form.nickname);
			formData.append("phoneNumber", form.phoneNumber);
			formData.append("email", form.email);
			formData.append("address", form.address);
			// formData.append("introduction", form.introduction);
			// formData.append("profile_image", form.profile_image);

			console.log("FormData entries:");
			for (const [key, value] of formData.entries()) {
				console.log(key, value);
			}

			await axiosInstance.put("my-page", formData, {
				headers: {
					"Content-Type": "multipart/form-data",
				},
			});

			alert("회원정보가 수정되었습니다.");
			onSuccess?.(); // 성공 콜백 실행
		} catch (err) {
			console.error("회원정보 수정 실패", err);
			alert("수정에 실패했습니다.");
		} finally {
			setLoading(false);
		}
	};

	const handleCancel = () => {
		onCancel?.(); // 취소 콜백 실행
	};

	if (!form) {
		return (
			<div className="flex justify-center items-center p-8">
				<div className="text-gray-500">회원정보를 불러오는 중...</div>
			</div>
		);
	}

	return (
		<div className="max-w-2xl mx-auto p-6">
			<div className="flex justify-between items-center mb-6">
				<h2 className="text-2xl font-bold text-gray-800">회원정보 수정</h2>
			</div>

			<form onSubmit={handleSubmit} className="space-y-6">
				<div className="space-y-2">
					<label className="block text-sm font-medium text-gray-700">아이디 (username)</label>
					<input
						type="text"
						name="username"
						value={form.username}
						disabled
						className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-500 cursor-not-allowed"
					/>
					<p className="text-sm text-gray-500">아이디는 변경할 수 없습니다</p>
				</div>

				<div className="space-y-2">
					<label className="block text-sm font-medium text-gray-700">닉네임</label>
					<input
						type="text"
						name="nickname"
						value={form.nickname}
						onChange={handleChange}
						className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
					/>
				</div>

				<div className="space-y-2">
					<label className="block text-sm font-medium text-gray-700">이메일</label>
					<input
						type="email"
						name="email"
						value={form.email}
						onChange={handleChange}
						className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
					/>
				</div>

				<div className="space-y-2">
					<label className="block text-sm font-medium text-gray-700">휴대폰 번호</label>
					<input
						type="tel"
						name="phoneNumber"
						value={form.phoneNumber}
						onChange={handleChange}
						className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
					/>
				</div>

				<div className="space-y-2">
					<label className="block text-sm font-medium text-gray-700">주소</label>
					<input
						type="text"
						name="address"
						value={form.address}
						onChange={handleChange}
						className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
					/>
				</div>

				<div className="flex justify-end space-x-3 pt-6">
					<button
						type="button"
						onClick={handleCancel}
						className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 transition-colors"
					>
						취소
					</button>
					<button
						type="submit"
						disabled={loading}
						className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 disabled:bg-green-300 disabled:cursor-not-allowed transition-colors"
					>
						{loading ? "저장 중..." : "저장"}
					</button>
				</div>
			</form>
		</div>
	);
};

export default EditProfile;
