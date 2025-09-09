'use client';

import { Component, ReactNode } from 'react';
import { errorLog, getErrorData } from '~/utils/error';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

const initState = { hasError: false };

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = initState;

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: unknown, info: React.ErrorInfo) {
    this.setState({
      hasError: true,
    });
    errorLog(getErrorData(error).message, info);
  }

  render() {
    if (this.state.hasError) {
      return <div>Something went wrong...</div>;
    }

    return this.props.children;
  }
}
