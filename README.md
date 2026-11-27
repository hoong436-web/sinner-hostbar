# SINNER GitHub Pages 배포 초안
1. 이 폴더의 내용 전체를 GitHub 저장소 루트에 올립니다. Settings > Pages > Deploy from a branch > main / root.
2. Supabase 프로젝트를 만들고 SQL Editor에서 schema.sql을 새 프로젝트에 한 번 실행합니다.
3. config.js에 Project URL과 publishable/anon key를 입력합니다. service_role 키는 절대 올리지 않습니다.
4. Supabase Authentication URL Configuration에 GitHub Pages 주소를 Site URL 및 Redirect URL로 등록합니다.
5. 사이트에서 이메일로 가입하고 이메일 인증을 완료합니다. SQL Editor에서 schema.sql 마지막 주석의 관리자 지정 SQL을 실제 이메일로 바꾸어 실행합니다. 이후 운영 관리에서 가입을 승인합니다.

## 구현 범위 및 제한
- 설정이 비어 있으면 기존 로컬 테스트 게임입니다. 설정하면 이메일 인증, 가입 승인, 회원 닉네임/포인트/승인 관리, 본인 비밀번호 변경 및 이메일 재설정, 공유 음악/아이콘 업로드, 공유 채팅을 연결하는 초안입니다.
- 기존 왕게임, 이동, 테스트 참가자, 상점은 로컬 시뮬레이션입니다. 실제 플레이어 위치/왕게임/포인트 구매의 서버 권한 검증과 동기화는 미구현입니다. 관리자 포인트와 로컬 게임 포인트도 아직 통합되지 않았습니다. 실제 이벤트 운영용 완성본이 아닙니다.
- 다른 회원 비밀번호 강제 초기화/삭제, 아이템 편집, 접속자 목록, 공유 미션 관리, 파일 복원 UI는 미구현입니다. 관리자 강제 초기화는 별도 서버 함수가 필요합니다.
- SQL 및 온라인 연결은 실제 Supabase 프로젝트에서 검증하지 않았습니다. 채팅은 전체 공용 채널이며 발신자는 UUID 일부로 표시됩니다. 음악/아이콘은 공개 버킷에 저장됩니다. 공개 배포 전 음원 라이선스를 확인하세요.
