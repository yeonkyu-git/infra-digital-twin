# Codex 작업 지시문: Computing 오브젝트 데이터 구조 설계

## 1. 목적
인프라 TA 범위의 디지털 트윈 캔버스에서 사용할 `Computing` 도메인 오브젝트의 데이터 구조를 설계한다.

이번 범위는 **장비 중심, 연결 중심, 캔버스 친화적 구조**를 목표로 하며, 초기에는 완전체 모델보다 **단계적 확장성과 유지보수성**을 우선한다.

이 문서는 Codex가 아래 작업을 수행하기 위한 입력 지시문이다.
- 공통 오브젝트 테이블 정의
- Computing 하위 타입별 상세 테이블 정의
- 관계 테이블 정의
- enum / lookup 구조 제안
- 제약 조건 및 확장 원칙 정리

---

## 2. 범위
`Computing` 도메인에서 이번에 다룰 오브젝트 타입은 아래 3개만 포함한다.

1. `Bare Metal Server`
2. `Virtualization Host`
3. `Container Host`

**제외**
- `HCI Node`는 이번 범위에서 제외한다.
- 역할성 분류(DB 서버, WAS 서버, 배치 서버 등)는 taxonomy의 주 분류로 만들지 않는다.
- VM, vSwitch, datastore, pod, namespace, service 등은 현재 1차 오브젝트로 만들지 않는다.

---

## 3. 핵심 설계 원칙

### 3.1 분류 기준
오브젝트 타입은 **기능 설명**이 아니라 **속성 schema가 달라지는 지점**에서 분리한다.

즉, 다음 기준으로 타입을 나눈다.
- 편집 패널에서 노출되는 필수 속성 묶음이 다르면 다른 타입이다.
- 관계 대상이나 내부 운영 개념이 구조적으로 다르면 다른 타입이다.
- description / tags / workload_role 로 충분한 것은 별도 타입으로 만들지 않는다.

### 3.2 taxonomy 원칙
초기 taxonomy는 아래처럼 단순하게 유지한다.
- `Computing > Bare Metal Server`
- `Computing > Virtualization Host`
- `Computing > Container Host`

L3 기능과 L4 전문 타입은 별도 분류 체계로 깊게 넣지 않는다.
필요 시 아래 방식으로 표현한다.
- `description`
- `tags`
- `workload_role`
- `profile`

### 3.3 캔버스 원칙
- 각 노드는 캔버스에 독립적으로 배치 가능한 장비여야 한다.
- 케이블/연결 관계를 표현할 수 있어야 한다.
- 우측 패널에서 공통 속성과 타입별 속성을 분리해 편집 가능해야 한다.

---

## 4. 타입별 분리 이유

### 4.1 Bare Metal Server
물리 OS 기반 서버이며, 하이퍼바이저/VM/datastore/vSwitch/Kubernetes 관련 속성이 없다.

예시:
- 물리 앱 서버
- 물리 DB 서버
- 물리 배치 서버
- GPU 서버

### 4.2 Virtualization Host
하이퍼바이저 기반 호스트이며, VM 수용, vSwitch, datastore access, cluster membership 같은 속성이 필요하다.

예시:
- VMware ESXi Host
- Hyper-V Host
- KVM Host
- AHV Host

### 4.3 Container Host
쿠버네티스 또는 컨테이너 플랫폼의 노드이며, node role, runtime, pod capacity, labels/taints, CNI/CSI 같은 속성이 필요하다.

예시:
- Kubernetes Control Plane Node
- Kubernetes Worker Node
- OpenShift Worker Node

---

## 5. 데이터 모델링 방향

권장 구조는 아래와 같다.

### 5.1 공통 테이블 + 타입별 상세 테이블
- 공통 테이블: 모든 Computing 노드가 공유하는 기본 속성
- 상세 테이블: 타입별로만 필요한 속성 분리

예시:
- `objects`
- `computing_nodes`
- `bare_metal_server_details`
- `virtualization_host_details`
- `container_host_details`
- `object_relationships`

### 5.2 Single Table 지양
모든 타입 속성을 하나의 테이블에 몰아넣는 방식은 지양한다.
이유:
- null 컬럼 과다
- 타입별 validation 어려움
- 우측 패널 분기 로직이 불명확해짐
- 장기 유지보수성이 떨어짐

---

## 6. 제안 테이블 구조

아래는 Codex가 DDL 초안을 작성할 때 따라야 할 기본 구조이다.

---

## 6.1 `objects`
모든 캔버스 오브젝트의 최상위 공통 엔티티

### 목적
- 전 도메인 공통 식별자 관리
- 캔버스 렌더링/선택/상태/좌표 등 공통 메타 저장

