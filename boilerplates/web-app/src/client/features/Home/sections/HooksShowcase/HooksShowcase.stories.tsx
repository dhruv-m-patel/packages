import HooksShowcase from './HooksShowcase';

export default { title: 'Home/HooksShowcase', component: HooksShowcase };

export const Default = () => <HooksShowcase />;

/** Hooks the showcase is expected to demonstrate. */
export const DEMONSTRATED_HOOKS = [
  'useDebounce',
  'usePreviousValue',
  'useToggle',
  'useInterval',
  'useKeyPress',
  'useInputState',
];
