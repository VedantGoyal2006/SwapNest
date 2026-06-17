import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';

const QRGenerator = ({ value, label }) => {
  const [qrSrc, setQrSrc] = useState('');

  useEffect(() => {
    if (value) {
      QRCode.toDataURL(
        value,
        {
          width: 200,
          margin: 2,
          color: {
            dark: '#000000',
            light: '#FFFFFF',
          },
        },
        (err, url) => {
          if (err) {
            console.error('QR code generation error:', err);
            return;
          }
          setQrSrc(url);
        }
      );
    }
  }, [value]);

  return (
    <div className="flex flex-col items-center p-6 bg-white rounded-2xl shadow-xl max-w-xs mx-auto text-black border-4 border-indigo-500">
      {label && <h4 className="font-outfit font-semibold text-center text-sm text-gray-800 mb-2 uppercase tracking-wider">{label}</h4>}
      {qrSrc ? (
        <img src={qrSrc} alt="QR Code" className="w-44 h-44 object-contain rounded-lg" />
      ) : (
        <div className="w-44 h-44 bg-gray-200 animate-pulse rounded-lg flex items-center justify-center text-xs text-gray-500">
          Generating QR...
        </div>
      )}
      <div className="mt-4 bg-indigo-50 px-4 py-2 rounded-xl text-center border border-indigo-100">
        <span className="text-xs text-gray-500 block">Security PIN Code:</span>
        <span className="font-outfit font-bold text-lg text-indigo-700 tracking-widest">{value}</span>
      </div>
    </div>
  );
};

export default QRGenerator;
