import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Vanguard Lab recovered from UI boundary error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0B1120] text-[#F1F5F9] flex items-center justify-center p-6">
          <div className="max-w-md rounded-xl border border-slate-800 bg-[#111827] p-6 text-center space-y-4">
            <AlertTriangle className="h-8 w-8 text-amber-400 mx-auto" />
            <h1 className="text-lg font-semibold text-slate-100">
              Simulation View Recovered Safely
            </h1>
            <p className="text-xs text-slate-400 leading-relaxed">
              An unexpected display state was caught by the client security boundary. Reload the
              workspace to continue your training session.
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false })}
              className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-xs font-medium text-white hover:bg-sky-500 transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Restore Lab
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
