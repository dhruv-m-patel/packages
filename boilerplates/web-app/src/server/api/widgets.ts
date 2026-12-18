import type { Application, Request, Response } from 'express';

export interface Widget {
  id: string;
  name: string;
  category: string;
  status: 'stable' | 'beta' | 'deprecated';
  downloads: number;
}

/** Stand-in for a datastore. Shapes match the Widget schema in api/api.yaml. */
export const WIDGETS: Widget[] = [
  {
    id: 'button',
    name: 'Button',
    category: 'Actions',
    status: 'stable',
    downloads: 48210,
  },
  {
    id: 'dialog',
    name: 'Dialog',
    category: 'Overlays',
    status: 'stable',
    downloads: 31044,
  },
  {
    id: 'data-table',
    name: 'Table',
    category: 'Data',
    status: 'stable',
    downloads: 27650,
  },
  {
    id: 'command',
    name: 'Command',
    category: 'Navigation',
    status: 'beta',
    downloads: 12887,
  },
  {
    id: 'resizable',
    name: 'Resizable',
    category: 'Layout',
    status: 'beta',
    downloads: 9310,
  },
  {
    id: 'input-otp',
    name: 'InputOTP',
    category: 'Forms',
    status: 'stable',
    downloads: 7725,
  },
  {
    id: 'flex-grid',
    name: 'FlexGrid',
    category: 'Layout',
    status: 'deprecated',
    downloads: 1402,
  },
];

/**
 * Widget routes.
 *
 * Paths carry the `/api` prefix because this router is mounted at the root of
 * the SSR app -- see src/server/api/index.ts for why.
 */
export function registerWidgetRoutes(api: Application): void {
  api.get('/api/widgets', (_req: Request, res: Response) => {
    res.json({ widgets: WIDGETS });
  });

  api.get('/api/widgets/:id', (req: Request, res: Response) => {
    const widget = WIDGETS.find((w) => w.id === req.params.id);
    if (!widget) {
      res.status(404).json({ message: `No widget with id ${req.params.id}` });
      return;
    }
    res.json(widget);
  });
}
