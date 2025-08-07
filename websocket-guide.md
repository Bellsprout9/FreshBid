# WebSocket JWT 인증 가이드 (2025.08.07 기준)

## **주요 변경사항**
| **항목** | **Legacy** | **현재 (JWT 인증)** |
|----------|------------|---------------------|
| 연결 방식 | `ws://localhost:8080/call` | `ws://localhost:8080/call?token={JWT토큰}` |
| 인증 | 없음 | JWT 토큰 필수 |
| 사용자 식별 | 세션 ID 기반 | 인증된 사용자 정보 기반 |
| 권한 체크 | 클라이언트 요청 기반 | 서버 사이드 검증 |
| 응답 구조 | 타입별 개별 응답 | success/message 통합 응답 |

***

## **JWT 인증 방식**

### **토큰 전달 방법**
- **서버 인터셉터 처리 순서**: Authorization 헤더 우선 시도 → 쿼리 파라미터 fallback
- **실제 브라우저 사용법**: `ws://localhost:8080/call?token={JWT토큰}` (쿼리 파라미터만 가능)
- **Authorization 헤더**: 서버는 지원하지만 브라우저 WebSocket API 제한으로 설정 불가
- **토큰 소스**: `useUserStore.getState().accessToken`

### **인증 실패 처리**
- **연결 거부**: JWT 토큰 없음/만료/유효하지 않음
- **세션 종료**: 인증되지 않은 연결 자동 차단
- **로그 기록**: 인증 실패 시 서버 로그 남김

### **세션 관리**
- **사용자 정보 저장**: `session.attributes.userDetails` (FreshBidUserDetails)
- **권한 확인**: 세션에서 사용자 ID, 역할(ROLE_SELLER/ROLE_BUYER) 추출
- **자동 검증**: 모든 메시지 처리 시 인증된 사용자 정보 활용

***

## **프론트엔드 수정 가이드**

### **WebSocket 연결 코드 수정**
**기존 방식**
```typescript
const ws = new WebSocket(SIGNALING_SERVER_URL);
```

**수정 방식**
```typescript
import { useUserStore } from "../stores/useUserStore";

const connectWebSocket = () => {
  const token = useUserStore.getState().accessToken;
  if (!token) {
    console.error("JWT 토큰이 없습니다");
    return;
  }
  
  const wsUrl = `${SIGNALING_SERVER_URL}?token=${token}`;
  const ws = new WebSocket(wsUrl);
};
```

### **에러 처리 강화**
- **연결 거부 감지**: `ws.onclose` 이벤트에서 code 1006 또는 즉시 닫힘 처리
- **토큰 갱신**: 인증 실패 시 `/util/check-token` GET 요청으로 새 토큰 획득
- **재연결 로직**: 토큰 갱신 후 자동 재연결, 기타 오류는 3초 후 재시도

### **토큰 갱신 처리 예제**
```typescript
ws.onclose = async (e) => {
  console.log("🔌 WebSocket CLOSED", e.code, e.reason);
  
  // 인증 관련 에러 (1006: 비정상 종료, 즉시 닫힘)
  if (e.code === 1006) {
    console.warn("⚠️ 인증 실패 감지, 토큰 갱신 시도");
    try {
      // 새 토큰 요청
      const response = await axiosInstance.get('/util/check-token');
      if (response.status === 200) {
        console.log("✅ 토큰 갱신 성공, 재연결 시도");
        setTimeout(connectWebSocket, 1000);
      }
    } catch (error) {
      console.error("❌ 토큰 갱신 실패:", error);
      // 로그인 페이지 리디렉션 등 처리
    }
    return;
  }
  
  // 기타 연결 오류는 재연결 시도
  if (e.code !== 1000) {
    setTimeout(connectWebSocket, 3000);
  }
};
```

### **메시지 응답 처리 수정**
- **성공/실패 구분**: response.success 필드 확인
- **에러 메시지 표시**: response.message 활용
- **타입별 처리**: startAuctionResult, stopAuctionResult, submitBidResult 등

***

## **권한 및 메시지 구조**

