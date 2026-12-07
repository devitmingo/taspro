export default function Loading() {
  return (
    <div className="min-h-screen bg-white">
      <div className="w-full 2xl:w-[85%] mx-auto px-4 sm:px-5 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 grid grid-cols-3 gap-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="h-24 rounded-2xl bg-gray-100 animate-pulse" />
            ))}
          </div>
          <div className="lg:col-span-7 h-[260px] lg:h-[450px] rounded-3xl bg-gray-100 animate-pulse" />
        </div>
      </div>
    </div>
  );
}
