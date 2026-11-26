import { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Lock,
  Unlock,
  Package,
  ClipboardList,
  BarChart3,
  Users,
  Tags,
  Truck,
  LogOut,
  ExternalLink,
  Copy,
  Check,
  Menu,
  X,
  Store,
  Eye,
  EyeOff,
  FolderLock,
  TicketPercent,
  Image as ImageIcon,
  SlidersHorizontal,
  Boxes,
  AlertCircle,
  KeyRound,
} from 'lucide-react';
import {
  ADMIN_AUTOFILL_PASSWORD,
  ADMIN_SECRET_PATH,
  AdminUser,
  clearAdminSession,
  getAdminSession,
  loginAdminWithPassword,
  logoutAdmin,
  verifyAdminSession,
} from '../data/adminAuth';
import { ProductsCatalogView } from '../components/admin/ProductsCatalogView';
import { OrderHistoryView } from '../components/admin/OrderHistoryView';
import { LockedFeatureModal } from '../components/admin/LockedFeatureModal';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

type ActiveTab = 'products' | 'orders';

export interface LockedItem {
  id: string;
  name: string;
  description: string;
  icon: any;
  badge: string;
}

export const LOCKED_MODULES: LockedItem[] = [
  {
    id: 'category-management',
    name: 'Category management',
    description:
      'Create, rename, reorder, and archive storefront product categories and sub-collections. Requires an active subscription to access.',
    icon: FolderLock,
    badge: 'PRO',
  },
  {
    id: 'coupon-code',
    name: 'Coupon code',
    description:
      'Generate percentage or flat promo codes, usage limits, expiry rules, and checkout code validation. Requires an active subscription to access.',
    icon: TicketPercent,
    badge: 'PRO',
  },
  {
    id: 'hero-banner',
    name: 'Hero banner image updation',
    description:
      'Swap storefront homepage hero triptych imagery, captions, and seasonal campaign overlays. Requires an active subscription to access.',
    icon: ImageIcon,
    badge: 'PRO',
  },
  {
    id: 'filters',
    name: 'Filters',
    description:
      'Configure dynamic storefront attribute filters (fabric GSM, size availability, colorways, price ranges). Requires an active subscription to access.',
    icon: SlidersHorizontal,
    badge: 'PRO',
  },
  {
    id: 'sales-dashboard',
    name: 'Sales dashboard',
    description:
      'Real-time revenue charts, conversion funnels, top-performing SKUs, and profit margin reporting. Requires an active subscription to access.',
    icon: BarChart3,
    badge: 'PRO',
  },
  {
    id: 'delivery-integration',
    name: 'Delivery integration',
    description:
      'Automated courier API integration (Shiprocket / Delhivery), AWB label generation, and live shipment webhooks. Requires an active subscription to access.',
    icon: Truck,
    badge: 'PRO',
  },
  {
    id: 'discount',
    name: 'Discount',
    description:
      'Sitewide flash sales, automatic bundle discounts, and tiered promotional pricing rules. Requires an active subscription to access.',
    icon: Tags,
    badge: 'PRO',
  },
  {
    id: 'inventory',
    name: 'Inventory',
    description:
      'Per-size SKU stock counts, low-stock threshold alerts, warehouse transfers, and auto-out-of-stock sync. Requires an active subscription to access.',
    icon: Boxes,
    badge: 'PRO',
  },
  {
    id: 'user-login-dashboard',
    name: 'User login dashboard',
    description:
      'Customer account portal metrics, member registration logs, saved addresses, and role access control. Requires an active subscription to access.',
    icon: Users,
    badge: 'PRO',
  },
];

