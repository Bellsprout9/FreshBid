# 라이브 경매 시스템 구현 계획

## 📋 현재 상황 분석

### 기존 엔티티 분석 결과
- **Auction 엔티티**: Live와 연관관계 설정됨, Status enum (SCHEDULED, IN_PROGRESS, ENDED, FAILED)
- **Live 엔티티**: 판매자와 연관, 시작/종료 시간 관리, 경매 목록 보유
- **Redis 설정**: 현재 프로젝트에 Redis 의존성이 없음 → Redis 의존성 추가 필요
- **데이터베이스**: auction_history 테이블에 입찰/낙찰 상태 관리

## 🎯 구현 목표

1. **Live 시작/종료 프로세스**: 판매자가 WebRTC 세션 시작/종료 (TODO 주석으로 처리)
2. **WebRTC 세션 정보 제공**: 소비자들이 Live에 접속할 수 있는 세션 정보 반환
3. **경매 시작/종료 관리**: Live 시간대 내에서 개별 경매 제어
4. **실시간 입찰 시스템**: Redis 기반 임시 저장 + MySQL 최종 저장
5. **낙찰 처리**: 경매 종료 시 최고가 자동 낙찰 처리

## 🏗️ 아키텍처 구조

### 도메인별 책임 분리

#### LiveController & LiveService
- **Live 세션 관리**: WebRTC 세션 시작/종료
- **Live 상태 관리**: Live 진행 상태 조회
- **소비자 접속 지원**: WebRTC 세션 정보 제공

#### BidController & BidService
- **입찰 처리**: 실시간 입찰 접수 및 Redis 저장
- **입찰 현황 관리**: 현재 입찰 목록 및 최고가 조회
- **낙찰 처리**: 경매 종료 시 Redis → MySQL 이관 및 낙찰 결정

#### AuctionController & AuctionService
- **경매 제어**: 개별 경매 시작/종료 (상태 변경)
- **경매 정보 관리**: 기존 CRUD 기능 유지

## 🔧 구현 계획

### 1단계: 의존성 및 설정 추가
- **build.gradle**: Redis 의존성 추가
- **application.properties**: Redis 연결 설정
- **RedisConfig**: Redis 설정 클래스 생성

### 2단계: 입찰 관련 엔티티 및 DTO 생성
- **BidRecord 엔티티**: Redis 저장용 입찰 데이터 모델
- **BidRequestDto**: 입찰 요청 DTO
- **BidResponseDto**: 입찰 응답 DTO
- **WebRTCSessionDto**: WebRTC 세션 정보 DTO

### 3단계: Live 관리 기능 확장
- **LiveController 확장**: WebRTC 세션 관리 API 추가
- **LiveService 확장**: WebRTC 세션 정보 관리 로직 추가

### 4단계: 입찰 처리 시스템 구현
- **BidController**: 입찰 및 입찰 관리 전용 컨트롤러 생성
- **BidService**: Redis 기반 입찰 처리 및 낙찰 로직 구현
- **BidRedisRepository**: Redis 입찰 데이터 저장소

### 5단계: 경매 제어 기능 확장
- **AuctionService 확장**: 경매 시작/종료 상태 관리

## 📁 생성/수정 파일 목록

### 설정 파일
- `build.gradle` (Redis 의존성 추가)
- `application-*.properties` (Redis 설정)
- `config/RedisConfig.java` (새로 생성)

### 입찰 도메인 (새로 생성)
- `entity/BidRecord.java` (Redis 저장용)
- `dto/bid/BidRequestDto.java`
- `dto/bid/BidResponseDto.java`
- `dto/bid/BidStatusDto.java`
- `controller/BidController.java`
- `controller/impl/BidControllerImpl.java`
- `service/BidService.java`
- `service/impl/BidServiceImpl.java`
- `repository/BidRedisRepository.java`

