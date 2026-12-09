import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RefreshCw, TriangleAlert } from 'lucide-react';
import { Button } from './Button';
import { Card } from './Card';
import { EmptyState } from './States';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/** Menangkap galat saat render agar satu halaman yang bermasalah tidak membuat seluruh aplikasi blank. */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary]', error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <Card>
        <EmptyState
          icon={TriangleAlert}
          title="Halaman tidak dapat ditampilkan"
          message="Terjadi kesalahan saat menampilkan halaman ini. Menu lain tetap dapat dibuka."
          action={
            <Button variant="secondary" icon={RefreshCw} onClick={() => window.location.reload()}>
              Muat Ulang Halaman
            </Button>
          }
        />
      </Card>
    );
  }
}
