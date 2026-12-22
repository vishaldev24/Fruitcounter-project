import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FRUITS, formatINR } from './data/fruits';
import type { CartItem, Fruit, Order, OrderStatus, UnitKey, UserProfile } from './types';
import { UNIT_LABELS } from './types';
import { Header, type AppView } from './components/Header';
import { HomeMarketView } from './components/HomeMarketView';
import { FruitDetailView } from './components/FruitDetailView';
import { CatalogGrid } from './components/CatalogGrid';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutFlow } from './components/CheckoutFlow';
import { OrdersDrawer } from './components/OrdersDrawer';
import { Fruit3DModal } from './components/Fruit3DModal';
import { AuthPage, type StoredAccount } from './components/AuthPage';
import { ProfileDrawer } from './components/ProfileDrawer';
import { SkeletonHome } from './components/SkeletonHome';
import { RotaryFruitDialer } from './components/RotaryFruitDialer';
import { Footer } from './components/Footer';
import { Toast } from './components/Toast';

const CART_STORAGE_KEY = 'fruit-counter-cart-v1';
const ORDERS_STORAGE_KEY = 'fruit-counter-orders-v1';
const USER_STORAGE_KEY = 'fruit-counter-user-v1';
const ACCOUNTS_STORAGE_KEY = 'fruit-counter-accounts-v1';

const STATUS_SEQUENCE: OrderStatus[] = [
  'confirmed',
  'picking',
  'packed',
  'out_for_delivery',
  'delivered',
];

