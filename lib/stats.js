'use strict';

/**
 * Time-domain features of a vibration waveform.
 *
 * @param {number[]} samples
 * @param {object} [opts]
 * @param {boolean} [opts.removeDc=true] subtract the mean before computing
 *        AC features (rms, peak, crest factor, ...). `mean` is always the raw mean.
 */
function features(samples, opts = {}) {
    const removeDc = opts.removeDc !== false;
    const n = samples.length;
    if (n === 0) { throw new RangeError('samples must not be empty'); }

    let sum = 0;
    for (let i = 0; i < n; i++) { sum += samples[i]; }
    const mean = sum / n;
    const offset = removeDc ? mean : 0;

    let sumSq = 0, peak = 0, max = -Infinity, min = Infinity;
    let m2 = 0, m3 = 0, m4 = 0, sumAbs = 0;
    for (let i = 0; i < n; i++) {
        const x = samples[i] - offset;
        const d = samples[i] - mean;
        sumSq += x * x;
        sumAbs += Math.abs(x);
        if (Math.abs(x) > peak) { peak = Math.abs(x); }
        if (samples[i] > max) { max = samples[i]; }
        if (samples[i] < min) { min = samples[i]; }
        const d2 = d * d;
        m2 += d2;
        m3 += d2 * d;
        m4 += d2 * d2;
    }
    m2 /= n; m3 /= n; m4 /= n;

    const rms = Math.sqrt(sumSq / n);
    const meanAbs = sumAbs / n;
    const std = Math.sqrt(m2);

    return {
        count: n,
        mean,
        rms,
        peak,
        peakToPeak: max - min,
        stdDev: std,
        crestFactor: rms > 0 ? peak / rms : null,
        shapeFactor: meanAbs > 0 ? rms / meanAbs : null,
        impulseFactor: meanAbs > 0 ? peak / meanAbs : null,
        // Population skewness and (non-excess) kurtosis: a Gaussian signal gives ~3.
        skewness: m2 > 0 ? m3 / Math.pow(m2, 1.5) : null,
        kurtosis: m2 > 0 ? m4 / (m2 * m2) : null
    };
}

module.exports = { features };
