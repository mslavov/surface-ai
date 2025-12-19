'use client';

import React from 'react';
import type { CatalogComponentProps } from './index';
import type { BadgeProps } from '../../../types';
import { cn } from '../../../shared/utils';

const variantStyles = {
  default: 'bg-gray-100 text-gray-800',
  primary: 'bg-blue-100 text-blue-800',
  success: 'bg-green-100 text-green-800',
  warning: 'bg-amber-100 text-amber-800',
  error: 'bg-red-100 text-red-800',
  outline: 'bg-transparent border border-gray-300 text-gray-700',
};

export function BadgeComponent({
  id,
  props,
  resolveBoundValue,
}: CatalogComponentProps<BadgeProps>) {
  const text = resolveBoundValue(props.text) ?? '';
  const variant = props.variant ?? 'default';

  return (
    <span
      id={id}
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        variantStyles[variant]
      )}
    >
      {text}
    </span>
  );
}
