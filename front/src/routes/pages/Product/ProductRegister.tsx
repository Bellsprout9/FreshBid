import { useState } from "react";
import { useNavigate } from "react-router-dom";

interface ProductFormData {
  name: string;
  origin: string;
  standard: string;
  description: string;
  image: File | null;
}

const ProductRegister = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<ProductFormData>({
    name: "",
    origin: "",
    standard: "",
    description: "",
    image: null,
  });
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setFormData((prev) => ({
        ...prev,
        image: file,
      }));

      // 이미지 미리보기
      const reader = new FileReader();
      reader.onload = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // TODO: API 호출로 상품 등록
    console.log("제출된 상품 정보:", formData);
    
    // 등록 성공 후 마이페이지로 리다이렉트
    navigate("/mypage");
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-center mb-8">판매 상품 등록</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 상품명 */}
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
            상품명 <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            placeholder="상품명을 입력하세요"
          />
        </div>

        {/* 원산지 */}
        <div>
          <label htmlFor="origin" className="block text-sm font-medium text-gray-700 mb-1">
            원산지 <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="origin"
            name="origin"
            value={formData.origin}
            onChange={handleInputChange}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            placeholder="원산지를 입력하세요"
          />
        </div>

        {/* 규격 */}
        <div>
          <label htmlFor="standard" className="block text-sm font-medium text-gray-700 mb-1">
            규격 <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="standard"
            name="standard"
            value={formData.standard}
            onChange={handleInputChange}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            placeholder="규격을 입력하세요 (예: 10kg, 5박스 등)"
          />
        </div>

        {/* 상품 설명 */}
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
            상품 설명 <span className="text-red-500">*</span>
          </label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            required
            rows={5}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            placeholder="상품에 대한 설명을 입력하세요"
          />
        </div>

        {/* 상품 이미지 */}
        <div>
          <label htmlFor="image" className="block text-sm font-medium text-gray-700 mb-1">
            상품 대표 이미지 (선택사항)
          </label>
          <input
            type="file"
            id="image"
            name="image"
            onChange={handleImageChange}
            accept="image/*"
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
          />
          {imagePreview && (
            <div className="mt-3">
              <p className="text-sm text-gray-500 mb-1">이미지 미리보기:</p>
              <img
                src={imagePreview}
                alt="이미지 미리보기"
                className="w-40 h-40 object-cover border border-gray-300 rounded-md"
              />
            </div>
          )}
        </div>

        {/* 등록 및 취소 버튼 */}
        <div className="flex justify-end space-x-3 pt-4">
          <button
            type="button"
            onClick={() => navigate("/mypage")}
            className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100 transition"
          >
            취소
          </button>
          <button
            type="submit"
            className="px-6 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 transition"
          >
            등록하기
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProductRegister;