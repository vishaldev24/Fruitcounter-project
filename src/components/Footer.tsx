interface FooterProps {
  totalFruits: number;
  onOpenCatalog: () => void;
  onOpenOrders: () => void;
}

export function Footer({ totalFruits, onOpenCatalog, onOpenOrders }: FooterProps) {
  return (
    <footer className="mt-8 border-t border-[#E6E0D4]">
      <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-3 px-5 py-6 sm:flex-row sm:items-center sm:px-8 lg:px-10">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-label text-[10.5px] text-[#5C6266]">
          <span>PRICES IN INR (₹)</span>
          <span className="text-[#C8C0B2]">/</span>
          <span>{totalFruits} INDIAN FRUITS</span>
          <span className="text-[#C8C0B2]">/</span>
          <span>REAL-TIME 3D &amp; DEMO CHECKOUT</span>
        </div>
        <div className="flex items-center gap-5 font-label text-[10.5px] text-[#5C6266]">
          <button
            type="button"
            onClick={onOpenCatalog}
            className="transition hover:text-[#0D3829] cursor-pointer"
          >
            FULL CATALOG
          </button>
          <button
            type="button"
            onClick={onOpenOrders}
            className="transition hover:text-[#0D3829] cursor-pointer"
          >
            TRACK ORDER
          </button>
          <span className="inline-flex items-center gap-2 text-[#101920]">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#FBF9F5] ring-1 ring-[#E6E0D4]">
              <img
                src="/images/logo.webp"
                alt="Fruit Counter"
                draggable={false}
                className="h-[175%] w-[175%] max-w-none translate-y-[14%] object-contain"
              />
            </span>
            FRUIT COUNTER
          </span>
        </div>
      </div>
    </footer>
  );
}
