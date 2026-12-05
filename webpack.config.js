const path = require('path');

// Bundles the library into dist/ as one CommonJS file.
module.exports = {
  entry: './src/index.js',
  target: 'node',
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: 'shop-pricing-rules.js',
    library: { type: 'commonjs2' },
  },
  module: {
    rules: [
      {
        test: /\.js$/,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
          options: {
            presets: [['@babel/preset-env', { targets: { node: '18' } }]],
          },
        },
      },
    ],
  },
};
