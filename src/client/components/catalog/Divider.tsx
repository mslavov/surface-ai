'use client';

import React from 'react';
import type { CatalogComponentProps } from './index';
import type { DividerProps } from '../../../types';
import { cn } from '../../../shared/utils';

const variantStyles = {
  solid: 'border-solid',
  dashed: 'border-dashed',
  dotted: 'border-dotted',
};

export function DividerComponent({
  id,
  props,
}: CatalogComponentProps<DividerProps>) {
  const orientation = props.orientation ?? 'horizontal';
  const variant = props.variant ?? 'solid';

  if (orientation === 'vertical') {
    return (
      <div
        id={id}
        className={cn(
          'border-l border-gray-200 self-stretch',
          variantStyles[variant]
        )}
        role="separator"
        aria-orientation="vertical"
      />
    );
  }

  return (
    <hr
      id={id}
      className={cn('border-t border-gray-200 w-full', variantStyles[variant])}
      role="separator"
    />
  );
}
