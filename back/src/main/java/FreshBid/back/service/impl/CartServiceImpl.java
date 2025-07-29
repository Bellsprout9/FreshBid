package FreshBid.back.service.impl;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import FreshBid.back.dto.cart.CartProductDto;
import FreshBid.back.entity.AuctionHistory;
import FreshBid.back.repository.AuctionHistoryRepositorySupport;
import FreshBid.back.service.CartService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class CartServiceImpl implements CartService {

    private final AuctionHistoryRepositorySupport auctionHistoryRepositorySupport;

    @Override
    @Transactional(readOnly = true)
    public List<CartProductDto> getCartlist(Long userId) {
        List<CartProductDto> auctionHistories = auctionHistoryRepositorySupport
                .findAuctionHistoryByUserId(AuctionHistory.AuctionAction.낙찰, userId);

        // DTO 리스트를 직접 반환
        return auctionHistories.stream()
                .collect(Collectors.toList());
    }
}
