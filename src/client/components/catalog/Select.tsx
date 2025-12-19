'use client';

import React, { useCallback, useId, useMemo } from 'react';
import type { CatalogComponentProps } from './index';
import type { SelectProps, SelectOption } from '../../../types';
import { cn } from '../../../shared/utils';

export function SelectComponent({
  id,
  weight,
  props,
  resolveBoundValue,
  setData,
}: CatalogComponentProps<SelectProps>) {
  const selectId = useId();

  const label = resolveBoundValue(props.label) ?? '';
  const placeholder = resolveBoundValue(props.placeholder) ?? '';
  const value = resolveBoundValue(props.value) ?? '';
  const disabled = resolveBoundValue(props.disabled) ?? false;
  const error = resolveBoundValue(props.error) ?? '';

  // Get the path from the value binding for two-way binding
  const valuePath = props.value && 'path' in props.value ? props.value.path : null;

  // Resolve options - either static or from data model
  const options = useMemo(() => {
    if (props.options) {
      return props.options;
    }

    if (props.optionsPath) {
      const optionsData = resolveBoundValue({ path: props.optionsPath }) as unknown[];
      if (Array.isArray(optionsData)) {
        const labelKey = props.optionLabelKey ?? 'label';
        const valueKey = props.optionValueKey ?? 'value';

        return optionsData.map((item): SelectOption => {
          if (typeof item === 'object' && item !== null) {
            return {
              label: String((item as Record<string, unknown>)[labelKey] ?? ''),
              value: String((item as Record<string, unknown>)[valueKey] ?? ''),
            };
          }
          return { label: String(item), value: String(item) };
        });
      }
    }

    return [];
  }, [props.options, props.optionsPath, props.optionLabelKey, props.optionValueKey, resolveBoundValue]);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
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
      className="space-y-1.5"
      style={{ flex: weight ? weight : undefined }}
    >
      {label && (
        <label
          htmlFor={selectId}
          className={cn(
            'block text-sm font-medium',
            hasError ? 'text-red-600' : 'text-gray-700'
          )}
        >
          {label}
          {props.required && <span className="text-red-600 ml-1">*</span>}
        </label>
      )}

      <select
        id={selectId}
        value={String(value)}
        onChange={handleChange}
        disabled={disabled}
        required={props.required}
        className={cn(
          'flex h-10 w-full rounded-md border bg-white',
          'px-3 py-2 text-sm',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
          hasError
            ? 'border-red-500 focus-visible:ring-red-500'
            : 'border-gray-300 focus-visible:ring-blue-500',
          disabled && 'cursor-not-allowed opacity-50 bg-gray-50',
          !value && 'text-gray-400'
        )}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
            disabled={option.disabled}
          >
            {option.label}
          </option>
        ))}
      </select>

      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
