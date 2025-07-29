package FreshBid.back.service;

import FreshBid.back.dto.bookmark.LiveBookmarkResponseDto;
import FreshBid.back.dto.bookmark.SellerBookmarkResponseDto;
import FreshBid.back.entity.User;

import java.util.List;

public interface BookmarkService {

    public void addLiveBookmark(Long liveId, User user);

    public List<LiveBookmarkResponseDto> getLiveBookmarks(Long userId);

    public void deleteLiveBookmark(Long bookmarkId);

    public void addSellerBookmark(Long sellerId, User user);

    public List<SellerBookmarkResponseDto> getSellerBookmarks(Long userId);

    public void deleteSellerBookmark(Long bookmarkId);
}
