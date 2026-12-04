SINNER 19차 업데이트 - 장터마당 윷놀이

[적용 대상]
기존 GitHub 저장소 sinner-hostbar 폴더에 적용하는 추가 패치입니다.
새 프로젝트로 교체하지 마세요.

[1. 파일 적용]
ZIP 안의 파일을 기존 sinner-hostbar 폴더에 복사합니다.
기존 파일이 있으면 아래 두 파일만 덮어씁니다.
- index.html
- club.js

아래 두 파일은 새 파일로 추가합니다.
- yut.js
- yut.css

SQL 파일은 Supabase SQL Editor에서 별도로 실행합니다.
- club_yut19.sql

기존 config.js, online.js, club.css, poker.js, matgo.js, hwatu 폴더 및 audio 폴더는 교체하거나 삭제하지 마세요.

[2. Supabase 적용]
1) Supabase Dashboard에서 기존 SINNER 프로젝트를 선택합니다.
2) SQL Editor -> New query를 엽니다.
3) club_yut19.sql 전체 내용을 붙여 넣고 Run을 한 번 실행합니다.
4) 성공 메시지를 확인합니다.

이 SQL은 기존 회원/포인트/카지노/화투 데이터를 삭제하지 않고 윷놀이용 테이블과 함수만 추가합니다.
기존 members, sinner_ledger, sinner_notifications 테이블이 있어야 합니다.

[3. GitHub 배포]
1) GitHub Desktop에서 sinner-hostbar 저장소를 선택합니다.
2) 변경 파일을 확인합니다.
3) Commit to main -> Push origin을 누릅니다.
4) GitHub Actions / Pages 배포 완료 후 사이트를 새로고침합니다.

[기능]
- 장터마당 전용 맵, 엿/식혜/약과/호떡/떡꼬치 상점
- 간식 구매는 일반 포인트(P)를 사용하고 먹으면 5초간 춤 모션
- 개인전 2~4명
- 팀전 2~16명, 자동으로 A/B팀 배정 (최대 8 대 8)
- 팀전은 팀원들이 말 4개를 공동 운영
- 캐릭터형 윷말 4개, 도/개/걸/윷/모/빽도
- 윷/모 추가 던지기, 상대 말 잡기, 같은 칸 말 업기, 지름길
- 경기 승리 시 승리자/승리 팀의 각 구성원에게 10P씩 동일 지급
- 대기실, 관전, 경기별 채팅, 장터 채팅
- 맵 말풍선은 3초 후 사라짐
- 45초 동안 차례 입력이 없으면 자동으로 다음 차례로 이동
- PC/모바일 전용 반응형 레이아웃 및 터치 방향키

[중요]
- NPC 연습 대전은 넣지 않았습니다. NPC는 장터 상인/안내 역할만 합니다.
- 참가비는 없고, 승리 보상은 1인당 10P입니다.
- 실제 Supabase SQL 실행과 GitHub Pages 배포가 완료되어야 회원 간 실시간 대전/포인트 지급이 작동합니다.
- 배포 후 2개 이상의 승인 회원 계정으로 방 생성/참가/준비/시작/말 이동/포인트 지급을 확인하세요.
