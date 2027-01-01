# Data Layer

## API 클라이언트 사용법

프로젝트 루트의 `.env.local`에 `http://` 또는 `https://`로 시작하는 API 서버 주소를 설정합니다.
아래는 모든 요청 경로가 `/api`로 시작하는 경우의 예시입니다.

```dotenv
NEXT_PUBLIC_API_BASE_URL=https://example.com/api
```

`NEXT_PUBLIC_` 변수는 브라우저에 공개되므로 API 키나 토큰은 넣지 않습니다.

```ts
import { useQuery } from "@tanstack/react-query";

import { getApiClient } from "@/shared/api/client";

interface Project {
  id: string;
  name: string;
}

export const getProjects = (signal: AbortSignal) =>
  getApiClient().get("projects", { signal }).json<Project[]>();

export const useProjects = () =>
  useQuery({
    queryKey: ["projects"],
    queryFn: ({ signal }) => getProjects(signal),
  });
```

위 예시는 `GET https://example.com/api/projects`로 요청합니다.
`projects` 경로와 `Project` 타입은 사용 예시입니다.

TanStack Query가 전달하는 `signal`을 Ky에 넘기면 조회를 취소할 때 진행 중인 HTTP 요청도 중단됩니다.
삭제 API의 `204 No Content`처럼 응답 본문이 없으면 `.json()`을 호출하지 않고 요청만 기다립니다.

Ky의 자체 재시도는 꺼 두고 TanStack Query에서 재시도를 결정합니다.
HTTP 오류를 새 `Error`로 감싸면 `response.status`가 사라질 수 있으므로
Query에서 재시도할 수 있도록 원래 오류를 그대로 전달합니다.

## 요청 재시도

브라우저에서 조회할 때 연결 오류(`NetworkError`) 또는 HTTP 500, 502, 503, 504 응답은 한 번만 재시도합니다.
요청 취소와 타임아웃, 서버 조회 및 변경 요청은 재시도하지 않습니다.