### 주요 컬럼 예시
- `id` (PK)
- `domain` (`computing`)
- `object_type` (`bare_metal_server`, `virtualization_host`, `container_host`)
- `name`
- `description`
- `status`
- `site`
- `room`
- `rack`
- `position_u`
- `vendor`
- `model`
- `serial_number`
- `management_ip`
- `primary_ip`
- `environment`
- `owner_team`
- `ha_role`
- `tags` (json/array 가능)
- `canvas_x`
- `canvas_y`
- `canvas_w`
- `canvas_h`
- `created_at`
- `updated_at`

### 비고
- 좌표/크기 컬럼은 실제 UI 구현에 맞춰 별도 canvas 테이블로 분리해도 된다.
- `domain` 은 추후 network/security/storage 확장을 고려해 유지한다.

---

## 6.2 `computing_nodes`
Computing 도메인 공통 속성

### 목적
Computing 오브젝트가 공유하는 하드웨어/운영 기본 정보를 저장한다.

### 주요 컬럼 예시
- `object_id` (PK, FK -> objects.id)
- `hostname`
- `cpu_socket_count`
- `cpu_core_count`
- `cpu_thread_count`
- `memory_gb`
- `local_storage_gb`
- `nic_count`
- `hba_count`
- `os_type`
- `os_version`
- `firmware_version`
- `bios_version`
- `power_state`
- `workload_role`
- `profile`

### 비고
- `workload_role` 예: `app`, `db`, `batch`, `backup`, `monitoring`
- `profile` 예: `general`, `gpu`, `vmware`, `control-plane`, `worker`
- 둘 다 taxonomy가 아니라 속성이다.

---

## 6.3 `bare_metal_server_details`
Bare Metal Server 전용 상세 속성

### 주요 컬럼 예시
- `object_id` (PK, FK)
- `raid_type`
- `boot_mode`
- `gpu_count`
- `gpu_model`
- `local_disk_layout`
- `os_install_type`

### 설계 포인트
Bare Metal에는 아래 개념이 없어야 한다.
- `hypervisor_type`
- `vm_count`
- `virtual_switch_summary`
- `datastore_access_summary`
- `kubernetes_version`
- `node_role`
- `pod_capacity`

---

## 6.4 `virtualization_host_details`
Virtualization Host 전용 상세 속성

### 주요 컬럼 예시
- `object_id` (PK, FK)
- `hypervisor_type`
- `hypervisor_version`
- `cluster_name`
- `management_platform`
- `vm_count`
- `virtual_switch_summary`
- `datastore_access_summary`
- `storage_protocol`
- `ha_enabled`
- `drs_enabled`
- `live_migration_enabled`
- `uplink_mapping`

### 설계 포인트
Virtualization Host에는 아래 개념이 포함된다.
- 하이퍼바이저 버전
- VM 수용량 또는 VM 수
- 가상 스위치 개요
- datastore / storage path 개요
- cluster membership

---

## 6.5 `container_host_details`
Container Host 전용 상세 속성

### 주요 컬럼 예시
- `object_id` (PK, FK)
- `kubernetes_distribution`
- `kubernetes_version`
- `cluster_name`
- `node_role`
- `container_runtime`
- `pod_capacity`
- `current_pod_count`
- `cni_type`
- `csi_summary`
- `labels_json`
- `taints_json`
- `node_pool`
- `ingress_enabled`

### 설계 포인트
Container Host에는 아래 개념이 포함된다.
- control-plane / worker 역할
- runtime(containerd 등)
- pod capacity
- labels / taints
- CNI / CSI

Container Host에는 아래 개념이 핵심이 아니다.
- datastore 중심 속성
- virtualization cluster 운영 속성

---

## 6.6 `object_relationships`
오브젝트 간 연결/관계 정의

### 목적
캔버스에서 케이블, 논리 연결, 보호 관계 등을 표현한다.

### 주요 컬럼 예시
- `id` (PK)
- `source_object_id` (FK -> objects.id)
- `target_object_id` (FK -> objects.id)
- `relationship_type`
- `source_interface_name`
- `target_interface_name`
- `link_speed`
- `path_type`
- `status`
- `metadata_json`
- `created_at`
- `updated_at`

### relationship_type 예시
- `physical_link`
- `management_link`
- `data_path`
- `storage_access`
- `protected_by`
- `fronted_by`
- `cluster_member`

### path_type 예시
- `mgmt`
- `service`
- `storage`
- `backup`

---

## 7. 타입별 필수/선택 속성 정리

## 7.1 Bare Metal Server

### 필수
- hostname
- cpu_socket_count
- cpu_core_count
- memory_gb
- nic_count
- os_type
- os_version
- power_state

### 선택
- hba_count
- local_storage_gb
- firmware_version
- bios_version
- raid_type
- boot_mode
- gpu_count
- gpu_model
- workload_role
- profile
- description
- tags

### 주요 관계 대상
- Switch
- Firewall
- Load Balancer
- Storage Array

---

## 7.2 Virtualization Host

### 필수
- hostname
- cpu_socket_count
- cpu_core_count
- memory_gb
- nic_count
- hypervisor_type
- hypervisor_version
- cluster_name