export default function AdminPortalPage() {
  useDocumentMeta({
    title: 'AARAM — Restricted Management Console',
    description: 'Internal authorized administration gateway for AARAM Studio.',
  });

  const [session, setSession] = useState<AdminUser | null>(() => getAdminSession());
  const [isVerifyingSession, setIsVerifyingSession] = useState(true);
  const [activeTab, setActiveTab] = useState<ActiveTab>('products');
  const [lockedModalItem, setLockedModalItem] = useState<LockedItem | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Autofill-compatible password login form state
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [autofilled, setAutofilled] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Prevent search indexing of secret admin route
  useEffect(() => {
    let robotsMeta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const created = !robotsMeta;
    const prevContent = robotsMeta?.getAttribute('content') || '';
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.name = 'robots';
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.content = 'noindex, nofollow';

    return () => {
      if (created) {
        robotsMeta?.remove();
      } else if (robotsMeta) {
        robotsMeta.content = prevContent;
      }
    };
  }, []);

  // Verify existing session token with server on mount & sync auth changes
  useEffect(() => {
    let mounted = true;
    verifyAdminSession().then((verifiedUser) => {
      if (mounted) {
        setSession(verifiedUser);
        setIsVerifyingSession(false);
      }
    });

    const handleAuthChange = (e: Event) => {
      const custom = e as CustomEvent<AdminUser | null>;
      setSession(custom.detail ?? getAdminSession());
    };
    window.addEventListener('aaram_admin_auth_changed', handleAuthChange);
    return () => {
      mounted = false;
      window.removeEventListener('aaram_admin_auth_changed', handleAuthChange);
    };
  }, []);

  const handleAutofillPassword = () => {
    setPasswordInput(ADMIN_AUTOFILL_PASSWORD);
    setLoginError(null);
    setAutofilled(true);
    window.setTimeout(() => setAutofilled(false), 2000);
  };

  const handlePasswordLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoginError(null);

    if (!passwordInput) {
      setLoginError('Please enter your admin password.');
      return;
    }

    setIsLoggingIn(true);
    try {
      const user = await loginAdminWithPassword(passwordInput);
      setSession(user);
      setPasswordInput('');
    } catch (err: any) {
      setLoginError(err?.message || 'Invalid password. Please try again.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logoutAdmin();
    clearAdminSession();
    setSession(null);
    setPasswordInput('');
    setLoginError(null);
  };

  const handleCopySecretUrl = () => {
    const fullUrl = window.location.origin + ADMIN_SECRET_PATH;
    navigator.clipboard.writeText(fullUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  if (isVerifyingSession) {
    return (
      <div className="min-h-screen bg-[#0F0D0B] text-[#FAF6F0] flex flex-col items-center justify-center gap-4">
        <img
          src="/images/aaram-logo-light.webp"
          alt="AARAM"
          width={1119}
          height={579}
          className="h-12 w-auto opacity-90"
        />
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#D96E4E] border-t-transparent" />
      </div>
    );
  }

  // 1. RENDER PASSWORD LOGIN SCREEN IF NOT AUTHENTICATED
  if (!session) {
    return (
      <div className="min-h-screen bg-[#0F0D0B] text-[#FAF6F0] flex flex-col justify-between relative selection:bg-[#B84C2E] selection:text-white">
        <div className="absolute inset-0 bg-[radial-gradient(#2A221C_1px,transparent_1px)] [background-size:24px_24px] opacity-40 pointer-events-none" />

        {/* Top Minimal Security Bar */}
        <header className="relative z-10 border-b border-[#241C17] px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/images/aaram-logo-light.webp"
              alt="AARAM"
              width={1119}
              height={579}
              className="h-9 w-auto"
            />
            <span className="hidden sm:inline font-mono text-xs uppercase tracking-widest text-[#B08968] border-l border-[#2E241E] pl-3">
              RESTRICTED CONSOLE GATEWAY
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[11px] font-mono text-[#8F7D70]">
              ENCRYPTED SESSION
            </span>
          </div>
        </header>

        {/* Center Password Login Card */}
        <main className="relative z-10 flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-[#171311] border border-[#3E3027] p-8 shadow-2xl relative overflow-hidden backdrop-blur-xl">
            <div className="absolute -top-24 -right-24 h-48 w-48 rounded-full bg-[#B84C2E]/15 blur-3xl pointer-events-none" />

            <div className="flex flex-col items-center text-center mb-7">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#B84C2E]/30 to-[#1F1916] border border-[#B84C2E]/40 text-[#D96E4E] shadow-inner mb-4">
                <ShieldCheck className="h-7 w-7 text-[#D96E4E]" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-white font-display">
                Admin Console Login
              </h1>
              <p className="text-xs text-[#9E8E81] mt-1.5 max-w-xs">
                Enter your administrator password to manage products and view customer orders.
              </p>
            </div>

            {loginError && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2.5 rounded-xl bg-rose-950/60 border border-rose-800/60 p-3 text-xs text-rose-200"
              >
                <AlertCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{loginError}</span>
              </div>
            )}

            {/* Browser Password-Manager Autofill Compatible Form */}
            <form
              onSubmit={handlePasswordLogin}
              action={ADMIN_SECRET_PATH}
              method="post"
              className="space-y-4"
            >
              {/* Hidden username hint so browser password managers save & autofill password */}
              <input
                type="text"
                name="username"
                value="aaram-admin"
                autoComplete="username"
                readOnly
                tabIndex={-1}
                aria-hidden="true"
                className="sr-only"
              />

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="admin-password"
                    className="block text-[11px] font-mono uppercase tracking-wider text-[#9E8E81]"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    id="autofill-password-btn"
                    onClick={handleAutofillPassword}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#28201B] hover:bg-[#342922] border border-[#3E3027] px-2.5 py-1 text-[11px] font-mono text-[#D96E4E] hover:text-white transition-colors"
                  >
                    {autofilled ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-400" />
                        <span className="text-emerald-300">Autofilled</span>
                      </>
                    ) : (
                      <>
                        <KeyRound className="h-3 w-3" />
                        <span>Autofill Password</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="relative">
                  <input
                    id="admin-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={passwordInput}
                    onChange={(e) => {
                      setPasswordInput(e.target.value);
                      if (autofilled) setAutofilled(false);
                    }}
                    placeholder="Enter or autofill admin password"
                    className="w-full rounded-xl bg-[#100D0B] border border-[#322720] pl-3.5 pr-10 py-2.5 text-sm text-white placeholder-[#5C4F44] focus:border-[#B84C2E] focus:outline-none focus:ring-1 focus:ring-[#B84C2E]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-[#8F7D70] hover:text-[#FAF6F0] transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoggingIn}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[#B84C2E] hover:bg-[#9A3B21] disabled:opacity-60 text-sm font-semibold text-white shadow-lg shadow-[#B84C2E]/25 transition-all"
              >
                <Lock className="h-4 w-4" />
                {isLoggingIn ? 'Verifying Credentials...' : 'Sign In to Admin Panel'}
              </button>
            </form>

            <div className="mt-6 pt-4 border-t border-[#271E19] flex items-center justify-between text-[11px] text-[#7A6B5F]">
              <span>Protected Admin Gateway</span>
              <a href="/" className="text-[#B08968] hover:text-[#DCC9B0] transition-colors">
                ← Return to Storefront
              </a>
            </div>
          </div>
        </main>

        <footer className="relative z-10 border-t border-[#241C17] py-3 text-center text-[11px] text-[#7A6B5F] font-mono">
          AARAM STUDIO INDIA • RESTRICTED INTERNAL CONSOLE
        </footer>
      </div>
    );
  }

  // 2. RENDER ADMIN DASHBOARD WHEN AUTHENTICATED
  return (
    <div className="min-h-screen bg-[#0F0D0B] text-[#FAF6F0] flex flex-col antialiased selection:bg-[#B84C2E] selection:text-white">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-[#161210]/95 backdrop-blur-md border-b border-[#2C241F] px-4 sm:px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
            aria-label="Toggle admin sidebar"
            className="md:hidden p-2 rounded-lg bg-[#221B17] text-[#C9B9AA] hover:text-white"
          >
            {isMobileSidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <div className="flex items-center gap-3">
            <img
              src="/images/aaram-logo-light.webp"
              alt="AARAM"
              width={1119}
              height={579}
              className="h-9 w-auto"
            />
            <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-[#2A201A] text-[#D96E4E] border border-[#3E2E24] uppercase tracking-wider">
              Admin Panel
            </span>
          </div>
        </div>

        {/* Right Topbar Actions */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleCopySecretUrl}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#211A16] hover:bg-[#2C231E] border border-[#362A22] text-xs text-[#C9B9AA] transition-colors"
            title="Copy Secret Admin URL"
          >
            {copiedLink ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            <span className="font-mono text-[11px]">
              {copiedLink ? 'Copied URL!' : 'Copy Admin URL'}
            </span>
          </button>

          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#211A16] hover:bg-[#2C231E] border border-[#362A22] text-xs text-[#C9B9AA] transition-colors"
          >
            <Store className="h-3.5 w-3.5 text-[#B08968]" />
            <span className="hidden sm:inline">Storefront</span>
            <ExternalLink className="h-3 w-3" />
          </a>

          <div className="flex items-center gap-2 pl-2 border-l border-[#2C241F]">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#B84C2E]/20 text-[#D96E4E] border border-[#B84C2E]/40 text-xs font-bold">
              SA
            </div>
            <div className="hidden lg:block text-left text-xs">
              <div className="font-medium text-white leading-none">{session.name}</div>
              <div className="text-[10px] text-[#8F7D70] leading-none mt-1">{session.role}</div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="p-1.5 rounded-lg bg-[#211A16] hover:bg-rose-950/40 text-[#8F7D70] hover:text-rose-400 border border-[#362A22] transition-colors"
              title="Sign Out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Body with Sidebar + Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* LEFT SIDEBAR */}
        <aside
          className={`fixed inset-y-0 left-0 z-30 w-72 bg-[#14100E] border-r border-[#2B231D] flex flex-col justify-between transition-transform duration-300 md:static md:translate-x-0 ${
            isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="p-4 overflow-y-auto flex-1 space-y-6">
            {/* UNLOCKED SECTION */}
            <div>
              <div className="flex items-center justify-between px-2 mb-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#8F7D70]">
                  Active Modules
                </span>
                <span className="flex items-center gap-1 text-[10px] text-emerald-400 font-mono">
                  <Unlock className="h-3 w-3" /> 2 Unlocked
                </span>
              </div>

              <div className="space-y-1">
                <button
                  type="button"
                  id="tab-products-catalog"
                  onClick={() => {
                    setActiveTab('products');
                    setIsMobileSidebarOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    activeTab === 'products'
                      ? 'bg-[#B84C2E] text-white shadow-md shadow-[#B84C2E]/20'
                      : 'text-[#C9B9AA] hover:bg-[#1E1815] hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Package className="h-4 w-4" />
                    <span>Products & Catalog</span>
                  </div>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                      activeTab === 'products'
                        ? 'bg-black/30 text-white'
                        : 'bg-[#251D18] text-[#8F7D70]'
                    }`}
                  >
                    Active
                  </span>
                </button>

                <button
                  type="button"
                  id="tab-order-history"
                  onClick={() => {
                    setActiveTab('orders');
                    setIsMobileSidebarOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    activeTab === 'orders'
                      ? 'bg-[#B84C2E] text-white shadow-md shadow-[#B84C2E]/20'
                      : 'text-[#C9B9AA] hover:bg-[#1E1815] hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <ClipboardList className="h-4 w-4" />
                    <span>Orders</span>
                  </div>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                      activeTab === 'orders'
                        ? 'bg-black/30 text-white'
                        : 'bg-[#251D18] text-[#8F7D70]'
                    }`}
                  >
                    Ledger
                  </span>
                </button>
              </div>
            </div>

            {/* LOCKED MODULES (9 locked items requested by user) */}
            <div>
              <div className="flex items-center justify-between px-2 mb-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#8F7D70]">
                  Subscription Modules
                </span>
                <span className="flex items-center gap-1 text-[10px] text-amber-500 font-mono">
                  <Lock className="h-3 w-3" /> {LOCKED_MODULES.length} Locked
                </span>
              </div>

              <div className="space-y-1">
                {LOCKED_MODULES.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setLockedModalItem(item)}
                      aria-label={`${item.name} (Locked)`}
                      className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium text-[#8F7D70] hover:text-[#DCC9B0] hover:bg-[#1E1815] transition-all group border border-transparent hover:border-[#322720]"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon className="h-4 w-4 shrink-0 text-[#7A6B5F] group-hover:text-amber-500 transition-colors" />
                        <span className="truncate text-left">{item.name}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0 pl-2">
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#241C17] text-[#8F7D70] border border-[#34271F] group-hover:text-amber-400 group-hover:border-amber-500/30">
                          {item.badge}
                        </span>
                        <Lock className="h-3.5 w-3.5 text-amber-500/75 group-hover:text-amber-400" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bottom Sidebar */}
          <div className="p-4 border-t border-[#261E19] bg-[#100D0B] space-y-3">
            <div className="rounded-xl bg-[#1C1613] border border-[#2E241E] p-3 text-xs">
              <div className="flex items-center justify-between text-[#B08968] font-mono text-[10px] mb-1">
                <span>GATEWAY STATUS</span>
                <span className="text-emerald-400">SECURED</span>
              </div>
              <p className="text-[11px] text-[#8F7D70] leading-tight">
                Obfuscated URL active. Only Products & Orders are unlocked.
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-[#1E1714] hover:bg-rose-950/30 text-xs font-semibold text-[#A8988B] hover:text-rose-300 border border-[#2E241E] transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </aside>

        {isMobileSidebarOpen && (
          <div
            className="fixed inset-0 z-20 bg-black/60 backdrop-blur-sm md:hidden"
            onClick={() => setIsMobileSidebarOpen(false)}
          />
        )}

        {/* MAIN DASHBOARD CONTENT AREA */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-[#0F0D0B]">
          <div className="max-w-7xl mx-auto">
            {activeTab === 'products' ? (
              <ProductsCatalogView />
            ) : (
              <OrderHistoryView />
            )}
          </div>
        </main>
      </div>

      {/* LOCKED FEATURE MODAL */}
      {lockedModalItem && (
        <LockedFeatureModal
          isOpen={true}
          featureName={lockedModalItem.name}
          featureDescription={lockedModalItem.description}
          onClose={() => setLockedModalItem(null)}
        />
      )}
    </div>
  );
}
