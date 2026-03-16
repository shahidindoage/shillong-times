// components/PageLoader.js
'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';

const Lottie = dynamic(() => import('lottie-react'), { ssr: false });

export default function PageLoader() {
  const [animationData, setAnimationData] = useState(null);

  useEffect(() => {
    fetch('/animations/loading-2.json')
      .then(response => response.json())
      .then(data => setAnimationData(data))
      .catch(error => {
        console.error('Failed to load animation:', error);
        setAnimationData(null);
      });
  }, []);

  return (
    <div 
      className="fixed top-0 left-0 right-0 bottom-0 z-50 flex items-center justify-center bg-white"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'white',
        zIndex: 9999
      }}
    >
      <div style={{ width: '256px', height: '256px' }}>
        {animationData ? (
          <Lottie
            animationData={animationData}
            loop={true}
            autoplay={true}
            style={{ width: '100%', height: '100%' }}
          />
        ) : (
          // Fallback spinner - centered
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            width: '100%',
            height: '100%'
          }}>
            <div style={{ position: 'relative', width: '80px', height: '80px' }}>
              <div style={{
                width: '80px',
                height: '80px',
                border: '4px solid #DBEAFE',
                borderRadius: '50%',
                position: 'absolute'
              }}></div>
              <div style={{
                width: '80px',
                height: '80px',
                border: '4px solid #2563EB',
                borderTop: '4px solid transparent',
                borderRadius: '50%',
                position: 'absolute',
                animation: 'spin 1s linear infinite'
              }}></div>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}