### 선택
- vm_count
- hba_count
- datastore_access_summary
- virtual_switch_summary
- storage_protocol
- ha_enabled
- drs_enabled
- live_migration_enabled
- management_platform
- workload_role
- profile
- description
- tags

### 주요 관계 대상
- Switch
- Storage Array
- SAN Switch
- Virtualization Management Node

---

## 7.3 Container Host

### 필수
- hostname
- cpu_core_count
- memory_gb
- os_type
- os_version
- kubernetes_distribution
- kubernetes_version
- cluster_name
- node_role
- container_runtime

### 선택
- pod_capacity
- current_pod_count
- cni_type
- csi_summary
- labels_json
- taints_json
- node_pool
- ingress_enabled
- gpu_count
- gpu_model
- workload_role
- profile
- description
- tags

### 주요 관계 대상
- Switch
- Firewall
- Load Balancer
- Storage Array
- Container Platform Management Node

---

## 8. enum / lookup 후보

### 8.1 `object_type`
- `bare_metal_server`
- `virtualization_host`
- `container_host`

### 8.2 `status`
- `normal`
- `warning`
- `critical`
- `unknown`
- `offline`

### 8.3 `power_state`
- `on`
- `off`
- `standby`
- `unknown`

### 8.4 `ha_role`
- `standalone`
- `active`
- `standby`
- `primary`
- `secondary`

### 8.5 `hypervisor_type`
- `vmware_esxi`
- `hyper_v`
- `kvm`
- `nutanix_ahv`
- `other`

### 8.6 `node_role`
- `control_plane`
- `worker`
- `infra`
- `edge`

### 8.7 `container_runtime`
- `containerd`
- `cri_o`
- `docker`
- `other`

### 8.8 `environment`
- `prod`
- `dev`
- `test`
- `staging`
- `dr`

---

## 9. 제약 조건

Codex는 아래 제약 조건을 DDL 또는 주석으로 반드시 반영한다.

### 9.1 타입 일관성
- `objects.object_type = bare_metal_server` 인 경우 `bare_metal_server_details` 만 존재해야 한다.
- `objects.object_type = virtualization_host` 인 경우 `virtualization_host_details` 만 존재해야 한다.
- `objects.object_type = container_host` 인 경우 `container_host_details` 만 존재해야 한다.

### 9.2 타입별 금지 속성
하나의 타입에 다른 타입 전용 속성이 섞이지 않도록 한다.

예:
- Bare Metal에 hypervisor 관련 컬럼 직접 저장 금지
- Container Host에 datastore 중심 속성 저장 금지
- Virtualization Host에 k8s labels/taints 직접 저장 금지

### 9.3 확장성
- 이후 `Network`, `Security`, `Storage` 도메인 추가가 가능해야 한다.
- `objects` 최상위 테이블은 범용적으로 유지한다.
- 타입별 상세 테이블 추가가 쉬운 구조여야 한다.

### 9.4 UI 친화성
- 우측 패널에서 공통 속성과 타입별 속성을 쉽게 분리 조회할 수 있어야 한다.
- 리스트/필터에서 `object_type`, `status`, `environment`, `site`, `owner_team`, `profile`, `workload_role` 기준 조회가 쉬워야 한다.

---

## 10. Codex가 산출해야 할 결과물
Codex는 아래 순서로 결과를 작성한다.

### 10.1 1차 산출물
- 권장 논리 데이터 모델 설명
- 테이블 목록
- 각 테이블 컬럼 정의
- PK/FK/UK 제안
- enum 또는 lookup 설계안

### 10.2 2차 산출물
- PostgreSQL 기준 DDL 초안
- 인덱스 제안
- JSONB 사용 여부 판단
- nullable 정책 설명

### 10.3 3차 산출물
- 샘플 insert 3건 이상
  - Bare Metal Server 1건
  - Virtualization Host 1건
  - Container Host 1건

---

## 11. 구현 시 참고 방향

### 권장
- 공통 속성은 최대한 공통 테이블에 둔다.
- 타입 전용 속성은 상세 테이블로 분리한다.
- tags / labels / taints / metadata 는 JSONB 사용을 검토한다.
- 캔버스 좌표와 UI 메타는 분리 가능성을 열어둔다.

### 지양
- 모든 컬럼을 한 테이블에 몰아넣는 방식
- 역할 기반 taxonomy 남발
- VM / datastore / pod / namespace를 이번 단계에서 1차 오브젝트로 만드는 것

---

## 12. 최종 한 줄 요약
이번 Computing taxonomy는 **기능 분류**가 아니라 **속성 schema가 달라지는 지점**을 기준으로 한다.

따라서 현재 1차 타입은 아래 3개다.
- `Bare Metal Server`
- `Virtualization Host`
- `Container Host`

그리고 Codex는 이 3개 타입에 대해 **공통 테이블 + 타입별 상세 테이블 + 관계 테이블** 구조로 데이터 모델과 DDL을 작성해야 한다.
