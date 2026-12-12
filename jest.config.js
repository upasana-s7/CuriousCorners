module.exports = {
  preset: '@react-native/jest-preset',
  moduleNameMapper: {
    '^react-native-webview$': '<rootDir>/test-mocks/react-native-webview.js',
  },
};
