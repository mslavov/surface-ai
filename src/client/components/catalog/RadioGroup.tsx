'use client';

import React, { useCallback, useId } from 'react';
import type { CatalogComponentProps } from './index';
import type { RadioGroupProps } from '../../../types';
import { cn } from '../../../shared/utils';

export function RadioGroupComponent({
  id,
  weight,
  props,
  resolveBoundValue,
  setData,
}: CatalogComponentProps<RadioGroupProps>) {
  const groupId = useId();

  const label = resolveBoundValue(props.label) ?? '';
  const value = resolveBoundValue(props.value) ?? '';
  const disabled = resolveBoundValue(props.disabled) ?? false;
  const error = resolveBoundValue(props.error) ?? '';

  const orientation = props.orientation ?? 'vertical';

  // Get the path from the value binding for two-way binding
  const valuePath = props.value && 'path' in props.value ? props.value.path : null;

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (valuePath) {
        setData(valuePath, e.target.value);
      }
    },
    [valuePath, setData]
  );

  const hasError = Boolean(error);

  return (
    <div
      id={id}
      className="space-y-2"
      style={{ flex: weight ? weight : undefined }}
      role="radiogroup"
      aria-labelledby={label ? `${groupId}-label` : undefined}
    >
      {label && (
        <div
          id={`${groupId}-label`}
          className={cn(
            'text-sm font-medium',
            hasError ? 'text-red-600' : 'text-gray-700'
          )}
        >
          {label}
        </div>
      )}

      <div
        className={cn(
          'flex gap-3',
          orientation === 'vertical' ? 'flex-col' : 'flex-row flex-wrap'
        )}
      >
        {props.options.map((option) => {
          const optionId = `${groupId}-${option.value}`;
          const isDisabled = disabled || option.disabled;

          return (
            <div key={option.value} className="flex items-center gap-2">
              <input
                id={optionId}
                type="radio"
                name={groupId}
                value={option.value}
                checked={value === option.value}
                onChange={handleChange}
                disabled={isDisabled}
                className={cn(
                  'h-4 w-4 border-gray-300',
                  'text-blue-600 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
                  isDisabled && 'cursor-not-allowed opacity-50'
                )}
              />
              <label
                htmlFor={optionId}
                className={cn(
                  'text-sm text-gray-700',
                  isDisabled && 'cursor-not-allowed opacity-50'
                )}
              >
                {option.label}
              </label>
            </div>
          );
        })}
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
