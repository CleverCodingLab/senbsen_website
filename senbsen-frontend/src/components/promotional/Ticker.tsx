import React from 'react';

const tickerItems = [
  'Expert Support',
  'Installation Guidance',
  'India-wide Service',
  'Expert Support',
  'Installation Guidance',
  'India-wide Service',
  'Expert Support',
  'Installation Guidance',
  'India-wide Service',
  'Expert Support',
  'Installation Guidance',
  'India-wide Service',
];

const Ticker: React.FC = () => {
  return (
    <div className="bg-ticker overflow-hidden py-4">
      <div className="animate-ticker flex whitespace-nowrap items-center">
        {tickerItems.map((item, idx) => (
          <React.Fragment key={idx}>
            <span className="text-white text-lg font-medium">
              {item}
            </span>
            <span
              className="w-2 h-2 rounded-full flex-shrink-0 mx-6"
              style={{ backgroundColor: '#ff5e1f' }}
            />
          </React.Fragment>
        ))}
        {/* Duplicate for seamless loop */}
        {tickerItems.map((item, idx) => (
          <React.Fragment key={`dup-${idx}`}>
            <span className="text-white text-lg font-medium">
              {item}
            </span>
            <span
              className="w-2 h-2 rounded-full flex-shrink-0 mx-6"
              style={{ backgroundColor: '#ff5e1f' }}
            />
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

export default Ticker;
