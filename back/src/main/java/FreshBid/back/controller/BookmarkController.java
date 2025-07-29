package FreshBid.back.controller;

import FreshBid.back.dto.user.FreshBidUserDetails;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@Tag(name = "찜 CRUD", description = "회원(소비자)이 찜한 판매자와 라이브를 관리합니다.")
@RequestMapping("/bookmark")
public interface BookmarkController {

    @GetMapping("/seller")
    public ResponseEntity<?> getFavoriteSellers(@AuthenticationPrincipal FreshBidUserDetails userDetails);

    @PostMapping("/seller/{id}")
    public ResponseEntity<?> addFavoriteSeller(@AuthenticationPrincipal FreshBidUserDetails userDetails,
                                               @PathVariable("id") Long sellerId);

    @DeleteMapping("/seller/{id}")
    public ResponseEntity<?> removeFavoriteSeller(@AuthenticationPrincipal FreshBidUserDetails userDetails,
                                               @PathVariable("id") Long sellerBookmarkId);

    @GetMapping("/live")
    public ResponseEntity<?> getFavoriteAuctionLives(@AuthenticationPrincipal FreshBidUserDetails userDetails);

    @PostMapping("/live/{id}")
    public ResponseEntity<?> addFavoriteAuctionLive(@AuthenticationPrincipal FreshBidUserDetails userDetails,
                                                    @PathVariable("id") Long liveId);

    @DeleteMapping("/live/{id}")
    public ResponseEntity<?> removeFavoriteAuctionLive(@AuthenticationPrincipal FreshBidUserDetails userDetails,
                                                       @PathVariable("id") Long liveBookmarkId);
}
