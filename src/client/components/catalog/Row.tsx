'use client';

import React from 'react';
import type { CatalogComponentProps } from './index';
import type { RowProps } from '../../../types';
import { cn } from '../../../shared/utils';

const justifyMap = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
  between: 'justify-between',
  around: 'justify-around',
  evenly: 'justify-evenly',
};

const alignMap = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  stretch: 'items-stretch',
  baseline: 'items-baseline',
};

export function RowComponent({
  id,
  weight,
  props,
  renderChildren,
}: CatalogComponentProps<RowProps>) {
  const justify = props.justify ?? 'start';
  const align = props.align ?? 'stretch';
  const gap = props.gap ?? 8;

  return (
    <div
      id={id}
      className={cn(
        'flex flex-row',
        justifyMap[justify],
        alignMap[align],
        props.wrap && 'flex-wrap'
      )}
      style={{
        gap: `${gap}px`,
        flex: weight ? weight : undefined,
      }}
    >
      {renderChildren(props.children)}
    </div>
  );
}
