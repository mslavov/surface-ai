'use client';

import React, { useCallback, useId } from 'react';
import type { CatalogComponentProps } from './index';
import type { TextFieldProps } from '../../../types';
import { cn } from '../../../shared/utils';

export function TextFieldComponent({
  id,
  weight,
  props,
  resolveBoundValue,
  setData,
}: CatalogComponentProps<TextFieldProps>) {
  const inputId = useId();

  const label = resolveBoundValue(props.label) ?? '';
  const placeholder = resolveBoundValue(props.placeholder) ?? '';
  const value = resolveBoundValue(props.value) ?? '';
  const disabled = resolveBoundValue(props.disabled) ?? false;
  const helperText = resolveBoundValue(props.helperText) ?? '';
  const error = resolveBoundValue(props.error) ?? '';

  // Get the path from the value binding for two-way binding
  const valuePath = props.value && 'path' in props.value ? props.value.path : null;

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (valuePath) {
        let newValue: string | number = e.target.value;

        // Convert to number if type is number
        if (props.type === 'number' && newValue !== '') {
          const parsed = parseFloat(newValue);
          if (!isNaN(parsed)) {
            newValue = parsed;
          }
        }

        setData(valuePath, newValue);
      }
    },
    [valuePath, setData, props.type]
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
          htmlFor={inputId}
          className={cn(
            'block text-sm font-medium',
            hasError ? 'text-red-600' : 'text-gray-700'
          )}
        >
          {label}
          {props.required && <span className="text-red-600 ml-1">*</span>}
        </label>
      )}

      <input
        id={inputId}
        type={props.type ?? 'text'}
        value={String(value)}
        onChange={handleChange}
        placeholder={placeholder}
        disabled={disabled}
        required={props.required}
        pattern={props.pattern}
        min={props.min}
        max={props.max}
        className={cn(
          'flex h-10 w-full rounded-md border bg-white',
          'px-3 py-2 text-sm',
          'placeholder:text-gray-400',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
          hasError
            ? 'border-red-500 focus-visible:ring-red-500'
            : 'border-gray-300 focus-visible:ring-blue-500',
          disabled && 'cursor-not-allowed opacity-50 bg-gray-50'
        )}
      />

      {(helperText || error) && (
        <p
          className={cn(
            'text-sm',
            hasError ? 'text-red-600' : 'text-gray-500'
          )}
        >
          {error || helperText}
        </p>
      )}
    </div>
  );
}
