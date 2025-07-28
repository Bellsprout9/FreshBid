package FreshBid.back.dto.product;

import FreshBid.back.entity.Product;
import lombok.Data;
import java.math.BigDecimal;

@Data
public class ProductResponseDto {

    private Long id;
    private String name;
    private String origin;
    private BigDecimal weight;
    private String reprImgSrc;
    private String description;
    private String grade;         // '특','상','중','하'
    private String createdAt;

    private Long userId;
    private String username;

    private Integer categoryId;
    private String categoryName;

    public static ProductResponseDto toDto(Product product) {
        ProductResponseDto dto = new ProductResponseDto();
        dto.setId(product.getId());
        dto.setName(product.getName());
        dto.setOrigin(product.getOrigin());
        dto.setWeight(product.getWeight());
        dto.setReprImgSrc(product.getReprImgSrc());
        dto.setDescription(product.getDescription());
        dto.setGrade(product.getGrade() != null ? product.getGrade().name() : null);
        dto.setCreatedAt(product.getCreatedAt() != null ? product.getCreatedAt().toString() : null);

        // User 정보
        dto.setUserId(product.getUser() != null ? product.getUser().getId() : null);
        dto.setUsername(product.getUser() != null ? product.getUser().getUsername() : null);

        // Category 정보
        dto.setCategoryId(product.getCategory() != null ? product.getCategory().getId() : null);
        dto.setCategoryName(product.getCategory() != null ? product.getCategory().getName() : null);
        return dto;
    }

}
