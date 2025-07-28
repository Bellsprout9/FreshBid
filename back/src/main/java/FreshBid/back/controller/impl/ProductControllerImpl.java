package FreshBid.back.controller.impl;

import FreshBid.back.controller.ProductController;
import FreshBid.back.dto.product.ProductRequestDto;
import FreshBid.back.dto.product.ProductResponseDto;
import FreshBid.back.dto.auth.FreshBidUserDetails;
import FreshBid.back.entity.Product;
import FreshBid.back.entity.User;
import FreshBid.back.service.ProductService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/products")
@RequiredArgsConstructor
public class ProductControllerImpl implements ProductController {

    private final ProductService productService;

    // ✅ 상품 등록
    @PostMapping
    public ResponseEntity<Void> createProduct(
            @AuthenticationPrincipal FreshBidUserDetails userDetails,
            @RequestBody ProductRequestDto dto) {
        User currentUser = userDetails.getUser(); // 혹은 authentication에서 user정보 추출
        productService.createProduct(dto, currentUser.getId());
        return ResponseEntity.ok().build();
    }

    // ✅ 상품 수정
    @PutMapping("/{id}")
    public ResponseEntity<Void> updateProduct(@PathVariable Long id,
            @RequestBody ProductRequestDto dto) {
        productService.updateProduct(id, dto);
        return ResponseEntity.ok().build();
    }

    // ✅ 상품 삭제
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        productService.deleteProduct(id);
        return ResponseEntity.ok().build();
    }

    // ✅ 상품 단건 조회
    @GetMapping("/{id}")
    public ResponseEntity<ProductResponseDto> getProduct(@PathVariable Long id) {
        Product product = productService.getProductById(id);
        return ResponseEntity.ok(ProductResponseDto.toDto(product));
    }

    // ✅ 유저별 상품 목록
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<ProductResponseDto>> getUserProducts(@PathVariable Long userId) {
        List<Product> products = productService.getProductsByUserId(userId);
        List<ProductResponseDto> dtos = products.stream().map(ProductResponseDto::toDto).toList();
        return ResponseEntity.ok(dtos);
    }
}
