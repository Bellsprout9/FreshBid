# FreshBid 프로젝트 개발 지침

Claude Desktop 프로젝트 모드에서 FreshBid 농산물 경매 플랫폼 개발을 효과적으로 지원하기 위한 가이드라인입니다.

**중요**: 이 프로젝트에서 Claude의 모든 응답은 한국어로 제공되어야 합니다.

## 🎯 프로젝트 컨텍스트

### 프로젝트 개요
- **프로젝트명**: FreshBid - 농산물 경매 플랫폼
- **개발기간**: 2025.07.07 ~ 2025.08.18 (6주)
- **팀구성**: FE 2명, BE 4명, Infra 4명 (총 6명)
- **프로젝트 성격**: SSAFY 공통 프로젝트

### 핵심 기술 스택
- **Frontend**: React.js, SCSS, JavaScript, HTML5
- **Backend**: Spring Boot, JPA, MySQL, Redis
- **AI/ML**: YOLO 기반 손동작 인식, 머신러닝
- **Infrastructure**: AWS EC2
- **Real-time**: WebRTC

### 주요 특징
1. **실시간 경매 라이브 스트리밍** (WebRTC 기반)
2. **AI 손동작 인식 자동 입찰** (손바닥 자동인식)
3. **농산물 신선도 예측** (AI 기반)
4. **가격 예측 및 개인 맞춤 추천** (머신러닝 기반)

### 서비스 목적
- **못난이 채소**: 농협에서 팔 수 없는 농산물의 새로운 판매 채널
- **소상공인 접근성**: 경매에 더 쉽게 참여 가능
- **생산자-소비자 직거래**: 중간 유통업자 단계 줄여서 합리적 가격
- **투명한 거래**: 실시간 경매가 공개로 투명한 거래 유도

## 🔗 협업 도구 및 연동 정보

### MCP 연동 정보
Claude Desktop에서 MCP를 통해 다음 도구들과 연동하여 사용:

#### GitLab 연동
- **Repository**: https://lab.ssafy.com/s13-webmobile1-sub1/S13P11A305
- **Access Token**: -Qi7AMJKNy8_dE2VH3YR
- **Main Branches**: production, master, develop
- **브랜치 전략**: GitLab Flow 사용

#### Jira 연동  
- **Project URL**: https://ssafy.atlassian.net/jira/software/c/projects/S13P11A305/summary
- **Access Token**: ATATT3xFfGF07aE7bZaeNktc01zQR7aispvZhYtheu9eO8yVOFTGpwatovwNeWt4cOFSDOQB3FuJTankDoZH-gHiaWDEONPs_ffE3zHe09PyuN93p24abzZIwIE8gFh7enrBugbopfSWCHGEbbCn1Cbqrqti_TUKk87nGTCpG76EaRmz45O7N5I=0C385E37
- **Project Key**: S13P11A305

#### 기타 도구
- **Figma**: https://www.figma.com/files/team/1526432647584271288/all-projects
- **ERD Cloud**: https://www.erdcloud.com/d/ZtHMatkB8RXy23ku7
- **Server**: i13a305.p.ssafy.io

#### 서버 접속 정보
- **SSH**: `ssh -i I13A305T.pem ubuntu@i13a305.p.ssafy.io`
- **MySQL 접속**:
  - Hostname: `i13a305.p.ssafy.io`
  - Port: `3306`
  - Username: `SSAFY-A305`
  - Password: `SSAFY-13A305-7asd6fhq38heewkl3`

## 🔍 프로젝트 이해를 위한 우선순위

새로운 개발자나 Claude가 프로젝트를 파악할 때 권장하는 문서 읽기 순서:

### 1단계: 프로젝트 전체 이해
1. `project-overview.md` - 프로젝트 목적과 핵심 아이디어 파악
2. `feature-specifications.md` - 구현해야 할 기능들과 우선순위 확인

### 2단계: 기술적 배경 이해  
3. `technical-architecture.md` - 기술 스택과 시스템 구조 파악
4. `database-design.md` + `db-schema_v**.sql` - 데이터 구조 이해

### 3단계: 개발 실무 준비
5. `development-workflow.md` - Git 워크플로우와 협업 방식
6. `coding-conventions.md` - 코딩 스타일과 규칙
7. `api-specifications.md` - API 설계 및 통신 규약

### 4단계: 고급 기능 (필요시)
8. `ai-ml-implementation.md` - AI 기능 구현 세부사항

## 📚 참고 문서 가이드

프로젝트 개발 시 상황별로 참고해야 할 문서들:

