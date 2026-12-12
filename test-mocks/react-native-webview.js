const React = require('react');
const { View } = require('react-native');

module.exports = React.forwardRef(function MockWebView(_props, ref) {
  return React.createElement(View, { ref });
});
