# FreshBid Project Overview

## 🌱 Project Introduction

**Project Name**: FreshBid  
**Project Type**: SSAFY 공통 프로젝트  
**Development Period**: 2025.07.07 ~ 2025.08.18 (6 weeks)  
**Project Nature**: 농수산물 경매사이트

FreshBid is a real-time agricultural product auction platform that directly connects agricultural producers and consumers, providing innovative agricultural trading experience using WebRTC-based live streaming and AI technology.

## 🎯 Service Purpose and Planning Intent

### Core Theme
농수산물 경매사이트 - 농산물 직거래 플랫폼

### Problem Recognition
- **못난이 채소는 농협에서 팔 수 없음**: Agricultural products with appearance issues that cannot be sold through agricultural cooperatives
- **소상공인이 경매에 더 쉽게 참여 가능**: Lower entry barriers for small business owners to participate in auctions
- **생산자-소비자 직거래**: Enabling direct trading between producers and consumers
- **소비자의 합리적인 구매 유도**: Encouraging reasonable purchasing by consumers
- **실시간 경매가 공개 → 투명한 거래 유도**: Transparent trading through real-time auction price disclosure

### Solutions
- **Direct producer-consumer trading**: 중간 유통업자 단계를 줄여서 판매자와 소비자 모두 합리적인 가격으로 거래 가능
- **Real-time auction price disclosure**: Creating transparent trading environment
- **Online accessibility**: Auction participation environment without regional constraints

## 🏆 Main Features

### 1. Real-time Live Auction System
- **판매자가 직접 경매를 진행함**: 개인홈쇼핑 → 품질보증 상표나 본인인증으로
- **WebRTC 기반 실시간 경매**: 판매자/경매 진행자가 직접 진행할 수도 있음
- **실시간 상호작용**: 제품에 대한 PR이나 품질에 대한 증명
- **경매 시간 예약**: 판매자가 경매 시간을 예약
- **경매 진행 방식**: 경매가 시작되면 실시간으로 금액을 올려서 일정 시간 이상 응답이 없으면 확정
- **포기하기 버튼**: 경매 포기 기능 제공

### 2. AI-based Smart Bidding System
- **손바닥 자동인식**: 손바닥을 보이는 것으로 경매 의사를 표현하는데 이걸 AI로 구현
- **Enhanced interaction**: Expressing auction intent through palm-showing gestures
- **Improved convenience**: Fast bidding possible without clicking

### 3. Additional Auction Types
- **일반 기간지정 경매도 추가**: Traditional time-based auctions alongside live auctions

## 👥 Team Composition and Technical Considerations

### Development Challenges
- **구매 원하는 트래픽이 몰렸을 때 기술적으로 어떻게 해결할지**: Technical solutions for high traffic scenarios during popular auctions

### Technology Stack
- **Frontend**: React.js
- **Backend**: Spring Boot, JPA
- **Database**: MySQL
- **Real-time Communication**: WebRTC
- **AI/ML**: YOLO-based gesture recognition
- **Infrastructure**: AWS EC2
- **Testing**: JUnit + H2, Swagger

## 📅 Development Schedule and Evaluation Timeline

### Project Timeline
```
2025.07.07 ~ 2025.08.18 (Total 6 weeks)
```

### Evaluation Schedule
| Round | Date | Evaluation Content | Evaluation Method |
|-------|------|-------------------|-------------------|
| **1차** | 7/18 | 각 팀별 개발 환경 준비 상태 | GIT/JIRA 점검 (발표 X) |
| **2차** | 8/1 | 기획 내용 및 MVP 평가 | 기획 산출물 및 MVP 평가 |
| **3차** | 8/8 | MVP 평가 | MVP 평가 |
| **4차** | 8/18 | 전체 평가 | 전체 시연 평가 |

## 🎨 Expected Effects

### 1. Agricultural Ecosystem Innovation
- **Increased farm income**: 중간 유통업자 단계를 줄여서 판매자 수익 극대화
- **Consumer satisfaction**: Providing opportunities to purchase fresh and affordable agricultural products
- **Utilization of 못난이 채소**: Pioneering new sales channels for agricultural products with appearance issues but good quality

### 2. Technological Innovation
- **Real-time streaming auction**: Digital transformation of traditional auction methods
- **AI technology integration**: Presenting application cases of cutting-edge AI technology in agriculture
- **User experience improvement**: Intuitive and convenient auction participation environment

### 3. Social Value
- **Transparent trading culture**: 실시간 경매가 공개를 통한 투명한 거래 환경 조성
- **Digital agriculture transformation**: Promoting digital innovation in agriculture
- **Accessibility improvement**: 소상공인이 경매에 더 쉽게 참여 가능한 환경 제공

## 🔗 Related Links and Contact Information

### Collaboration Tools
- **GitLab**: https://lab.ssafy.com/s13-webmobile1-sub1/S13P11A305
  - Access Token: -Qi7AMJKNy8_dE2VH3YR
- **Jira**: https://ssafy.atlassian.net/jira/software/c/projects/S13P11A305/summary
  - Access Token: ATATT3xFfGF07aE7bZaeNktc01zQR7aispvZhYtheu9eO8yVOFTGpwatovwNeWt4cOFSDOQB3FuJTankDoZH-gHiaWDEONPs_ffE3zHe09PyuN93p24abzZIwIE8gFh7enrBugbopfSWCHGEbbCn1Cbqrqti_TUKk87nGTCpG76EaRmz45O7N5I=0C385E37
- **Figma**: https://www.figma.com/files/team/1526432647584271288/all-projects

### Server Information
- **Host**: i13a305.p.ssafy.io
- **MySQL Port**: 3306
- **Username**: SSAFY-A305

---

*This document contains the overall overview of the FreshBid project based on the documented service purpose and planning materials from the notion workspace.*