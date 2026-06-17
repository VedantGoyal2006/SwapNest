import React, { useState, useEffect, useRef } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { Camera, HelpCircle, XCircle } from 'lucide-react';

const QRScanner = ({ onScanSuccess, label }) => {
  const [manualCode, setManualCode] = useState('');
  const [cameraActive, setCameraActive] = useState(false);
  const scannerRef = useRef(null);

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (manualCode.trim()) {
      onScanSuccess(manualCode.trim().toUpperCase());
      setManualCode('');
    }
  };

  useEffect(() => {
    if (cameraActive) {
      // Initialize html5-qrcode scanner
      const scanner = new Html5QrcodeScanner(
        'qr-reader-container',
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0,
        },
        /* verbose= */ false
      );

      scanner.render(
        (decodedText) => {
          onScanSuccess(decodedText.trim().toUpperCase());
          scanner.clear();
          setCameraActive(false);
        },
        (error) => {
          // Silent scan errors since html5-qrcode logs continually when searching
        }
      );

      scannerRef.current = scanner;
    }

    return () => {
      if (scannerRef.current) {
        try {
          scannerRef.current.clear();
        } catch (e) {
          // Quiet catch if scanner was already destroyed
        }
      }
    };
  }, [cameraActive]);

  return (
    <div className="bg-darkCard border border-darkBorder rounded-2xl p-6 max-w-sm mx-auto animate-fade-in">
      <h3 className="font-outfit font-bold text-white text-center text-lg mb-4">
        {label || 'Verify Handover / Return'}
      </h3>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setCameraActive(true)}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold border transition-all ${
            cameraActive
              ? 'bg-indigo-600 border-indigo-500 text-white'
              : 'bg-darkBg border-darkBorder text-gray-400 hover:text-white'
          }`}
        >
          <Camera className="w-4 h-4" />
          Scan QR Code
        </button>
        <button
          onClick={() => {
            if (scannerRef.current) {
              scannerRef.current.clear();
              scannerRef.current = null;
            }
            setCameraActive(false);
          }}
          className={`flex-1 py-2.5 rounded-xl text-xs font-semibold border transition-all ${
            !cameraActive
              ? 'bg-indigo-600 border-indigo-500 text-white'
              : 'bg-darkBg border-darkBorder text-gray-400 hover:text-white'
          }`}
        >
          Enter PIN
        </button>
      </div>

      {/* Camera Panel */}
      {cameraActive ? (
        <div className="relative">
          <div id="qr-reader-container" className="overflow-hidden rounded-xl border-2 border-indigo-500 bg-black" />
          <button
            onClick={() => setCameraActive(false)}
            className="absolute -top-3 -right-3 bg-red-500 text-white p-1 rounded-full hover:bg-red-600 transition-colors"
          >
            <XCircle className="w-5 h-5" />
          </button>
        </div>
      ) : (
        /* Manual PIN Input Form */
        <form onSubmit={handleManualSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5">
              Enter 6-Character Security PIN Code
            </label>
            <input
              type="text"
              maxLength={12}
              placeholder="e.g. A9BD8E"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              className="w-full bg-[#12131A] text-center text-white tracking-widest uppercase font-mono py-3 rounded-xl border border-darkBorder focus:border-indigo-500 focus:outline-none transition-all"
            />
          </div>
          <button
            type="submit"
            disabled={!manualCode.trim()}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold py-3 rounded-xl text-sm transition-colors shadow-purple-glow"
          >
            Verify Security Code
          </button>
          
          <div className="flex items-center gap-2 bg-indigo-950/40 border border-indigo-500/20 rounded-xl p-3 text-xs text-indigo-300">
            <HelpCircle className="w-4 h-4 shrink-0" />
            <span>Scanning is simulated. You can paste the code here directly.</span>
          </div>
        </form>
      )}
    </div>
  );
};

export default QRScanner;
