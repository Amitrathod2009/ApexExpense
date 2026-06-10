module.exports = {
  presets: [
    'module:@react-native/babel-preset',
    ...(process.env.JEST_WORKER_ID ? [] : ['nativewind/babel']),
  ],
  plugins: [
    '@babel/plugin-transform-export-namespace-from',
  ],
};
