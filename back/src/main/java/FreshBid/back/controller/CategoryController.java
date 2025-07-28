package FreshBid.back.controller;

import FreshBid.back.dto.Product.CategoryRequestDto;
import FreshBid.back.entity.ProductCategory;
import FreshBid.back.service.CategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/categories")
@RequiredArgsConstructor
public class CategoryController {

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
