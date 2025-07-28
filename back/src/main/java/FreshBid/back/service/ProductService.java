package FreshBid.back.service;

import FreshBid.back.dto.product.ProductRequestDto;
import FreshBid.back.entity.Product;
import java.util.List;

public interface ProductService {

    void createProduct(ProductRequestDto dto, Long userId);

    void updateProduct(Long productId, ProductRequestDto dto);

    void deleteProduct(Long productId);

    Product getProductById(Long productId);

    List<Product> getProductsByUserId(Long userId);
}
