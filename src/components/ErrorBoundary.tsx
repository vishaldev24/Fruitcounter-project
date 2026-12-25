import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw, Trash2 } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Fruit Counter ErrorBoundary caught:', error, info);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleResetData = () => {
    try {
      localStorage.removeItem('fruit-counter-cart-v1');
      localStorage.removeItem('fruit-counter-orders-v1');
      localStorage.removeItem('fruit-counter-user-v1');
      localStorage.removeItem('fruit-counter-accounts-v1');
    } catch {
      // ignore storage errors
    }
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FBF9F5] p-6 text-[#101920]">
        <div className="w-full max-w-[460px] rounded-[24px] border border-[#E6E0D4] bg-white p-8 text-center shadow-[0_20px_60px_rgba(16,25,32,0.08)]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FCEBEC] text-[#A22933]">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-editorial text-[34px] leading-tight text-[#101920]">
            Something went wrong
          </h1>
          <p className="mt-2 text-[14px] leading-relaxed text-[#5C6266]">
            {this.state.message}
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={this.handleReload}
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-[12px] bg-[#0D3829] px-4 text-[13.5px] font-semibold text-white hover:bg-[#08291E] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              Reload app
            </button>
            <button
              type="button"
              onClick={this.handleResetData}
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-[12px] border border-[#E6E0D4] bg-[#FBF9F5] px-4 text-[13.5px] font-semibold text-[#A22933] hover:bg-[#FCEBEC] cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
              Reset saved data
            </button>
          </div>
        </div>
      </div>
    );
  }
}
