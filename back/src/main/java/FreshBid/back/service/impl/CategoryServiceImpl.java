// ✅ 구현체: CategoryServiceImpl.java
package FreshBid.back.service.impl;

import FreshBid.back.dto.Product.CategoryRequestDto;
import FreshBid.back.entity.ProductCategory;
import FreshBid.back.repository.ProductCategoryRepository;
import FreshBid.back.service.CategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoryServiceImpl implements CategoryService {

    private final ProductCategoryRepository categoryRepository;

    @Override
    public void createCategory(CategoryRequestDto dto) {
        ProductCategory category = ProductCategory.builder()
                .name(dto.getName())
                .superCategory(getSuperCategoryOrNull(dto.getSuperId()))
                .isDeleted(false)
                .build();
        categoryRepository.save(category);
    }

    @Override
    public void updateCategory(Integer categoryId, CategoryRequestDto dto) {
        ProductCategory category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new IllegalArgumentException("해당 카테고리가 존재하지 않습니다."));
        category.setName(dto.getName());
        category.setSuperCategory(getSuperCategoryOrNull(dto.getSuperId()));
        categoryRepository.save(category);
    }

    @Override
    public void deleteCategory(Integer categoryId) {
        ProductCategory category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new IllegalArgumentException("해당 카테고리가 존재하지 않습니다."));
        category.setDeleted(true);
        categoryRepository.save(category);
    }

    @Override
    public List<ProductCategory> getAllCategories() {
        return categoryRepository.findAll().stream()
                .filter(category -> !category.isDeleted())
                .toList();
    }

    private ProductCategory getSuperCategoryOrNull(Integer superId) {
        if (superId == null) return null;
        return categoryRepository.findById(superId)
                .orElseThrow(() -> new IllegalArgumentException("상위 카테고리가 존재하지 않습니다."));
    }
}
