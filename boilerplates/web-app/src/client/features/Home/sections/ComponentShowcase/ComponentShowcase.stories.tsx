import ComponentShowcase from './ComponentShowcase';

export default {
  title: 'Home/ComponentShowcase',
  component: ComponentShowcase,
};

export const Default = () => <ComponentShowcase />;

/** Tab labels the showcase is expected to offer. */
export const TABS = ['Forms', 'Feedback', 'Overlays'];
