'use client';

import React, { Fragment } from 'react';
import type { CatalogComponentProps } from './index';
import type { ListProps } from '../../../types';
import { cn } from '../../../shared/utils';

export function ListComponent({
  id,
  weight,
  props,
  renderChildren,
}: CatalogComponentProps<ListProps>) {
  const direction = props.direction ?? 'vertical';
  const gap = props.gap ?? 0;
  const dividers = props.dividers ?? false;

  // For dividers, we need to manually handle rendering
  if (dividers && 'explicit' in props.children) {
    const childIds = props.children.explicit;

    return (
      <div
        id={id}
        className={cn(
          'flex',
          direction === 'vertical' ? 'flex-col' : 'flex-row'
        )}
        style={{
          gap: `${gap}px`,
          flex: weight ? weight : undefined,
        }}
      >
        {childIds.map((childId, index) => (
          <Fragment key={childId}>
            {renderChildren({ explicit: [childId] })}
            {index < childIds.length - 1 && (
              <div
                className={cn(
                  'bg-gray-200',
                  direction === 'vertical' ? 'h-px w-full' : 'w-px h-full'
                )}
              />
            )}
          </Fragment>
        ))}
      </div>
    );
  }

  return (
    <div
      id={id}
      className={cn(
        'flex',
        direction === 'vertical' ? 'flex-col' : 'flex-row'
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
