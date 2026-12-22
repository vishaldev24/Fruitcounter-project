import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, LogOut, Mail, MapPin, PackageCheck, Phone, User, X } from 'lucide-react';
import type { UserProfile } from '../types';

interface ProfileDrawerProps {
  isOpen: boolean;
  user: UserProfile | null;
  ordersCount: number;
  onClose: () => void;
  onUpdateProfile: (updates: Partial<UserProfile>) => void;
  onOpenOrders: () => void;
  onLogout: () => void;
}

export function ProfileDrawer({
  isOpen,
  user,
  ordersCount,
  onClose,
  onUpdateProfile,
  onOpenOrders,
  onLogout,
}: ProfileDrawerProps) {
  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [city, setCity] = useState(user?.city ?? '');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setPhone(user.phone ?? '');
      setCity(user.city ?? '');
      setSaved(false);
    }
  }, [user, isOpen]);

  if (!user) return null;

  const initials = user.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onUpdateProfile({
      name: name.trim(),
      phone: phone.replace(/\D/g, '').slice(0, 10) || undefined,
      city: city.trim() || undefined,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Account profile">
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
            className="relative flex h-full w-full max-w-[440px] flex-col bg-[#FBF9F5] shadow-2xl"
          >
            <div className="border-b border-[#E6E0D4] px-7 pb-5 pt-7">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-13 w-13 items-center justify-center rounded-full bg-[#0D3829] font-brand text-[20px] font-medium text-[#FBF9F5]">
                    {initials || 'FC'}
                  </div>
                  <div>
                    <p className="font-label text-[9.5px] text-[#5C6266]">
                      SIGNED IN · {user.provider.toUpperCase()}
                    </p>
                    <h2 className="font-editorial text-[28px] font-medium leading-tight text-[#101920]">
                      {user.name}
                    </h2>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close profile"
                  className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-[#E6E0D4] bg-white text-[#101920] hover:border-[#0D3829] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="shelf-scroll flex-1 overflow-y-auto px-7 py-6">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenOrders();
                }}
                className="flex w-full items-center justify-between rounded-[16px] border border-[#E6E0D4] bg-white p-4 text-left transition hover:border-[#0D3829] cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E8F1EC] text-[#0D3829]">
                    <PackageCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-[14px] font-semibold text-[#101920]">My Orders</div>
                    <div className="text-[12px] text-[#6B7175]">
                      {ordersCount === 0
                        ? 'No orders placed yet'
                        : `${ordersCount} order${ordersCount === 1 ? '' : 's'} tracked`}
                    </div>
                  </div>
                </div>
                <span className="rounded-full bg-[#F4F0E8] px-3 py-1 text-[11.5px] font-semibold text-[#0D3829]">
                  View
                </span>
              </button>

              <form onSubmit={handleSave} className="mt-6 space-y-4 rounded-[20px] border border-[#E6E0D4] bg-white p-5">
                <p className="font-label text-[10px] text-[#5C6266]">ACCOUNT DETAILS</p>

                <div>
                  <label className="flex items-center gap-1.5 text-[11.5px] font-semibold text-[#454C50]">
                    <User className="h-3.5 w-3.5" /> Full Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1 h-11 w-full rounded-[11px] border border-[#DDD6C9] bg-[#FBF9F5] px-3.5 text-[13.5px] focus:border-[#0D3829] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-[11.5px] font-semibold text-[#454C50]">
                    <Mail className="h-3.5 w-3.5" /> Email
                  </label>
                  <input
                    type="email"
                    value={user.email}
                    disabled
                    className="mt-1 h-11 w-full rounded-[11px] border border-[#E6E0D4] bg-[#F4F0E8] px-3.5 text-[13.5px] text-[#6B7175]"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-[11.5px] font-semibold text-[#454C50]">
                    <Phone className="h-3.5 w-3.5" /> Mobile (+91)
                  </label>
                  <input
                    type="tel"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="Add mobile number"
                    className="mt-1 h-11 w-full rounded-[11px] border border-[#DDD6C9] bg-[#FBF9F5] px-3.5 text-[13.5px] focus:border-[#0D3829] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-[11.5px] font-semibold text-[#454C50]">
                    <MapPin className="h-3.5 w-3.5" /> Default City
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Mumbai, Bengaluru, Delhi..."
                    className="mt-1 h-11 w-full rounded-[11px] border border-[#DDD6C9] bg-[#FBF9F5] px-3.5 text-[13.5px] focus:border-[#0D3829] focus:bg-white focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-[11px] bg-[#0D3829] text-[13.5px] font-semibold text-white transition hover:bg-[#08291E] cursor-pointer"
                >
                  {saved ? (
                    <>
                      <Check className="h-4 w-4" /> Changes saved
                    </>
                  ) : (
                    'Save profile'
                  )}
                </button>
              </form>
            </div>

            <div className="border-t border-[#E6E0D4] px-7 py-5">
              <button
                type="button"
                onClick={onLogout}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-[12px] border border-[#E2C2C4] bg-[#FCEBEC] text-[13.5px] font-semibold text-[#9B2D39] transition hover:bg-[#F9DDE0] cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
