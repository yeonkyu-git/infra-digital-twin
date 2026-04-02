# Infra Digital Twin Current Handover

Date: 2026-04-01
Workspace: `D:\개인 폴더\DigitalTwinArchitcture`
Scope: infra TA only
Package manager: `npm`

## 1. Executive Summary

이 저장소는 기존 `apps/`, `packages/`, `pnpm workspace` 기반 구조를 접고, 현재는 `frontend / backend / db / docs / Old` 중심의 단순 구조로 재시작한 상태다.

현재 제품은 다음을 할 수 있다.

- 좌측 라이브러리에서 장비 오브젝트를 drag and drop으로 캔버스에 추가
- 캔버스에서 장비 클릭 시 우측 상세 패널 오픈
- 캔버스에서 장비 드래그 시 자유 이동
- 선택 장비의 `+` 액션으로 다른 장비까지 드래그해 케이블 연결 생성
- 케이블 클릭 시 우측 패널에서 케이블 종류/속도 편집
- 케이블 선택 상태에서 `-`로 삭제
- 빈 캔버스 드래그로 다중 선택
- `objects + edges` 구조로 API 저장/조회

핵심 방향은 다음과 같다.

- 오브젝트는 장비 중심
- 케이블은 박스형 오브젝트가 아니라 `edge` 연결선
- VLAN, datastore 같은 요소성 객체는 1차 오브젝트에서 제외
- UI는 AWS/GCP 콘솔 계열의 어두운 엔터프라이즈 스튜디오 톤
- 한 파일 몰아넣기 대신 유지보수 가능한 분리 구조 유지

## 2. Current Repository Shape

루트 기준 주요 구조:

```text
backend/
db/
docs/
frontend/
Old/
package.json
```

현재 실행 스크립트:

```json
{
  "scripts": {
    "dev": "node backend/src/server.js",
    "start": "node backend/src/server.js",
    "init-db": "node db/init.js"
  }
}
```

## 3. Frontend Structure

현재 프런트 주요 파일:

- `frontend/index.html`
- `frontend/styles.css`
- `frontend/src/app.js`
- `frontend/src/catalog/object-catalog.js`
- `frontend/src/config/object-registry.js`
- `frontend/src/lib/helpers.js`
- `frontend/src/lib/selection.js`
- `frontend/src/services/canvas-api.js`
- `frontend/src/ui/library.js`
- `frontend/src/ui/render.js`
- `frontend/src/ui/canvas-edges.js`
- `frontend/src/ui/inspector-fields.js`

역할:

- `app.js`
  - 화면 전체 orchestration
  - 상태 보관
  - pointer / drag / selection / save-load 이벤트 바인딩
- `object-catalog.js`
  - 좌측 라이브러리와 우측 인스펙터가 읽는 장비 카탈로그
- `object-registry.js`
  - 오브젝트 기본값 생성
  - legacy server payload 정규화
  - 표시용 title/meta 생성
- `selection.js`
  - 다중 선택 box 계산 유틸
- `library.js`
  - 좌측 라이브러리 렌더링
- `render.js`
  - 캔버스 노드 렌더링
  - 우측 인스펙터 렌더링
- `canvas-edges.js`
  - edge 선 렌더링
  - 선택된 선의 `-` 배지 렌더링
- `inspector-fields.js`
  - 장비 필드 schema-driven 렌더링
  - edge inspector 렌더링
- `canvas-api.js`
  - `/api/canvas` load/save

## 4. Backend Structure

현재 백엔드 주요 파일:

- `backend/src/server.js`
- `backend/src/db.js`
- `backend/src/lib/http.js`
- `backend/src/modules/catalog/object-catalog.js`
- `backend/src/modules/canvas/normalizer.js`
- `backend/src/modules/canvas/edge-normalizer.js`
- `backend/src/modules/canvas/service.js`
- `backend/src/modules/validation/object-validator.js`
- `backend/src/modules/validation/edge-validator.js`

테스트:

- `backend/src/modules/canvas/normalizer.test.js`
- `backend/src/modules/canvas/normalizer-edges.test.js`
- `backend/src/modules/canvas/edge-normalizer.test.js`
- `backend/src/modules/validation/object-validator.test.js`
- `backend/src/modules/validation/edge-validator.test.js`

역할:

- `server.js`
  - 정적 프런트 제공
  - `/health`
  - `/api/canvas`
- `db.js`
  - SQLite 파일 초기화 및 JSON payload 저장
- `object-catalog.js`
  - 백엔드 validation 기준 카탈로그
