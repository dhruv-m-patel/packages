import type { Meta, StoryObj } from '@storybook/react';
import { ClientOnly } from './ClientOnly';
import { Skeleton } from '../Skeleton';

const meta = {
  title: 'Components/ClientOnly',
  component: ClientOnly,
  tags: ['autodocs'],
} satisfies Meta<typeof ClientOnly>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: <span>Rendered after hydration</span>,
  },
};

export const WithFallback: Story = {
  args: {
    children: <span>Rendered after hydration</span>,
    fallback: <Skeleton className="h-4 w-48" />,
  },
};