### Live 도메인 확장
- `dto/live/WebRTCSessionDto.java` (새로 생성)
- `controller/impl/LiveControllerImpl.java` (기존 파일 확장)
- `service/impl/LiveServiceImpl.java` (기존 파일 확장)

### 경매 도메인 확장
- `controller/impl/AuctionControllerImpl.java` (기존 파일 확장)
- `service/impl/AuctionServiceImpl.java` (기존 파일 확장)

## 🚀 API 엔드포인트 설계

### Live 관리 API (LiveController)
```
POST /api/live/{liveId}/start
- 설명: Live 시작 및 WebRTC 세션 초기화
- 권한: 해당 Live의 판매자만 가능
- 응답: Live 시작 성공/실패 결과

POST /api/live/{liveId}/stop
- 설명: Live 종료 및 WebRTC 세션 종료
- 권한: 해당 Live의 판매자만 가능
- 응답: Live 종료 성공/실패 결과

GET /api/live/{liveId}/session
- 설명: WebRTC 세션 정보 조회 (소비자용)
- 권한: 모든 사용자 (Live가 진행중인 경우만)
- 응답: WebRTC 연결에 필요한 세션 정보

GET /api/live/{liveId}/status
- 설명: Live 현재 상태 조회
- 권한: 모든 사용자
- 응답: Live 진행 상태 및 활성 경매 목록
```

### 입찰 관리 API (BidController)
```
POST /api/auction/{auctionId}/bid
- 설명: 입찰 제출
- 권한: 로그인한 소비자
- 요청: { "bidPrice": 15000 }
- 응답: 입찰 성공/실패 및 현재 순위

GET /api/auction/{auctionId}/bids
- 설명: 현재 입찰 현황 조회
- 권한: 모든 사용자
- 응답: 실시간 입찰 목록 및 현재 최고가

POST /api/auction/{auctionId}/finalize
- 설명: 경매 낙찰 처리 (BidService에서 호출)
- 권한: 시스템 내부 호출
- 응답: 낙찰 결과 및 최종 가격
```

### 경매 제어 API (AuctionController)
```
POST /api/auction/{auctionId}/start
- 설명: 개별 경매 시작
- 권한: 해당 Live의 판매자만 가능
- 응답: 경매 시작 성공/실패 결과

POST /api/auction/{auctionId}/end
- 설명: 개별 경매 종료 (BidService 낙찰 처리 호출)
- 권한: 해당 Live의 판매자만 가능
- 응답: 경매 종료 성공/실패 결과
```

## 🔄 주요 플로우

### Live 시작 프로세스 (LiveService)
1. 판매자가 Live 상세 페이지에서 "시작" 버튼 클릭
2. 현재 시간이 Live 시작/종료 시간 범위 내 확인
3. WebRTC 세션 초기화 (TODO 주석으로 처리)
4. Live 상태를 "진행중"으로 변경
5. WebRTC 세션 정보를 Redis에 저장

### 소비자 Live 접속 프로세스 (LiveService)
1. 소비자가 Live 상세 페이지 접속
2. GET /api/live/{liveId}/session 호출하여 WebRTC 세션 정보 획득
3. 프론트엔드에서 WebRTC 세션 정보를 이용해 Live 스트리밍 연결

### 경매 시작 프로세스 (AuctionService)
1. Live 진행 중 판매자가 특정 경매 시작
2. 경매 상태를 IN_PROGRESS로 변경
3. Redis에 경매 진행 상태 저장

### 입찰 처리 프로세스 (BidService)
1. `POST /api/auction/{auctionId}/bid` 요청 수신
2. 경매 진행 중 상태 확인
3. 입찰 데이터를 Redis에 임시 저장
4. 실시간 입찰 현황 반환

### 경매 종료 및 낙찰 프로세스 (AuctionService → BidService)
1. 판매자가 경매 종료 요청
2. AuctionService에서 경매 상태를 ENDED로 변경
3. BidService.finalizeBids() 호출
4. Redis 데이터를 MySQL로 이관하며 최고가 낙찰 처리