### **사용자 역할별 권한**
| **기능** | **호스트 (판매자)** | **참가자 (구매자)** |
|----------|---------------------|---------------------|
| 라이브 시작 | ✅ (본인 라이브만) | ❌ |
| 라이브 참여 | ❌ | ✅ |
| 경매 시작/종료 | ✅ | ❌ |
| 입찰 제출 | ❌ | ✅ |

### **권한 검증 로직**
- **호스트 권한**: `user.id === live.seller_id` + 라이브 시간 체크
- **판매자 제한**: `user.role === ROLE_SELLER`인 경우 라이브 참여 및 입찰 불가
- **시간 제한**: 라이브 시작 1시간 전 ~ 종료 시간까지만 호스트 시작 가능

***

## **메시지 타입별 Request/Response**

### **WebRTC 스트리밍**

#### **호스트 스트리밍 시작**
```json
{
  "type": "host",
  "roomId": 1,
  "sdpOffer": "v=0\r\no=alice 2890844526..."
}
```

#### **호스트 시작 응답**
**성공 시**
```json
{
  "type": "startResponse",
  "sdpAnswer": "v=0\r\no=bob 2890844527..."
}
```

**실패 시 (권한 없음)**
```json
{
  "type": "startResponse",
  "success": false,
  "message": "라이브 시작 권한이 없습니다."
}
```

**실패 시 (라이브 없음)**
```json
{
  "type": "startResponse",
  "success": false,
  "message": "Live Not Found"
}
```

**실패 시 (시간 제한)**
```json
{
  "type": "startResponse",
  "success": false,
  "message": "라이브 시작 가능한 시간이 아닙니다. 등록된 시작시간 1시간 전부터 시작 가능합니다."
}
```

#### **참가자 스트리밍 참여**
```json
{
  "type": "participant",
  "roomId": 1,
  "sdpOffer": "v=0\r\no=charlie 2890844528..."
}
```

#### **참가자 참여 응답**
**성공 시**
```json
{
  "type": "startResponse",
  "sdpAnswer": "v=0\r\no=dave 2890844529..."
}
```

**실패 시 (판매자 참여 불가)**
```json
{
  "type": "error",
  "success": false,
  "message": "판매자는 라이브에 참가할 수 없습니다."
}
```

**실패 시 (호스트 없음)**
```json
{
  "type": "error",
  "message": "No host available in room."
}
```

### **경매 관리**

#### **경매 시작 (호스트 전용)**
```json
{
  "type": "startAuction",
  "roomId": 1,
  "auctionId": 17
}
```

#### **경매 시작 응답**
**성공 시 (호스트 + 모든 참가자에게 브로드캐스트)**
```json
{
  "type": "startAuctionResult",
  "success": true,
  "message": "경매 시작 성공"
}
```

**실패 시 (호스트에게만)**
```json
{
  "type": "startAuctionResult",
  "success": false,
  "message": "이미 진행 중인 경매입니다."
}
```

**실패 시 (라이브 미시작)**
```json
{
  "type": "error",
  "success": false,
  "message": "라이브가 시작되지 않았습니다."
}
```

**실패 시 (권한 없음)**
```json
{
  "type": "error",
  "success": false,
  "message": "호스트만 경매를 시작할 수 있습니다."
}
```

#### **경매 종료 (호스트 전용)**
```json
{
  "type": "stopAuction",
  "auctionId": 17
}
```

#### **경매 종료 응답**
**성공 시 (호스트 + 모든 참가자에게 브로드캐스트)**
```json
{
  "type": "stopAuctionResult",
  "success": true,
  "message": "경매 종료에 성공했습니다."
}
```

**성공 시 (입찰 없음, 호스트 + 모든 참가자에게)**
```json
{
  "type": "stopAuctionResult",
  "success": true,
  "message": "경매 종료에 성공했습니다. 입찰 내역이 존재하지 않습니다."
}
```

**실패 시 (호스트에게만)**
```json
{
  "type": "stopAuctionResult",
  "success": false,
  "message": "경매가 진행중이 아닙니다."
}
```

**실패 시 (권한 없음)**
```json
{
  "type": "error",
  "success": false,
  "message": "호스트만 경매를 종료할 수 있습니다."
}
```

### **입찰 관리**

