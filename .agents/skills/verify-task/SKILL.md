---
name: verify-task
description: >-
  파일(.agents/verification-state.md) 기반으로 사용자 요청의 모든 항목이
  누락 없이 구현되고 빌드·동작 검증까지 통과했는지 교차 검수하는 워크플로우 스킬.
---

# Task Verification Audit Runbook

## 목적
코드 생성, 수정, 또는 다른 스킬 실행 결과에서 **단 1건의 요구사항도 누락되지 않도록** 디스크 파일(`.agents/verification-state.md`)을 진실의 원천(Source of Truth)으로 삼아 최종 검수한다.

## 실행 절차
1. **체크리스트 대조**: `.agents/verification-state.md`의 현재 작업 항목을 모두 읽고, 각 항목이 실제 코드에 반영되었는지 파일 검색/읽기로 직접 확인한다.
2. **구현 누락 점검**:
   - 요청된 UI 요소, 이벤트 핸들러, 상태 동기화, 예외 처리, 빈 화면(Empty State)이 빠짐없이 연결되었는가?
   - 미사용 import, 중복 선언, 깨진 JSX 태그, 오타가 없는가?
3. **신구길 핵심 기능 회귀 점검**:
   - `src/services/supabaseService.ts`: 스키마에 없는 `created_at` 정렬 등이 재유입되지 않았는가?
   - `src/services/demoCarpoolFlow.ts`: 카풀 등록 즉시 DB 저장 및 실시간 동기화가 유지되는가?
   - `src/App.tsx`: `bookingDate` 날짜 필터링 및 크로스 기기 로그인 로직이 손상되지 않았는가?
4. **빌드 검증**:
   - `npm.cmd run build` 실행 후 `exit code 0` 확인.
5. **파일 기록 완료**:
   - `.agents/verification-state.md`에 각 항목의 `[x]` 체크와 검증 근거를 저장한다.
