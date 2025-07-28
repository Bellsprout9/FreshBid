package FreshBid.back.controller.impl;

import FreshBid.back.controller.CategoryController;
import FreshBid.back.dto.product.CategoryRequestDto;
import FreshBid.back.entity.ProductCategory;
import FreshBid.back.service.CategoryService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/categories")
@RequiredArgsConstructor
public class CategoryControllerImpl implements CategoryController {

    private final CategoryService categoryService;

    // ✅ 카테고리 전체 조회
    @GetMapping
    public ResponseEntity<List<ProductCategory>> getAllCategories() {
        return ResponseEntity.ok(categoryService.getAllCategories());
    }

    // ✅ 카테고리 등록
    @PostMapping
    public ResponseEntity<Void> createCategory(@RequestBody CategoryRequestDto dto) {
        categoryService.createCategory(dto);
        return ResponseEntity.ok().build();
    }

    // ✅ 카테고리 수정
    @PutMapping("/{id}")
    public ResponseEntity<Void> updateCategory(@PathVariable Integer id,
        @RequestBody CategoryRequestDto dto) {
        categoryService.updateCategory(id, dto);
        return ResponseEntity.ok().build();
    }

    // ✅ 카테고리 삭제
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCategory(@PathVariable Integer id) {
        categoryService.deleteCategory(id);
        return ResponseEntity.ok().build();
    }
}
