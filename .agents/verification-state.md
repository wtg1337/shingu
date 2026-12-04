# Verification State — DriverHome Active Ride Priority Fix

- **Date**: 2026-12-04
- **Request**: 시연 녹화 중 발견된 `DriverHome`의 `newestRide` 선택 버그 수정 (과거 `완료` 카풀이 배열 첫 번째에 있을 때 현재 `모집 중`/`정산 대기` 카풀이 `오늘의 운행`에 표시되지 않는 문제)

## Checklist
- [ ] `src/App.tsx` `DriverHome`의 `newestRide`가 `모집 중` → `정산 대기` 순으로 활성 카풀을 최우선 선택하도록 수정
- [ ] `npx.cmd tsc --noEmit` 및 `npm.cmd run build` 에러 0건 확인
- [ ] 핵심 회귀 방지 체크 (Supabase `carpools` 저장, `bookingDate` 필터링, `student_id` 로그인 유지)
- [ ] `git commit` & `git push origin main`으로 Vercel 프로덕션(`shingu.vercel.app`) 반영 확인
