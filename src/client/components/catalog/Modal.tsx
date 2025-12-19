'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import type { CatalogComponentProps } from './index';
import type { ModalProps } from '../../../types';
import { cn } from '../../../shared/utils';

export function ModalComponent({
  id,
  props,
  renderChild,
  resolveBoundValue,
}: CatalogComponentProps<ModalProps>) {
  const [isOpen, setIsOpen] = useState(props.defaultOpen ?? false);
  const modalRef = useRef<HTMLDivElement>(null);

  const title = resolveBoundValue(props.title) ?? '';
  const closable = props.closable ?? true;
  const closeOnOverlay = props.closeOnOverlay ?? true;

  const handleOpen = useCallback(() => {
    setIsOpen(true);
  }, []);

  const handleClose = useCallback(() => {
    setIsOpen(false);
  }, []);

  const handleOverlayClick = useCallback(
    (e: React.MouseEvent) => {
      if (closeOnOverlay && e.target === e.currentTarget) {
        handleClose();
      }
    },
    [closeOnOverlay, handleClose]
  );

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && closable) {
        handleClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, closable, handleClose]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Focus trap (basic implementation)
  useEffect(() => {
    if (isOpen && modalRef.current) {
      const focusableElements = modalRef.current.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      const firstElement = focusableElements[0] as HTMLElement;
      firstElement?.focus();
    }
  }, [isOpen]);

  return (
    <div id={id}>
      {/* Trigger - wrap in a clickable div */}
      <div onClick={handleOpen} style={{ cursor: 'pointer' }}>
        {renderChild(props.trigger)}
      </div>

      {/* Modal */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? `${id}-title` : undefined}
        >
          {/* Overlay */}
          <div
            className="fixed inset-0 bg-black/50 transition-opacity"
            onClick={handleOverlayClick}
            aria-hidden="true"
          />

          {/* Modal content */}
          <div
            ref={modalRef}
            className={cn(
              'relative z-10 w-full max-w-lg max-h-[90vh] overflow-auto',
              'bg-white rounded-lg shadow-xl',
              'm-4'
            )}
          >
            {/* Header */}
            {(title || closable) && (
              <div className="flex items-center justify-between p-4 border-b">
                {title && (
                  <h2
                    id={`${id}-title`}
                    className="text-lg font-semibold text-gray-900"
                  >
                    {title}
                  </h2>
                )}
                {closable && (
                  <button
                    type="button"
                    onClick={handleClose}
                    className={cn(
                      'p-1 rounded-lg text-gray-400 hover:text-gray-600',
                      'hover:bg-gray-100 focus:outline-none focus:ring-2',
                      'focus:ring-blue-500 focus:ring-offset-2',
                      !title && 'ml-auto'
                    )}
                    aria-label="Close modal"
                  >
                    <svg
                      className="h-5 w-5"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>
                )}
              </div>
            )}

            {/* Content */}
            <div className="p-4">{renderChild(props.content)}</div>
          </div>
        </div>
      )}
    </div>
  );
}
