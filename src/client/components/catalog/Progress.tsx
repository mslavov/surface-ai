'use client';

import React from 'react';
import type { CatalogComponentProps } from './index';
import type { ProgressProps } from '../../../types';
import { cn } from '../../../shared/utils';

const variantStyles = {
  default: 'bg-blue-600',
  success: 'bg-green-600',
  warning: 'bg-amber-600',
  error: 'bg-red-600',
};

const sizeStyles = {
  sm: 'h-1',
  md: 'h-2',
  lg: 'h-3',
};

export function ProgressComponent({
  id,
  weight,
  props,
  resolveBoundValue,
}: CatalogComponentProps<ProgressProps>) {
  const value = resolveBoundValue(props.value) ?? 0;
  const variant = props.variant ?? 'default';
  const size = props.size ?? 'md';
  const showLabel = props.showLabel ?? false;

  // Clamp value between 0 and 100
  const clampedValue = Math.max(0, Math.min(100, value));

  return (
    <div
      id={id}
      className="w-full"
      style={{ flex: weight ? weight : undefined }}
    >
      <div
        className={cn(
          'w-full overflow-hidden rounded-full bg-gray-200',
          sizeStyles[size]
        )}
        role="progressbar"
        aria-valuenow={clampedValue}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={cn(
            'h-full rounded-full transition-all duration-300 ease-in-out',
            variantStyles[variant]
          )}
          style={{ width: `${clampedValue}%` }}
        />
      </div>

      {showLabel && (
        <div className="mt-1 text-sm text-gray-600 text-right">
          {Math.round(clampedValue)}%
        </div>
      )}
    </div>
  );
}
