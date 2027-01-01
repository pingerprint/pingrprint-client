# Code Convention

## File And Folder

| 구분 | 표기법 | 예시 |
| --- | --- | --- |
| 폴더 | kebab-case | `peer-review/` |
| 파일 | kebab-case | `evaluation-card.tsx` |
| 컴포넌트 | PascalCase | `EvaluationCard` |
| 타입 | PascalCase | `EvaluationStatus` |
| 변수 및 함수 | camelCase | `getEvaluation` |
| 고정 상수 | UPPER_SNAKE_CASE | `MAX_SCORE` |

- Next.js에서 지정한 파일명은 프레임워크 규칙을 따릅니다.

## Component

- 화살표 함수를 기본으로 사용합니다. (`page.tsx`, `layout.tsx` 제외)
- 일반 컴포넌트는 named export를 사용합니다.
- `page.tsx`, `layout.tsx`는 예외로 `export default function` 형태의 함수 선언문을 사용합니다.
- 자식 요소가 없으면 self-closing 형태를 사용합니다.
- 의미 없는 `div` 사용을 지양하고 시맨틱 태그를 사용합니다.

```tsx
interface EvaluationCardProps {
  title: string;
}

export const EvaluationCard = ({ title }: EvaluationCardProps) => {
  return <article>{title}</article>;
};
```

## Type

- 객체 타입은 `interface`를 우선 사용합니다.
- Union, Tuple 등에는 `type`을 사용합니다.
- Props 타입에는 `Props` 접미사를 사용합니다.
- 타입만 가져올 때는 `import type`을 사용합니다.

## Variable And Constant

- 기본적으로 `const`를 사용하고 필요한 경우에만 `let`을 사용합니다.
- `var`는 사용하지 않습니다.
- Boolean에는 `is`, `has`, `can`, `should` 접두사를 권장합니다.
- 의미가 명확한 이름을 사용합니다.

## Function

- 함수명은 동작과 대상이 드러나도록 작성합니다.
- 화살표 함수를 기본으로 사용합니다. (`page.tsx`, `layout.tsx` 제외)
- 이벤트 핸들러에는 `handle` 접두사를 사용합니다.

## Styling

- Tailwind CSS를 기본 스타일링 방식으로 사용합니다.
- 화면 크기에 맞춰 반응형 클래스를 사용합니다.
- 전역 스타일은 `src/app/globals.css`에서 관리합니다.

## SVG Icons

1. SVG 원본을 `src/assets/icons`에 저장합니다. 파일명은 `arrow-left.svg`처럼 소문자로 시작하는 kebab-case를 사용합니다.
2. 프로젝트 루트에서 `pnpm icons`를 실행하면 `src/shared/components/icons`에 TypeScript 컴포넌트가 생성됩니다.
3. 생성된 컴포넌트를 named import로 가져옵니다.

```tsx
import { ArrowLeft } from "@/shared/components/icons/arrow-left";

<ArrowLeft width={20} height={20} aria-hidden="true" />;
```

- 아이콘을 수정할 때는 SVG 원본을 수정하고 다시 생성합니다. 원본과 생성 파일을 함께 커밋합니다.
- 아이콘을 삭제하거나 이름을 바꿀 때는 이전 이름으로 생성된 컴포넌트도 삭제합니다.

## Import

- 외부 패키지, 내부 모듈, 상대 경로 순서로 작성합니다.
- 내부 모듈은 `@/*` alias를 사용합니다.
- 같은 디렉터리와 그 하위 디렉터리는 상대 경로(`./`)를 사용할 수 있습니다.
- 상위 디렉터리 상대 경로(`../`)는 사용하지 않으며, ESLint로 제한합니다.
- 이 ESLint 규칙은 `src` 하위의 `.ts`, `.tsx` 파일에만 적용됩니다. 다른 파일 형식을 추가하면 검사 범위도 함께 확인합니다.