- `normalizer.js`
  - `objects[]`, legacy `servers[]`, `edges[]` 정규화
- `edge-normalizer.js`
  - cable edge 기본값 보정
- `service.js`
  - 저장/조회 orchestration
- `object-validator.js`
  - 장비 오브젝트 검증
- `edge-validator.js`
  - edge 검증

## 5. Current Domain Model

### 5.1 Object Philosophy

현재 1차 오브젝트는 장비 중심이다.

사용 중인 타입:

- `physical-server`
- `hypervisor-appliance`
- `l2-switch`
- `l3-switch`
- `l4-switch`
- `firewall`
- `load-balancer`
- `san-array`
- `nas-array`

제외 중인 것:

- `virtual-machine`
- `datastore`
- `vlan`
- 기타 요소성 객체

이들은 나중에 relation 또는 2차 객체군으로 재검토 가능하지만, 지금 1차 오브젝트 목록에는 넣지 않았다.

### 5.2 Edge Philosophy

케이블은 오브젝트가 아니라 연결선이다.

현재 edge shape:

```json
{
  "id": "edge_xxx",
  "type": "cable",
  "fromObjectId": "obj_a",
  "toObjectId": "obj_b",
  "status": "connected",
  "meta": {
    "cableType": "LC",
    "linkSpeed": "10G"
  },
  "createdAt": "2026-04-01T00:00:00.000Z"
}
```

현재 허용값:

- `cableType`: `LC`, `UTP`
- `linkSpeed`: `1G`, `10G`

## 6. Current UX Rules

### 6.1 Left Library

- 클릭 추가 없음
- drag and drop만 허용
- 장비 라이브러리만 노출

### 6.2 Canvas Objects

- 장비 클릭 시 선택
- 선택된 장비만 우측 드로어 오픈
- 장비 드래그 중에는 우측 드로어 닫힘
- 장비는 자유 이동 가능

### 6.3 Cable Creation

- 선택된 장비에 `+` 액션 노출
- `+`를 누른 뒤 다른 장비까지 마우스를 끌어가서 놓으면 edge 생성
- 연결 중에는 preview 선 렌더링
- 자기 자신 연결은 무시
- 중복 연결은 막음

### 6.4 Cable Selection / Delete

- 케이블 클릭 시 선택
- 선택된 케이블은 우측 패널에 상세 표시
- 선택된 케이블은 캔버스 중간에 `-` 배지 표시
- 우측 패널과 캔버스 배지 둘 다 삭제 진입점으로 사용할 수 있게 설계 중
  - 현재 구현은 우측 패널 삭제 버튼 지원
  - 캔버스 `-` 배지는 선택 진입점 역할도 수행

### 6.5 Multi Selection

- 빈 캔버스에서 드래그하면 selection box 표시
- box와 겹치는 오브젝트를 다중 선택
- 다중 선택 시 우측 패널은 개수만 표시
- 아직 다중 이동 / 일괄 편집 / 일괄 삭제는 없음

## 7. Current Persistence Model

현재 저장 payload:

```json
{
  "objects": [],
  "edges": []
}
```

예시:

```json
{
  "objects": [
    {
      "id": "obj-server-1",
      "type": "physical-server",
      "category": "compute",
      "name": "ERP Server",
      "status": "running",
      "position": { "x": 160, "y": 180 },
      "meta": {
        "bizName": "ERP",
        "hostname": "erp-01",
        "vendor": "Dell",
        "model": "R760",
        "osType": "Linux",
        "cpuSockets": 2,
        "cpuCores": 32,
        "memoryGb": 256,
        "mgmtIp": "10.0.0.11",
        "ipAddresses": [
          { "type": "service", "address": "10.0.0.10" }
        ]
      }
    }
  ],
  "edges": [
    {
      "id": "edge-1",
      "type": "cable",
      "fromObjectId": "obj-a",
      "toObjectId": "obj-b",
      "status": "connected",
      "meta": {
        "cableType": "LC",
        "linkSpeed": "10G"
      }
    }
  ]
}
```

저장 위치:

- SQLite row 안의 JSON blob
- DB schema를 복잡하게 쪼개지 않고 1차는 단순 저장 유지

## 8. Important Design Decisions Already Made

### 8.1 Package Manager

- `pnpm` 사용 안 함
- `npm`으로 고정

### 8.2 Scope

- infra TA 범위만 다룸
- 앱/비즈니스 객체 제외

### 8.3 UI Direction

