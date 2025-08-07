# FreshBid Technical Architecture

## 🛠️ Technology Stack

### Frontend
- **Framework**: React.js
- **Styling**: SCSS, JavaScript, HTML5
- **Real-time Communication**: WebRTC

### Backend (실제 확인된 기술 스택)
- **Java**: 17 (OpenJDK 17, build.gradle toolchain 설정 확인)
- **Spring Boot**: 3.5.3 (build.gradle에서 확인)
- **JPA**: Jakarta Persistence API (spring-boot-starter-data-jpa)
- **QueryDSL**: 5.0.0 Jakarta 버전 (JPAQueryFactory Bean 설정)
- **Lombok**: compileOnly + annotationProcessor 설정
- **Database**: MySQL Connector J (runtimeOnly)
- **DevTools**: Spring Boot DevTools (developmentOnly)
- **Testing**: JUnit Platform Launcher

### AI/ML
- **Gesture Recognition**: Kaggle LeapGestureRecog Dataset
- **URL**: https://www.kaggle.com/datasets/gti-upm/leapgestrecog
- **Price Prediction**: 누적 낙찰가 기반, 간단한 머신러닝 모델
- **Recommendation**: 소비자 입찰 시도 내역, 낙찰 내역 등 데이터 기반

### Infrastructure
- **Cloud**: AWS EC2
- **Server**: i13a305.p.ssafy.io
- **Version Control**: GitLab

## 🏗️ Core System Components

### Authentication System
- **Method**: JWT-based authentication
- **Implementation**: Spring Security integration
- **Token Management**: Access and refresh token support

### Live Auction System
- **Technology**: WebRTC 기반 실시간 스트리밍
- **Purpose**: 판매자가 직접 경매를 진행 (개인홈쇼핑 형태)
- **Features**: 제품에 대한 PR이나 품질에 대한 증명

### AI Integration
- **Gesture Recognition**: 손바닥을 보이는 것으로 경매 의사를 표현하는데 이걸 AI로 구현
- **Price Prediction**: 카테고리별 경매 낙찰가 예측(AI)
- **Recommendation**: 소비자 맞춤 상품 추천시스템 (Priority: Low)

### Database Schema
- **Tables**: Based on documented DB Schema
  - user, product, product_category, live, auction
  - auction_history, order, seller_qna, seller_review
  - live_bookmark, seller_bookmark
- **Storage**: MySQL for persistent data, Redis for session/cache

## 📁 실제 프로젝트 구조 (코드베이스 확인)

### Backend 패키지 구조
```
back/src/main/java/FreshBid/back/
├── BackApplication.java          # 메인 애플리케이션
├── config/
│   ├── QueryDslConfig.java      # JPAQueryFactory Bean 설정
│   └── WebConfig.java           # 웹 설정
├── controller/
│   └── LiveController.java      # 라이브 관련 REST 컨트롤러
├── dto/
│   ├── common/
│   │   └── CommonResponse.java  # 공통 응답 DTO (제네릭)
│   └── live/
│       ├── LiveRequestDto.java  # 라이브 요청 DTO
│       └── LiveResponseDto.java # 라이브 응답 DTO
├── entity/
│   └── Live.java               # JPA 엔티티 (기본 구조)
├── exception/
│   ├── GlobalExceptionHandler.java
│   └── LiveNotFoundException.java
├── repository/
│   ├── LiveRepository.java     # JPA Repository
│   └── LiveRepositorySupport.java # QueryDSL 지원
└── service/
    ├── LiveService.java        # 서비스 인터페이스
    └── impl/
        └── LiveServiceImpl.java # 서비스 구현체
```

### 실제 사용된 코딩 컨벤션
#### Lombok 어노테이션 패턴
```java
@Getter
@Builder  
@NoArgsConstructor
@AllArgsConstructor
public class CommonResponse<T> { ... }
```

#### JPA 엔티티 패턴
```java
@Entity
@Table(name = "live")
public class Live {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
}
```

#### QueryDSL 설정 패턴
```java
@Configuration
public class QueryDslConfig {
    @PersistenceContext
    private EntityManager entityManager;
    
    @Bean
    public JPAQueryFactory jpaQueryFactory() {
        return new JPAQueryFactory(entityManager);
    }
}
```

## 🔗 Git Workflow & Development Strategy

### Branch Strategy
- **Type**: GitLab Flow
- **Structure**: production ← master ← develop ← feature branches
- **Repository**: https://lab.ssafy.com/s13-webmobile1-sub1/S13P11A305

### Development Environment
- **Server Access**: `ssh -i I13A305T.pem ubuntu@i13a305.p.ssafy.io`
- **Database**: 
  - Host: i13a305.p.ssafy.io:3306
  - Username: SSAFY-A305
  - Password: SSAFY-13A305-7asd6fhq38heewkl3

## 📊 Data Flow Architecture

### Auction Process Flow
1. **Product Registration**: Sellers register products for auction
2. **Live Auction Setup**: Schedule WebRTC-based live streams
3. **Real-time Bidding**: AI gesture recognition + manual bidding
4. **Result Processing**: Auction history storage and analysis
5. **Order Management**: Handle successful auction transactions

### AI Processing Flow
1. **Video Input**: WebRTC live stream provides video data
2. **Gesture Recognition**: AI processes palm gestures for bidding
3. **Price Analysis**: Historical data analysis for price prediction
4. **Recommendation**: User behavior analysis for product suggestions

## 🛡️ Technical Considerations

### Performance Requirements
- **Real-time Processing**: Gesture recognition during live streams
- **Traffic Handling**: 구매 원하는 트래픽이 몰렸을 때 기술적 해결방안 필요
- **Scalability**: Support for concurrent live auctions

### Security Implementation
- **Authentication**: JWT token-based security
- **Data Protection**: Secure handling of user and transaction data
- **API Security**: Authenticated endpoints for sensitive operations

### Integration Points
- **WebRTC**: Live streaming for auction broadcasts
- **AI Models**: Gesture recognition and price prediction integration
- **Database**: Consistent data management across services

## 📝 Development Status

### Core Features Implementation Priority
1. **Authentication & User Management** (High Priority)
2. **Live Auction System with WebRTC** (High Priority) 
3. **AI Gesture Recognition** (High Priority)
4. **Price Prediction AI** (Middle Priority)
5. **Recommendation System** (Low Priority - Optional)

### Technical Challenges
- **Real-time Communication**: WebRTC implementation for live auctions
- **AI Integration**: Gesture recognition accuracy and performance
- **Scalability**: Handling high traffic during popular auctions
- **Data Consistency**: Maintaining accurate auction and bidding data

---

*This technical architecture is based on the documented requirements and technology stack from the notion workspace and development environment specifications.*