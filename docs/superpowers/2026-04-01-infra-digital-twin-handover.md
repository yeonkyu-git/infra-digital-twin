# Infra Digital Twin Handover

## 현재 기준

- 작업 위치: `D:\개인 폴더\DigitalTwinArchitcture`
- 현재 브랜치: `main`
- worktree 사용 중단 후, `.worktrees/codex-mvp` 작업 내용을 `main`으로 병합 완료
- 최근 사용자 요구의 핵심은 `설계 스튜디오` UX 재설계

## 제품 방향 요약

- 대상: 인프라 아키텍트를 위한 디지털 트윈 설계/운영 플랫폼
- 1차 범위:
  - SimpliVity HCI
  - 서버
  - 네트워크
  - 스토리지
  - VMware
  - 백업
- UX 방향:
  - 첫 화면은 `설계 캔버스`
  - 좌측은 긴 목록이 아니라 `단계형 오브젝트 팔레트`
  - 중앙은 `자유 배치 캔버스`
  - 우측은 `단순한 상세 패널`
  - 원칙: `Simple is best`

## 합의된 팔레트 규칙

- 좌측 팔레트는 드롭다운이 아님
- 구조는 정확히 다음 순서:
  - `대분류 -> 중분류 -> 문맥 분류 -> 실제 오브젝트`
- `뒤로 가기`가 항상 있어야 함
- 마지막 단계의 `실제 오브젝트`만 드래그 가능해야 함
- `ESXi`는 독립 엔티티가 아니라 `PhysicalServer`의 역할/OS leaf로 취급
- ESXi 관련 하위 설계는 전역 팔레트가 아니라 `선택된 ESXi 서버` 기준의 문맥형 팔레트에서 보여야 함
  - `가상화 / 네트워크 / 스토리지 / 워크로드 / 보호`

## 지금까지 완료된 큰 작업

### 기초 구조

- 모노레포 구조 구성
  - `apps/web`
  - `apps/api`
  - `packages/domain`
  - `packages/db`
- `SQLite + Drizzle` 기반 로컬 DB 패키지 추가
- 도메인 모델과 API 골격 구현

### UI 1차 구조

- 스튜디오 셸 구조 반영
  - 상단 바
  - 좌측 팔레트 영역
  - 중앙 캔버스 영역
  - 우측 인스펙터 영역
- 한국어 UI 방향으로 전환 중
- stepwise 팔레트 뼈대와 leaf drag payload 뼈대까지는 들어감

## 최근 커밋 흐름

- `54bbf00` `feat(web): add palette leaf drag payloads`
- `84dc4f6` `test(web): tighten palette step labels`
- `f8f1447` `feat(web): add stepwise palette navigator polish`
- `274048d` `fix(web): repair palette korean copy`
- `81c7f90` `fix(web): build stepwise palette navigator`
- `c1fbe13` `fix(web): wire stepwise palette taxonomy`
- `6f240ff` `feat(web): define stepwise palette taxonomy`
- `3c7ff1d` `merge: bring mvp foundation into main`

## 현재 실제 상태

### 완료로 볼 수 있는 것

- `Task 1` 범주의 대부분
  - palette taxonomy 파일 생성
  - stepwise 팔레트 상태 전환 로직 생성
  - ESXi contextual roots 정의
- `Task 3` 방향의 일부
  - leaf drag payload helper 추가
  - leaf만 `draggable` 되도록 연결

### 아직 완료로 보면 안 되는 것

- 팔레트 한글 문자열 품질이 아직 불안정함
- 일부 파일에서 mojibake가 다시 섞이는 문제가 반복됨
- `Task 4` 이후는 아직 본격 시작 전
  - 캔버스 drop
  - 캔버스 자유 이동
  - 인스펙터 재정리
  - 전체 E2E 검증

## 현재 가장 중요한 문제

### 1. 팔레트 문자열 품질

현재 핵심 문제는 로직보다 `문자열/인코딩`이다.

