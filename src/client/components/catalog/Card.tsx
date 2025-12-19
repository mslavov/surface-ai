'use client';

import React from 'react';
import type { CatalogComponentProps } from './index';
import type { CardProps } from '../../../types';
import { cn } from '../../../shared/utils';

const variantStyles = {
  default: 'bg-white border border-gray-200',
  outlined: 'bg-transparent border border-gray-300',
  elevated: 'bg-white shadow-md',
};

const paddingStyles = {
  none: 'p-0',
  sm: 'p-2',
  md: 'p-4',
  lg: 'p-6',
};

export function CardComponent({
  id,
  weight,
  props,
  renderChild,
}: CatalogComponentProps<CardProps>) {
  const variant = props.variant ?? 'default';
  const padding = props.padding ?? 'md';

  return (
    <div
      id={id}
      className={cn(
        'rounded-lg',
        variantStyles[variant],
        paddingStyles[padding]
      )}
      style={{
        flex: weight ? weight : undefined,
      }}
    >
      {renderChild(props.child)}
    </div>
  );
}
