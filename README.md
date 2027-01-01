# pingrprint-client

🫆핑거프린트 클라이언트 레포

## API 클라이언트 사용법

프로젝트 루트의 `.env.local`에 API 서버 주소를 설정합니다.
아래는 모든 요청 경로가 `/api`로 시작하는 경우의 예시입니다.

```dotenv
NEXT_PUBLIC_API_BASE_URL=https://example.com/api
```

`NEXT_PUBLIC_` 변수는 브라우저에 공개되므로 API 키나 토큰은 넣지 않습니다.

```ts
import { getApiClient } from "@/shared/api/client";

interface Project {
  id: string;
  name: string;
}

export const getProjects = () =>
  getApiClient().get("projects").json<Project[]>();
```

위 예시는 `GET https://example.com/api/projects`로 요청합니다.
`projects` 경로와 `Project` 타입은 사용 예시입니다.

Ky의 자체 재시도는 꺼 두고 TanStack Query에서 재시도를 결정합니다.
HTTP 오류를 새 `Error`로 감싸면 `response.status`가 사라질 수 있으므로
Query에서 재시도할 수 있도록 원래 오류를 그대로 전달합니다.

## Documents

| 구분 | 문서 | 설명 |
| --- | --- | --- |
| Index | [Project Documents](./docs/index.md) | 전체 문서 목록 |
| Architecture | [Repository Structure](./docs/architecture/repo-structure.md) | 저장소 구조 |
| Architecture | [App Structure](./docs/architecture/app-structure.md) | 앱 구조 및 도메인 구분 |
| Convention | [Code Convention](./docs/conventions/conventions.md) | 코드 작성 규칙 |
| Convention | [Git Convention](./docs/conventions/git.md) | 브랜치, 커밋, PR 규칙 |
