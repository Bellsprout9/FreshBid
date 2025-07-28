package FreshBid.back.dto.Product;

import lombok.Data;

@Data
public class CategoryRequestDto {

    private String name;
    private Integer superId; // 상위 카테고리
}
