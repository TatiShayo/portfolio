'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode | ((props: { error: Error; reset: () => void }) => ReactNode);
  componentName?: string;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
    // Safe console logging in dev/test
    if (process.env.NODE_ENV !== 'production') {
      // eslint-disable-next-line no-console
      console.error(`[ErrorBoundary:${this.props.componentName || 'Component'}]`, error, errorInfo);
    }
  }

  reset = (): void => {
    this.setState({
      hasError: false,
      error: null,
    });
  };

  render(): ReactNode {
    if (this.state.hasError && this.state.error) {
      if (typeof this.props.fallback === 'function') {
        return this.props.fallback({ error: this.state.error, reset: this.reset });
      }

      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div
          role="alert"
          aria-live="assertive"
          className="brutalist-card p-6 my-4 border-2 border-red-500/80 bg-bg-card max-w-lg mx-auto text-left"
        >
          <div className="flex items-center gap-3 pb-3 border-b border-border mb-4">
            <AlertTriangle className="h-5 w-5 text-red-500 flex-shrink-0" />
            <span className="font-mono text-xs uppercase font-bold tracking-wider text-text-primary">
              {this.props.componentName
                ? `${this.props.componentName} encountered an error`
                : 'Component error'}
            </span>
          </div>

          <p className="text-xs text-text-secondary leading-relaxed font-sans mb-4">
            {this.state.error.message || 'An unexpected rendering error occurred in this section.'}
          </p>

          <button
            type="button"
            onClick={this.reset}
            className="btn-press inline-flex items-center gap-2 px-4 py-2 border border-border text-text-primary hover:bg-text-primary hover:text-bg-primary transition-colors font-mono text-[10px] font-bold uppercase tracking-wider"
          >
            <RotateCcw className="h-3 w-3" />
            Retry
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
