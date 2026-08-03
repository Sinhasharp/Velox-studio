import React from 'react';
import { DownloadOptions } from '../../types';
import { Key, Shield, Gauge, Globe, Smartphone } from 'lucide-react';

interface NetworkAuthTabProps {
  options: DownloadOptions;
  setOptions: React.Dispatch<React.SetStateAction<DownloadOptions>>;
}

export const NetworkAuthTab: React.FC<NetworkAuthTabProps> = ({ options, setOptions }) => {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      {/* Cookies & Authentication */}
      <div className="flex flex-col gap-4 rounded-[18px] border border-[var(--color-hairline)] bg-[var(--color-surface-alt)] p-4">
        <div className="flex items-center gap-2 border-b border-[var(--color-hairline)] pb-3">
          <Key className="h-4 w-4 text-blue-400" />
          <h4 className="font-geist text-xs font-semibold text-[var(--color-ink)]">
            Browser Cookie Authentication (--cookies-from-browser)
          </h4>
        </div>

        <p className="text-xs text-[var(--color-mid-gray)]">
          Bypass age limits, private video restrictions, or membership paywalls by loading login cookies directly from your installed browser.
        </p>

        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-semibold text-[var(--color-mid-gray)]">Target Browser</label>
          <select
            value={options.browserCookies}
            onChange={(e) =>
              setOptions((prev) => ({
                ...prev,
                browserCookies: e.target.value,
              }))
            }
            className="input-surface px-3 py-2 text-xs"
          >
            <option value="none">No Cookies (Default)</option>
            <option value="chrome">Google Chrome</option>
            <option value="firefox">Mozilla Firefox</option>
            <option value="edge">Microsoft Edge</option>
            <option value="brave">Brave Browser</option>
            <option value="vivaldi">Vivaldi</option>
            <option value="opera">Opera</option>
          </select>
        </div>
      </div>

      {/* Network & Proxy Limits */}
      <div className="flex flex-col gap-4 rounded-[18px] border border-[var(--color-hairline)] bg-[var(--color-surface-alt)] p-4">
        <div className="flex items-center gap-2 border-b border-[var(--color-hairline)] pb-3">
          <Shield className="h-4 w-4 text-emerald-400" />
          <h4 className="font-geist text-xs font-semibold text-[var(--color-ink)]">
            Proxy & Speed Rate Limits
          </h4>
        </div>

        {/* Proxy URL */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-semibold text-[var(--color-mid-gray)] flex items-center gap-1">
            <Globe className="h-3 w-3" /> Proxy Server (--proxy)
          </label>
          <input
            type="text"
            value={options.proxy}
            onChange={(e) =>
              setOptions((prev) => ({
                ...prev,
                proxy: e.target.value,
              }))
            }
            placeholder="http://127.0.0.1:8080 or socks5://..."
            className="input-surface px-3 py-2 text-xs font-mono"
          />
        </div>

        {/* Limit Speed */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-semibold text-[var(--color-mid-gray)] flex items-center gap-1">
            <Gauge className="h-3 w-3" /> Max Download Speed (--limit-rate)
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={options.limitRate}
              onChange={(e) =>
                setOptions((prev) => ({
                  ...prev,
                  limitRate: e.target.value,
                }))
              }
              placeholder="e.g. 5M or 500K (empty = unlimited)"
              className="input-surface flex-1 px-3 py-2 text-xs font-mono"
            />
            {['1M', '5M', '10M'].map((rate) => (
              <button
                key={rate}
                type="button"
                onClick={() =>
                  setOptions((prev) => ({
                    ...prev,
                    limitRate: rate,
                  }))
                }
                className="btn-pill btn-ghost text-xs px-2.5 h-8"
              >
                {rate}
              </button>
            ))}
          </div>
        </div>

        {/* Geo Bypass Switch */}
        <label className="flex items-center justify-between cursor-pointer pt-1">
          <span className="text-xs font-medium text-[var(--color-ink)]">Geo-Bypass Country Restrictions (--geo-bypass)</span>
          <input
            type="checkbox"
            checked={options.geoBypass}
            onChange={(e) =>
              setOptions((prev) => ({
                ...prev,
                geoBypass: e.target.checked,
              }))
            }
            className="h-4 w-4 rounded accent-emerald-500"
          />
        </label>
      </div>
    </div>
  );
};
