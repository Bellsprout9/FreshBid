package FreshBid.back.dto.product;

import lombok.Data;

@Data
public class CategoryRequestDto {

    private String name;
    private Integer superId; // 상위 카테고리
}
