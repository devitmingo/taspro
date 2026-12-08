"use client";

import LayoutContainer from "./LayoutContainer";

const AMCServices = () => {
  return (
    <section className="bg-background">
      <div className="max-w-[1240px] mx-auto px-5">
        <div 
          className="w-full"
          style={{
            height: '608px',
            backgroundColor: '#F3F4F6',
            padding: '30px 20px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '30px'
          }}
        >
          {/* Main Heading */}
          <h2 className="text-base sm:text-2xl font-bold text-gray-900 mb-6 text-left w-full">
            AMC Services we offer in Raipur Chhattisgarhguyjjg
          </h2>

          {/* Block 1: Annual Maintenance Contract */}
          <div style={{ width: '100%', textAlign: 'left', paddingLeft: '0', paddingRight: '0' }}>
            <h3 className="text-sm sm:text-base font-semibold text-gray-700 mb-3">
              Annual Maintenance Contract (AMC)
            </h3>
            <div className="text-sm sm:text-base text-gray-500 leading-relaxed">
              Air Conditioner (AC) AMC | Water Purifier (RO) AMC | Kitchen Chimney AMC | Refrigerator AMC | Washing Machine AMC | Geyser AMC
            </div>
          </div>

          {/* Block 2: Cleaning Packages */}
          <div style={{ width: '100%', textAlign: 'left', paddingLeft: '0', paddingRight: '0' }}>
            <h3 className="text-sm sm:text-base font-semibold text-gray-700 mt-6 mb-3">
              Cleaning Packages
            </h3>
            <div className="text-sm sm:text-base text-gray-500 leading-relaxed">
              Bathroom Cleaning Package | Water Tank Cleaning Package | Sofa Cleaning Package | Home Deep Cleaning Package | Kitchen Deep Cleaning | Office Cleaning
            </div>
          </div>

          {/* Divider Line */}
          <div 
            style={{
              width: '100%',
              height: '1px',
              backgroundColor: '#E5E7EB',
              marginTop: '24px',
              marginBottom: '24px'
            }}
          ></div>

          {/* Block 3: Serving Cities */}
          <div style={{ width: '100%', textAlign: 'left', paddingLeft: '0', paddingRight: '0' }}>
            <div className="text-sm sm:text-base font-semibold text-gray-700 mb-2">
              Serving Cities:
            </div>
            <div className="text-sm sm:text-base text-gray-500 leading-relaxed">
              Raipur | New Raipur | Durg | Bhilai | Korba | Raigarh | Kanker
            </div>
          </div>

          {/* Additional Services to Fill Height */}
          <div style={{ width: '100%', textAlign: 'left', paddingLeft: '0', paddingRight: '0' }}>
            <h3 className="text-sm sm:text-base font-semibold text-gray-700 mt-6 mb-3">
              Additional AMC Services
            </h3>
            <div className="text-sm sm:text-base text-gray-500 leading-relaxed">
              Microwave Oven AMC | Television AMC | Computer/Laptop AMC | Fan AMC | Light Fixture AMC | CCTV Camera AMC | Water Motor AMC
            </div>
          </div>

          <div style={{ width: '100%', textAlign: 'left' }}>
            <h3 className="text-sm sm:text-base font-semibold text-gray-700 mt-6 mb-3">
              Specialized Cleaning Services
            </h3>
            <div className="text-sm sm:text-base text-gray-500 leading-relaxed">
              Carpet Cleaning | Mattress Cleaning | Car Interior Cleaning | Window Cleaning | Terrace Cleaning | Garden Cleaning | Post-Construction Cleaning
            </div>
          </div>

          <div style={{ width: '100%', textAlign: 'left' }}>
            <h3 className="text-sm sm:text-base font-semibold text-gray-700 mt-6 mb-3">
              Pest Control Services
            </h3>
            <div className="text-sm sm:text-base text-gray-500 leading-relaxed">
              Termite Control | Cockroach Control | Mosquito Control | Rodent Control | Bed Bug Treatment | Ant Control | General Pest Control
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AMCServices;
