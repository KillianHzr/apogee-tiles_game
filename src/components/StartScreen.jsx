import React, { useEffect, useState } from 'react';
import { SvgIcon } from '../assets/icons/index.jsx';
import empireSvg from '../assets/icons/empire.svg?url';

const StartScreen = ({ onNewGame, onLoadGame, hasSavedGame }) => {
  const [cheatMode, setCheatMode] = useState(false);

  useEffect(() => {
    const hasCheatHash = window.location.hash === '#obemortel';
    setCheatMode(hasCheatHash);
  }, []);

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
      background: 'rgba(0, 0, 0, 1)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 10000,
      padding: '20px',
      boxSizing: 'border-box',
      overflow: 'hidden'
    }}>
      {/* Main Container */}
      <div style={{
        position: 'relative',
        background: 'rgba(40, 44, 52, 0.95)',
        color: 'white',
        borderRadius: '20px',
        border: '2px solid rgba(255, 255, 255, 0.3)',
        padding: '50px 40px',
        maxWidth: '500px',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '40px',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)',
        backdropFilter: 'blur(10px)',
        overflow: 'hidden'
      }}>
        {/* Cheat Mode Banner */}
        {cheatMode && (
          <div style={{
            position: 'absolute',
            top: '30px',
            right: '-100px',
            background: '#ff4444',
            color: 'white',
            padding: '8px 100px',
            fontWeight: 'bold',
            fontSize: '12px',
            letterSpacing: '2px',
            transform: 'rotate(45deg)',
            boxShadow: '0 4px 10px rgba(0, 0, 0, 0.3)',
            zIndex: 10,
            textAlign: 'center'
          }}>
            CHEAT MODE
          </div>
        )}
        {/* Empire Icon */}
        <div style={{
          width: '120px',
          height: '120px',
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
          border: '3px solid rgba(255, 255, 255, 0.2)'
        }}>
          <SvgIcon
            src={empireSvg}
            alt="Empire"
            size={80}
            isWhite={true}
          />
        </div>

        {/* Title */}
        <div style={{
          textAlign: 'center'
        }}>
          <h1 style={{
            fontSize: 'clamp(2rem, 6vw, 3rem)',
            fontWeight: 'bold',
            margin: '0 0 10px 0',
            letterSpacing: '2px',
            textTransform: 'uppercase',
            fontFamily: 'Alpino Black, Calder LC, sans-serif'
          }}>
            Hex Empire
          </h1>
          <p style={{
            fontSize: 'clamp(0.9rem, 2.5vw, 1.1rem)',
            margin: '0',
            color: '#aaaaaa',
            fontStyle: 'italic'
          }}>
            Build your empire, tile by tile
          </p>
        </div>

        {/* Buttons */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '15px',
          width: '100%'
        }}>
          {/* New Empire Button */}
          <button
            onClick={onNewGame}
            style={{
              background: 'rgba(40, 44, 52, 1)',
              color: 'white',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              padding: '12px 24px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: 'clamp(0.9rem, 2.5vw, 1rem)',
              fontWeight: 'bold',
              transition: 'all 0.3s ease',
              backdropFilter: 'blur(10px)'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = 'rgba(60, 64, 72, 1)';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'rgba(40, 44, 52, 1)';
            }}
          >
            New Empire
          </button>

          {/* Footer text - above Load button */}
          {hasSavedGame && (
            <p style={{
              fontSize: 'clamp(0.75rem, 2vw, 0.9rem)',
              color: '#888888',
              margin: '0',
              textAlign: 'center'
            }}>
              A saved empire was found
            </p>
          )}

          {/* Load Empire Button */}
          <button
            onClick={hasSavedGame ? onLoadGame : undefined}
            disabled={!hasSavedGame}
            style={{
              background: 'rgba(40, 44, 52, 1)',
              color: hasSavedGame ? 'white' : '#666666',
              border: `1px solid ${hasSavedGame ? 'rgba(255, 255, 255, 0.3)' : '#444444'}`,
              padding: '12px 24px',
              borderRadius: '8px',
              cursor: hasSavedGame ? 'pointer' : 'not-allowed',
              fontSize: 'clamp(0.9rem, 2.5vw, 1rem)',
              fontWeight: 'bold',
              transition: 'all 0.3s ease',
              backdropFilter: 'blur(10px)',
              opacity: hasSavedGame ? 1 : 0.5
            }}
            onMouseEnter={(e) => {
              if (hasSavedGame) {
                e.target.style.background = 'rgba(60, 64, 72, 1)';
              }
            }}
            onMouseLeave={(e) => {
              if (hasSavedGame) {
                e.target.style.background = 'rgba(40, 44, 52, 1)';
              }
            }}
          >
            Load Empire {hasSavedGame && '(Existing)'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default StartScreen;
