const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');
const path = require('path');

const config = {
  watchFolders: [path.resolve(__dirname, '../../packages/shared')],
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
