// src/components/Footer.jsx
import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-gray-800 text-white p-6 mt-8">
      <div className="container mx-auto text-center text-sm">
        <p>&copy; {new Date().getFullYear()} Agent Pixel E-Shop. All rights reserved.</p>
        <p className="mt-2">Built with React, Tailwind CSS, and Zustand.</p>
      </div>
    </footer>
  );
};

export default Footer;
