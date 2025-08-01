package FreshBid.back.repository;

import FreshBid.back.entity.BidRecord;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.core.ZSetOperations;
import org.springframework.stereotype.Repository;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;

@Slf4j
@Repository
public class BidRedisRepositorySupport {

    private final RedisTemplate<String, String> redisTemplate;
    private final ObjectMapper objectMapper;

    private static final String BID_KEY_PREFIX = "auction:bids:";
    private static final long BID_TTL = 36000; // 10시간 (초 단위)

    public BidRedisRepositorySupport(@Qualifier("stringRedisTemplate") RedisTemplate<String, String> redisTemplate) {
        this.redisTemplate = redisTemplate;
        this.objectMapper = new ObjectMapper();
        this.objectMapper.registerModule(new JavaTimeModule());
    }

    /**
     * 입찰 기록을 Redis Sorted Set에 저장
     * Score: -bidPrice (내림차순 정렬을 위해 음수 사용)
     * Member: JSON 직렬화된 BidRecord
     */
    public void saveBid(BidRecord bidRecord) {
        if (bidRecord == null) {
            throw new IllegalArgumentException("BidRecord는 null일 수 없습니다.");
        }
        if (bidRecord.getAuctionId() == null) {
            throw new IllegalArgumentException("경매 ID는 null일 수 없습니다.");
        }
        if (bidRecord.getBidPrice() == null) {
            throw new IllegalArgumentException("입찰가는 null일 수 없습니다.");
        }
        
        try {
            String key = BID_KEY_PREFIX + bidRecord.getAuctionId();
            String memberJson = objectMapper.writeValueAsString(bidRecord);
            double score = -bidRecord.getBidPrice().doubleValue(); // 내림차순을 위해 음수

            // Sorted Set에 저장
            redisTemplate.opsForZSet().add(key, memberJson, score);

            // TTL 설정
            redisTemplate.expire(key, java.time.Duration.ofSeconds(BID_TTL));

            log.debug("입찰 저장 완료 - 경매 ID: {}, 입찰가: {}",
                     bidRecord.getAuctionId(), bidRecord.getBidPrice());

        } catch (JsonProcessingException e) {
            log.error("BidRecord JSON 직렬화 실패", e);
            throw new RuntimeException("입찰 저장 중 오류가 발생했습니다.", e);
        }
    }

    /**
     * 특정 경매의 상위 N개 입찰 조회
     */
    public List<BidRecord> getTopBids(Long auctionId, int count) {
        if (auctionId == null) {
            throw new IllegalArgumentException("경매 ID는 null일 수 없습니다.");
        }
        if (count < 0) {
            throw new IllegalArgumentException("조회할 개수는 0 이상이어야 합니다.");
        }
        
        String key = BID_KEY_PREFIX + auctionId;
        Set<String> bidJsons = redisTemplate.opsForZSet().range(key, 0, count - 1);

        return convertJsonsToBidRecords(bidJsons);
    }

    /**
     * 특정 경매의 최고가 입찰 조회
     */
    public BidRecord getHighestBid(Long auctionId) {
        if (auctionId == null) {
            throw new IllegalArgumentException("경매 ID는 null일 수 없습니다.");
        }
        
        String key = BID_KEY_PREFIX + auctionId;
        Set<String> bidJsons = redisTemplate.opsForZSet().range(key, 0, 0);

        if (bidJsons == null || bidJsons.isEmpty()) {
            return null;
        }

        String bidJson = bidJsons.iterator().next();
        return convertJsonToBidRecord(bidJson);
    }

    /**
     * 특정 경매의 모든 입찰 조회 (bidPrice 내림차순)
     */
    public List<BidRecord> getAllBidsByAuctionId(Long auctionId) {
        if (auctionId == null) {
            throw new IllegalArgumentException("경매 ID는 null일 수 없습니다.");
        }
        
        String key = BID_KEY_PREFIX + auctionId;
        Set<String> bidJsons = redisTemplate.opsForZSet().range(key, 0, -1);

        return convertJsonsToBidRecords(bidJsons);
    }

    /**
     * 특정 경매의 총 입찰 수 조회
     */
    public Long getBidCount(Long auctionId) {
        if (auctionId == null) {
            throw new IllegalArgumentException("경매 ID는 null일 수 없습니다.");
        }
        
        String key = BID_KEY_PREFIX + auctionId;
        Long count = redisTemplate.opsForZSet().count(key, Double.NEGATIVE_INFINITY, Double.POSITIVE_INFINITY);
        return count != null ? count : 0L;
    }

    /**
     * 특정 경매의 모든 입찰 데이터 삭제
     */
    public void deleteByAuctionId(Long auctionId) {
        if (auctionId == null) {
            throw new IllegalArgumentException("경매 ID는 null일 수 없습니다.");
        }
        
        String key = BID_KEY_PREFIX + auctionId;
        redisTemplate.delete(key);
        log.debug("경매 입찰 데이터 삭제 완료 - 경매 ID: {}", auctionId);
    }

    /**
     * JSON 배열을 BidRecord 리스트로 변환
     */
    private List<BidRecord> convertJsonsToBidRecords(Set<String> bidJsons) {
        List<BidRecord> bidRecords = new ArrayList<>();
        
        if (bidJsons == null || bidJsons.isEmpty()) {
            return bidRecords;
        }

        for (String bidJson : bidJsons) {
            if (bidJson != null && !bidJson.trim().isEmpty()) {
                BidRecord bidRecord = convertJsonToBidRecord(bidJson);
                if (bidRecord != null) {
                    bidRecords.add(bidRecord);
                }
            }
        }

        return bidRecords;
    }

    /**
     * JSON 문자열을 BidRecord 객체로 변환
     */
    private BidRecord convertJsonToBidRecord(String bidJson) {
        if (bidJson == null || bidJson.trim().isEmpty()) {
            log.warn("JSON 문자열이 null이거나 비어있습니다.");
            return null;
        }
        
        try {
            return objectMapper.readValue(bidJson, BidRecord.class);
        } catch (JsonProcessingException e) {
            log.error("BidRecord JSON 역직렬화 실패: {}", bidJson, e);
            return null;
        }
    }
}