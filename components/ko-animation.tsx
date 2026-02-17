"use client";

export default function KOAnimation({ x, y }: { x: number; y: number }) {
  return (
    <div 
      className="ko-overlay pointer-events-none"
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: 'translate(-50%, -50%)'
      }}
    >
      <div className="ko-container">
        <div className="ko-text">K.O.!</div>
      </div>

      <style jsx>{`
        .ko-overlay {
          display: flex;
          align-items: center;
          justify-content: center;
          pointer-events: none;
          z-index: 70;
        }
        .ko-container {
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .ko-text {
          color: #ef4444; /* red-500 */
          font-weight: 800;
          font-size: 3rem;
          transform-origin: center;
          animation: ko-pop 0.9s cubic-bezier(0.2, 0.9, 0.2, 1) forwards;
          text-shadow: 0 6px 20px rgba(0, 0, 0, 0.4);
        }

        @keyframes ko-pop {
          0% {
            transform: scale(0) rotate(-20deg);
            opacity: 0;
          }
          50% {
            transform: scale(1.4) rotate(6deg);
            opacity: 1;
          }
          100% {
            transform: scale(1) rotate(0deg);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}
