import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="text-center p-4 md:p-6">
      <h1 className="text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-teal-300">
        AI Re-Vision for Forensic Imaging
      </h1>
      <p className="mt-2 text-md md:text-lg text-slate-400">
        Generate photorealistic facial reconstructions from sketches, blurred images, and text descriptions.
      </p>
    </header>
  );
};

export default Header;