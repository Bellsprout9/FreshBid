# FreshBid Development Workflow

## 🔧 Git Strategy and Branch Management

### Branch Strategy (실제 Git 히스토리 확인)

```
master ←─────────── Back/Dev ←─────────── feature/S13P11A305-{번호}
  ↑                    ↑                         ↑
  │                    │                         │
merge              merge                S13P11A305-96-패키지-구조-생성
                                       S13P11A305-89-패키지-구조-생성
```

#### 실제 확인된 브랜치 패턴
- **master**: 메인 브랜치
- **Back/Dev**: 백엔드 개발 통합 브랜치 
- **feature**: `S13P11A305-{이슈번호}-기능명` 형태
  - 예: `S13P11A305-96-패키지-구조-생성`
  - 예: `S13P11A305-89-패키지-구조-생성`

#### 실제 확인된 브랜치 전략
1. Feature 브랜치에서 개발
2. Back/Dev 브랜치로 Merge
3. Back/Dev에서 master로 Merge

#### Repository Structure
```
Project-Root
├── .gitlab
│   └── # files
├── backend
│   └── # files
├── frontend
│   └── # files
├── .gitignore
├── .gitmessage.txt
└── README.md
```

### Commit Message Rules (실제 Git 히스토리 확인)

#### 실제 사용된 커밋 메시지 형식
```bash
# 확인된 실제 커밋 메시지 패턴
Feat(S13P11A305-96) : [BE] 프로젝트 querydsl 세팅
Feat(S13P11A305-89) : [BE] 프로젝트 구조 생성
Docs: Update READMD.md
feat : [Back] init PJT
```

#### 실제 사용된 형식
- **패턴**: `타입(이슈번호) : [영역]제목`
- **타입**: Feat, Docs, feat 등
- **이슈번호**: S13P11A305-{번호}
- **영역**: [BE], [Back] 등
- **제목**: 구체적인 작업 내용

#### Commit Message Template
```bash
# Set Git commit template
git config commit.template .gitmessage.txt
```

**.gitmessage.txt**
```
################
# [필수] 제목 작성
# <타입> : [영역]<제목> 형식 / 변경사항이 "무엇"인지 / 마침표 금지
# 예) Feat : [BE]로그인 기능 추가
################
# [선택] 본문(구체적인 내용)을 한 줄 띄워 작성
# 여러 줄의 메시지를 작성할 땐 "-"로 구분
################
# [선택] 꼬릿말(footer) 작성 (현재 커밋과 관련된 이슈 번호 추가 등)
# 예) Close #7
################
# 타입 분류
# Feat : 새로운 기능 추가
# Fix : 버그 수정
# Docs : 문서 수정
# Test : 테스트 코드 추가
# Refactor : 코드 리팩토링
# Style : 코드 의미에 영향을 주지 않는 변경사항
# Chore : 빌드 부분 혹은 패키지 매니저 수정사항
################
# 예시
# Feat : 게시글 작성 기능 추가
# 
# - API Method : POST (application/json)
# - API Endpoint : api/articles/
# - 사용자 정보를 쿠키에서 받아 지정
# 
# Close #8
```

#### Type Classification
- **Feat**: 새로운 기능 추가
- **Fix**: 버그 수정
- **Docs**: 문서 수정
- **Test**: 테스트 코드 추가
- **Refactor**: 코드 리팩토링
- **Style**: 코드 의미에 영향을 주지 않는 변경사항
- **Chore**: 빌드 부분 혹은 패키지 매니저 수정사항

### Merge Request Template

**.gitlab/merge_request_templates/default.txt**
```
- 제목 : 분류(지라 코드): [영역]기능명
<!--  ex) Feat(지라 코드): [BE]login -->

## 🔎 작업 내용
- 기능에서 어떤 부분이
- 구현되었는지 설명해주세요
  <br/>

## 이미지 첨부 (Optional)
<img src="파일주소" width="30%" height="30%"/>
<br/>

## 💬 리뷰 요구사항 (Optional)
> 여기에 작성해주세요
  <br/>

## ➕ 지라 링크

- [지라번호-숫자](지라주소)

<br/>
```

## 🛠 Technology Stack

### Frontend
- **Framework**: React.js
- **Language**: JavaScript, HTML5, CSS

### Backend (실제 확인된 기술 스택)
- **Java**: 17 (build.gradle toolchain 설정)
- **Spring Boot**: 3.5.3 (build.gradle)
- **JPA**: Jakarta Persistence API
- **QueryDSL**: 5.0.0 Jakarta 버전
- **Lombok**: compileOnly + annotationProcessor
- **Database**: MySQL Connector J
- **DevTools**: Spring Boot DevTools

### DevOps
- **Infrastructure**: AWS EC2
- **Version Control**: GitLab

## 🔧 Development Environment Setup

### Server Access
- **Server**: i13a305.p.ssafy.io
- **SSH Access**: `ssh -i I13A305T.pem ubuntu@i13a305.p.ssafy.io`

### Database Access
- **Hostname**: `i13a305.p.ssafy.io`
- **Port**: `3306`
- **Username**: `SSAFY-A305`
- **Password**: `SSAFY-13A305-7asd6fhq38heewkl3`

#### MySQL Container Management
1. EC2 접속
2. `sudo docker ps -a`로 MYSQL 인스턴스 ID 확인
3. `sudo docker exec -it {확인한ID값} bash`
4. `mysql -p` 명령어 친 후, 비밀번호 입력

---

*This document defines the development workflow for the FreshBid project based on the team's established Git strategy and development environment.*