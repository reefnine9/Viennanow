# ViennaNow — Google Play release preparation (versionCode 10)

Prepared: 2026-12-12

## Android release identity
- App name: ViennaNow
- Package: `app.viennanow.travel`
- Android versionCode: **10** (must be greater than every version already uploaded to Google Play; verify in Play Console before upload)
- versionName: `1.0` (unchanged from workflow-generated Android project)
- Target Android SDK: 36; minimum SDK: 24
- Signed AAB: GitHub Actions → **Google Play signed AAB**, artifact `viennanow-google-play-signed-aab`
- Signed release uses R8 optimization and upload keystore secrets already configured.
- The AAB is created, but Play Store submission/publication must be completed from Google Play Console by the account owner.

## Included changes since last prepared version 9
- Season-limited 2026/27 Christmas home banner with link to a new bilingual Christmas guide.
- New top-12 **ViennaNow editorial** guide: ranking is not an official ranking or rating.
- 20 credited historic market photos + 8 credited venue-context photos, with source links.
- Christmas map: 22 listings (15 city-permitted markets and 7 other winter events), 17 area-center pins (not precise entrances), map/list filters, and details with directions and official-source URLs.
- Robust map: Vienna basemap preferred, OSM per-tile fallback, second CDN for Leaflet script, mobile map layouts.
- Home → seasonal guide → map → market-detail deep links.
- Earlier live GPS tracking improvements continue to be included.

## Release notes (Korean) — paste into Play Console

<ko-KR>
ViennaNow 1.0 업데이트

• 2026/27 비엔나 크리스마스 마켓 특별 가이드 추가
• 여행자를 위한 크리스마스 마켓 추천 TOP 12 및 사진 갤러리
• 크리스마스 마켓·겨울 행사 22곳을 목록과 지도로 확인
• 마켓별 운영기간, 주요 특징, 공식 홈페이지와 길찾기 연결
• 지도 표시 안정성과 현재 위치 추적 기능 개선
• 한국어·영어 안내와 앱 사용성 개선
</ko-KR>

## English (optional)

<en-US>
ViennaNow 1.0 update

• New Vienna Christmas market guide for winter 2026/27
• Editorial top-12 market picks and photo gallery
• Browse 22 Christmas markets and winter events in a list or map
• Market details, seasonal dates, organizer links and directions
• Improved map loading and live-location tracking
• Korean and English support
</en-US>

## Checks before Google Play production rollout

- [x] Source regression tests pass on latest main branch before building.
- [x] Mobile browser tests pass on latest main branch before building.
- [x] Signed versionCode 10 AAB creation and R8 validation completed successfully on 12 Dec 2026: https://github.com/reefnine9/Viennanow/actions/runs/48964624097 (artifact expires 15 Dec 2026, 10:45 UTC).
- [ ] Confirm Google Play's currently highest uploaded versionCode is < 10.
- [ ] **Required: finalize** `/privacy.html` (currently states 'Pre-release draft'). Provide real data controller contact, accurate data processing disclosures, legal basis, retention and third-party providers; review with qualified operator.
- [ ] **Required: finalize** `/legal.html` (currently 'Operator identification pending'), with true operator identification and applicable Impressum details. Do not invent personal or company information.
- [ ] Reconcile Play Console Data safety and App access disclosure with current app behavior, map/photo requests, live GPS, and AdMob consent/test-ad setup.
- [ ] Confirm 2026/27 Christmas photos and venue licenses, image attribution, and third-party terms before commercial distribution.
- [ ] On-device test: Android release install; home seasonal banner; guide photos; 12 ranking links; market map tile fallback; market detail directions; location permission and GPS follow; multilingual UI; ads/consent.
- [ ] Confirm open tracks / production rollout strategy and managed publishing settings; upload AAB to the desired track and review release before publication.

Sources for market and photo metadata are in `public/data/vienna-christmas-markets-2026.json`, `public/data/christmas-guide-2026.json`, and `public/photo_manifest.json`.

**Important:** Creating an AAB is not the same as publishing it. Avoid public rollout until the release blockers and actual Play Console policies are resolved.
