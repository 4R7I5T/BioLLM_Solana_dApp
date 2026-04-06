import 'react-native-get-random-values';
import { Buffer } from 'buffer';

// Polyfill Buffer for Solana web3.js
if (typeof global.Buffer === 'undefined') {
  global.Buffer = Buffer;
}

import 'expo-router/entry';
