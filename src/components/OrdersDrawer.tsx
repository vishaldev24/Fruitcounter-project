import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  FastForward,
  Package,
  RefreshCw,
  ShoppingBasket,
  Truck,
  X,
} from 'lucide-react';
import type { Order, OrderStatus } from '../types';
import { UNIT_LABELS } from '../types';
import { formatINR } from '../data/fruits';

interface OrdersDrawerProps {
  isOpen: boolean;
  orders: Order[];
  highlightedOrderId?: string | null;
  onClose: () => void;
  onAdvanceStatus: (orderId: string) => void;
  onReorder: (order: Order) => void;
}

const STATUS_STEPS: { key: OrderStatus; label: string; icon: typeof Package }[] = [
  { key: 'confirmed', label: 'Order confirmed', icon: CheckCircle2 },
  { key: 'picking', label: 'Hand-picking fresh', icon: ShoppingBasket },
  { key: 'packed', label: 'Quality packed', icon: Package },
  { key: 'out_for_delivery', label: 'Out for delivery', icon: Truck },
  { key: 'delivered', label: 'Delivered', icon: CheckCircle2 },
];

export function OrdersDrawer({
  isOpen,
  orders,
  highlightedOrderId,
  onClose,
  onAdvanceStatus,
  onReorder,
}: OrdersDrawerProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Your orders">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-[#8F9893]/70 backdrop-blur-[2px]"
            onClick={onClose}
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 320 }}
            className="relative flex h-full w-full max-w-[520px] flex-col bg-[#FBF9F5] shadow-2xl"
          >
            <div className="border-b border-[#E6E0D4] px-7 pb-5 pt-7 sm:px-9">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-label text-[10.5px] font-medium text-[#2E383C]">
                    FRUIT COUNTER &nbsp;/&nbsp; LIVE TRACKING
                  </p>
                  <h2 className="mt-1.5 font-editorial text-[42px] font-normal leading-[1] text-[#101920]">
                    Your orders
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close orders"
                  className="flex h-11 w-11 items-center justify-center rounded-[12px] border border-[#E6E0D4] bg-white text-[#101920] hover:border-[#0D3829] cursor-pointer"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>
            </div>

            <div className="shelf-scroll flex-1 overflow-y-auto px-7 py-5 sm:px-9">
              {orders.length === 0 ? (
                <div className="rounded-[18px] border border-[#E6E0D4] bg-white p-6">
                  <h3 className="font-editorial text-[26px] text-[#101920]">
                    No orders placed yet
                  </h3>
                  <p className="mt-1.5 text-[14px] text-[#5C6266]">
                    Add fruits to your cart and complete the demo checkout to track your live delivery here.
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  {orders.map((order) => {
                    const currentIdx = STATUS_STEPS.findIndex((s) => s.key === order.status);
                    const isHighlighted = highlightedOrderId === order.id;
                    const isDelivered = order.status === 'delivered';
                    return (
                      <div
                        key={order.id}
                        className={`rounded-[20px] border bg-white p-5 transition ${
                          isHighlighted
                            ? 'border-[#0D3829] shadow-[0_8px_24px_rgba(13,56,41,0.1)]'
                            : 'border-[#E6E0D4]'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEBE2] pb-3">
                          <div>
                            <div className="font-mono text-[12px] font-semibold text-[#0D3829]">
                              #{order.id}
                            </div>
                            <div className="text-[11.5px] text-[#6B7175]">
                              {new Date(order.createdAt).toLocaleString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}{' '}
                              · {order.paymentDetail}
                            </div>
                          </div>
                          <span className="text-[17px] font-semibold text-[#101920]">
                            {formatINR(order.total)}
                          </span>
                        </div>

                        {/* Live status timeline */}
                        <div className="mt-4 space-y-2.5">
                          {STATUS_STEPS.map((st, idx) => {
                            const done = idx <= currentIdx;
                            const Icon = st.icon;
                            return (
                              <div key={st.key} className="flex items-center gap-3">
                                <div
                                  className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] transition ${
                                    done
                                      ? 'bg-[#0D3829] text-white'
                                      : 'bg-[#F0ECE4] text-[#9A9FA3]'
                                  }`}
                                >
                                  <Icon className="h-3.5 w-3.5" />
                                </div>
                                <span
                                  className={`text-[13px] ${
                                    idx === currentIdx
                                      ? 'font-semibold text-[#101920]'
                                      : done
                                      ? 'text-[#3D464B]'
                                      : 'text-[#9A9FA3]'
                                  }`}
                                >
                                  {st.label}
                                </span>
                              </div>
                            );
                          })}
                        </div>

                        {/* Items compact list */}
                        <div className="mt-4 rounded-[12px] bg-[#FBF9F5] p-3 text-[12.5px] text-[#454C50]">
                          {order.items
                            .map((i) => `${i.quantity}× ${i.name} (${UNIT_LABELS[i.unit].short})`)
                            .join(', ')}
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-2">
                          {!isDelivered && (
                            <button
                              type="button"
                              onClick={() => onAdvanceStatus(order.id)}
                              className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-[#E8F1EC] px-3.5 text-[12px] font-semibold text-[#0D3829] hover:bg-[#D5E7DD] cursor-pointer"
                            >
                              <FastForward className="h-3.5 w-3.5" />
                              Simulate next step
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onReorder(order)}
                            className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[#DDD6C9] bg-white px-3.5 text-[12px] font-semibold text-[#101920] hover:border-[#0D3829] cursor-pointer"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                            Reorder
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
