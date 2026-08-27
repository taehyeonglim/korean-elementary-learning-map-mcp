import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const packageJson = require('../package.json');

export const PACKAGE_VERSION = packageJson.version;
export const SERVER_INFO = Object.freeze({
  name: 'korean-elementary-learning-map',
  version: PACKAGE_VERSION,
});