- AWS / GCP 콘솔 계열의 dark enterprise studio 느낌
- 올드한 카드 대시보드 스타일 지양
- 캔버스는 설계도처럼 보이도록 유지

### 8.4 Modeling Direction

- 장비 중심
- 선 연결 중심
- schema-driven inspector
- 객체/연결의 확장성을 우선

## 9. Known Gaps / Current Limitations

아직 미완료 또는 재검토가 필요한 지점:

1. 캔버스 `-` 배지 동작
- 현재 선택 진입 및 삭제 흐름이 혼재할 수 있음
- UX를 명확히 다듬을 필요 있음

2. 다중 선택 이후 액션
- 현재는 선택만 가능
- 그룹 이동 / 일괄 삭제 / 일괄 속성 편집 없음

3. edge meta round-trip 확인
- 백엔드 정규화/테스트는 들어갔지만, 실제 저장 응답에서 `meta`가 빠져 보인 적이 있어 브라우저 기준 최종 확인 필요
- 프런트는 기본값 fallback으로 방어해둠

4. 텍스트 인코딩 흔적
- 일부 오래된 파일과 콘솔 출력에서 한글 깨짐 흔적이 남아 있었음
- 현재 주요 수정 파일은 UTF-8 기준으로 다시 썼지만, 남은 파일 전반 재점검이 필요함

5. 브라우저 자동화 검증 미완료
- Playwright 세션이 닫혀 있어 최종 UI 상호작용을 자동 검증하지 못한 시점이 있었음
- 최종 확인은 실제 브라우저 수동 검증이 필요

6. taxonomy 2차 확장 미완료
- 더 세밀한 장비 taxonomy는 아직 토의 중
- 사용자와 AI 토의를 통해 오브젝트군을 재정리할 예정

## 10. Suggested Next Work Order

다음 개발은 이 순서가 맞다.

1. 오브젝트 taxonomy 확정
- 서버/가상화/네트워크/스토리지/보안 장비 세분화
- 1차/2차/3차 오브젝트군 정의

2. 캔버스 다중 선택 후 액션 추가
- 그룹 이동
- 일괄 삭제

3. 케이블 UX polish
- `-` 배지 클릭 삭제 동작 정리
- edge 선택/삭제 상호작용 단순화
- edge meta round-trip 최종 확인

4. 장비 아이콘 고도화
- 타입별 SVG 또는 더 정교한 비주얼 시스템으로 교체

5. inspector 구조 정리
- object inspector / edge inspector를 더 명시적으로 분리

6. backend 저장 모델 강화
- 필요 시 edge meta와 relation 타입을 더 확장

## 11. Current Run / Verify Commands

루트에서 실행:

```powershell
npm run init-db
npm run dev
```

브라우저:

```text
http://localhost:3000
```

현재 신뢰 가능한 검증 명령:

```powershell
node --test frontend/src/lib/selection.test.js `
  backend/src/modules/canvas/edge-normalizer.test.js `
  backend/src/modules/validation/edge-validator.test.js `
  backend/src/modules/canvas/normalizer.test.js `
  backend/src/modules/canvas/normalizer-edges.test.js `
  backend/src/modules/validation/object-validator.test.js

node --check frontend/src/app.js
node --check frontend/src/ui/render.js
node --check frontend/src/ui/canvas-edges.js
node --check frontend/src/ui/inspector-fields.js
node --check frontend/src/lib/selection.js
node --check backend/src/server.js
```

## 12. Files Most Important For Next Person

우선순위가 높은 파일:

- `frontend/src/app.js`
- `frontend/src/ui/render.js`
- `frontend/src/ui/canvas-edges.js`
- `frontend/src/ui/inspector-fields.js`
- `frontend/src/catalog/object-catalog.js`
- `frontend/src/config/object-registry.js`
- `frontend/src/lib/selection.js`
- `backend/src/modules/canvas/normalizer.js`
- `backend/src/modules/canvas/edge-normalizer.js`
- `backend/src/modules/validation/object-validator.js`
- `backend/src/modules/validation/edge-validator.js`

설계 참고 문서:

- `docs/superpowers/specs/2026-04-01-infra-ta-object-taxonomy-design.md`
- `docs/superpowers/plans/2026-04-01-infra-ta-catalog-implementation-plan.md`

## 13. Short Handoff Summary

한 줄 요약:

`장비 중심 infra TA 캔버스가 동작 중이며, 장비 추가/이동/케이블 연결/케이블 편집/다중 선택까지 들어간 상태다. 다음 단계는 taxonomy 확정과 selection/edge UX polish다.`
