package FreshBid.back.controller;

import FreshBid.back.dto.product.CategoryRequestDto;
import FreshBid.back.entity.ProductCategory;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;

@RequestMapping("/categories")
public interface CategoryController {

    // ✅ 카테고리 전체 조회
    @GetMapping
    ResponseEntity<List<ProductCategory>> getAllCategories();

    // ✅ 카테고리 등록
    @PostMapping
    ResponseEntity<Void> createCategory(@RequestBody CategoryRequestDto dto);

    // ✅ 카테고리 수정
    @PutMapping("/{id}")
    ResponseEntity<Void> updateCategory(@PathVariable Integer id,
        @RequestBody CategoryRequestDto dto);

    // ✅ 카테고리 삭제
    @DeleteMapping("/{id}")
    ResponseEntity<Void> deleteCategory(@PathVariable Integer id);
}
