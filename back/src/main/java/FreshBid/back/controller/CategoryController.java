package FreshBid.back.controller;

import FreshBid.back.dto.product.CategoryRequestDto;
import FreshBid.back.entity.ProductCategory;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;

@Tag(name = "API 도메인 이름", description = "API 도메인 설명")
@RequestMapping("/categories")
public interface CategoryController {

    // ✅ 카테고리 전체 조회
    @Operation(summary = "API 동작 이름", description = "API 동작 설명")
    @ApiResponses(value = {
        // TODO : API 반환코드, 설명 작성 (Exception 처리 포함)
    })
    @GetMapping
    ResponseEntity<List<ProductCategory>> getAllCategories();

    // ✅ 카테고리 등록
    @Operation(summary = "API 동작 이름", description = "API 동작 설명")
    @ApiResponses(value = {
        // TODO : API 반환코드, 설명 작성 (Exception 처리 포함)
    })
    @PostMapping
    ResponseEntity<Void> createCategory(@RequestBody CategoryRequestDto dto);

    // ✅ 카테고리 수정
    @Operation(summary = "API 동작 이름", description = "API 동작 설명")
    @ApiResponses(value = {
        // TODO : API 반환코드, 설명 작성 (Exception 처리 포함)
    })
    @PutMapping("/{id}")
    ResponseEntity<Void> updateCategory(@PathVariable Integer id,
        @RequestBody CategoryRequestDto dto);

    // ✅ 카테고리 삭제
    @Operation(summary = "API 동작 이름", description = "API 동작 설명")
    @ApiResponses(value = {
        // TODO : API 반환코드, 설명 작성 (Exception 처리 포함)
    })
    @DeleteMapping("/{id}")
    ResponseEntity<Void> deleteCategory(@PathVariable Integer id);
}
