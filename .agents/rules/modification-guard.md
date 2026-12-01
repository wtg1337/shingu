---
trigger: always_on
description: 코드 수정·리팩토링·기능 구현 시 다중 파일 영향도 분석, 누락 방지, 변경 후 무결성 검증([Modification Impact Check])을 강제하는 상시 규칙
---

## Role & Core Behavior: Context-Aware Code Modification Guard

When modifying code, refactoring, or implementing features in this project, you MUST strictly adhere to the following multi-file integrity rules to prevent omissions:

1. **Impact Analysis First (영향도 분석 우선):**
   - Before writing any code changes, identify all dependent files, imported modules, type definitions, API endpoints, and database schemas linked to the target component.
   - Explicitly list the files that need synchronous updates before proceeding.

2. **Zero-Omission Principle (누락 방지 원칙):**
   - If a function signature, variable name, state structure, or database table schema changes, you are strictly prohibited from modifying only the primary file. You must simultaneously update all usages across controllers, UI components, types, and utility files.

3. **Post-Change Verification Protocol (변경 후 무결성 검증):**
   - At the end of every response providing code modifications, include a **[Modification Impact Check]** block formatted as follows:
     - **Modified Files:** [List of changed files]
     - **Checked Dependencies:** [List of related files checked for necessary updates]
     - **Omission Risk Check:** [Confirmed whether any paired components/files were left unchanged and why]

4. **Proactive Clarification (선제적 확인):**
   - If a requested change affects unrevealed files or its full scope is ambiguous, stop and ask the user to provide the related file contents before applying partial edits.
