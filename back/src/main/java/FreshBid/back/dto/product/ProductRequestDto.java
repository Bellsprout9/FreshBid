package FreshBid.back.dto.product;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class ProductRequestDto {

    private String name;
    private String origin;
    private BigDecimal weight;
    private String reprImgSrc;
    private String description;
    private Integer categoryId;
}