## 📊 데이터 모델

### WebRTC 세션 정보 DTO
```java
public class WebRTCSessionDto {
    private String sessionId;      // WebRTC 세션 ID
    private String signalServerUrl; // 시그널링 서버 URL
    private String streamKey;       // 스트림 키
    private Map<String, Object> iceServers; // ICE 서버 정보
    private String rtcConfiguration; // RTC 설정 정보
    // TODO: 실제 WebRTC 구현 시 필요한 추가 필드들
}
```

### 입찰 관련 DTO
```java
public class BidRequestDto {
    private Long bidPrice;
}

public class BidResponseDto {
    private Long bidId;
    private Long auctionId;
    private Long userId;
    private Long bidPrice;
    private LocalDateTime bidTime;
    private Integer currentRank;
    private Boolean isHighest;
}
```

### Redis 저장 구조
```
Key: "auction:{auctionId}:bids"
Value: List<BidRecord>
- userId: Long (입찰자 ID)
- bidPrice: Long (입찰 가격)
- bidTime: LocalDateTime (입찰 시간)

Key: "auction:{auctionId}:status"
Value: String (경매 상태: "진행중", "종료")

Key: "auction:{auctionId}:highest"
Value: BidRecord (현재 최고가 입찰)

Key: "live:{liveId}:session"
Value: WebRTCSessionInfo (WebRTC 세션 정보)

Key: "live:{liveId}:status"
Value: String (Live 상태: "진행중", "종료")
```

### MySQL 저장 구조 (기존 auction_history 테이블 활용)
```sql
-- 입찰 기록 저장 (BidService에서 처리)
INSERT INTO auction_history (ac_id, buy_id, action, action_time, price)
VALUES (?, ?, '입찰', ?, ?);

-- 낙찰 처리 (BidService에서 처리)
UPDATE auction_history 
SET action = '낙찰' 
WHERE ac_id = ? AND buy_id = ? AND price = ?;
```

## ⚠️ 주의사항 및 고려사항

### 1. 도메인 간 의존성 관리
- AuctionService → BidService 단방향 의존성 유지
- LiveService는 독립적으로 WebRTC 세션 관리
- 순환 의존성 방지를 위한 인터페이스 활용

### 2. WebRTC 세션 관리 (LiveService)
- WebRTC 구현은 TODO 주석으로 처리하되, 세션 정보 반환 구조는 완성
- 실제 WebRTC 라이브러리 적용 시 쉽게 교체 가능한 구조로 설계
- 세션 정보는 Redis에 임시 저장하여 확장성 고려

### 3. 입찰 처리 (BidService)
- Redis 기반 입찰 처리 시 동시성 이슈 고려
- 낙찰 처리 시 트랜잭션 격리 수준 설정
- Redis → MySQL 이관 시 데이터 손실 방지

### 4. 성능 최적화
- Redis 키 만료 시간 설정으로 메모리 관리
- 대용량 입찰 데이터 배치 처리
- 도메인별 캐싱 전략 수립

### 5. 보안 및 권한
- 판매자 권한 검증 강화
- 입찰 데이터 무결성 검증
- WebRTC 세션 정보 접근 권한 관리

### 6. 에러 처리
- 도메인 간 호출 실패 시 대응 방안
- Redis 연결 실패 시 MySQL 직접 저장 대안
- Live 중단 시 진행 중인 경매 처리 방안

## 🎬 WebRTC 구현 방향 (LiveService)

### 현재 단계 (TODO 주석 처리)
```java
// TODO: WebRTC 세션 초기화
// WebRTC 서버와 연결하여 새로운 세션 생성
// String sessionId = webRTCService.createSession(liveId);
// return new WebRTCSessionDto(sessionId, signalServerUrl, streamKey);
```

이 구조로 각 도메인의 책임이 명확하게 분리되어 유지보수성과 확장성이 향상됩니다.