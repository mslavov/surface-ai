'use client';

import React from 'react';
import type { CatalogComponentProps } from './index';
import type { TextProps } from '../../../types';
import { cn } from '../../../shared/utils';

const variantStyles = {
  h1: 'text-4xl font-bold',
  h2: 'text-3xl font-bold',
  h3: 'text-2xl font-semibold',
  h4: 'text-xl font-semibold',
  body: 'text-base',
  caption: 'text-sm',
  code: 'font-mono text-sm bg-gray-100 px-1 rounded',
};

const weightStyles = {
  normal: 'font-normal',
  medium: 'font-medium',
  semibold: 'font-semibold',
  bold: 'font-bold',
};

const colorStyles = {
  default: 'text-gray-900',
  muted: 'text-gray-500',
  primary: 'text-blue-600',
  success: 'text-green-600',
  warning: 'text-amber-600',
  error: 'text-red-600',
};

const alignStyles = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
};

export function TextComponent({
  id,
  weight: flexWeight,
  props,
  resolveBoundValue,
}: CatalogComponentProps<TextProps>) {
  const text = resolveBoundValue(props.text) ?? '';
  const variant = props.variant ?? 'body';
  const fontWeight = props.weight ?? 'normal';
  const color = props.color ?? 'default';
  const align = props.align ?? 'left';

  // Determine the HTML element to use
  const Element = variant === 'h1'
    ? 'h1'
    : variant === 'h2'
    ? 'h2'
    : variant === 'h3'
    ? 'h3'
    : variant === 'h4'
    ? 'h4'
    : variant === 'code'
    ? 'code'
    : 'p';

  // Simple markdown support (if enabled)
  if (props.markdown) {
    return (
      <Element
        id={id}
        className={cn(
          variantStyles[variant],
          variant !== 'h1' && variant !== 'h2' && variant !== 'h3' && variant !== 'h4' && weightStyles[fontWeight],
          colorStyles[color],
          alignStyles[align],
          'prose prose-sm max-w-none'
        )}
        style={{ flex: flexWeight ? flexWeight : undefined }}
        dangerouslySetInnerHTML={{ __html: simpleMarkdown(text) }}
      />
    );
  }

  return (
    <Element
      id={id}
      className={cn(
        variantStyles[variant],
        variant !== 'h1' && variant !== 'h2' && variant !== 'h3' && variant !== 'h4' && weightStyles[fontWeight],
        colorStyles[color],
        alignStyles[align]
      )}
      style={{ flex: flexWeight ? flexWeight : undefined }}
    >
      {text}
    </Element>
  );
}

/**
 * Simple markdown parser for basic formatting
 * Supports: **bold**, *italic*, `code`, [links](url)
 */
function simpleMarkdown(text: string): string {
  return text
    // Escape HTML
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    // Bold
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    // Italic
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    // Code
    .replace(/`(.+?)`/g, '<code class="bg-gray-100 px-1 rounded">$1</code>')
    // Links
    .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" class="text-blue-600 hover:underline" target="_blank" rel="noopener noreferrer">$1</a>')
    // Line breaks
    .replace(/\n/g, '<br />');
}
