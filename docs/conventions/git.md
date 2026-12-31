# Git Convention

## Branch Strategy

| 브랜치 | 역할 |
| --- | --- |
| `main` | 배포 가능한 안정 버전 관리 |
| `develop` | 기능 개발 및 변경 사항 통합 |
| 작업 브랜치 | 기능 개발 및 수정 작업 |

- 작업 브랜치는 `develop`에서 생성합니다.
- 작업 완료 후 `develop`을 대상으로 PR을 생성합니다.
- `main`, `develop`에 직접 push하지 않습니다.
- 긴급 수정은 `main`에서 분기하고 `develop`에도 반영합니다.

## Branch

### Format

```text
type/feature-name/#issue-number
```

### Examples

```text
init/project-setup/#2
feat/peer-review/#12
fix/score-display/#21
refactor/evaluation-hooks/#24
style/button-layout/#18
docs/code-convention/#30
```

- 작업 유형은 소문자로 작성합니다.
- 기능명은 영어 kebab-case를 사용합니다.
- 이슈 번호는 마지막에 `#번호` 형식으로 작성합니다.
- 작업 전 이슈를 작성하고, 이슈의 **Create a branch**로 작업 브랜치를 생성합니다.

## Commit

### Format

```text
type: 작업 내용
```

### Examples

```text
feat: 동료 평가 입력 폼 구현
fix: 리포트 점수 표시 오류 수정
docs: 코드 컨벤션 문서 작성
```

### Types

| Type | 설명 |
| --- | --- |
| `init` | 초기 설정 |
| `feat` | 기능 추가 |
| `fix` | 버그 수정 |
| `refactor` | 코드 구조 개선 |
| `style` | UI 스타일 변경 |
| `docs` | 문서 작성 및 수정 |
| `test` | 테스트 추가 및 수정 |
| `build` | 빌드 및 의존성 변경 |
| `ci` | CI/CD 설정 변경 |
| `chore` | 기타 설정 및 유지보수 |

### Rules

- 하나의 논리적인 작업 단위로 커밋합니다.
- 변경 내용이 드러나도록 작성합니다.
- 제목 끝에 마침표를 사용하지 않습니다.

## Pull Request

### Format

```text
[Type] 작업 내용
```

### Examples

```text
[Init] 프로젝트 생성 및 기본 폴더 구조 설정
[Feat] 동료 평가 입력 폼 구현
[Fix] 리포트 점수 표시 오류 수정
```

### Rules

- 하나의 PR은 하나의 이슈 또는 기능을 중심으로 작성합니다.
- 이슈에서 생성한 브랜치로 PR을 열면 GitHub가 관련 이슈를 자동으로 연결합니다.
- 연결된 PR을 기본 브랜치인 `develop`에 머지하면 이슈가 자동으로 닫힙니다.
- 작업 내용과 변경 이유를 작성합니다.
- UI 변경 시 스크린샷을 첨부합니다.
- 작업 유형에 맞는 라벨을 지정합니다.

## Merge

- 작업 브랜치 → `develop`: Squash and Merge
- `develop` → `main`: Create a merge commit
- 2명 이상의 Approve를 받은 후 머지합니다.
- 필수 리뷰 요청이 해결되었는지 확인합니다.
- PR 작성자가 직접 머지합니다.
- Squash 커밋 제목은 `[Type] 작업 내용 (#PR번호)` 형식을 사용합니다. GitHub가 PR 번호를 자동으로 추가합니다.
- 머지 후 작업 브랜치를 삭제합니다.
