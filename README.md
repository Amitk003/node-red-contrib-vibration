[![npm version](https://img.shields.io/npm/v/node-red-contrib-vibration.svg)](https://www.npmjs.com/package/node-red-contrib-vibration)
[![CI](https://github.com/HanJaemin-kr/node-red-contrib-vibration/actions/workflows/test.yml/badge.svg)](https://github.com/HanJaemin-kr/node-red-contrib-vibration/actions/workflows/test.yml)

English | [한국어](https://github.com/HanJaemin-kr/node-red-contrib-vibration/blob/main/README.ko.md)

# node-red-contrib-vibration

Node-RED nodes for machine vibration analysis: time-domain features, FFT spectrum and
configurable severity zones with ISO 10816 / ISO 20816 presets.

Built for condition monitoring and predictive maintenance flows: take a waveform from an
accelerometer, turn it into numbers an operator can act on, and raise an alarm when a machine
moves into a worse zone.

```
[accelerometer] → [features] → [zone] → alarm / dashboard / database
                ↘ [fft] → spectrum peaks
```

## Install

From the Node-RED palette manager, search for `node-red-contrib-vibration`, or:

```sh
cd ~/.node-red
npm install node-red-contrib-vibration
```

Requires Node-RED 3.0 or later and Node.js 18 or later. No native dependencies.

## Nodes

### features

Time-domain features of a waveform (`msg.payload` as an array or typed array):

`count, mean, rms, peak, peakToPeak, stdDev, crestFactor, shapeFactor, impulseFactor, skewness, kurtosis`

When the input is acceleration (g or m/s²), it can also compute **velocity RMS in mm/s** over a
frequency band (default 10–1000 Hz), the quantity most severity charts use.

### fft

Single-sided amplitude spectrum with Hann, Hamming, Blackman or rectangular windows, corrected for
the window's coherent gain. Reports the largest peaks and, optionally, the full spectrum up to a
chosen frequency.

### zone

Classifies a value (usually velocity RMS) into zone **A, B, C or D**.

| Preset | Status | Values |
| --- | --- | --- |
| ISO 20816-3:2022 | current (revision in progress) | industry-cited |
| ISO 20816-3 Edition 2 | draft | none bundled: enter your own |
| ISO 10816-3:2009 | withdrawn | industry-cited |
| ISO 10816-1:1995 | withdrawn | industry-cited |
| Custom | — | your own boundaries and unit |

Withdrawn editions are kept because many sites still write them into their specifications.
Any preset can be overridden with custom boundaries, and `msg.boundaries` overrides them per message.
The node can send only when the zone changes, tracked separately per `msg.topic`.

> **About the preset values.** They are the boundary values commonly cited in industry literature
> and instrument manuals for the named documents. They are not taken from the standards' texts, and
> they have not been verified against them. Treat them as recommendations: check them against your own
> copy of the document or your site's alarm policy before relying on them. This project is not
> affiliated with or endorsed by ISO.

## Example

Import **Menu → Import → Examples → node-red-contrib-vibration → vibration-monitoring**. It simulates
an accelerometer on a pump and runs it through all three nodes.

## Programmatic use

The signal-processing helpers have no Node-RED dependency:

```js
const { stats, fft, zones } = require('node-red-contrib-vibration');

const f = stats.features(samples);
const v = fft.velocityRmsFromAcceleration(samples, 5120, { unit: 'g' });
const zone = zones.classify(v, zones.getClass('iso20816-3-2022', 'group2-rigid').boundaries);
```

## Development

```sh
npm install
npm test
```

Contributions are welcome, especially new presets with a cited source, and real-world test signals.
See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
