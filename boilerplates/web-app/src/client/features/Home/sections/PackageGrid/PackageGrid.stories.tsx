import PackageGrid from './PackageGrid';

export default { title: 'Home/PackageGrid', component: PackageGrid };

export const Default = () => <PackageGrid />;

/** Every package the grid is expected to document. */
export const EXPECTED_PACKAGES = [
  'web-app',
  'express-app',
  'react-components',
  'react-hooks',
  'eslint-config-core',
  'eslint-config-web',
];
