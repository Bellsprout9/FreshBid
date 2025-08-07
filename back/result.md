# 주문 생성
> Controller 없음
1. 경매 확정되면 낙찰 처리와 동시에, OrderService의 createOrder 호출 (BidServiceImpl:166에서 호출)
2. createOrder에서 주문 생성 (OrderServiceImpl:44-107)
   - AuctionHistory와 연관된 Auction, User 정보 조회
   - 중복 주문 방지 검증
   - Order 엔티티 생성 (상태: WAITING)
   - AuctionHistory Action을 '결제완료'로 변경
3. OrderStatusChangedEvent 발행으로 OrderEventListener에서 이메일 발송 (OrderEventListener:32-35)
> Return : boolean - 성공 여부


# 주문 상태 수정
1. 결제처리, 배송처리 등등 주문 진행 상태 변경
   - 실제 결제, 배송 등은 보류
   - Controller로 상태 수정 (OrderController:36-42, OrderControllerImpl:34-55)

2. 상태 전환 규칙:
   - 구매자(ROLE_CUSTOMER):
     - WAITING → CANCELLED (취소)
     - PAID/SHIPPED/COMPLETED → PENDING (환불 요청)

   - 판매자(ROLE_SELLER):
     - WAITING → CANCELLED
     - PAID → SHIPPED, REFUNDED
     - SHIPPED → COMPLETED, REFUNDED  
     - COMPLETED → REFUNDED
     - PENDING → PAID, REFUNDED
   - 관리자(ROLE_ADMIN): 전체 가능

3. OrderService에서 수정 (OrderServiceImpl:109-157)
4. OrderStatusChangedEvent 발행으로 이메일 발송 (OrderEventListener:32-35)
5. Controller로 처리 완료된 OrderResponseDto 전달

### 주문 취소/환불 요청
> Controller에서 사용자의 취소/환불 요청 받기 (OrderController:36-42)
- 현재 상태에 따라 프론트에서 맞게 보내줘야하고, 안맞으면 리젝
  - WAITING → 취소 요청 → CANCELLED
  - PAID → 환불 요청 → PENDING  
  - SHIPPED → 환불 요청 → PENDING
  - COMPLETED → 환불 요청 → PENDING
  - PENDING → 불가
  - CANCELLED → 불가
  - REFUNDED → 불가

1. 환불처리, 취소처리 등등 주문 진행 상태 변경
   - 실제 환불 등은 보류
2. OrderService에서 수정 (OrderServiceImpl:109-157)
3. OrderStatusChangedEvent 발행으로 이메일 발송 (구매/판매자 모두, OrderEventListener:32-35)
4. Controller로 처리된 OrderResponseDto 전달

### 주문 취소 후 처리
0. Controller 없이 내부 로직 (CANCELLED, REFUNDED되면 이벤트로 즉시 실행, OrderEventListener:38-49)
1. 현재 Order의 AuctionHistory를 '포기'로 변경
2. OrderService에서 차순위 입찰자 조회 (processNextBidder, OrderServiceImpl:218-275)
3-1. 조회된 값 없으면 유찰 처리 → 판매자 메일 발송 후 종료 (실제 이메일 구현은 TODO)
3-2. 조회된 값 있으면 차순위를 '낙찰'로 변경 후 주문 생성 로직 재귀 호출
=================


===== 주문 조회 =====
1. 주문 상세 조회: GET /orders/{orderId} (OrderController:51-56)
   - 구매자, 판매자, 관리자만 접근 가능
   - OrderDetailResponseDto 반환 (허용 가능한 상태 전환 목록 포함)

2. 사용자별 주문 목록 조회: GET /orders (OrderController:64-67)  
   - 구매자: 구매한 주문 목록
   - 판매자: 판매한 주문 목록
   - 관리자: 전체 주문 목록

3. 경매별 주문 조회: GET /orders/auction/{auctionId} (OrderController:75-80)
   - 관리자 또는 해당 경매의 판매자만 접근 가능
=================