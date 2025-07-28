package FreshBid.back.controller.impl;

import FreshBid.back.controller.CartController;
import FreshBid.back.dto.cart.CartProductDto;
import FreshBid.back.dto.common.CommonResponse;
import FreshBid.back.exception.UnauthorizedException;
import FreshBid.back.service.CartService;
import lombok.RequiredArgsConstructor;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class CartControllerImpl implements CartController {

    private final CartService cartService;

    @Override
    public ResponseEntity<CommonResponse<List<CartProductDto>>> getWishlist(String authorizationHeader) {
        if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")) {
            throw new UnauthorizedException("유효하지 않은 토큰 형식입니다.");
        }
        String token = authorizationHeader.substring(7);

        if (token.isBlank()) {
            throw new UnauthorizedException("토큰 내용이 비어있습니다.");
        }

        List<CartProductDto> cartResponse = cartService.getCartlist(token);

        CommonResponse<List<CartProductDto>> response = CommonResponse.<List<CartProductDto>>builder()
                .success(true)
                .message("장바구니 조회에 성공했습니다.")
                .data(cartResponse)
                .build();

        return ResponseEntity.ok(response);
    }
}
