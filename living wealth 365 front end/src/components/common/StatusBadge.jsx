import { useLanguage } from '../../context/LanguageContext';

export default function StatusBadge({ status, className = '' }) {
  const { t } = useLanguage();

  switch (status) {
    case 'NEW':
      return (
        <span
          className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap bg-secondary/20 text-base-content border border-secondary/45 ${className}`}
        >
          <span className="w-2 h-2 rounded-full bg-secondary shrink-0" aria-hidden="true" />
          <span>{t('statusNew')}</span>
        </span>
      );
    case 'CONTACTED':
      return (
        <span
          className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap bg-primary/12 text-primary border border-primary/30 ${className}`}
        >
          <span className="w-2 h-2 rounded-full bg-primary shrink-0" aria-hidden="true" />
          <span>{t('statusContacted')}</span>
        </span>
      );
    case 'CLOSED':
      return (
        <span
          className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap bg-success/14 text-success border border-success/30 ${className}`}
        >
          <span className="w-2 h-2 rounded-full bg-success shrink-0" aria-hidden="true" />
          <span>{t('statusClosed')}</span>
        </span>
      );
    case 'CANCELLED':
      return (
        <span
          className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap bg-base-300/40 text-base-content/75 border border-base-300 ${className}`}
        >
          <span className="w-2 h-2 rounded-full bg-base-content/45 shrink-0" aria-hidden="true" />
          <span>{t('statusCancelled')}</span>
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap bg-base-200 text-base-content/80">
          {status}
        </span>
      );
  }
}
