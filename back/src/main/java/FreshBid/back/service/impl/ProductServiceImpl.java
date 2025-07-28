package FreshBid.back.service.impl;

import FreshBid.back.dto.product.ProductRequestDto;
import FreshBid.back.dto.auth.FreshBidUserDetails;
import FreshBid.back.entity.Product;
import FreshBid.back.entity.ProductCategory;
import FreshBid.back.entity.User;
import FreshBid.back.repository.ProductCategoryRepository;
import FreshBid.back.repository.ProductRepository;
import FreshBid.back.repository.UserRepository;
import FreshBid.back.service.ProductService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final ProductCategoryRepository categoryRepository;
    private final UserRepository userRepository;

    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null
                && authentication.getPrincipal() instanceof FreshBidUserDetails) {
            return ((FreshBidUserDetails) authentication.getPrincipal()).getUser();
        } else {
            throw new RuntimeException("인증된 사용자가 없습니다.");
        }
    }

    @Override
    public void createProduct(ProductRequestDto dto, Long userId) {
        ProductCategory category = categoryRepository.findById(dto.getCategoryId())
                .orElseThrow(() -> new IllegalArgumentException("카테고리를 찾을 수 없습니다."));
        User user = getCurrentUser(); // ← 이것만 남김

        Product product = Product.builder()
                .name(dto.getName())
                .description(dto.getDescription())
                .reprImgSrc(dto.getReprImgSrc())
                .weight(dto.getWeight())
                .origin(dto.getOrigin())
                .category(category)
                .user(user)
                .isDeleted(false)
                .build();

        productRepository.save(product);
    }

    @Override
    public void updateProduct(Long productId, ProductRequestDto dto) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new IllegalArgumentException("상품을 찾을 수 없습니다."));

        product.setName(dto.getName());
        product.setDescription(dto.getDescription());
        product.setReprImgSrc(dto.getReprImgSrc());
        product.setWeight(dto.getWeight());
        product.setOrigin(dto.getOrigin());

        ProductCategory category = categoryRepository.findById(dto.getCategoryId())
                .orElseThrow(() -> new IllegalArgumentException("카테고리를 찾을 수 없습니다."));
        product.setCategory(category);

        productRepository.save(product);
    }

    @Override
    public void deleteProduct(Long productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new IllegalArgumentException("상품을 찾을 수 없습니다."));

        product.setDeleted(true);
        productRepository.save(product);
    }

    @Override
    public Product getProductById(Long productId) {
        return productRepository.findById(productId)
                .orElseThrow(() -> new IllegalArgumentException("상품을 찾을 수 없습니다."));
    }

    @Override
    public List<Product> getProductsByUserId(Long userId) {
        return productRepository.findAll().stream()
                .filter(p -> !p.isDeleted() && p.getUser().getId().equals(userId))
                .toList();
    }
}
