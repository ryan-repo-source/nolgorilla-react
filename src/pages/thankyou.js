import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const ThankYou = () => {
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    // Trigger animations after mount
    setTimeout(() => setShowContent(true), 100);
  }, []);

  return (
    <>
      <section>
        <div className="inner-banner-sec">
          <div className="container">
            <div className="row">
              <div className="col-lg-12 col-md-12 col-12">
                <div className="inner-banner-heading wow fadeInLeft" data-wow-duration="2s">
                  <h2>Order Confirmed</h2>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="thank-you-section py-5">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-6 col-md-8">

              {/* Main Success Content */}
              <div className={`success-content text-center ${showContent ? 'show' : ''}`}>

                {/* Animated Success Icon */}
                <div className="success-icon-wrapper mb-4">
                  <div className="success-circle">
                    <div className="checkmark-container">
                      <svg className="checkmark" viewBox="0 0 52 52">
                        <circle className="checkmark-circle" cx="26" cy="26" r="25" fill="none"/>
                        <path className="checkmark-check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8"/>
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Success Message */}
                <h1 className="success-title mb-3">Payment Successful!</h1>
                <p className="success-description mb-4">
                  Thank you for your order. A confirmation email has been sent to your inbox.
                </p>

                {/* Action Buttons */}
                <div className="action-buttons">
                  <Link to="/" className="btn btn-primary btn-action">
                    <i className="fas fa-home me-2"></i>
                    Return Home
                  </Link>
                  <Link to="/products" className="btn btn-outline-secondary btn-action">
                    <i className="fas fa-shopping-bag me-2"></i>
                    Continue Shopping
                  </Link>
                </div>

                {/* Support Link */}
                <div className="support-link mt-4">
                  <Link to="/contact" className="text-muted">
                    Need help? <span className="text-primary">Contact Support</span>
                  </Link>
                </div>

              </div>

            </div>
          </div>
        </div>
      </section>

      <style jsx>{`
        /* Main Section */
        .thank-you-section {
          min-height: 70vh;
          display: flex;
          align-items: center;
          background: #ffffff;
        }

        /* Success Content Container */
        .success-content {
          opacity: 0;
          transform: translateY(30px);
          transition: all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .success-content.show {
          opacity: 1;
          transform: translateY(0);
        }

        /* Success Icon Animation */
        .success-icon-wrapper {
          animation: scaleIn 0.6s ease-out 0.2s backwards;
        }

        .success-circle {
          position: relative;
          width: 120px;
          height: 120px;
          margin: 0 auto;
        }

        .checkmark-container {
          width: 100%;
          height: 100%;
          animation: pulse 2s ease-in-out infinite;
        }

        .checkmark {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          display: block;
          stroke-width: 3;
          stroke: #22c55e;
          stroke-miterlimit: 10;
          box-shadow: inset 0 0 0 #22c55e;
        }

        .checkmark-circle {
          stroke-dasharray: 166;
          stroke-dashoffset: 166;
          stroke-width: 3;
          stroke: #22c55e;
          fill: #e8f5e9;
          animation: stroke 0.6s cubic-bezier(0.65, 0, 0.45, 1) 0.4s forwards;
        }

        .checkmark-check {
          transform-origin: 50% 50%;
          stroke-dasharray: 48;
          stroke-dashoffset: 48;
          stroke: #22c55e;
          stroke-width: 3;
          animation: stroke 0.3s cubic-bezier(0.65, 0, 0.45, 1) 0.8s forwards;
        }

        @keyframes stroke {
          100% {
            stroke-dashoffset: 0;
          }
        }

        @keyframes scaleIn {
          0% {
            transform: scale(0);
            opacity: 0;
          }
          50% {
            transform: scale(1.1);
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }

        @keyframes pulse {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.05);
          }
        }

        /* Success Title */
        .success-title {
          font-size: 2.5rem;
          font-weight: 700;
          color: #22c55e;
          animation: fadeInUp 0.6s ease-out 0.6s backwards;
        }

        /* Success Description */
        .success-description {
          font-size: 1.1rem;
          color: #666666;
          line-height: 1.6;
          animation: fadeInUp 0.6s ease-out 0.8s backwards;
        }

        /* Next Steps Box */
        .next-steps-box {
          background: #f8f9fa;
          border-radius: 16px;
          padding: 2rem 1.5rem;
          border: 2px solid #e5e5e5;
          animation: fadeInUp 0.6s ease-out 1s backwards;
        }

        .step-item {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1rem 0;
          position: relative;
          animation: slideInLeft 0.5s ease-out backwards;
        }

        .step-item:nth-child(1) {
          animation-delay: 1.1s;
        }

        .step-item:nth-child(2) {
          animation-delay: 1.2s;
        }

        .step-item:nth-child(3) {
          animation-delay: 1.3s;
        }

        .step-item:not(:last-child) {
          border-bottom: 1px solid #d1d5db;
        }

        .step-icon {
          width: 40px;
          height: 40px;
          background: #1a1a1a;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-right: 1rem;
          color: white;
          font-size: 1.2rem;
          transition: transform 0.3s ease;
        }

        .step-item:hover .step-icon {
          transform: rotate(360deg) scale(1.1);
          background: #333333;
        }

        .step-item span {
          font-size: 1rem;
          color: #1a1a1a;
          font-weight: 500;
        }

        /* Action Buttons */
        .action-buttons {
          display: flex;
          gap: 1rem;
          justify-content: center;
          flex-wrap: wrap;
          margin-top: 2rem;
          animation: fadeInUp 0.6s ease-out 1.4s backwards;
        }

        .btn-action {
          padding: 0.875rem 2rem;
          font-size: 1rem;
          font-weight: 600;
          border-radius: 12px;
          transition: all 0.3s ease;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        .btn-primary.btn-action {
          background: #1a1a1a;
          border: 2px solid #1a1a1a;
          color: white;
        }

        .btn-primary.btn-action:hover {
          transform: translateY(-3px);
          background: #333333;
          border-color: #333333;
          box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
        }

        .btn-outline-secondary.btn-action {
          background: white;
          border: 2px solid #1a1a1a;
          color: #1a1a1a;
        }

        .btn-outline-secondary.btn-action:hover {
          transform: translateY(-3px);
          background: #1a1a1a;
          border-color: #1a1a1a;
          color: white;
          box-shadow: 0 6px 20px rgba(0, 0, 0, 0.2);
        }

        /* Support Link */
        .support-link {
          animation: fadeIn 0.6s ease-out 1.6s backwards;
          font-size: 0.95rem;
        }

        .support-link a {
          text-decoration: none;
          transition: all 0.3s ease;
          color: #666666;
        }

        .support-link a:hover {
          color: #1a1a1a;
        }

        .support-link a .text-primary {
          color: #1a1a1a !important;
          font-weight: 600;
        }

        .support-link a:hover .text-primary {
          text-decoration: underline;
        }

        /* Keyframe Animations */
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes slideInLeft {
          from {
            opacity: 0;
            transform: translateX(-30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        /* Responsive Design */
        @media (max-width: 768px) {
          .success-title {
            font-size: 2rem;
          }

          .success-description {
            font-size: 1rem;
          }

          .action-buttons {
            flex-direction: column;
            width: 100%;
          }

          .btn-action {
            width: 100%;
            justify-content: center;
          }

          .next-steps-box {
            padding: 1.5rem 1rem;
          }

          .step-item span {
            font-size: 0.9rem;
          }
        }
      `}</style>
    </>
  );
};

export default ThankYou;