#### **입찰 제출 (참가자 전용)**
```json
{
  "type": "submitBid",
  "auctionId": 17,
  "bidPrice": 55000
}
```

#### **입찰 제출 응답**
**성공 시 (입찰자 + 호스트에게만)**
```json
{
  "type": "submitBidResult",
  "success": true,
  "message": "입찰 성공"
}
```

**실패 시 (입찰자에게만)**
```json
{
  "type": "submitBidResult",
  "success": false,
  "message": "현재 최고가보다 높은 금액을 입력해주세요."
}
```

**실패 시 (판매자 입찰 시도)**
```json
{
  "type": "error",
  "success": false,
  "message": "판매자는 경매에 참여할 수 없습니다."
}
```

#### **입찰 상태 업데이트 (스케줄러가 호스트 + 모든 참가자에게 브로드캐스트)**
```json
{
  "type": "bidStatusUpdate",
  "auctionId": 17,
  "status": "IN_PROGRESS",
  "currentHighestPrice": 55000,
  "bidListJson": "[{\"bidId\":123,\"auctionId\":17,\"userId\":0,\"userNickName\":\"홍*동\",\"bidPrice\":55000,\"bidTime\":\"2025-08-04T14:32:20\"}]",
  "highestBidJson": "{\"bidId\":123,\"auctionId\":17,\"userId\":0,\"userNickName\":\"홍*동\",\"bidPrice\":55000,\"bidTime\":\"2025-08-04T14:32:20\"}"
}
```

### **ICE Candidate 교환**

#### **ICE Candidate 수신**
```json
{
  "type": "iceCandidate",
  "candidate": {
    "candidate": "candidate:1 1 UDP 2130706431 192.168.1.100 54400 typ host",
    "sdpMid": "audio",
    "sdpMLineIndex": 0
  }
}
```

#### **ICE Candidate 전송**
```json
{
  "type": "onIceCandidate",
  "roomId": 1,
  "candidate": {
    "candidate": "candidate:1 1 UDP 2130706431 192.168.1.100 54400 typ host",
    "sdpMid": "audio", 
    "sdpMLineIndex": 0
  }
}
```

### **연결 관리**

#### **연결 종료**
```json
{
  "type": "stop",
  "roomId": 1
}
```

#### **참가자 상태 알림**

**새 참가자 입장 (호스트에게 알림)**
```json
{
  "type": "newParticipantArrived",
  "userId": "세션-ID"
}
```

**참가자 개별 퇴장 (호스트에게 알림)**
```json
{
  "type": "leaveParticipant", 
  "userId": "세션-ID"
}
```

**호스트 종료 (모든 참가자에게 알림)**
```json
{
  "type": "leaveParticipant"
}
```

***

## **에러 처리 및 예외 상황**

### **인증 관련 에러**
- **토큰 없음**: WebSocket 연결 즉시 차단
- **토큰 만료**: 연결 차단, 로그인 재요구
- **권한 부족**: 각 액션별 개별 에러 응답

### **권한 위반 에러**
- **라이브 미시작 상태**: `"라이브가 시작되지 않았습니다."`
- **호스트 아닌 사용자의 경매 시작**: `"호스트만 경매를 시작할 수 있습니다."`
- **호스트 아닌 사용자의 경매 종료**: `"호스트만 경매를 종료할 수 있습니다."`
- **판매자의 라이브 참여**: `"판매자는 라이브에 참가할 수 없습니다."`
- **판매자의 입찰**: `"판매자는 경매에 참여할 수 없습니다."`
- **시간 외 라이브 시작**: `"라이브 시작 가능한 시간이 아닙니다. 등록된 시작시간 1시간 전부터 시작 가능합니다."`

### **비즈니스 로직 에러**
- **존재하지 않는 라이브**: `"Live Not Found"`
- **호스트 없는 상태**: `"No host available in room."`
- **경매 상태 오류**: `"이미 진행 중인 경매입니다."` / `"경매가 진행중이 아닙니다."`

***

## **프론트엔드 수정 체크리스트**

