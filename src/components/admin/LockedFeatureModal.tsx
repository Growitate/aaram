import { useState, useEffect } from 'react';
import { Lock, X, Crown, Check, Sparkles } from 'lucide-react';

interface LockedFeatureModalProps {
  isOpen: boolean;
  featureName: string;
  featureDescription?: string;
  onClose: () => void;
}

const SUBSCRIPTION_HIGHLIGHTS = [
  'Category management, Discounts & Coupon codes',
  'Hero banner image updation & Storefront Filters',
  'Sales dashboard, Inventory & Delivery integration',
  'User login dashboard & member insights',
];

export function LockedFeatureModal({
  isOpen,
  featureName,
  featureDescription,
  onClose,
}: LockedFeatureModalProps) {
  const [upgradeClicked, setUpgradeClicked] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setUpgradeClicked(false);
    }
  }, [isOpen, featureName]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-hidden"
      data-lenis-prevent
    >
      <div className="admin-modal-scroll relative w-full max-w-lg max-h-[92dvh] overflow-y-auto overscroll-contain rounded-2xl bg-[#181412] border border-[#443329] text-[#FAF6F0] shadow-2xl">
        {/* Glow accent */}
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-amber-600 via-[#B84C2E] to-amber-500" />

        <div className="p-6 pb-5">
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/25 shadow-inner">
                <Lock className="h-6 w-6" />
              </div>
              <div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider bg-amber-500/15 text-amber-400 border border-amber-500/30">
                  <Crown className="h-3 w-3" />
                  Subscription Required
                </span>
                <h3 className="text-xl font-bold text-white mt-1">{featureName}</h3>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="rounded-lg p-2 text-[#9E8E81] hover:bg-[#2A211B] hover:text-white transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Subscription Prompt */}
          <div className="mt-4 rounded-xl bg-[#221B17] border border-[#382B22] p-4 text-sm text-[#C9B9AA] leading-relaxed">
            <p className="font-semibold text-white mb-1 flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-amber-400 shrink-0" />
              Subscription Needed to Access This Module
            </p>
            <p className="text-xs text-[#A8988B]">
              {featureDescription ||
                `"${featureName}" is locked on the current plan. Please take a Pro Subscription to unlock and use this feature.`}
            </p>
          </div>

          {/* Plan Status & Included Features */}
          <div className="mt-4 rounded-xl bg-[#14100E] border border-[#2D231C] p-4 space-y-3">
            <div className="flex items-center justify-between text-xs pb-2.5 border-b border-[#241C17]">
              <span className="text-[#9E8E81]">Current Plan:</span>
              <span className="font-mono text-[#DCC9B0] bg-[#211A16] px-2 py-0.5 rounded border border-[#342921]">
                Standard (Products &amp; Orders Only)
              </span>
            </div>

            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-amber-400/90 block mb-2">
                Included with Pro Subscription:
              </span>
              <ul className="space-y-1.5 text-xs text-[#C9B9AA]">
                {SUBSCRIPTION_HIGHLIGHTS.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {upgradeClicked && (
            <div className="mt-4 rounded-xl bg-amber-950/50 border border-amber-700/50 p-3.5 text-xs text-amber-200 leading-relaxed">
              An active <strong>Pro Subscription</strong> is required to unlock{' '}
              <strong>{featureName}</strong>. Subscribe or upgrade your store plan to enable access.
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-end gap-2.5 border-t border-[#2C241F] px-6 py-4 bg-[#1F1916]">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-[#3A2E25] bg-[#161210] hover:bg-[#251D18] text-xs font-medium text-[#C9B9AA] transition-colors"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => setUpgradeClicked(true)}
            className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#B84C2E] to-amber-600 hover:from-[#9A3B21] hover:to-amber-500 text-xs font-semibold text-white shadow-lg shadow-[#B84C2E]/20 transition-all"
          >
            <Crown className="h-3.5 w-3.5" />
            {upgradeClicked ? 'Subscription Required' : 'Take Subscription to Unlock'}
          </button>
        </div>
      </div>
    </div>
  );
}
