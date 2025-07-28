
package FreshBid.back.service;

import FreshBid.back.dto.Product.CategoryRequestDto;
import FreshBid.back.entity.ProductCategory;
import java.util.List;

public interface CategoryService {

    void createCategory(CategoryRequestDto dto);

    void updateCategory(Integer categoryId, CategoryRequestDto dto);

    void deleteCategory(Integer categoryId);

    List<ProductCategory> getAllCategories();
}

