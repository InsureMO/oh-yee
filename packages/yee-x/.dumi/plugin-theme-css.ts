import type { IApi } from 'dumi';

export default (api: IApi) => {
  api.describe({ key: 'plugin-theme-css' });
  api.addEntryImportsAhead(() => [
    { source: '@rainbow-oh/yee-c/variables.css' },
  ]);
};
