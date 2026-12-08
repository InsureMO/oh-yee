import path from 'path';
import type { IApi } from 'dumi';

export default (api: IApi) => {
  api.describe({ key: 'plugin-theme-css' });
  api.addEntryImportsAhead(() => [
    { source: '@rainbow-oh/yee-c/variables.css' },
    // entry imports resolve from generated .dumi/tmp, not from this plugin file
    { source: path.resolve(__dirname, './motion-tokens.css') },
  ]);
};
