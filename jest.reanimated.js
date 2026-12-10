const React = require('react');
const { View } = require('react-native');

function AnimatedView(props) {
  return React.createElement(View, props);
}

const Animated = {
  View: AnimatedView,
  createAnimatedComponent: (Component) => Component,
};

module.exports = {
  __esModule: true,
  default: Animated,
  useSharedValue: (value) => ({ value }),
  useAnimatedStyle: (factory) => factory(),
  useAnimatedProps: () => ({}),
  useAnimatedScrollHandler: () => () => {},
  withRepeat: (value) => value,
  withTiming: (value) => value,
  withDelay: (_delay, value) => value,
  withSequence: (value) => value,
  cancelAnimation: () => {},
  Easing: {
    inOut: (easing) => easing,
    sin: (value) => value,
    quad: (value) => value,
    cubic: (value) => value,
    out: (easing) => easing,
  },
  interpolate: (value, _input, output) => (typeof value === 'number' ? output[output.length - 1] : output[0]),
  Extrapolation: { CLAMP: 'clamp' },
  FadeIn: { duration: () => ({}) },
  FadeOut: { duration: () => ({}) },
  FadeInDown: { duration: () => ({ delay: () => ({}) }) },
};
