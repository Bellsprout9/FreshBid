package FreshBid.back.controller;

import FreshBid.back.dto.product.ProductRequestDto;
import FreshBid.back.dto.product.ProductResponseDto;
import FreshBid.back.dto.user.FreshBidUserDetails;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;

@Tag(name = "API 도메인 이름", description = "API 도메인 설명")
@RequestMapping("/products")
public interface ProductController {

    // ✅ 상품 등록
    @Operation(summary = "API 동작 이름", description = "API 동작 설명")
    @ApiResponses(value = {
        // TODO : API 반환코드, 설명 작성 (Exception 처리 포함)
    })
    @PostMapping
    ResponseEntity<Void> createProduct(@AuthenticationPrincipal FreshBidUserDetails userDetails,
        @RequestBody ProductRequestDto dto);

    // ✅ 상품 수정
    @Operation(summary = "API 동작 이름", description = "API 동작 설명")
    @ApiResponses(value = {
        // TODO : API 반환코드, 설명 작성 (Exception 처리 포함)
    })
    @PutMapping("/{id}")
    ResponseEntity<Void> updateProduct(@PathVariable Long id, @RequestBody ProductRequestDto dto);

    // ✅ 상품 삭제
    @Operation(summary = "API 동작 이름", description = "API 동작 설명")
    @ApiResponses(value = {
        // TODO : API 반환코드, 설명 작성 (Exception 처리 포함)
    })
    @DeleteMapping("/{id}")
    ResponseEntity<Void> deleteProduct(@PathVariable Long id);

    // ✅ 상품 단건 조회
    @Operation(summary = "API 동작 이름", description = "API 동작 설명")
    @ApiResponses(value = {
        // TODO : API 반환코드, 설명 작성 (Exception 처리 포함)
    })
    @GetMapping("/{id}")
    ResponseEntity<ProductResponseDto> getProduct(@PathVariable Long id);

    // ✅ 유저별 상품 목록
    @Operation(summary = "API 동작 이름", description = "API 동작 설명")
    @ApiResponses(value = {
        // TODO : API 반환코드, 설명 작성 (Exception 처리 포함)
    })
    @GetMapping("/user/{userId}")
    ResponseEntity<List<ProductResponseDto>> getUserProducts(@PathVariable Long userId);
}
