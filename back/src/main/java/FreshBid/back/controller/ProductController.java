package FreshBid.back.controller;

import FreshBid.back.dto.product.ProductRequestDto;
import FreshBid.back.dto.product.ProductResponseDto;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;

@RequestMapping("/products")
public interface ProductController {

    // ✅ 상품 등록
    @PostMapping
    ResponseEntity<Void> createProduct(@RequestBody ProductRequestDto dto);

    // ✅ 상품 수정
    @PutMapping("/{id}")
    ResponseEntity<Void> updateProduct(@PathVariable Long id, @RequestBody ProductRequestDto dto);

    // ✅ 상품 삭제
    @DeleteMapping("/{id}")
    ResponseEntity<Void> deleteProduct(@PathVariable Long id);

    // ✅ 상품 단건 조회
    @GetMapping("/{id}")
    ResponseEntity<ProductResponseDto> getProduct(@PathVariable Long id);

    // ✅ 유저별 상품 목록
    @GetMapping("/user/{userId}")
    ResponseEntity<List<ProductResponseDto>> getUserProducts(@PathVariable Long userId);
}
