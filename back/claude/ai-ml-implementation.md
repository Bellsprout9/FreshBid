# FreshBid AI/ML Implementation

## 🎯 AI Features Overview

This document outlines the AI/ML features for the FreshBid agricultural auction platform based on documented requirements and available resources.

## 🤖 Core AI Features

### 1. Palm Gesture Recognition System

**Feature Description**: 손바닥 자동인식(경매 입찰)
- **Priority**: High
- **Purpose**: 손바닥을 보이는 것으로 경매 의사를 표현하는데 이걸 AI로 구현
- **Integration**: WebRTC 라이브 경매 시스템과 연동

**Dataset Reference**:
- **Source**: Kaggle LeapGestureRecog Dataset
- **URL**: https://www.kaggle.com/datasets/gti-upm/leapgestrecog
- **Usage**: Hand gesture recognition for auction bidding

**Database Integration**:
- Utilizes existing `auction_history` table for tracking bidding actions
- Stores gesture recognition results and bidding events

### 2. Price Prediction System

**Feature Description**: 카테고리별 경매 낙찰가 예측(AI)
- **Priority**: Middle
- **Implementation**: 누적 낙찰가 기반, 간단한 머신러닝 모델로 예측
- **Data Source**: Historical auction data from `auction_history` table

**API Endpoint**:
```
GET /ai/price-prediction/{productId}
```

**Prediction Method**:
- Based on accumulated successful bid prices
- Category-based analysis using product categories
- Simple machine learning model approach

### 3. Recommendation System

**Feature Description**: 소비자 맞춤 상품 추천시스템
- **Priority**: Low
- **Status**: OK: No (낮은 우선순위)
- **Data Source**: 소비자 입찰 시도 내역, 낙찰 내역 등등 데이터 기반 추천

**API Endpoint**:
```
GET /ai/recommendations
```

**Database Support**:
- `ai_recommendations` table documented in ER diagram v01
- User activity tracking through existing user and auction tables

## 🔗 System Integration

### WebRTC Integration
- **Live Streaming**: AI gesture recognition processes live video streams
- **Real-time Processing**: Hand gesture detection during live auctions
- **Bidding Automation**: Automatic bid placement based on palm gesture recognition

### Database Schema Support
- **auction_history**: Stores all bidding actions and results for ML training
- **user**: User activity and preference data for recommendations
- **product**: Product categorization for price prediction models
- **ai_recommendations**: Dedicated table for storing recommendation results

## 📊 Technical Considerations

### Data Requirements
- **Historical Data**: Auction history for price prediction accuracy
- **User Behavior**: Bidding patterns and preferences for recommendations
- **Category Data**: Product categorization for better prediction models

### Performance Considerations
- **Real-time Processing**: Gesture recognition must work during live streams
- **Traffic Handling**: 구매 원하는 트래픽이 몰렸을 때 기술적으로 어떻게 해결할지 고려 필요
- **Model Efficiency**: Simple machine learning models for faster response times

### Implementation Priority
1. **Phase 1**: Basic palm gesture recognition for bidding
2. **Phase 2**: Simple price prediction based on historical data
3. **Phase 3**: Recommendation system (if time permits)

## 🎯 Feature Status Summary

| Feature | Priority | Status | API Available | Database Support |
|---------|----------|--------|---------------|-----------------|
| Palm Gesture Recognition | High | Planned | Yes | Yes |
| Price Prediction | Middle | Planned | Yes | Yes |
| Recommendation System | Low | Optional | Yes | Yes |

## 📝 Development Notes

### Current Limitations
- AI features are concept-level as documented in planning materials
- Implementation details will be refined during development phase
- Performance metrics and accuracy targets to be determined through testing

### Integration Requirements
- Must work seamlessly with existing WebRTC live auction system
- Should leverage existing database schema for data consistency
- API endpoints must follow established authentication patterns

---

*This AI/ML implementation plan is based on the feature specifications and requirements documented in the notion workspace. Technical implementation details will be refined during the development phase.*