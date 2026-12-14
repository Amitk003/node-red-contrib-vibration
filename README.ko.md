[![npm version](https://img.shields.io/npm/v/node-red-contrib-vibration.svg)](https://www.npmjs.com/package/node-red-contrib-vibration)
[![CI](https://github.com/HanJaemin-kr/node-red-contrib-vibration/actions/workflows/test.yml/badge.svg)](https://github.com/HanJaemin-kr/node-red-contrib-vibration/actions/workflows/test.yml)

[English](README.md) | 한국어

# node-red-contrib-vibration

설비 진동 분석용 Node-RED 노드입니다. 시간영역 특징값, FFT 스펙트럼, 그리고 ISO 10816 / ISO 20816
프리셋을 갖춘 심각도 구간(zone) 판정을 제공합니다.

상태 감시(condition monitoring)와 예지보전(predictive maintenance) 플로우를 위해 만들었습니다.
가속도계 파형을 받아 운영자가 판단할 수 있는 숫자로 바꾸고, 설비가 더 나쁜 구간으로 넘어가면
알람을 냅니다.

```
[가속도계] → [features] → [zone] → 알람 / 대시보드 / 데이터베이스
          ↘ [fft] → 스펙트럼 피크
```

## 설치

Node-RED 팔레트 관리자에서 `node-red-contrib-vibration`을 검색하거나, 다음을 실행합니다.

```sh
cd ~/.node-red
npm install node-red-contrib-vibration
```

Node-RED 3.0 이상, Node.js 18 이상이 필요합니다. 네이티브 의존성은 없습니다.

## 노드

### features

파형(`msg.payload`, 배열 또는 typed array)의 시간영역 특징값을 계산합니다.

`count, mean, rms, peak, peakToPeak, stdDev, crestFactor, shapeFactor, impulseFactor, skewness, kurtosis`

입력이 가속도(g 또는 m/s²)이면 지정한 주파수 대역(기본 10–1000 Hz)의 **속도 RMS(mm/s)** 도
계산할 수 있습니다. 대부분의 심각도 기준표가 쓰는 값입니다.

### fft

Hann, Hamming, Blackman, rectangular 윈도우를 적용한 단측(single-sided) 진폭 스펙트럼을
윈도우의 coherent gain으로 보정해 계산합니다. 가장 큰 피크들을 보고하고, 원하면 지정한 주파수까지의
전체 스펙트럼도 함께 출력합니다.

### zone

값(보통 속도 RMS)을 **A, B, C, D** 구간으로 판정합니다.

| 프리셋 | 상태 | 경계값 |
| --- | --- | --- |
| ISO 20816-3:2022 | 현행 (개정 진행 중) | 업계 인용값 |
| ISO 20816-3 2판 (Edition 2) | 초안 | 포함하지 않음: 직접 입력 |
| ISO 10816-3:2009 | 폐지 | 업계 인용값 |
| ISO 10816-1:1995 | 폐지 | 업계 인용값 |
| 사용자 지정 (Custom) | — | 경계값과 단위를 직접 지정 |

폐지된 판도 남겨 두었습니다. 아직 많은 현장이 사양서에 이 판을 적어 쓰기 때문입니다.
어떤 프리셋이든 사용자 지정 경계값으로 덮어쓸 수 있고, 메시지마다 `msg.boundaries`로 다시 덮어쓸 수
있습니다. 구간이 바뀔 때만 출력하도록 설정할 수 있으며, 이 변화는 `msg.topic`별로 따로 추적합니다.

> **프리셋 경계값에 대하여.** 이 값들은 해당 문서에 대해 업계 문헌과 계측기 매뉴얼에서 흔히 인용되는
> 경계값입니다. 표준 원문에서 가져온 값이 아니며, 원문과 대조해 검증하지도 않았습니다. 권고값으로
> 취급하고, 실제로 쓰기 전에 직접 보유한 표준 문서나 현장의 알람 정책과 대조해 확인하세요.
> 이 프로젝트는 ISO와 관련이 없으며 ISO의 승인을 받지 않았습니다.

## 예제

**메뉴 → Import → Examples → node-red-contrib-vibration → vibration-monitoring** 을 가져오세요.
펌프에 붙은 가속도계를 모사해 세 노드를 모두 거치는 플로우입니다.

## 코드에서 직접 사용

신호처리 함수는 Node-RED에 의존하지 않습니다.

```js
const { stats, fft, zones } = require('node-red-contrib-vibration');

const f = stats.features(samples);
const v = fft.velocityRmsFromAcceleration(samples, 5120, { unit: 'g' });
const zone = zones.classify(v, zones.getClass('iso20816-3-2022', 'group2-rigid').boundaries);
```

## 개발

```sh
npm install
npm test
```

기여를 환영합니다. 특히 출처를 밝힌 새 프리셋과 실제 설비에서 측정한 테스트 신호가 반갑습니다.
[CONTRIBUTING.md](CONTRIBUTING.md)를 참고하세요. (기여 안내는 영어로 되어 있습니다.)

이 문서는 [README.md](README.md)(영어)의 번역입니다. 두 문서의 내용이 다르면 영어 README가 기준입니다.

## 라이선스

[MIT](LICENSE)
