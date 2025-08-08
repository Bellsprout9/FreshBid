package FreshBid.back.service.impl;

import FreshBid.back.dto.SellerQna.SellerQnaResponseDto;
import FreshBid.back.dto.SellerReview.SellerReviewResponseDto;
import FreshBid.back.dto.SellerReview.SellerReviewSearchRequestDto;
import FreshBid.back.dto.live.LiveBasicResponseDto;
import FreshBid.back.dto.live.LiveResponseDto;
import FreshBid.back.dto.live.SellerLiveFilterRequestDto;
import FreshBid.back.dto.product.ProductResponseDto;
import FreshBid.back.dto.user.SellerBasicInfoDto;
import FreshBid.back.entity.SellerReview;
import FreshBid.back.exception.NotFoundException;
import FreshBid.back.repository.*;
import FreshBid.back.service.SellerInfoService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class SellerInfoServiceImpl implements SellerInfoService {

    private final UserRepositorySupport userRepositorySupport;
    private final LiveRepositorySupport liveRepositorySupport;
    private final ProductRepositorySupport productRepositorySupport;
    private final SellerReviewRepositorySupport sellerReviewRepositorySupport;
    private final SellerQnaRepositorySupport sellerQnaRepositorySupport;
    //TODO: 판매자 후기(Review) 불러오기

    @Override
    public SellerBasicInfoDto getBasicInfo(Long userId){
        return userRepositorySupport.getSellerBasicInfoById(userId)
                .orElseThrow(() -> new NotFoundException("해당 판매자가 존재하지 않습니다."));
    }

    @Override
    public Page<LiveBasicResponseDto> getLives(SellerLiveFilterRequestDto sellerLiveFilterRequestDto){
        return liveRepositorySupport.searchSellerLives(sellerLiveFilterRequestDto);
    }

    @Override
    public Page<ProductResponseDto> getProductsBySellerId(Long sellerId, Integer page) {
        Pageable pageable = PageRequest.of(page, 8);

        return productRepositorySupport.getProductsBySellerId(sellerId, pageable);
    }

    public Page<SellerReviewResponseDto> getSellerReviewsBySellerId(Long sellerId, Integer page) {
        SellerReviewSearchRequestDto request = new SellerReviewSearchRequestDto();

        request.setSellerId(sellerId);
        request.setPage(page);

        Page<SellerReview> reviews = sellerReviewRepositorySupport.search(request);
        return reviews.map(SellerReviewResponseDto::from);
    }

    public Page<SellerQnaResponseDto> getSellerQnasBySellerId(Long sellerId, Integer page) {

    }
}
