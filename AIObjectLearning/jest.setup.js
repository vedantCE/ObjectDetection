/* eslint-disable @typescript-eslint/no-var-requires */

// Jest runs in Node, so native modules used by the app must be mocked.
// This keeps the existing App render test stable.

jest.mock('react-native-vision-camera', () => {
  const React = require('react');
  const { View } = require('react-native');

  return {
    Camera: React.forwardRef(() => React.createElement(View, null)),
    useCameraDevice: () => ({}),
    useCameraPermission: () => ({ hasPermission: true, requestPermission: jest.fn() }),
  };
});

jest.mock('@react-native-ml-kit/image-labeling', () => ({
  __esModule: true,
  default: {
    label: jest.fn(async () => []),
  },
}));

jest.mock('react-native-tts', () => ({
  __esModule: true,
  default: {
    setDefaultLanguage: jest.fn(),
    setDefaultRate: jest.fn(),
    setDefaultPitch: jest.fn(),
    stop: jest.fn(),
    speak: jest.fn(),
    addEventListener: jest.fn(() => ({ remove: jest.fn() })),
  },
}));

// Reanimated + Gesture Handler require Jest-specific mocks.
jest.mock('react-native-reanimated', () => {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const Reanimated = require('react-native-reanimated/mock');
  // The mock default doesn't include the `call` API but some libs still reference it.
  Reanimated.default.call = () => {};
  return Reanimated;
});

jest.mock('react-native-gesture-handler', () => {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const gh = require('react-native-gesture-handler/jestSetup');
  return gh;
});
