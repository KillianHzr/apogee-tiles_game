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
    <div className="imperial-backdrop" style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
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
      <div className="imperial-panel imperial-corners" style={{
        position: 'relative',
        color: 'white',
        padding: 'clamp(30px, 8vw, 50px) clamp(20px, 6vw, 40px)',
        maxWidth: '500px',
        width: 'calc(100% - 32px)',
        margin: '16px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '40px',
        overflow: 'hidden',
        boxSizing: 'border-box'
      }}>
        {/* Cheat Mode Banner */}
        {cheatMode && (
          <div style={{
            position: 'absolute',
            top: '30px',
            right: '-100px',
            background: 'linear-gradient(135deg, #ff4444 0%, #cc0000 100%)',
            color: 'white',
            padding: '8px 100px',
            fontWeight: 'bold',
            fontSize: '12px',
            letterSpacing: '2px',
            transform: 'rotate(45deg)',
            boxShadow: 'var(--imperial-shadow-medium)',
            border: '2px solid var(--imperial-white)',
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
          background: 'rgba(55, 52, 65, 1)',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
          border: '3px solid var(--imperial-purple-medium)',
          boxShadow: 'var(--imperial-shadow-large), var(--imperial-glow)'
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
          <h1 className="imperial-title" style={{
            fontSize: 'clamp(2rem, 6vw, 3rem)',
            fontWeight: 'bold',
            margin: '0 0 10px 0',
            letterSpacing: '4px',
            textTransform: 'uppercase',
            fontFamily: 'Alpino Black, Calder LC, sans-serif'
          }}>
            Apogée
          </h1>
          <p className="imperial-subtitle" style={{
            fontSize: 'clamp(0.9rem, 2.5vw, 1.1rem)',
            margin: '0',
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
            className="imperial-button"
            style={{
              width: '100%',
              padding: '14px 24px',
              fontSize: 'clamp(0.9rem, 2.5vw, 1rem)',
              letterSpacing: '2px'
            }}
          >
            New Empire
          </button>

          {/* Footer text - above Load button */}
          {hasSavedGame && (
            <p className="imperial-text-white" style={{
              fontSize: 'clamp(0.75rem, 2vw, 0.9rem)',
              margin: '0',
              textAlign: 'center',
              fontStyle: 'italic',
              textShadow: '0 0 10px rgba(255, 255, 255, 0.5)'
            }}>
              A saved empire was found
            </p>
          )}

          {/* Load Empire Button */}
          <button
            onClick={hasSavedGame ? onLoadGame : undefined}
            disabled={!hasSavedGame}
            className="imperial-button"
            style={{
              width: '100%',
              padding: '14px 24px',
              fontSize: 'clamp(0.9rem, 2.5vw, 1rem)',
              letterSpacing: '2px',
              opacity: hasSavedGame ? 1 : 0.5
            }}
          >
            Load Empire {hasSavedGame && ''}
          </button>
        </div>
      </div>
    </div>
  );
};

export default StartScreen;
