'use strict';

// Programmatic access to the signal-processing helpers used by the nodes.
module.exports = {
    stats: require('./lib/stats'),
    fft: require('./lib/fft'),
    zones: require('./lib/zones')
};
