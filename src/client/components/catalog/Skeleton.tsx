'use client';

import React from 'react';
import type { CatalogComponentProps } from './index';
import type { SkeletonProps } from '../../../types';
import { cn } from '../../../shared/utils';

export function SkeletonComponent({
  id,
  weight,
  props,
}: CatalogComponentProps<SkeletonProps>) {
  const variant = props.variant ?? 'rectangular';
  const lines = props.lines ?? 1;

  // Parse dimensions
  const width =
    typeof props.width === 'number' ? `${props.width}px` : props.width ?? '100%';
  const height =
    typeof props.height === 'number'
      ? `${props.height}px`
      : props.height ?? (variant === 'text' ? '1rem' : '100px');

  // Text variant renders multiple lines
  if (variant === 'text') {
    return (
      <div
        id={id}
        className="space-y-2"
        style={{ flex: weight ? weight : undefined }}
      >
        {Array.from({ length: lines }).map((_, index) => (
          <div
            key={index}
            className={cn(
              'animate-pulse rounded bg-gray-200',
              // Last line is shorter
              index === lines - 1 && lines > 1 ? 'w-3/4' : 'w-full'
            )}
            style={{
              height,
            }}
          />
        ))}
      </div>
    );
  }

  // Circular variant
  if (variant === 'circular') {
    const size =
      typeof props.width === 'number'
        ? `${props.width}px`
        : props.width ?? '48px';

    return (
      <div
        id={id}
        className="animate-pulse rounded-full bg-gray-200"
        style={{
          width: size,
          height: size,
          flex: weight ? weight : undefined,
        }}
      />
    );
  }

  // Rectangular variant (default)
  return (
    <div
      id={id}
      className="animate-pulse rounded bg-gray-200"
      style={{
        width,
        height,
        flex: weight ? weight : undefined,
      }}
    />
  );
}
