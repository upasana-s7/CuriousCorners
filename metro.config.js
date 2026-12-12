const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');
const path = require('node:path');
const exclusionList = require('metro-config/private/defaults/exclusionList').default;

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const config = {
  resolver: {
    blockList: exclusionList([
      new RegExp(
        `${path.join(__dirname, 'android', 'app', 'build').split(path.sep).join(path.sep === '\\' ? '\\\\' : '/')}${path.sep === '\\' ? '\\\\' : '/'}.*`,
      ),
      new RegExp(
        `${path.join(__dirname, 'android', 'build').split(path.sep).join(path.sep === '\\' ? '\\\\' : '/')}${path.sep === '\\' ? '\\\\' : '/'}.*`,
      ),
    ]),
  },
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
