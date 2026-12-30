# App Structure

Next.js App Router를 사용하며, 제품 기능은 도메인별로 관리합니다.

## App Structure

```text
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── domains/
│   ├── evaluation/
│   ├── peer-review/
│   ├── report/
│   └── account/
├── shared/
│   ├── components/
│   │   ├── ui/
│   │   └── layout/
│   ├── hooks/
│   ├── utils/
│   ├── api/
│   └── constants/
└── lib/
```

## Directory Rules

| 디렉터리 | 역할 |
| --- | --- |
| `app` | 페이지 라우팅 및 레이아웃 |
| `domains` | 도메인별 기능 및 비즈니스 로직 |
| `shared` | 여러 도메인에서 사용하는 공통 코드 |
| `lib` | 외부 라이브러리 설정 및 헬퍼 |

## Domain

| 도메인 | 역할 |
| --- | --- |
| `evaluation` | 채용자 평가 생성, 지원서 등록, 질문 및 링크 관리 |
| `peer-review` | 동료 평가 작성 및 제출 |
| `report` | 협업 리포트 조회 및 비교 |
| `account` | 로그인, 내 계정, 크레딧 관리 |

## Domain Structure

도메인별로 필요한 디렉터리를 추가합니다.

```text
domains/
└── evaluation/
    ├── api/
    ├── components/
    ├── hooks/
    └── model/
```

| 디렉터리 | 역할 |
| --- | --- |
| `api` | 도메인 전용 API 요청 |
| `components` | 도메인 전용 UI |
| `hooks` | 도메인 전용 훅 |
| `model` | 타입 및 스키마 |

## Shared

- 여러 도메인에서 실제로 사용하는 코드는 `shared`에서 관리합니다.
- 특정 도메인에 종속된 코드는 해당 도메인에 유지합니다.

## Dependency Direction

- `app → domains → shared → lib` 방향으로만 import합니다.
- 도메인끼리는 직접 import하지 않습니다.
- 여러 도메인의 데이터가 필요하면 `app`에서 조합해 props로 전달합니다.
- 상위 계층은 하위 계층을 모두 import할 수 있습니다. (예: `app → shared`)

## App Router

- `app`은 라우팅과 레이아웃을 관리합니다.
- 페이지에서는 도메인 컴포넌트를 조합합니다.
- Server Component를 기본으로 사용합니다.
- 상태, 이벤트, 브라우저 API가 필요한 부분에 `use client`를 적용합니다.