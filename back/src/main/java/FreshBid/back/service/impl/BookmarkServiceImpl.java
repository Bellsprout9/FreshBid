package FreshBid.back.service.impl;

import FreshBid.back.dto.bookmark.LiveBookmarkResponseDto;
import FreshBid.back.dto.bookmark.SellerBookmarkResponseDto;
import FreshBid.back.entity.Live;
import FreshBid.back.entity.LiveBookmark;
import FreshBid.back.entity.SellerBookmark;
import FreshBid.back.entity.User;
import FreshBid.back.exception.NotFoundException;
import FreshBid.back.repository.*;
import FreshBid.back.service.BookmarkService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class BookmarkServiceImpl implements BookmarkService {

    private final SellerBookmarkRepository sellerBookmarkRepository;

    private final SellerBookmarkRepositorySupport sellerBookmarkRepositorySupport;

    private final LiveBookmarkRepository liveBookmarkRepository;

    private final LiveBookmarkRepositorySupport liveBookmarkRepositorySupport;

    private final LiveRepository liveRepository;

    private final UserRepository userRepository;
    @Override
    @Transactional
    public void addLiveBookmark(Long liveId, User user) {
        Live targetLive = liveRepository.findById(liveId)
                .orElseThrow(() -> new NotFoundException("해당 아이디의 라이브가 존재하지 않습니다."));

        LiveBookmark liveBookmark = LiveBookmark.of(targetLive, user);
        liveBookmarkRepository.save(liveBookmark);
    }

    @Override
    @Transactional(readOnly = true)
    public List<LiveBookmarkResponseDto> getLiveBookmarks(Long userId) {
        return liveBookmarkRepositorySupport.findByUserId(userId);
    }

    @Override
    @Transactional
    public void deleteLiveBookmark(Long bookmarkId) {
        LiveBookmark bookmark = liveBookmarkRepository.findById(bookmarkId)
                .orElseThrow(() -> new NotFoundException("해당 아이디의 라이브 찜이 존재하지 않습니다."));

        liveBookmarkRepository.delete(bookmark);
    }

    @Override
    @Transactional
    public void addSellerBookmark(Long sellerId, User user) {
        User seller = userRepository.findById(sellerId)
                .orElseThrow(() -> new NotFoundException("해당 아이디의 유저가 존재하지 않습니다."));

        SellerBookmark sellerBookmark = SellerBookmark.of(seller, user);
        sellerBookmarkRepository.save(sellerBookmark);
    }

    @Override
    @Transactional(readOnly = true)
    public List<SellerBookmarkResponseDto> getSellerBookmarks(Long userId) {
        return sellerBookmarkRepositorySupport.findByUserId(userId);
    }

    @Override
    @Transactional
    public void deleteSellerBookmark(Long bookmarkId) {
        SellerBookmark sellerBookmark = sellerBookmarkRepository.findById(bookmarkId)
                .orElseThrow(() -> new NotFoundException("해당 아이디의 판매자 찜이 존재하지 않습니다."));

        sellerBookmarkRepository.delete(sellerBookmark);
    }
}
