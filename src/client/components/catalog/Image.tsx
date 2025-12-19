'use client';

import React from 'react';
import type { CatalogComponentProps } from './index';
import type { ImageProps } from '../../../types';
import { cn } from '../../../shared/utils';

const sizeStyles = {
  icon: 'w-4 h-4',
  avatar: 'w-10 h-10',
  thumbnail: 'w-16 h-16',
  small: 'w-24 h-24',
  medium: 'w-48 h-48',
  large: 'w-72 h-72',
  full: 'w-full h-auto',
};

const fitStyles = {
  contain: 'object-contain',
  cover: 'object-cover',
  fill: 'object-fill',
  none: 'object-none',
};

const roundedStyles = {
  false: '',
  true: 'rounded',
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
  full: 'rounded-full',
};

export function ImageComponent({
  id,
  weight,
  props,
  resolveBoundValue,
}: CatalogComponentProps<ImageProps>) {
  const src = resolveBoundValue(props.src) ?? '';
  const alt = resolveBoundValue(props.alt) ?? '';
  const size = props.size ?? 'medium';
  const fit = props.fit ?? 'cover';
  const rounded = props.rounded ?? false;

  const roundedKey = typeof rounded === 'boolean' ? String(rounded) : rounded;

  return (
    <img
      id={id}
      src={src}
      alt={alt}
      className={cn(
        sizeStyles[size],
        fitStyles[fit],
        roundedStyles[roundedKey as keyof typeof roundedStyles]
      )}
      style={{ flex: weight ? weight : undefined }}
      loading="lazy"
    />
  );
}
