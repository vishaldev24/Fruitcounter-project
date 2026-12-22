import { Grid3X3, PackageCheck, ShoppingBag, User } from 'lucide-react';
import type { UserProfile } from '../types';

export type AppView = 'auth' | 'skeleton' | 'home' | 'detail' | 'catalog';

interface HeaderProps {
  view: AppView;
  cartCount: number;
  ordersCount: number;
  user: UserProfile | null;
  onGoHome: () => void;
  onGoDeals: () => void;
  onOpenCatalog: () => void;
  onOpenCart: () => void;
  onOpenOrders: () => void;
  onOpenAuth: () => void;
  onOpenProfile: () => void;
}

export function Header({
  view,
  cartCount,
  ordersCount,
  user,
  onGoHome,
  onGoDeals,
  onOpenCatalog,
  onOpenCart,
  onOpenOrders,
  onOpenAuth,
  onOpenProfile,
}: HeaderProps) {
  const userInitials = user
    ? user.name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase())
        .join('')
    : '';
  return (
    <header className="sticky top-0 z-30 border-b border-[#E6E0D4]/90 bg-[#FBF9F5]/92 backdrop-blur-md">
      <div className="mx-auto flex h-[68px] max-w-[1280px] items-center justify-between gap-2 px-4 sm:h-[72px] sm:gap-4 sm:px-8 lg:px-10">
        {/* Left: Uploaded Fruit Counter Basket Logo + Brand */}
        <button
          type="button"
          onClick={onGoHome}
          className="group flex shrink-0 items-center gap-2 text-left transition-opacity hover:opacity-90 sm:gap-2.5 cursor-pointer"
          aria-label="Fruit Counter Home"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#FBF9F5] ring-1 ring-[#E6E0D4] transition-transform duration-300 group-hover:scale-105 sm:h-11 sm:w-11">
            <img
              src="/images/logo.webp"
              alt="Fruit Counter logo"
              draggable={false}
              loading="eager"
              decoding="sync"
              className="h-[155%] w-[155%] max-w-none translate-y-[10%] object-contain"
            />
          </span>
          <span className="font-brand text-[16.5px] font-semibold tracking-[-0.02em] text-[#0D3829] sm:text-[21px]">
            Fruit <span className="text-[#F07A0A]">Counter</span>
          </span>
        </button>

        {/* Center: Clean Editorial Navigation */}
        <nav className="hidden items-center gap-6 md:flex" aria-label="Primary navigation">
          <button
            type="button"
            onClick={onGoHome}
            className={`font-label text-[10.5px] font-medium transition cursor-pointer ${
              view === 'home' ? 'text-[#0D3829] underline underline-offset-4' : 'text-[#52585C] hover:text-[#0D3829]'
            }`}
          >
            HOME
          </button>
          <button
            type="button"
            onClick={onGoDeals}
            className="font-label text-[10.5px] font-medium text-[#A22933] transition hover:opacity-75 cursor-pointer"
          >
            DEALS
          </button>
          <button
            type="button"
            onClick={onOpenCatalog}
            className={`font-label text-[10.5px] font-medium transition cursor-pointer ${
              view === 'catalog' ? 'text-[#0D3829] underline underline-offset-4' : 'text-[#52585C] hover:text-[#0D3829]'
            }`}
          >
            ALL FRUITS
          </button>
        </nav>

        {/* Right: Actions + Cart pill */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            onClick={onOpenCatalog}
            className={`hidden h-9 items-center gap-1.5 rounded-full border px-2.5 text-[12px] font-medium transition sm:inline-flex md:hidden cursor-pointer ${
              view === 'catalog'
                ? 'border-[#0D3829] bg-[#0D3829] text-[#FBF9F5]'
                : 'border-[#E2DCD0] bg-white/80 text-[#22282B] hover:border-[#0D3829]/40 hover:bg-white'
            }`}
            title="Browse all 30 Indian fruits"
          >
            <Grid3X3 className="h-3.5 w-3.5" />
            <span>All</span>
          </button>

          {ordersCount > 0 && (
            <button
              type="button"
              onClick={onOpenOrders}
              className="relative inline-flex h-9 items-center gap-1 rounded-full border border-[#E2DCD0] bg-white/80 px-2 text-[12px] font-medium text-[#22282B] transition hover:border-[#0D3829]/40 hover:bg-white sm:h-10 sm:gap-1.5 sm:px-3.5 sm:text-[13px] cursor-pointer"
              title="My orders"
            >
              <PackageCheck className="h-3.5 w-3.5 text-[#0D3829]" />
              <span className="hidden lg:inline">Orders</span>
              <span className="inline-flex h-4.5 min-w-[16px] items-center justify-center rounded-full bg-[#E8F0EC] px-1 text-[10px] font-semibold text-[#0D3829] sm:h-5 sm:min-w-[18px] sm:text-[10.5px]">
                {ordersCount}
              </span>
            </button>
          )}

          {user ? (
            <button
              type="button"
              onClick={onOpenProfile}
              className="inline-flex h-9 items-center gap-2 rounded-full border border-[#E2DCD0] bg-white/90 pl-1.5 pr-2.5 text-[12.5px] font-semibold text-[#101920] transition hover:border-[#0D3829]/50 sm:h-10 sm:pr-3.5 cursor-pointer"
              title={`Signed in as ${user.name}`}
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0D3829] text-[10.5px] font-semibold text-[#FBF9F5] sm:h-7 sm:w-7">
                {userInitials || 'U'}
              </span>
              <span className="hidden max-w-[90px] truncate md:inline">
                {user.name.split(' ')[0]}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-2.5 text-[12px] font-semibold transition sm:h-10 sm:px-3.5 sm:text-[13px] cursor-pointer ${
                view === 'auth'
                  ? 'border-[#0D3829] bg-[#0D3829] text-[#FBF9F5]'
                  : 'border-[#E2DCD0] bg-white/80 text-[#22282B] hover:border-[#0D3829]/50 hover:bg-white'
              }`}
              title="Sign in or create account"
            >
              <User className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign in</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#DDD6C9] bg-white px-2.5 text-[12px] font-semibold text-[#101920] shadow-[0_1px_2px_rgba(16,25,32,0.04)] transition hover:border-[#0D3829]/50 hover:shadow-sm sm:h-10 sm:gap-2.5 sm:px-4 sm:text-[13px] cursor-pointer"
            aria-label={`Open cart with ${cartCount} items`}
          >
            <ShoppingBag className="h-3.5 w-3.5 text-[#0D3829] sm:hidden" />
            <span className="hidden sm:inline">Cart</span>
            <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#0D3829] px-1 text-[10.5px] font-semibold text-[#FBF9F5] transition-transform sm:h-6 sm:min-w-[24px] sm:px-1.5 sm:text-[11px]">
              {cartCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
