import React, { useState, useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { useGLTF, useAnimations } from '@react-three/drei';

// Preload character model
useGLTF.preload('/assets/models/characters/bananacat.glb');

// Character component
const BananaCat = ({ playAnimation, mouseX, currentDialogIndex }) => {
  const group = useRef();
  const { scene, animations } = useGLTF('/assets/models/characters/bananacat.glb');
  const { actions } = useAnimations(animations, group);
  const [helloPlayCount, setHelloPlayCount] = useState(0);

  // Play idle by default
  useEffect(() => {
    if (actions && actions['bananaBones|idle']) {
      actions['bananaBones|idle'].reset().setLoop(2).play();
    }
  }, [actions]);

  // Handle animations based on dialog index
  useEffect(() => {
    if (!actions) return;

    // Stop all animations first
    Object.values(actions).forEach(action => action.stop());

    switch(currentDialogIndex) {
      case 0:
        // Play hiiiii 2 times then idle
        if (actions['bananaBones|hiiiiiiiii'] && actions['bananaBones|idle']) {
          const helloAction = actions['bananaBones|hiiiiiiiii'];
          const idleAction = actions['bananaBones|idle'];

          helloAction.reset().setLoop(2, 2); // Loop 2 times
          helloAction.clampWhenFinished = true;
          helloAction.play();

          // After hello finishes, play idle
          const mixer = helloAction.getMixer();
          const onFinished = () => {
            idleAction.reset().setLoop(2).play();
            mixer.removeEventListener('finished', onFinished);
          };
          mixer.addEventListener('finished', onFinished);
        }
        break;

      case 1:
        // Play lookAround once then idle
        if (actions['bananaBones|lookAround'] && actions['bananaBones|idle']) {
          const lookAction = actions['bananaBones|lookAround'];
          const idleAction = actions['bananaBones|idle'];

          lookAction.reset().setLoop(2, 1);
          lookAction.clampWhenFinished = true;
          lookAction.play();

          const mixer = lookAction.getMixer();
          const onFinished = () => {
            idleAction.reset().setLoop(2).play();
            mixer.removeEventListener('finished', onFinished);
          };
          mixer.addEventListener('finished', onFinished);
        }
        break;

      case 2:
        // Play walk in loop
        if (actions['bananaBones|walk']) {
          actions['bananaBones|walk'].reset().setLoop(2).play();
        }
        break;

      case 3:
        // Play lookAround once then idle
        if (actions['bananaBones|lookAround'] && actions['bananaBones|idle']) {
          const lookAction = actions['bananaBones|lookAround'];
          const idleAction = actions['bananaBones|idle'];

          lookAction.reset().setLoop(2, 1);
          lookAction.clampWhenFinished = true;
          lookAction.play();

          const mixer = lookAction.getMixer();
          const onFinished = () => {
            idleAction.reset().setLoop(2).play();
            mixer.removeEventListener('finished', onFinished);
          };
          mixer.addEventListener('finished', onFinished);
        }
        break;

      case 4:
        // Play hiiiii once then idle
        if (actions['bananaBones|hiiiiiiiii'] && actions['bananaBones|idle']) {
          const helloAction = actions['bananaBones|hiiiiiiiii'];
          const idleAction = actions['bananaBones|idle'];

          helloAction.reset().setLoop(2, 1);
          helloAction.clampWhenFinished = true;
          helloAction.play();

          const mixer = helloAction.getMixer();
          const onFinished = () => {
            idleAction.reset().setLoop(2).play();
            mixer.removeEventListener('finished', onFinished);
          };
          mixer.addEventListener('finished', onFinished);
        }
        break;

      case 5:
        // Play jump in loop
        if (actions['bananaBones|jump']) {
          actions['bananaBones|jump'].reset().setLoop(2).play();
        }
        break;

      default:
        // Idle by default
        if (actions['bananaBones|idle']) {
          actions['bananaBones|idle'].reset().setLoop(2).play();
        }
        break;
    }
  }, [currentDialogIndex, actions]);

  // Update rotation based on mouse position
  React.useEffect(() => {
    if (group.current) {
      group.current.rotation.y = mouseX * 0.5;
    }
  }, [mouseX]);

  return (
    <group ref={group} scale={0.6} position={[0, -0.5, 0]}>
      <primitive object={scene} />
    </group>
  );
};

const TutorialDialog = ({ onComplete, isWelcomeBack = false }) => {
  const [currentDialogIndex, setCurrentDialogIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [canAdvance, setCanAdvance] = useState(false);
  const [playAnimation, setPlayAnimation] = useState(false);
  const [mouseX, setMouseX] = useState(0);
  const typingIntervalRef = useRef(null);

  // Track mouse position
  useEffect(() => {
    const handleMouseMove = (e) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      setMouseX(x);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const newGameDialogs = [
    "Welcome to Apogée! I'm here to guide you.",
    "Your goal is to build and expand your empire across the hexagonal grid.",
    "Start by placing tiles adjacent to existing ones. Each tile costs resources.",
    "Producers generate resources over time. Use them wisely!",
    "Unlock special buildings by placing enough tiles. Aim for the Empire tile to win!",
    "Good luck, ruler! Click to begin your journey."
  ];

  const welcomeBackDialogs = [
    "Welcome back, ruler! Your empire awaits. Click to continue your journey."
  ];

  const dialogs = isWelcomeBack ? welcomeBackDialogs : newGameDialogs;

  const currentDialog = dialogs[currentDialogIndex];

  // Typewriter effect
  useEffect(() => {
    if (currentDialog) {
      setDisplayedText('');
      setIsTyping(true);
      setCanAdvance(false);
      setPlayAnimation(true); // Trigger animation at start of new dialog

      let charIndex = 0;
      typingIntervalRef.current = setInterval(() => {
        if (charIndex < currentDialog.length) {
          setDisplayedText(currentDialog.substring(0, charIndex + 1));
          charIndex++;
        } else {
          clearInterval(typingIntervalRef.current);
          setIsTyping(false);
          setCanAdvance(true);
          setPlayAnimation(false);
        }
      }, 30); // Speed of typing (30ms per character)

      return () => {
        if (typingIntervalRef.current) {
          clearInterval(typingIntervalRef.current);
        }
      };
    }
  }, [currentDialogIndex, currentDialog]);

  const handleClick = () => {
    if (!canAdvance) return;

    if (currentDialogIndex < dialogs.length - 1) {
      setCurrentDialogIndex(currentDialogIndex + 1);
    } else {
      // Tutorial complete
      onComplete();
    }
  };

  return (
    <div
      onClick={handleClick}
      style={{
        position: 'fixed',
        bottom: '10px',
        left: '50%',
        transform: 'translateX(-50%)',
        width: 'calc(100% - 20px)',
        maxWidth: '700px',
        zIndex: 9999999,
        cursor: canAdvance ? 'pointer' : 'default'
      }}
    >
      <div className="imperial-dialog" style={{
        position: 'relative',
        padding: window.innerWidth <= 600 ? '60px 20px 20px 20px' : '25px 30px'
      }}>
        {/* Character 3D Model - Container with circle background */}
        <div style={{
          position: 'absolute',
          top: window.innerWidth <= 600 ? '-60px' : '-80px',
          left: window.innerWidth <= 600 ? '50%' : '20px',
          transform: window.innerWidth <= 600 ? 'translateX(-50%)' : 'none',
          width: window.innerWidth <= 600 ? '100px' : '120px',
          height: window.innerWidth <= 600 ? '100px' : '120px',
          pointerEvents: 'none',
          overflow: 'visible'
        }}>
          {/* Circle background */}
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: 'rgba(42, 40, 50, 1)',
            border: '3px solid var(--imperial-purple-medium)',
            borderRadius: '50%',
            boxShadow: 'var(--imperial-shadow-large), var(--imperial-glow)',
            zIndex: 0
          }} />

          {/* 3D Model container */}
          <Canvas
            camera={{ position: [0, 0, 1.2], fov: 50 }}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              zIndex: 1
            }}
          >
            <ambientLight intensity={0.8} />
            <directionalLight position={[5, 5, 5]} intensity={1} />
            <BananaCat playAnimation={playAnimation} mouseX={mouseX} currentDialogIndex={currentDialogIndex} />
          </Canvas>

          {/* Name label */}
          <div className="imperial-text-white" style={{
            position: 'absolute',
            bottom: window.innerWidth <= 600 ? '-25px' : '-35px',
            left: '0',
            width: '100%',
            textAlign: 'center',
            fontSize: window.innerWidth <= 600 ? '12px' : '14px',
            fontWeight: 'bold',
            textShadow: '0 0 10px rgba(255, 255, 255, 0.5), 0 2px 4px rgba(0, 0, 0, 0.8)',
            letterSpacing: '1px'
          }}>
            Killian
          </div>
        </div>

        {/* Dialog Text */}
        <div style={{
          color: 'var(--imperial-text-light)',
          fontSize: 'clamp(0.9rem, 3.5vw, 1.1rem)',
          lineHeight: '1.4',
          minHeight: window.innerWidth <= 600 ? 'auto' : '80px',
          paddingLeft: window.innerWidth <= 600 ? '0' : '140px',
          marginTop: window.innerWidth <= 600 ? '10px' : '0',
          position: 'relative',
          textShadow: '0 2px 4px rgba(0, 0, 0, 0.6)',
          textAlign: window.innerWidth <= 600 ? 'center' : 'left'
        }}>
          <span>{displayedText}</span>
          {isTyping && (
            <span style={{
              marginLeft: '2px',
              animation: 'blink 1s infinite',
              display: 'inline-block',
              verticalAlign: 'baseline'
            }}>▋</span>
          )}
        </div>

        {/* Progress indicator */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '6px',
          marginTop: '15px',
          paddingLeft: window.innerWidth <= 600 ? '0' : '140px'
        }}>
          {dialogs.map((_, index) => (
            <div
              key={index}
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: index === currentDialogIndex
                  ? 'var(--imperial-white)'
                  : 'rgba(255, 255, 255, 0.3)',
                boxShadow: index === currentDialogIndex
                  ? '0 0 8px rgba(255, 255, 255, 0.6)'
                  : 'none',
                transition: 'all 0.3s ease'
              }}
            />
          ))}
        </div>

        {/* Click hint */}
        {canAdvance && (
          <div className="imperial-text-white" style={{
            position: 'absolute',
            bottom: '10px',
            right: '20px',
            fontSize: '0.85rem',
            fontStyle: 'italic',
            opacity: 0.8,
            animation: 'pulse 2s ease-in-out infinite'
          }}>
            Click to continue...
          </div>
        )}
      </div>

      {/* CSS for blinking cursor */}
      <style>{`
        @keyframes blink {
          0%, 50% { opacity: 1; }
          51%, 100% { opacity: 0; }
        }
      `}</style>
    </div>
  );
};

export default TutorialDialog;
