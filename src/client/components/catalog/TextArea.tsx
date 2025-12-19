'use client';

import React, { useCallback, useId } from 'react';
import type { CatalogComponentProps } from './index';
import type { TextAreaProps } from '../../../types';
import { cn } from '../../../shared/utils';

const resizeStyles = {
  none: 'resize-none',
  vertical: 'resize-y',
  horizontal: 'resize-x',
  both: 'resize',
};

export function TextAreaComponent({
  id,
  weight,
  props,
  resolveBoundValue,
  setData,
}: CatalogComponentProps<TextAreaProps>) {
  const textareaId = useId();

  const label = resolveBoundValue(props.label) ?? '';
  const placeholder = resolveBoundValue(props.placeholder) ?? '';
  const value = resolveBoundValue(props.value) ?? '';
  const disabled = resolveBoundValue(props.disabled) ?? false;
  const helperText = resolveBoundValue(props.helperText) ?? '';
  const error = resolveBoundValue(props.error) ?? '';

  const rows = props.rows ?? 4;
  const resize = props.resize ?? 'vertical';

  // Get the path from the value binding for two-way binding
  const valuePath = props.value && 'path' in props.value ? props.value.path : null;

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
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
          htmlFor={textareaId}
          className={cn(
            'block text-sm font-medium',
            hasError ? 'text-red-600' : 'text-gray-700'
          )}
        >
          {label}
          {props.required && <span className="text-red-600 ml-1">*</span>}
        </label>
      )}

      <textarea
        id={textareaId}
        value={String(value)}
        onChange={handleChange}
        placeholder={placeholder}
        disabled={disabled}
        required={props.required}
        rows={rows}
        maxLength={props.maxLength}
        className={cn(
          'flex w-full rounded-md border bg-white',
          'px-3 py-2 text-sm',
          'placeholder:text-gray-400',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
          hasError
            ? 'border-red-500 focus-visible:ring-red-500'
            : 'border-gray-300 focus-visible:ring-blue-500',
          disabled && 'cursor-not-allowed opacity-50 bg-gray-50',
          resizeStyles[resize]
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
