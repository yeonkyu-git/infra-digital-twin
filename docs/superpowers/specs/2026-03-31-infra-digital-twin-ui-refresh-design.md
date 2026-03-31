# Infra Digital Twin UI Refresh Design

## Summary

This document defines the first major UI refresh for the Infra Digital Twin MVP. The current interface is usable, but it feels like a dark operations dashboard. The approved direction is to reposition the product as a design-first architecture studio.

The new UI must make the canvas the main surface, reduce visual heaviness, switch the interface to Korean, and support drag-and-place topology composition with lightweight diagram blocks and contextual detail on selection.

## Design Goal

Build a first screen that feels like a premium infrastructure design tool rather than a monitoring console.

The first impression must communicate:

- large design canvas
- object-driven composition
- architecture diagram workflow
- calm but high-end B2B product quality
- Korean-first interface

## Approved Concept

### Concept Name

- Architect Studio

### Primary Character

- bright
- precise
- spacious
- diagram-oriented
- enterprise-grade

### Rejected Direction

The UI should not default to a dark operations-room aesthetic. That visual language may still be useful for later runtime monitoring views, but it is wrong for the design-focused entry experience.

## Core Layout

The main screen uses a three-part layout with the canvas as the dominant center region.

### Left Rail

Persistent object bar used to place components onto the canvas.

Required object groups:

- 구역
- 플랫폼
- 물리서버
- 스위치
- 클러스터
- 데이터스토어
- 가상머신
- 백업정책

### Center

Large whiteboard-style design canvas.

Required capabilities:

- drag-and-place object composition
- subtle design guides
- zoom and pan
- topology connections
- layer-based highlighting

### Right Rail

Contextual inspector.

Required behavior:

- minimal or collapsed when nothing is selected
- expands when a node is selected
- shows object details, relationships, risks, and AI guidance

### Top Bar

Thin global action bar.

Required actions:

- 새 캔버스
- 저장
- 불러오기
- 검증
- AI 리뷰
- 레이어 전환

Layer switching belongs in the top bar. Any dedicated layer component must render inside the top bar instead of creating a second competing toolbar.

## Canvas Style

### Background

The background is explicitly approved as whiteboard-style rather than blueprint-style.

Expected treatment:

- off-white canvas
- very light grid or guide lines
- large open negative space
- subtle technical framing without noise

The canvas must feel like a clean design surface, not a collaboration board and not a network monitoring wall.

### Node Style

Nodes are approved as diagram blocks, not equipment cards.

Rules:

- compact rectangular blocks
- minimal always-visible information
- readable labels in dense layouts
- no overloaded attribute dumps

Default visible node content:

- object name
- object type
- optional small status marker

### Selection Behavior

When a node is selected:

- the selected block receives a stronger outline
- directly connected lines and nodes become visually emphasized
- the right inspector opens with full detail

## Inspector Design

The right inspector should be structured in the following order:

1. 기본 정보
2. 속성
3. 연결 관계
4. 리스크 검토
5. AI 권고

When nothing is selected, the inspector remains compact and shows only a minimal empty state plus secondary panels that do not overpower the canvas.

## Language Direction

The interface must be Korean-first.

Preferred UI labels:

- 설계 캔버스
- 오브젝트
- 상세 정보
- 연결 관계
- 리스크 검토
- 권고 사항
- 새 캔버스
- 저장
- 불러오기
- 검증
- 물리
- 가상
- 백업

English remains only for product or platform names where that is clearer.

## Visual System

### Palette

Approved palette direction:

- off-white
- warm gray
- pale blue-gray
- steel blue accents
- teal highlights

State colors:

- normal: teal
- warning: amber
- critical: red

Colors should be used intentionally and sparingly. The overall UI should stay bright and restrained.

### Typography

Approved type direction:

- Korean-first product typography
- clean sans-serif base
- slightly denser, stronger headings
- optional monospace treatment for port numbers, IDs, and technical identifiers

## UX Principles

### Canvas First

The canvas must dominate the first screen. Users should immediately understand that this is a place to design infrastructure, not just inspect status.

### Drag, Place, Inspect

The primary user flow is:

1. pick an object from the left rail
2. place it on the canvas
3. connect it to related objects
4. select it for detail and refinement

### AI as Secondary Guidance

AI should not visually dominate the layout.

It acts as a supportive layer:

- invoked through action buttons
- surfaced in the right rail
- used for design suggestions and risk interpretation

The product is still a design tool first, not an AI chat product.

## Recommended Implementation Impact

The refresh should change the current web UI in these ways:

- replace dashboard-first framing with canvas-first framing
- move from dark visual language to a bright design studio language
- convert UI labels to Korean
- simplify node rendering
- reduce always-visible inspector density
- keep AI and risk panels secondary to the design flow

## Scope of the Refresh

Included in this refresh:

- main layout restructuring
- object rail redesign
- canvas visual redesign
- inspector redesign
- Korean copy update

Not included in this refresh:

- new domain objects
- runtime synchronization
- new backend behavior
- production build environment fixes unrelated to UI structure

## Conclusion

The approved direction is a Korean-first Architect Studio interface with a whiteboard-style central design canvas, diagram-block nodes, a persistent left object rail, and a contextual right inspector. This better matches the product identity and the mental model of an infrastructure architect working from topology diagrams and architecture plans.