function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function App() {
  const [user, setUser] = useState<UserProfile | null>(() => loadJSON(USER_STORAGE_KEY, null));
  const [accounts, setAccounts] = useState<StoredAccount[]>(() => loadJSON(ACCOUNTS_STORAGE_KEY, []));

  // Start directly on Sign in / Log in screen for new/signed-out visitors.
  // After sign in (or guest skip), transition cleanly through the Skeleton screen -> Home Market!
  const [view, setView] = useState<AppView>(() => (loadJSON(USER_STORAGE_KEY, null) ? 'skeleton' : 'auth'));
  const [homeTab, setHomeTab] = useState<'ALL' | 'DEALS'>('ALL');
  const [selectedFruitId, setSelectedFruitId] = useState<string>('banana');
  const [cart, setCart] = useState<CartItem[]>(() => loadJSON(CART_STORAGE_KEY, []));
  const [orders, setOrders] = useState<Order[]>(() => loadJSON(ORDERS_STORAGE_KEY, []));

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isOrdersOpen, setIsOrdersOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [highlightedOrderId, setHighlightedOrderId] = useState<string | null>(null);
  const [modal3DFruit, setModal3DFruit] = useState<Fruit | null>(null);

  const [toast, setToast] = useState<{ message: string; actionLabel?: string; onAction?: () => void } | null>(null);
  const toastTimer = useRef<number | null>(null);
  const skeletonTimer = useRef<number | null>(null);

  // Trigger skeleton shimmer -> home market transition
  const loadHomeWithSkeleton = useCallback((tab: 'ALL' | 'DEALS' = 'ALL') => {
    setHomeTab(tab);
    setView('skeleton');
    window.scrollTo({ top: 0 });
    if (skeletonTimer.current) window.clearTimeout(skeletonTimer.current);
    skeletonTimer.current = window.setTimeout(() => {
      setView('home');
    }, 1250);
  }, []);

  // Run initial skeleton reveal if user already had a saved session
  useEffect(() => {
    if (view === 'skeleton') {
      if (skeletonTimer.current) window.clearTimeout(skeletonTimer.current);
      skeletonTimer.current = window.setTimeout(() => {
        setView('home');
      }, 1250);
    }
    return () => {
      if (skeletonTimer.current) window.clearTimeout(skeletonTimer.current);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // ignore storage quota errors
    }
  }, [orders]);

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(USER_STORAGE_KEY);
      }
    } catch {
      // ignore storage quota errors
    }
  }, [user]);

  useEffect(() => {
    try {
      localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
    } catch {
      // ignore storage quota errors
    }
  }, [accounts]);

  const showToast = useCallback(
    (message: string, actionLabel?: string, onAction?: () => void) => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
      setToast({ message, actionLabel, onAction });
      toastTimer.current = window.setTimeout(() => setToast(null), 3200);
    },
    []
  );

  const selectedFruit = useMemo(
    () => FRUITS.find((f) => f.id === selectedFruitId) ?? FRUITS[0],
    [selectedFruitId]
  );

  const totalPacks = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantity, 0),
    [cart]
  );

  const handleSelectFruit = useCallback((fruit: Fruit) => {
    setSelectedFruitId(fruit.id);
    setView('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handlePrevFruit = useCallback(() => {
    const idx = FRUITS.findIndex((f) => f.id === selectedFruitId);
    const prevIdx = (idx - 1 + FRUITS.length) % FRUITS.length;
    setSelectedFruitId(FRUITS[prevIdx].id);
  }, [selectedFruitId]);

  const handleNextFruit = useCallback(() => {
    const idx = FRUITS.findIndex((f) => f.id === selectedFruitId);
    const nextIdx = (idx + 1) % FRUITS.length;
    setSelectedFruitId(FRUITS[nextIdx].id);
  }, [selectedFruitId]);

  useEffect(() => {
    if (view !== 'detail' || isCartOpen || isCheckoutOpen || isOrdersOpen || modal3DFruit) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') handlePrevFruit();
      if (e.key === 'ArrowRight') handleNextFruit();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [view, isCartOpen, isCheckoutOpen, isOrdersOpen, modal3DFruit, handlePrevFruit, handleNextFruit]);

  const handleAddToCart = useCallback(
    (fruit: Fruit, unit: UnitKey, quantity = 1) => {
      setCart((prev) => {
        const existingIdx = prev.findIndex(
          (i) => i.fruitId === fruit.id && i.unit === unit
        );
        if (existingIdx >= 0) {
          const copy = [...prev];
          copy[existingIdx] = {
            ...copy[existingIdx],
            quantity: copy[existingIdx].quantity + quantity,
          };
          return copy;
        }
        return [...prev, { fruitId: fruit.id, unit, quantity }];
      });
      showToast(
        `Added ${quantity}× ${fruit.name} (${UNIT_LABELS[unit].short}) · ${formatINR(
          fruit.prices[unit] * quantity
        )}`,
        'View cart',
        () => setIsCartOpen(true)
      );
    },
    [showToast]
  );

  // Instant "Order Now" from the Rotary Fruit Dialer
  const handleOrderNow = useCallback(
    (fruit: Fruit, unit: UnitKey, quantity = 1) => {
      setCart((prev) => {
        const existingIdx = prev.findIndex(
          (i) => i.fruitId === fruit.id && i.unit === unit
        );
        if (existingIdx >= 0) {
          const copy = [...prev];
          copy[existingIdx] = {
            ...copy[existingIdx],
            quantity: copy[existingIdx].quantity + quantity,
          };
          return copy;
        }
        return [...prev, { fruitId: fruit.id, unit, quantity }];
      });
      setIsCheckoutOpen(true);
    },
    []
  );

  const handleUpdateQty = useCallback((fruitId: string, unit: UnitKey, delta: number) => {
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.fruitId === fruitId && i.unit === unit);
      if (idx === -1) return prev;
      const nextQty = prev[idx].quantity + delta;
      if (nextQty <= 0) {
        return prev.filter((_, i) => i !== idx);
      }
      const copy = [...prev];
      copy[idx] = { ...copy[idx], quantity: nextQty };
      return copy;
    });
  }, []);

  const handleRemoveItem = useCallback((fruitId: string, unit: UnitKey) => {
    setCart((prev) => prev.filter((i) => !(i.fruitId === fruitId && i.unit === unit)));
  }, []);

  const handleClearCart = useCallback(() => {
    setCart([]);
    showToast('Cart cleared');
  }, [showToast]);

  const handleProceedToCheckout = useCallback(() => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  }, []);

  const handleOrderComplete = useCallback((order: Order) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
  }, []);

  const handleTrackOrder = useCallback((orderId: string) => {
    setHighlightedOrderId(orderId);
    setIsOrdersOpen(true);
  }, []);

  const handleAdvanceStatus = useCallback((orderId: string) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const idx = STATUS_SEQUENCE.indexOf(o.status);
        const nextStatus = STATUS_SEQUENCE[Math.min(STATUS_SEQUENCE.length - 1, idx + 1)];
        return { ...o, status: nextStatus };
      })
    );
  }, []);

  const handleReorder = useCallback(
    (order: Order) => {
      setCart(
        order.items.map((item) => ({
          fruitId: item.fruitId,
          unit: item.unit,
          quantity: item.quantity,
        }))
      );
      setIsOrdersOpen(false);
      setIsCartOpen(true);
      showToast(`Loaded items from order #${order.id} into cart`);
    },
    [showToast]
  );

  const handleLoginSuccess = useCallback(
    (loggedInUser: UserProfile) => {
      setUser(loggedInUser);
      loadHomeWithSkeleton('ALL');
      showToast(`Welcome, ${loggedInUser.name.split(' ')[0]}!`);
    },
    [loadHomeWithSkeleton, showToast]
  );

  const handleRegisterAccount = useCallback((account: StoredAccount) => {
    setAccounts((prev) => [...prev, account]);
  }, []);

  const handleUpdateProfile = useCallback(
    (updates: Partial<UserProfile>) => {
      setUser((prev) => (prev ? { ...prev, ...updates } : prev));
      showToast('Profile updated');
    },
    [showToast]
  );

  const handleLogout = useCallback(() => {
    setUser(null);
    setIsProfileOpen(false);
    setView('auth');
    window.scrollTo({ top: 0 });
    showToast('Signed out');
  }, [showToast]);

  const showChrome = view !== 'auth' && view !== 'skeleton';
  const showDialer = view === 'home' || view === 'detail' || view === 'catalog';

  return (
    <div className="flex min-h-screen flex-col bg-[#FBF9F5] text-[#101920]">
      {showChrome && (
        <Header
          view={view}
          cartCount={totalPacks}
          ordersCount={orders.length}
          user={user}
          onGoHome={() => {
            setHomeTab('ALL');
            setView('home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onGoDeals={() => {
            setHomeTab('DEALS');
            setView('home');
          }}
          onOpenCatalog={() => {
            setView('catalog');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenCart={() => setIsCartOpen(true)}
          onOpenOrders={() => {
            setHighlightedOrderId(null);
            setIsOrdersOpen(true);
          }}
          onOpenAuth={() => {
            setView('auth');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenProfile={() => setIsProfileOpen(true)}
        />
      )}

      <main className="flex-1">
          {view === 'auth' && (
            <AuthPage
              key="view-auth"
              fruits={FRUITS}
              accounts={accounts}
              isInitialGate={!user}
              onBack={() => loadHomeWithSkeleton('ALL')}
              onLoginSuccess={handleLoginSuccess}
              onRegisterAccount={handleRegisterAccount}
            />
          )}

          {view === 'skeleton' && <SkeletonHome key="view-skeleton" />}

          {view === 'home' && (
            <HomeMarketView
              key="view-home"
              fruits={FRUITS}
              userFirstName={user?.name.split(' ')[0]}
              initialFilterTab={homeTab}
              onSelectFruit={handleSelectFruit}
              onQuickAdd={(fruit, unit) => handleAddToCart(fruit, unit, 1)}
              onOpen3DModal={(fruit) => setModal3DFruit(fruit)}
            />
          )}

          {view === 'detail' && (
            <FruitDetailView
              key={`view-detail-${selectedFruit.id}`}
              fruit={selectedFruit}
              totalFruits={FRUITS.length}
              onAddToCart={handleAddToCart}
              onPrev={handlePrevFruit}
              onNext={handleNextFruit}
              onBackHome={() => {
                setHomeTab('ALL');
                setView('home');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onOpenCatalog={() => {
                setView('catalog');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {view === 'catalog' && (
            <CatalogGrid
              key="view-catalog"
              fruits={FRUITS}
              onSelectFruit={handleSelectFruit}
              onQuickAdd={(fruit, unit) => handleAddToCart(fruit, unit, 1)}
              onOpen3DModal={(fruit) => setModal3DFruit(fruit)}
            />
          )}
      </main>

      {showChrome && (
        <div className={showDialer ? 'pb-[220px]' : ''}>
          <Footer
            totalFruits={FRUITS.length}
            onOpenCatalog={() => {
              setView('catalog');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenOrders={() => setIsOrdersOpen(true)}
          />
        </div>
      )}

      {/* SIGNATURE BOTTOM HALF-CIRCLE ROTARY FRUIT DIALER NAVIGATION */}
      {showDialer && (
        <RotaryFruitDialer
          fruits={FRUITS}
          activeFruitId={view === 'detail' ? selectedFruit.id : null}
          cartCount={totalPacks}
          onAddToCart={handleAddToCart}
          onOrderNow={handleOrderNow}
          onSelectFruit={handleSelectFruit}
          onOpenCart={() => setIsCartOpen(true)}
        />
      )}

      {/* Interactive Overlays */}
      <CartDrawer
        isOpen={isCartOpen}
        items={cart}
        fruits={FRUITS}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onProceedToCheckout={handleProceedToCheckout}
      />

      <CheckoutFlow
        isOpen={isCheckoutOpen}
        items={cart}
        fruits={FRUITS}
        user={user}
        onClose={() => setIsCheckoutOpen(false)}
        onOrderComplete={handleOrderComplete}
        onTrackOrder={handleTrackOrder}
      />

      <ProfileDrawer
        isOpen={isProfileOpen}
        user={user}
        ordersCount={orders.length}
        onClose={() => setIsProfileOpen(false)}
        onUpdateProfile={handleUpdateProfile}
        onOpenOrders={() => {
          setHighlightedOrderId(null);
          setIsOrdersOpen(true);
        }}
        onLogout={handleLogout}
      />

      <OrdersDrawer
        isOpen={isOrdersOpen}
        orders={orders}
        highlightedOrderId={highlightedOrderId}
        onClose={() => setIsOrdersOpen(false)}
        onAdvanceStatus={handleAdvanceStatus}
        onReorder={handleReorder}
      />

      <Fruit3DModal
        fruit={modal3DFruit}
        onClose={() => setModal3DFruit(null)}
        onViewDetails={handleSelectFruit}
        onAddToCart={(fruit, unit) => handleAddToCart(fruit, unit, 1)}
      />

      <Toast
        message={toast?.message ?? null}
        actionLabel={toast?.actionLabel}
        onAction={toast?.onAction}
      />
    </div>
  );
}

export default App;
