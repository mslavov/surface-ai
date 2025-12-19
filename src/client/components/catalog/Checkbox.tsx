'use client';

import React, { useCallback, useId } from 'react';
import type { CatalogComponentProps } from './index';
import type { CheckboxProps } from '../../../types';
import { cn } from '../../../shared/utils';

export function CheckboxComponent({
  id,
  weight,
  props,
  resolveBoundValue,
  setData,
}: CatalogComponentProps<CheckboxProps>) {
  const checkboxId = useId();

  const label = resolveBoundValue(props.label) ?? '';
  const checked = resolveBoundValue(props.checked) ?? false;
  const disabled = resolveBoundValue(props.disabled) ?? false;
  const helperText = resolveBoundValue(props.helperText) ?? '';

  // Get the path from the checked binding for two-way binding
  const checkedPath =
    props.checked && 'path' in props.checked ? props.checked.path : null;

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (checkedPath) {
        setData(checkedPath, e.target.checked);
      }
    },
    [checkedPath, setData]
  );

  return (
    <div
      id={id}
      className="space-y-1"
      style={{ flex: weight ? weight : undefined }}
    >
      <div className="flex items-center gap-2">
        <input
          id={checkboxId}
          type="checkbox"
          checked={checked}
          onChange={handleChange}
          disabled={disabled}
          className={cn(
            'h-4 w-4 rounded border-gray-300',
            'text-blue-600 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
            disabled && 'cursor-not-allowed opacity-50'
          )}
        />
        <label
          htmlFor={checkboxId}
          className={cn(
            'text-sm font-medium text-gray-700',
            disabled && 'cursor-not-allowed opacity-50'
          )}
        >
          {label}
        </label>
      </div>

      {helperText && <p className="text-sm text-gray-500 ml-6">{helperText}</p>}
    </div>
  );
}
