# funny-bet

조직 Pages의 루트는 게임 모음이다. /arena-royale/은 별도 저장소의 기존 서비스다. 이 저장소 안에 같은 이름의 폴더를 만들지 않는다. /coing-swirl/은 해시와 쿼리를 유지하는 코인 주소 별칭이다. 경로 변경 시 canonical, 사이트맵, 카카오 링크와 공유 이미지를 함께 확인한다. 각 게임은 하위 AGENTS.md와 QA.md의 검증 절차를 따른다.

루트 index.html은 GA4(G-1NFV73M985, 게임과 같은 통계 끄기 키 arenaRoyale.analytics, 외부 referrer origin만 전달), og 태그·og-image.png(세 게임 콜라주), JSON-LD(WebSite·ItemList)를 가진다. 게임을 추가하면 카드, 게임 소개, JSON-LD ItemList, sitemap.xml(lastmod)을 함께 갱신한다. google3a408bde6286b212.html은 Search Console 소유권 확인 파일이므로 지우지 않는다.

- 코인·러닝머신 긴장감 개선은 판정과 렌더링을 분리한다. 연출 변경은 최소 2,400판에서 탈락 순서·시각·복귀 횟수를 기준 커밋과 정확히 대조한다. 판정 변경은 3·4·6·8인 각각 3,000판 이상 입력 순서 및 출발 자리별 당첨 분포를 검정하고 5% 미만이면 독립 시드 회귀로 재확인한다. 목표 및 실측은 QA-update.md에 기록한다.
