'use client';

import React, { useCallback, useState } from 'react';
import type { CatalogComponentProps } from './index';
import type { ButtonProps } from '../../../types';
import { cn } from '../../../shared/utils';

const variantStyles = {
  primary: 'bg-blue-600 text-white hover:bg-blue-700 focus-visible:ring-blue-500',
  secondary: 'bg-gray-200 text-gray-900 hover:bg-gray-300 focus-visible:ring-gray-500',
  outline: 'border border-gray-300 bg-transparent hover:bg-gray-50 focus-visible:ring-gray-500',
  ghost: 'bg-transparent hover:bg-gray-100 focus-visible:ring-gray-500',
  danger: 'bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-500',
  link: 'bg-transparent text-blue-600 underline-offset-4 hover:underline focus-visible:ring-blue-500 p-0 h-auto',
};

const sizeStyles = {
  sm: 'h-8 px-3 text-xs',
  md: 'h-10 px-4 py-2 text-sm',
  lg: 'h-12 px-6 text-base',
};

export function ButtonComponent({
  id,
  weight,
  props,
  renderChild,
  resolveBoundValue,
  handleAction,
}: CatalogComponentProps<ButtonProps>) {
  const [isPending, setIsPending] = useState(false);

  const disabled = resolveBoundValue(props.disabled) ?? false;
  const loading = resolveBoundValue(props.loading) ?? false;

  const isDisabled = disabled || loading || isPending;

  const variant = props.variant ?? 'primary';
  const size = props.size ?? 'md';

  const handleClick = useCallback(async () => {
    if (isDisabled) return;

    setIsPending(true);
    try {
      await handleAction(props.action, id);
    } finally {
      setIsPending(false);
    }
  }, [handleAction, props.action, id, isDisabled]);

  return (
    <button
      id={id}
      type="button"
      disabled={isDisabled}
      onClick={handleClick}
      className={cn(
        'inline-flex items-center justify-center rounded-md font-medium',
        'transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
        'disabled:pointer-events-none disabled:opacity-50',
        variantStyles[variant],
        variant !== 'link' && sizeStyles[size],
        props.fullWidth && 'w-full'
      )}
      style={{ flex: weight ? weight : undefined }}
    >
      {(loading || isPending) && (
        <svg
          className="mr-2 h-4 w-4 animate-spin"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
      )}

      {props.icon && props.iconPosition !== 'right' && (
        <span className="mr-2">{props.icon}</span>
      )}

      {renderChild(props.child)}

      {props.icon && props.iconPosition === 'right' && (
        <span className="ml-2">{props.icon}</span>
      )}
    </button>
  );
}
