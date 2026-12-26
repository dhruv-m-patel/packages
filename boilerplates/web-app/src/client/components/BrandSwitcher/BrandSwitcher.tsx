import { useEffect, useState } from 'react';
import {
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@dhruv-m-patel/react-components';
import brandsFile from '../../../../brands.json';

const { brands } = brandsFile;

const STORAGE_KEY = 'ui-brand';
const DEFAULT_BRAND = brands[0].id;

function readStored(): string {
  if (typeof window === 'undefined') return DEFAULT_BRAND;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return brands.some((entry) => entry.id === stored)
      ? (stored as string)
      : DEFAULT_BRAND;
  } catch {
    return DEFAULT_BRAND;
  }
}

/**
 * Switches which generated brand palette the page uses.
 *
 * Each brand is a complete token set emitted under `:root[data-brand='<id>']`,
 * so switching is one attribute on the document element: no second bundle, no
 * re-render of the tree, and every component follows because they all read the
 * same role variables. Light and dark keep working inside each brand, because
 * each scope carries its own three mode states.
 *
 * The first render deliberately matches the server, which emits no attribute
 * and so gets the unscoped default. The stored choice is applied in an effect
 * instead, which is also why the attribute is written on `documentElement`
 * rather than on a wrapper: a wrapper would not cover anything portalled out of
 * the tree, such as a dialog or a toast.
 */
export default function BrandSwitcher() {
  const [brand, setBrand] = useState<string>(DEFAULT_BRAND);

  useEffect(() => {
    setBrand(readStored());
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-brand', brand);
    try {
      localStorage.setItem(STORAGE_KEY, brand);
    } catch {
      // A private window can refuse storage; the attribute still applied.
    }
  }, [brand]);

  return (
    <div className="flex items-center gap-2">
      <Label htmlFor="brand" className="hidden text-xs sm:inline">
        Brand
      </Label>
      <Select value={brand} onValueChange={setBrand}>
        <SelectTrigger id="brand" className="h-8 w-[112px]" aria-label="Brand">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {brands.map((entry) => (
            <SelectItem key={entry.id} value={entry.id}>
              {entry.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
