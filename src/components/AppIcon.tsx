import { useState } from 'react';
import type { AppListing } from '../types/store';

interface AppIconProps {
  app: Pick<AppListing, 'app_name' | 'icon_url' | 'icon_accent' | 'icon_initials'>;
  size?: 'sm' | 'md' | 'lg';
}

export function AppIcon({ app, size = 'md' }: AppIconProps) {
  const [failed, setFailed] = useState(false);

  const dims =
    size === 'sm'
      ? 'w-10 h-10 text-xs rounded-lg'
      : size === 'lg'
        ? 'w-16 h-16 text-lg rounded-xl'
        : 'w-12 h-12 text-sm rounded-xl';

  if (app.icon_url && !failed) {
    return (
      <img
        src={app.icon_url}
        alt={`${app.app_name} icon`}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${dims} object-cover shrink-0 border border-slate-200 bg-slate-100`}
      />
    );
  }

  return (
    <div
      className={`${dims} shrink-0 flex items-center justify-center font-display font-semibold text-white tracking-tight border border-black/10 select-none`}
      style={{ backgroundColor: app.icon_accent || '#0f766e' }}
      aria-label={`${app.app_name} monogram`}
    >
      {app.icon_initials}
    </div>
  );
}
