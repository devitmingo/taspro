import LayoutContainer from "./LayoutContainer";

const STEPS = [
  {
    title: "BOOK A SERVICE",
    description: "Choose your required service and book it online.",
    featured: false,
    icon: (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-11 h-11 sm:w-12 sm:h-12"
        aria-hidden="true"
      >
        <rect
          x="10"
          y="14"
          width="36"
          height="34"
          rx="5"
          stroke="#0F172A"
          strokeWidth="2.8"
          fill="#FFFFFF"
        />
        <path d="M10 24H46" stroke="#0F172A" strokeWidth="2.8" />
        <path
          d="M19 10V17M37 10V17"
          stroke="#FF6A00"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <rect x="16" y="29" width="4.5" height="4.5" rx="1" fill="#0F172A" />
        <rect x="24" y="29" width="4.5" height="4.5" rx="1" fill="#0F172A" />
        <rect x="32" y="29" width="4.5" height="4.5" rx="1" fill="#0F172A" />
        <rect x="16" y="37" width="4.5" height="4.5" rx="1" fill="#0F172A" />
        <rect x="24" y="37" width="4.5" height="4.5" rx="1" fill="#0F172A" />
        <circle cx="46" cy="46" r="10" fill="#FF6A00" stroke="#FFFFFF" strokeWidth="2.2" />
        <path
          d="M41.5 46.2L44.5 49.2L50.8 42.8"
          stroke="#FFFFFF"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    title: "WE ASSIGN A PROFESSIONAL",
    description: "Our team assigns a skilled service provider for you.",
    featured: true,
    icon: (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-12 h-12 sm:w-14 sm:h-14"
        aria-hidden="true"
      >
        <path
          d="M21 23C21 16.5 25.8 12 32 12C38.2 12 43 16.5 43 23"
          stroke="#0F172A"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M23 18.5C26 14.5 38 14.5 41 18.5H23Z"
          fill="#FF6A00"
        />
        <path
          d="M20 20.5H45.5"
          stroke="#0F172A"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M23 23V27C23 32 27 36 32 36C37 36 41 32 41 27V23"
          stroke="#0F172A"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M15 50C15 42.5 22 38.5 32 38.5C36 38.5 39.5 39.2 42.4 40.6"
          stroke="#0F172A"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M50.5 33.5C47.5 32.2 44.2 34.4 44.5 37.8L38.2 45.2C36.8 46.8 37.1 49.3 38.8 50.6C40.5 51.9 42.9 51.5 44.2 49.8L50.4 42.4C53.6 42 55.6 38.4 53.8 35.4L50.6 38.7L48.1 36.6L50.5 33.5Z"
          fill="#FF6A00"
          stroke="#FF6A00"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    title: "RELAX & GET IT DONE",
    description: "Sit back and relax while our professional completes the work.",
    featured: false,
    icon: (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-11 h-11 sm:w-12 sm:h-12"
        aria-hidden="true"
      >
        <path
          d="M11 29L31 13L51 29"
          stroke="#0F172A"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M17 26V48H41"
          stroke="#0F172A"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M24 33L29.5 38.5L39.5 28"
          stroke="#FF6A00"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="47" cy="46" r="10" fill="#FF6A00" stroke="#FFFFFF" strokeWidth="2.2" />
        <path
          d="M42.5 46.2L45.5 49.2L51.8 42.8"
          stroke="#FFFFFF"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
];

export default function HowItWorks() {
  return (
    <section className="pt-4 sm:pt-8 pb-2">
      <LayoutContainer className="relative">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-[#FAF8F5] to-[#F6EFE9] border border-orange-100/80 px-5 py-8 sm:px-10 sm:py-12 shadow-xs">
          {/* Soft decorative background wave */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 left-0 right-0 h-32 bg-gradient-to-r from-orange-100/40 via-amber-50/20 to-orange-100/40 rounded-[100%] blur-xl"
          />

          {/* Header */}
          <div className="relative z-10 text-center mb-8 sm:mb-12">
            <div className="flex items-center justify-center gap-3 sm:gap-5 mb-2">
              <span className="h-[2px] w-8 sm:w-16 bg-gradient-to-r from-transparent to-[#FF6A00] rounded-full" />
              <h2 className="text-lg sm:text-3xl font-extrabold tracking-tight text-[#0F172A] uppercase">
                HOW{" "}
                <span className="text-[#FF6A00] italic normal-case font-black">
                  TASpro
                </span>{" "}
                WORKS
              </h2>
              <span className="h-[2px] w-8 sm:w-16 bg-gradient-to-l from-transparent to-[#FF6A00] rounded-full" />
            </div>
            <p className="text-xs sm:text-base font-medium text-gray-600">
              Book. Get Assigned. Relax.
            </p>
          </div>

          {/* Steps Timeline */}
          <div className="relative z-10 max-w-4xl mx-auto">
            {/* Connecting Orange Line (desktop) */}
            <div
              aria-hidden="true"
              className="hidden md:block absolute top-[54px] left-[16%] right-[16%] h-[2.5px] bg-gradient-to-r from-[#FF6A00]/60 via-[#FF6A00] to-[#FF6A00]/60"
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-7 sm:gap-8 items-start">
              {STEPS.map((step) => (
                <div
                  key={step.title}
                  className="flex flex-col items-center text-center relative"
                >
                  <div
                    className={`rounded-full bg-white flex items-center justify-center border-2 border-[#FF6A00]/80 transition-transform duration-300 hover:scale-105 mb-4 sm:mb-5 ${
                      step.featured
                        ? "w-24 h-24 sm:w-[112px] sm:h-[112px] shadow-[0_0_32px_rgba(255,106,0,0.28)]"
                        : "w-20 h-20 sm:w-[96px] sm:h-[96px] sm:mt-2 shadow-[0_8px_24px_rgba(255,106,0,0.16)]"
                    }`}
                  >
                    {step.icon}
                  </div>

                  <h3 className="text-sm sm:text-[15px] font-extrabold tracking-wide text-[#0F172A] uppercase">
                    {step.title}
                  </h3>
                  <span className="w-7 h-[2.5px] bg-[#FF6A00] rounded-full my-2" />
                  <p className="text-xs sm:text-sm text-gray-600 max-w-[240px] leading-relaxed">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </LayoutContainer>
    </section>
  );
}