### **필수 수정사항**
1. **토큰 추가 연결**: WebSocket URL에 JWT 토큰 쿼리 파라미터 추가
2. **토큰 유효성 체크**: 연결 전 useUserStore에서 토큰 존재 여부 확인
3. **에러 응답 처리**: success 필드를 확인하여 성공/실패 분기 처리
4. **권한 기반 UI**: 사용자 역할에 따른 메시지 전송 제한

### **권장 수정사항**
1. **연결 실패 처리**: 인증 실패 시 로그인 페이지 리디렉션
2. **토큰 갱신**: 토큰 만료 감지 시 자동 갱신 로직
3. **상태 관리**: 연결 상태 및 인증 상태 UI 표시
4. **로그 개선**: 인증 관련 로그 메시지 세분화

### **테스트 포인트**
1. **토큰 없이 연결**: 연결 거부 확인
2. **만료된 토큰**: 연결 거부 확인  
3. **역할별 권한**: 호스트/참가자 기능 제한 확인
4. **에러 응답**: 각 에러 상황별 적절한 메시지 표시 확인

***

## **기술적 구현 세부사항**

### **백엔드 인터셉터 동작**
- **토큰 추출 순서**: Authorization 헤더 → 쿼리 파라미터
- **검증 과정**: 토큰 유효성 → 사용자 존재 여부 → 세션 속성 저장
- **실패 처리**: 모든 예외 상황에서 연결 거부 (return false)

### **세션 속성 활용**
- **저장 정보**: `session.attributes.userDetails` (FreshBidUserDetails 객체)
- **사용자 정보**: ID, username, 권한(ROLE_SELLER/ROLE_BUYER)
- **권한 체크**: `getUserFromSession()` 메서드로 인증된 사용자 정보 추출

### **메시지 처리 흐름**
1. **메시지 수신**: JSON 파싱 및 type 필드 확인
2. **사용자 인증**: 세션에서 userDetails 추출
3. **권한 검증**: 메시지 타입별 권한 요구사항 확인
4. **비즈니스 로직**: 실제 기능 수행
5. **응답 전송**: success/message 포함한 결과 응답

### **메시지 브로드캐스트 범위**
| **메시지 타입** | **성공 시 전송 범위** | **실패 시 전송 범위** |
|-----------------|----------------------|----------------------|
| startAuction | 호스트 + 모든 참가자 | 호스트만 |
| stopAuction | 호스트 + 모든 참가자 | 호스트만 |
| submitBid | 입찰자 + 호스트 | 입찰자만 |
| bidStatusUpdate | 호스트 + 모든 참가자 | - (스케줄러 호출) |
| host/participant | 요청자만 | 요청자만 |

***

## **마이그레이션 가이드**

### **즉시 수정 필요한 파일**
- `front/src/hooks/useWebRTC.ts`: 토큰 추가 WebSocket 연결
- `front/src/webrtc-test/WebRTCPage.tsx`: 토큰 추가 WebSocket 연결

### **수정 우선순위**
1. **High**: JWT 토큰 추가 (연결 자체가 불가능)
2. **Medium**: 에러 응답 처리 (사용자 경험 개선)
3. **Low**: 권한 기반 UI 개선 (추가 기능)

### **호환성 유지**
- **메시지 타입**: 기존 타입명 그대로 유지
- **핵심 필드**: roomId, auctionId 등 기본 필드 동일
- **브로드캐스트**: 입찰 상태 업데이트 구조 동일

***

## **참고사항**

### **보안 강화 효과**
- **사용자 인증**: 모든 WebSocket 연결에 대한 사용자 식별
- **권한 기반 접근**: 서버 사이드 권한 검증으로 보안 강화
- **세션 관리**: 인증된 사용자만 메시지 처리

### **성능 영향**
- **연결 시점**: JWT 검증으로 초기 연결 지연 최소화
- **메시지 처리**: 세션 속성 활용으로 추가 DB 조회 없음
- **메모리 사용**: 세션별 사용자 정보 캐싱

### **디버깅 팁**
- **연결 실패**: 서버 로그에서 JWT 관련 에러 메시지 확인
- **권한 오류**: 각 메시지별 success 필드 및 message 확인
- **토큰 확인**: 브라우저 개발자 도구에서 WebSocket 연결 URL 확인