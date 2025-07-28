package FreshBid.back.service.impl;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import FreshBid.back.dto.cart.CartProductDto;
import FreshBid.back.entity.AuctionHistory;
import FreshBid.back.entity.User;
import FreshBid.back.repository.AuctionHistoryRepositorySupport;
import FreshBid.back.repository.UserRepositorySupport;
import FreshBid.back.service.CartService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class CartServiceImpl implements CartService {

    private final FreshBid.back.util.JwtTokenProvider jwtTokenProvider;
    private final UserRepositorySupport userRepositorySupport;
    private final AuctionHistoryRepositorySupport auctionHistoryRepositorySupport;

    @Override
    @Transactional(readOnly = true)
    public List<CartProductDto> getCartlist(String token) {
        String username = jwtTokenProvider.extractUsername(token);
        log.info("Extracted username: {}", username);

        User user = userRepositorySupport.findByUsername(username);
        if (user == null) {
            throw new IllegalArgumentException("해당 사용자를 찾을 수 없습니다.");
        }
        List<AuctionHistory> auctionHistories = auctionHistoryRepositorySupport
                .findByActionAndUser_Id(AuctionHistory.AuctionAction.낙찰, user.getId());
        log.info("Found {} successful bids for user {}", auctionHistories.size(), user.getId());
        // DTO 리스트를 직접 반환
        return auctionHistories.stream()
                .map(CartProductDto::fromEntity)
                .collect(Collectors.toList());
    }
}
