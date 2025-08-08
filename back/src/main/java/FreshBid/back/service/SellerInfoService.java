package FreshBid.back.service;

import FreshBid.back.dto.live.LiveBasicResponseDto;
import FreshBid.back.dto.live.LiveResponseDto;
import FreshBid.back.dto.live.SellerLiveFilterRequestDto;
import FreshBid.back.dto.product.ProductResponseDto;
import FreshBid.back.dto.user.SellerBasicInfoDto;
import FreshBid.back.repository.UserRepositorySupport;
import org.springframework.data.domain.Page;

public interface SellerInfoService {
    public SellerBasicInfoDto getBasicInfo(Long userId);

    public Page<LiveBasicResponseDto> getLives(SellerLiveFilterRequestDto sellerLiveFilterRequestDto);

    //TODO: 상품 조회 서비스 추가된 후 카테고리, 페이지, sortSpec 필터 Request 추가해서 구현
    public Page<ProductResponseDto> getProductsBySellerId(Long sellerId, Integer page);
}
