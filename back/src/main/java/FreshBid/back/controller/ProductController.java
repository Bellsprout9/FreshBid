package FreshBid.back.controller;

import FreshBid.back.dto.Product.ProductRequestDto;
import FreshBid.back.dto.Product.ProductResponseDto;
import FreshBid.back.dto.auth.FreshBidUserDetails;
import FreshBid.back.entity.Product;
import FreshBid.back.entity.User;
import FreshBid.back.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof FreshBidUserDetails) {
            return ((FreshBidUserDetails) authentication.getPrincipal()).getUser();
        } else {
            throw new RuntimeException("인증된 사용자가 없습니다.");
        }
    }
    // ✅ 상품 등록
    @PostMapping
    public ResponseEntity<Void> createProduct(@RequestBody ProductRequestDto dto) {
        User currentUser = getCurrentUser(); // 혹은 authentication에서 user정보 추출
        productService.createProduct(dto, currentUser.getId());
        return ResponseEntity.ok().build();
    }

    // ✅ 상품 수정
    @PutMapping("/{id}")
    public ResponseEntity<Void> updateProduct(@PathVariable Long id, @RequestBody ProductRequestDto dto) {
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
        List<ProductResponseDto> dtos = products.stream()
                .map(ProductResponseDto::toDto)
                .toList();
        return ResponseEntity.ok(dtos);
    }
}
