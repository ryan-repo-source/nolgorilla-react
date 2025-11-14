import React, { useState, useEffect } from 'react';
import { X, Sparkles, Gift } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function SalePopup() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsOpen(true), 1000);
    return () => clearTimeout(timer);
  }, []);

  if (!isOpen) return null;

  return (
    <>
      <style>{`
        .popup-overlay {
          position: fixed;
          inset: 0;
          z-index: 50;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1rem;
          animation: fadeIn 0.3s ease-out;
        }

        .popup-backdrop {
          position: absolute;
          inset: 0;
          background: rgba(0, 0, 0, 0.75);
          backdrop-filter: blur(8px);
        }

        .popup-container {
          position: relative;
          background: linear-gradient(135deg, #1a1a1a 0%, #000000 50%, #1a1a1a 100%);
          border: 2px solid #c89d3d;
          border-radius: 24px;
          box-shadow: 0 25px 50px -12px rgba(200, 157, 61, 0.3), 0 0 80px rgba(200, 157, 61, 0.2);
          max-width: 28rem;
          width: 100%;
          overflow: hidden;
          animation: slideUp 0.4s ease-out;
        }

        .decoration-top {
          position: absolute;
          top: -50px;
          right: -50px;
          width: 10rem;
          height: 10rem;
          background: radial-gradient(circle, rgba(200, 157, 61, 0.3), transparent);
          border-radius: 50%;
          filter: blur(60px);
        }

        .decoration-bottom {
          position: absolute;
          bottom: -50px;
          left: -50px;
          width: 8rem;
          height: 8rem;
          background: radial-gradient(circle, rgba(200, 157, 61, 0.2), transparent);
          border-radius: 50%;
          filter: blur(60px);
        }

        .close-btn {
          position: absolute;
          top: 1rem;
          right: 1rem;
          z-index: 10;
          padding: 0.5rem;
          border-radius: 50%;
          background: rgba(200, 157, 61, 0.1);
          border: 1px solid #c89d3d;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.3);
          cursor: pointer;
          transition: all 0.2s;
          font-size: 0;
        }

        .close-btn:hover {
          background: rgba(200, 157, 61, 0.2);
          transform: scale(1.1);
        }

        .popup-content {
          position: relative;
          padding: 2rem;
          text-align: center;
        }

        .icon-wrapper {
          display: flex;
          justify-content: center;
          margin-bottom: 1.5rem;
          position: relative;
        }

        .icon-glow {
          position: absolute;
          inset: 0;
          background: #c89d3d;
          border-radius: 50%;
          filter: blur(25px);
          opacity: 0.6;
          animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }

        .icon-circle {
          position: relative;
          background: linear-gradient(135deg, #c89d3d, #d4ab4a);
          border-radius: 50%;
          padding: 1rem;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 0 30px rgba(200, 157, 61, 0.5);
        }

        .header-container {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          margin-bottom: 0.75rem;
        }

        .sparkle-icon {
          width: 1.25rem;
          height: 1.25rem;
          color: #c89d3d;
          animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }

        .sparkle-icon:last-child {
          animation-delay: 1s;
        }

        .popup-title {
          font-size: 1.875rem;
          font-weight: bold;
          background: linear-gradient(135deg, #c89d3d, #f4d88e, #c89d3d);
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          line-height: 1.2;
          text-shadow: 0 0 30px rgba(200, 157, 61, 0.3);
        }

        .popup-text {
          color: #e5e5e5;
          font-size: 1.125rem;
          line-height: 1.75;
          margin-bottom: 2rem;
          text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
        }

        .shop-btn {
          position: relative;
          width: 100%;
          background: linear-gradient(135deg, #c89d3d, #d4ab4a, #c89d3d);
          color: #000000;
          font-weight: 700;
          font-size: 1.125rem;
          padding: 1rem 2rem;
          border-radius: 9999px;
          border: none;
          box-shadow: 0 10px 30px rgba(200, 157, 61, 0.4), 0 0 20px rgba(200, 157, 61, 0.3);
          cursor: pointer;
          overflow: hidden;
          display: inline-block;
          transition: all 0.3s;
          letter-spacing: 0.5px;
        }

        .shop-btn:hover {
          transform: scale(1.05);
          box-shadow: 0 15px 40px rgba(200, 157, 61, 0.5), 0 0 40px rgba(200, 157, 61, 0.4);
        }

        .shop-btn::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, #d4ab4a, #f4d88e, #d4ab4a);
          opacity: 0;
          transition: opacity 0.3s;
        }

        .shop-btn:hover::before {
          opacity: 1;
        }

        .btn-content {
          position: relative;
          z-index: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
        }

        .arrow {
          transition: transform 0.3s;
          font-weight: bold;
        }

        .shop-btn:hover .arrow {
          transform: translateX(4px);
        }

        .limited-badge {
          margin-top: 1.5rem;
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          background: rgba(200, 157, 61, 0.1);
          border: 1px solid rgba(200, 157, 61, 0.3);
          border-radius: 9999px;
        }

        .pulse-dot {
          width: 0.5rem;
          height: 0.5rem;
          background: #c89d3d;
          border-radius: 50%;
          box-shadow: 0 0 10px #c89d3d;
          animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }

        .badge-text {
          font-size: 0.875rem;
          font-weight: 600;
          color: #c89d3d;
          letter-spacing: 0.5px;
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes pulse {
          0%, 100% {
            opacity: 1;
            transform: scale(1);
          }
          50% {
            opacity: 0.7;
            transform: scale(1.05);
          }
        }
      `}</style>

      <div className="popup-overlay">
        <div className="popup-backdrop" onClick={() => setIsOpen(false)} />
        
        <div className="popup-container">
          <div className="decoration-top" />
          <div className="decoration-bottom" />
          
          <button onClick={() => setIsOpen(false)} className="close-btn">
            <X style={{ width: '1.25rem', height: '1.25rem', color: '#c89d3d' }} />
          </button>

          <div className="popup-content">
            <div className="icon-wrapper">
              <div className="icon-glow" />
              <div className="icon-circle">
                <Gift style={{ width: '2rem', height: '2rem', color: '#000000' }} />
              </div>
            </div>

            <div className="header-container">
              <Sparkles className="sparkle-icon" />
              <h2 className="popup-title">
                The Perfect Gift, Now for Less
              </h2>
              <Sparkles className="sparkle-icon" />
            </div>

            <p className="popup-text">
              Surprise someone special with a custom perfume or personalized acrylic art piece — now on sale for a limited time.
            </p>

            <Link to="/products" className="shop-btn">
              <span className="btn-content">
                Shop Now
                <span className="arrow">→</span>
              </span>
            </Link>

            <div className="limited-badge">
              <div className="pulse-dot" />
              <span className="badge-text">Limited Time Offer</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}