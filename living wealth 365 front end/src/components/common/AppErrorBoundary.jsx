import { Component } from 'react';
import { RefreshCw, Home } from 'lucide-react';
import { isChunkLoadError, reloadOnceForChunkError } from '../../utils/lazyWithRetry';

export default class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, isUpdating: false };
  }

  static getDerivedStateFromError(error) {
    if (isChunkLoadError(error)) {
      return { hasError: true, isUpdating: true };
    }
    return { hasError: true, isUpdating: false };
  }

  componentDidCatch(error) {
    if (isChunkLoadError(error)) {
      const reloaded = reloadOnceForChunkError();
      if (!reloaded) {
        this.setState({ isUpdating: false });
      }
    } else {
      console.error('[AppErrorBoundary] Uncaught UI error:', error);
    }
  }

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.assign('/');
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    if (this.state.isUpdating) {
      return (
        <div className="min-h-screen w-full flex items-center justify-center bg-base-100 px-6">
          <div className="zen-surface max-w-md w-full rounded-3xl border border-base-300/70 p-8 text-center space-y-4 shadow-sm">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
              <RefreshCw className="w-6 h-6 animate-spin" />
            </div>
            <h1 className="text-lg font-black text-primary">กำลังอัปเดตหน้าเว็บเป็นเวอร์ชันล่าสุด...</h1>
            <p className="text-sm text-base-content/70">
              เว็บไซต์มีการอัปเดตใหม่ ระบบกำลังโหลดหน้านี้ใหม่อัตโนมัติสักครู่ครับ
            </p>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-base-100 px-6">
        <div className="zen-surface max-w-md w-full rounded-3xl border border-base-300/70 p-8 text-center space-y-5 shadow-sm">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-warning/15 text-warning flex items-center justify-center">
            <RefreshCw className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-black text-primary">เกิดข้อผิดพลาดในการแสดงผลหน้านี้</h1>
            <p className="text-sm text-base-content/70 leading-relaxed">
              อาจเกิดจากการอัปเดตระบบหรือการเชื่อมต่อขัดข้องชั่วคราว กดรีโหลดเพื่อใช้งานต่อได้ทันทีครับ
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={this.handleReload}
              className="btn btn-primary rounded-2xl gap-2 text-white font-bold"
            >
              <RefreshCw className="w-4 h-4" />
              <span>รีโหลดหน้านี้</span>
            </button>
            <button
              type="button"
              onClick={this.handleGoHome}
              className="btn btn-outline border-base-300 rounded-2xl gap-2 font-bold"
            >
              <Home className="w-4 h-4" />
              <span>กลับหน้าแรก</span>
            </button>
          </div>
        </div>
      </div>
    );
  }
}
