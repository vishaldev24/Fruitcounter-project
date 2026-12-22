export function SkeletonHome() {
  return (
    <div
      className="min-h-screen bg-[#FBF9F5] pb-48"
      aria-label="Loading fresh fruits"
      aria-busy="true"
    >
      {/* Top Header Skeleton */}
      <div className="border-b border-[#E6E0D4] bg-[#FBF9F5]">
        <div className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between px-5 sm:px-8 lg:px-10">
          <div className="flex items-center gap-3">
            <div className="skeleton-shimmer h-9 w-9 rounded-full" />
            <div className="skeleton-shimmer h-5 w-32 rounded-full" />
          </div>
          <div className="hidden md:block skeleton-shimmer h-3 w-36 rounded-full" />
          <div className="flex items-center gap-2.5">
            <div className="skeleton-shimmer h-9 w-20 rounded-full" />
            <div className="skeleton-shimmer h-9 w-24 rounded-full" />
            <div className="skeleton-shimmer h-9 w-20 rounded-full" />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1280px] px-5 pt-8 sm:px-8 lg:px-10">
        {/* Hero Carousel Skeleton */}
        <div className="grid grid-cols-1 items-center gap-8 rounded-[28px] border border-[#E6E0D4] bg-white p-6 sm:p-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <div className="skeleton-shimmer h-3 w-36 rounded-full" />
            <div className="skeleton-shimmer h-14 w-4/5 rounded-2xl" />
            <div className="skeleton-shimmer h-14 w-3/5 rounded-2xl" />
            <div className="space-y-2 pt-2">
              <div className="skeleton-shimmer h-4 w-full max-w-[420px] rounded-full" />
              <div className="skeleton-shimmer h-4 w-3/4 max-w-[340px] rounded-full" />
            </div>
            <div className="flex gap-3 pt-4">
              <div className="skeleton-shimmer h-13 w-44 rounded-[14px]" />
              <div className="skeleton-shimmer h-13 w-36 rounded-[14px]" />
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="skeleton-shimmer aspect-[16/10] w-full rounded-[24px] lg:aspect-[1/0.78]" />
          </div>
        </div>

        {/* Today's Deals Strip Skeleton */}
        <div className="mt-10">
          <div className="flex items-center justify-between">
            <div className="skeleton-shimmer h-8 w-52 rounded-xl" />
            <div className="skeleton-shimmer h-4 w-24 rounded-full" />
          </div>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="overflow-hidden rounded-[22px] border border-[#E6E0D4] bg-white p-3"
              >
                <div className="skeleton-shimmer aspect-[1/0.82] w-full rounded-[16px]" />
                <div className="mt-3.5 space-y-2 px-1">
                  <div className="skeleton-shimmer h-3 w-20 rounded-full" />
                  <div className="skeleton-shimmer h-6 w-32 rounded-lg" />
                  <div className="skeleton-shimmer h-3.5 w-24 rounded-full" />
                  <div className="flex items-center justify-between pt-2">
                    <div className="skeleton-shimmer h-6 w-16 rounded-lg" />
                    <div className="skeleton-shimmer h-9 w-20 rounded-[10px]" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Filter Pills Skeleton */}
        <div className="mt-10 flex flex-wrap gap-2">
          {[72, 86, 80, 96, 78, 84, 90].map((w, i) => (
            <div
              key={i}
              className="skeleton-shimmer h-8 rounded-full"
              style={{ width: w }}
            />
          ))}
        </div>

        {/* All Fruits Cards Skeleton */}
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => (
            <div
              key={idx}
              className="overflow-hidden rounded-[22px] border border-[#E6E0D4] bg-white p-3"
            >
              <div className="skeleton-shimmer aspect-[1/0.84] w-full rounded-[16px]" />
              <div className="mt-3.5 space-y-2 px-1">
                <div className="flex justify-between">
                  <div className="skeleton-shimmer h-3 w-16 rounded-full" />
                  <div className="skeleton-shimmer h-3 w-10 rounded-full" />
                </div>
                <div className="skeleton-shimmer h-6 w-3/4 rounded-lg" />
                <div className="skeleton-shimmer h-3 w-1/2 rounded-full" />
                <div className="skeleton-shimmer mt-2 h-8 w-full rounded-[10px]" />
                <div className="flex items-center justify-between pt-2">
                  <div className="skeleton-shimmer h-6 w-16 rounded-lg" />
                  <div className="skeleton-shimmer h-9 w-16 rounded-[10px]" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Half-Circle Dialer Placeholder */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 flex justify-center">
        <div className="relative h-[110px] w-[400px] max-w-[92vw] overflow-hidden">
          <div className="skeleton-shimmer absolute left-1/2 top-4 h-[340px] w-[340px] -translate-x-1/2 rounded-full border border-[#E6E0D4]" />
        </div>
      </div>

      {/* Loading status pill */}
      <div className="fixed left-1/2 top-24 z-40 -translate-x-1/2 rounded-full border border-[#E6E0D4] bg-white/95 px-4 py-1.5 font-label text-[10px] font-medium text-[#0D3829] shadow-sm backdrop-blur-md">
        PREPARING FRESH INDIAN FRUITS...
      </div>
    </div>
  );
}
