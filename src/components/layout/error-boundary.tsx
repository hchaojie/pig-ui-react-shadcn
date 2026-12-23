import { Component, type ErrorInfo, type ReactNode } from 'react';
import { ErrorState } from '@/components/layout/status-states';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || '页面渲染发生未知错误',
    };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Error captured by boundary and rendered via ErrorState
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-background p-6">
          <ErrorState
            title="页面渲染异常"
            description={this.state.message}
            onRetry={() => {
              this.setState({ hasError: false, message: '' });
            }}
          />
        </div>
      );
    }

    return this.props.children;
  }
}