문제 파일:
- `apps/web/src/features/palette/palette-catalog.ts`
- `apps/web/src/features/palette/palette-panel.tsx`
- `apps/web/src/features/palette/palette-panel.test.tsx`

반복 증상:
- `단계 전환`
- `대분류`
- `중분류`
- `문맥 분류`
- `실제 오브젝트`
- `뒤로 가기`
같은 문구가 다시 깨지는 현상

### 2. Task 2 이후 검수 미완료

커밋은 들어갔지만, 최종 승인 기준으로는 아직 미완료다.

이유:
- 화면 문구 품질 미확정
- 실제 브라우저에서 stepwise UX를 다시 점검해야 함

## 현재 관련 핵심 파일

### 팔레트

- `apps/web/src/features/palette/palette-catalog.ts`
- `apps/web/src/features/palette/palette-panel.tsx`
- `apps/web/src/features/palette/palette-panel.test.tsx`
- `apps/web/src/features/palette/palette-dnd.ts`
- `apps/web/src/features/palette/index.ts`

### 캔버스

- `apps/web/src/features/canvas/topology-canvas.tsx`
- `apps/web/src/features/canvas/topology-canvas.test.tsx`
- `apps/web/src/store/canvas-store.ts`

### 셸/스타일

- `apps/web/src/app-shell.tsx`
- `apps/web/src/styles.css`

## 실행/검증 메모

### 최근 성공한 focused test

```powershell
corepack pnpm --filter @infra/web exec tsx --test src/features/palette/palette-panel.test.tsx
```

### 참고

- `corepack pnpm --filter @infra/web test`는 돌아가지만, 환경이 약간 불안정했던 이력이 있음
- 이전에는 `pnpm install`과 `node_modules` 링크 문제가 있었음
- web production build는 과거부터 Windows 환경 문제(`3221226505`)가 남아 있었음

## 남은 권장 작업 순서

### 1. 팔레트 한글 품질 확정

- `palette-catalog.ts`
- `palette-panel.tsx`
- `palette-panel.test.tsx`
를 다시 확인
- 브라우저에서 실제 한글이 정상 노출되는지 점검

### 2. Task 4: 캔버스 drop

- leaf 오브젝트를 좌측에서 캔버스로 drag-and-drop
- drop 위치 기준으로 노드 생성

### 3. Task 5: 캔버스 자유 이동

- 이미 배치된 노드를 마우스로 자유 이동
- grid snap 없이 자유 배치

### 4. Task 6: 인스펙터 정리

- 비선택 상태: 최소 정보만
- 선택 상태: 전체 섹션 유지
  - `기본 정보`
  - `속성`
  - `연결 관계`
  - `리스크 검토`
  - `AI 권고`

### 5. Task 7/8: 전체 검증

- focused web tests
- full web tests
- workspace tests
- dev mode 수동 확인

## 관련 문서

- 설계 문서:
  - `docs/superpowers/specs/2026-03-30-infra-digital-twin-design.md`
- UI refresh 설계:
  - `docs/superpowers/specs/2026-03-31-infra-digital-twin-ui-refresh-design.md`
- 오브젝트 카탈로그:
  - `docs/superpowers/specs/2026-03-31-infra-digital-twin-object-catalog.md`
- 최신 실행 계획:
  - `docs/superpowers/plans/2026-03-31-infra-digital-twin-stepwise-studio-plan.md`

## Slack 보고 관련

- 사용자 요청:
  - 각 Task 완료 시 `Yeonkyu`에게 Slack DM 보고
- 실제 발송 여부는 이 시점 문서 작성 기준으로 별도 확인 필요
- 다음 진행 시 각 Task 완료 후:
  - 요약
  - 커밋 SHA
  - 테스트 결과
를 묶어서 보내는 흐름 권장

## 마지막 한 줄 요약

stepwise 팔레트와 leaf drag 뼈대까지는 들어갔지만, 팔레트 한글 품질 검수가 아직 끝나지 않았고, 캔버스 drop/자유 이동/인스펙터 재정리는 아직 남아 있다.
