# Repository Structure

Pingrprint 프론트엔드는 단일 Next.js 애플리케이션으로 구성합니다.

## Tech Stack

| 분류 | 기술 |
| --- | --- |
| Framework | Next.js |
| Language | TypeScript |
| Package Manager | pnpm |
| Styling | Tailwind CSS |
| Deployment | Vercel |

## Repository Structure

```text
pingrprint-client/
├── .github/
├── public/
├── src/
│   ├── app/
│   ├── domains/
│   ├── shared/
│   └── lib/
├── docs/
├── package.json
├── pnpm-lock.yaml
├── pnpm-workspace.yaml
├── tsconfig.json
├── next.config.ts
└── eslint.config.mjs
```

## Directory Rules

| 디렉터리 | 역할 |
| --- | --- |
| `.github` | GitHub Actions 및 이슈·PR 템플릿 |
| `public` | 이미지, 아이콘 등 정적 파일 |
| `src` | 애플리케이션 코드 |
| `docs` | 프로젝트 구조 및 개발 컨벤션 문서 |

## Rules

- 애플리케이션 코드는 `src`에서 관리합니다.
- 패키지 관리는 pnpm을 사용합니다.
- 새로운 루트 디렉터리는 역할이 명확할 때 추가합니다.