import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useGLTF, useAnimations } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

// Preload character models
useGLTF.preload('/src/assets/models/characters/hero_m.glb');
useGLTF.preload('/src/assets/models/characters/hero_f.glb');

// Character model with animations
const CharacterModel = ({ modelPath, currentAnimation, onAnimationsLoaded }) => {
  const group = useRef();
  const { scene, animations } = useGLTF(modelPath);
  const { actions, names } = useAnimations(animations, group);

  useEffect(() => {
    // Log available animations
    console.log('Available animations:', names);
    console.log('All animations:', animations);
    console.log('Actions:', actions);
    if (onAnimationsLoaded) {
      onAnimationsLoaded(names);
    }
  }, [names, animations, onAnimationsLoaded]);

  useEffect(() => {
    console.log('Trying to play animation:', currentAnimation);
    console.log('Available actions:', Object.keys(actions));

    if (currentAnimation && actions[currentAnimation]) {
      console.log('Playing animation:', currentAnimation);
      // Stop all animations
      Object.values(actions).forEach(action => {
        if (action) {
          action.stop();
        }
      });
      // Play selected animation
      const action = actions[currentAnimation];
      action.reset();
      action.setLoop(THREE.LoopRepeat);
      action.play();
    }
  }, [currentAnimation, actions]);

  return (
    <group ref={group}>
      <primitive
        object={scene}
        scale={1}
        position={[0, 0, 0]}
      />
    </group>
  );
};

const AnimationDebugger = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedModel, setSelectedModel] = useState('hero_m');
  const [selectedAnimation, setSelectedAnimation] = useState(null);
  const [availableAnimations, setAvailableAnimations] = useState([]);

  const models = {
    hero_m: '/src/assets/models/characters/hero_m.glb',
    hero_f: '/src/assets/models/characters/hero_f.glb'
  };

  const handleAnimationsLoaded = useCallback((animationNames) => {
    setAvailableAnimations(animationNames);
    if (animationNames.length > 0) {
      setSelectedAnimation(animationNames[0]);
    }
  }, []);

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          padding: '10px 20px',
          backgroundColor: '#4CAF50',
          color: 'white',
          border: 'none',
          borderRadius: '5px',
          cursor: 'pointer',
          zIndex: 10000,
          fontSize: '14px',
          fontWeight: 'bold'
        }}
      >
        🎬 Animation Debug
      </button>
    );
  }

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.95)',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '20px',
          backgroundColor: '#222',
          color: 'white',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}
      >
        <h2 style={{ margin: 0 }}>Animation Debugger</h2>
        <button
          onClick={() => setIsOpen(false)}
          style={{
            padding: '8px 16px',
            backgroundColor: '#f44336',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer',
            fontSize: '14px'
          }}
        >
          ✕ Close
        </button>
      </div>

      {/* Controls */}
      <div
        style={{
          padding: '20px',
          backgroundColor: '#333',
          color: 'white',
          display: 'flex',
          gap: '20px',
          flexWrap: 'wrap'
        }}
      >
        <div>
          <label style={{ marginRight: '10px', fontWeight: 'bold' }}>Model:</label>
          {Object.keys(models).map(model => (
            <button
              key={model}
              onClick={() => setSelectedModel(model)}
              style={{
                padding: '8px 16px',
                marginRight: '10px',
                backgroundColor: selectedModel === model ? '#4CAF50' : '#555',
                color: 'white',
                border: 'none',
                borderRadius: '5px',
                cursor: 'pointer',
                fontSize: '14px'
              }}
            >
              {model}
            </button>
          ))}
        </div>

        <div>
          <label style={{ marginRight: '10px', fontWeight: 'bold' }}>Animation:</label>
          {availableAnimations.length > 0 ? (
            availableAnimations.map(anim => (
              <button
                key={anim}
                onClick={() => setSelectedAnimation(anim)}
                style={{
                  padding: '8px 16px',
                  marginRight: '10px',
                  backgroundColor: selectedAnimation === anim ? '#2196F3' : '#555',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                {anim}
              </button>
            ))
          ) : (
            <span style={{ color: '#aaa' }}>Loading animations...</span>
          )}
        </div>
      </div>

      {/* 3D Viewer */}
      <div style={{ flex: 1, position: 'relative' }}>
        <Canvas
          camera={{ position: [3, 2, 3], fov: 50 }}
          shadows
        >
          <ambientLight intensity={0.5} />
          <directionalLight position={[5, 5, 5]} intensity={1} castShadow />
          <pointLight position={[-5, 5, -5]} intensity={0.5} />

          {/* Ground plane */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
            <planeGeometry args={[10, 10]} />
            <meshStandardMaterial color="#444" />
          </mesh>

          {/* Grid helper */}
          <gridHelper args={[10, 10, '#666', '#444']} />

          {/* Character */}
          <CharacterModel
            key={selectedModel}
            modelPath={models[selectedModel]}
            currentAnimation={selectedAnimation}
            onAnimationsLoaded={handleAnimationsLoaded}
          />

          <OrbitControls
            target={[0, 1, 0]}
            minDistance={2}
            maxDistance={10}
          />
        </Canvas>

        {/* Info overlay */}
        <div
          style={{
            position: 'absolute',
            bottom: '20px',
            left: '20px',
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            color: 'white',
            padding: '15px',
            borderRadius: '5px',
            fontFamily: 'monospace'
          }}
        >
          <div><strong>Model:</strong> {selectedModel}</div>
          <div><strong>Animation:</strong> {selectedAnimation || 'None'}</div>
          <div><strong>Available:</strong> {availableAnimations.length} animations</div>
          <div style={{ marginTop: '10px', fontSize: '12px', color: '#aaa' }}>
            Use mouse to orbit camera
          </div>
          <div style={{ marginTop: '5px', fontSize: '11px', color: '#888' }}>
            Check console for animation names
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnimationDebugger;