### 📊 데이터베이스 관련 작업
- `database-design.md`: 데이터베이스 설계 개념 및 테이블 관계 설명
- `db-schema_v**.sql`: 실제 데이터베이스 스키마 (현재 v05, 버전 업데이트 시 숫자 변경)
- **우선 참조**: 최신 버전의 스키마 SQL 파일을 먼저 확인

### 🔌 API 개발/수정
- `api-specifications.md`: 상세한 API 엔드포인트, 요청/응답 형식, 인증 방식

### ⚙️ 기능 구현
- `feature-specifications.md`: 우선순위별 기능 분류 및 구체적 요구사항

### 🏗️ 아키텍처 및 기술 스택
- `technical-architecture.md`: 실제 프로젝트 구조, 기술 스택 버전, 패키지 구조

### 🔧 Git 작업 및 협업
- `development-workflow.md`: Git 브랜치 전략, 커밋 메시지 템플릿, MR 템플릿

### 💻 코딩 스타일
- `coding-conventions.md`: Java/Spring Boot 컨벤션, JPA/QueryDSL 규칙, 테스트 코드 작성법

### 🤖 AI/ML 기능
- `ai-ml-implementation.md`: AI 기능 상세 구현 계획 및 데이터셋 정보

## 📋 주요 기능 개요

### 메인 기능
1. **판매자 직접 경매 진행**: 개인홈쇼핑 형태로 품질보증 상표나 본인인증
2. **실시간 경매 시스템**: 경매가 시작되면 실시간으로 금액을 올려서 일정 시간 이상 응답이 없으면 확정
3. **WebRTC 기반 실시간 스트리밍**: 제품에 대한 PR이나 품질에 대한 증명
4. **손바닥 자동인식 입찰**: 손바닥을 보이는 것으로 경매 의사를 표현하는데 이걸 AI로 구현
5. **일반 기간지정 경매**: 전통적인 시간 기반 경매도 함께 제공

*자세한 기능 명세는 `feature-specifications.md` 참조*

### AI 기능
- **손바닥 자동인식**: Kaggle 데이터셋 활용 (https://www.kaggle.com/datasets/gti-upm/leapgestrecog)
- **가격 예측**: 카테고리별 경매 낙찰가 예측 (누적 낙찰가 기반, 간단한 머신러닝 모델)
- **추천 시스템**: 소비자 입찰 시도 내역, 낙찰 내역 등등 데이터 기반 추천

*AI 기능 구현 세부사항은 `ai-ml-implementation.md` 참조*

### 평가 일정
| 차수 | 날짜 | 평가 내용 | 평가 방식 |
|------|------|----------|----------|
| 1차 | 7/18 | 각 팀별 개발 환경 준비 상태 | GIT/JIRA 점검 (발표 X) |
| 2차 | 8/1 | 기획 내용 및 MVP 평가 | 기획 산출물 및 MVP 평가 |
| 3차 | 8/8 | MVP 평가 | MVP 평가 |
| 4차 | 8/18 | 전체 평가 | 전체 시연 평가 |

## 💻 개발 가이드라인

### Git 전략
- **브랜치 전략**: GitLab Flow
- **커밋 메시지**: 타입 분류 (Feat, Fix, Docs, Test, Refactor, Style, Chore)
- **형식**: `<타입> : [영역]<제목>` (예: `Feat : [BE]로그인 기능 추가`)

*상세한 Git 워크플로우는 `development-workflow.md` 참조*

### 기술적 고려사항
- **트래픽 처리**: 구매 원하는 트래픽이 몰렸을 때 기술적 해결방안 필요
- **실시간 통신**: WebRTC를 통한 안정적인 스트리밍 제공
- **데이터 관리**: 경매 내역과 사용자 활동 데이터를 통한 AI 모델 학습

*기술 아키텍처 세부사항은 `technical-architecture.md` 참조*

## 🎯 개발 지원 원칙

### 코드 리뷰 및 기술 지원시
1. **명확한 요구사항 파악**: 기능의 목적과 예상 사용자 시나리오 확인
2. **기술 스택 준수**: 프로젝트에서 사용 중인 기술 스택 기반으로 솔루션 제공
3. **보안 고려**: 입력값 검증, 인증/인가, 데이터 보호 등 보안 측면 고려
4. **성능 최적화**: 실시간 경매라는 특성을 고려한 성능 최적화 방안 제시
5. **테스트 가능성**: 개발한 기능에 대한 테스트 방법 및 검증 방안 제시

*코딩 스타일 및 컨벤션은 `coding-conventions.md` 참조*

---

*이 문서는 FreshBid 프로젝트의 성공적인 개발을 위한 Claude의 기본 가이드라인입니다. notion 폴더의 문서화 자료를 기반으로 작성되었습니다.*