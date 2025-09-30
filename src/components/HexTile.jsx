import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { hexToWorldPosition } from '../utils/hexUtils';
import { TILE_COLORS, TILE_TYPES } from '../utils/gameConstants';

// Component for the 3D grass model
const HexGrassModel = ({ position, scale = 1, opacity = 1 }) => {
  const { scene } = useGLTF('/src/assets/models/tiles/base/hex_grass.gltf');
  const modelRef = useRef();

  return (
    <primitive
      ref={modelRef}
      object={scene.clone()}
      position={position}
      scale={[scale, scale, scale]}
      userData={{ opacity }}
    />
  );
};

const HexTile = ({ hex, tile, isHovered, onClick, onHover, selectedTileType, canPlace, isFalling, currentTheme }) => {
  const meshRef = useRef();
  const outlineRef = useRef();

  const position = hexToWorldPosition(hex, 1.0); // Adjusted for touching hexagons

  // Calculate Y position based on tile height
  const getYPosition = () => {
    if (!tile) return 0;

    let height = 0.6;
    switch (tile.type) {
      case TILE_TYPES.WOOD_PRODUCER:
      case TILE_TYPES.STONE_PRODUCER:
      case TILE_TYPES.METAL_PRODUCER:
      case TILE_TYPES.GOLD_PRODUCER:
        height = 0.9;
        break;
      case TILE_TYPES.PARK:
        height = 0.8;
        break;
      case TILE_TYPES.QUARRY:
        height = 0.8;
        break;
      case TILE_TYPES.FOUNDRY:
        height = 0.8;
        break;
      case TILE_TYPES.HOUSE:
        height = 1.17;
        break;
      case TILE_TYPES.VILLAGE:
        height = 1.5;
        break;
      case TILE_TYPES.CITY:
        height = 2.0;
        break;
      case TILE_TYPES.CASTLE:
        height = 2.5;
        break;
      case TILE_TYPES.EMPIRE:
        height = 3.17;
        break;
      default:
        height = 0.6;
    }
    return height / 2; // Position at half height so bottom sits at ground level
  };

  const worldPosition = [position.x, getYPosition(), position.z];

  // Create hexagon geometry
  const hexGeometry = useMemo(() => {
    const geometry = new THREE.CylinderGeometry(0.866, 0.866, 0.1, 6);
    return geometry;
  }, []);

  // Create larger detection zone for better interaction
  const detectionGeometry = useMemo(() => {
    const geometry = new THREE.CylinderGeometry(1.2, 1.2, 0.2, 6);
    return geometry;
  }, []);

  // Create extruded geometry for placed tiles
  const extrudedGeometry = useMemo(() => {
    if (!tile) return null;

    let height = 0.6;
    switch (tile.type) {
      case TILE_TYPES.WOOD_PRODUCER:
      case TILE_TYPES.STONE_PRODUCER:
      case TILE_TYPES.METAL_PRODUCER:
      case TILE_TYPES.GOLD_PRODUCER:
        height = 0.9;
        break;
      case TILE_TYPES.PARK:
        height = 0.8;
        break;
      case TILE_TYPES.QUARRY:
        height = 0.8;
        break;
      case TILE_TYPES.FOUNDRY:
        height = 0.8;
        break;
      case TILE_TYPES.HOUSE:
        height = 1.17;
        break;
      case TILE_TYPES.VILLAGE:
        height = 1.5;
        break;
      case TILE_TYPES.CITY:
        height = 2.0;
        break;
      case TILE_TYPES.CASTLE:
        height = 2.5;
        break;
      case TILE_TYPES.EMPIRE:
        height = 3.17;
        break;
      default:
        height = 0.6;
    }

    const geometry = new THREE.CylinderGeometry(0.866, 0.866, height, 6);
    return geometry;
  }, [tile]);

  // Get color for the tile
  const getColor = () => {
    if (tile) {
      return TILE_COLORS[tile.type];
    }
    if (isHovered && canPlace) {
      return TILE_COLORS[selectedTileType];
    }
    return TILE_COLORS[TILE_TYPES.EMPTY]; // Use consistent empty color
  };

  const color = getColor();

  // Theme-based opacity for empty tiles
  const getEmptyTileOpacity = () => {
    if (currentTheme === 'jour') {
      return 0.7;
    } else {
      return 0.4;
    }
  };

  const opacity = tile ? 1 : (isHovered && canPlace ? 0.7 : getEmptyTileOpacity());

  // Reset rotation when not falling
  React.useEffect(() => {
    if (meshRef.current && !isFalling) {
      meshRef.current.rotation.x = 0;
      meshRef.current.rotation.z = 0;
      meshRef.current.position.y = 0;
    }
  }, [isFalling]);

  // Handle hover and falling animations
  useFrame(() => {
    if (meshRef.current) {
      if (isFalling) {
        // Falling animation - accelerate downward
        meshRef.current.position.y -= 0.2;
        meshRef.current.rotation.x += 0.1;
        meshRef.current.rotation.z += 0.05;
      } else {
        // Only animate hover for non-falling tiles
        const targetY = isHovered && !tile ? 0.1 : 0;
        meshRef.current.position.y = targetY;
      }
    }
  });

  return (
    <group position={worldPosition}>
      {/* Invisible detection zone for better interaction */}
      <mesh
        geometry={detectionGeometry}
        position={[0, tile ? 0 : -getYPosition(), 0]}
        onClick={onClick}
        onPointerOver={() => onHover(true)}
        onPointerOut={() => onHover(false)}
        visible={false}
      />

      {/* 3D Model for EMPTY tile type */}
      {tile && tile.type === TILE_TYPES.EMPTY && (
        <HexGrassModel
          position={[0, 0.5, 0]}
          scale={0.87}
          opacity={1}
        />
      )}

      {/* Regular tiles (non-EMPTY) */}
      {tile && tile.type !== TILE_TYPES.EMPTY && (
        <mesh
          ref={meshRef}
          geometry={extrudedGeometry}
        >
          <meshStandardMaterial
            color={color}
            transparent={false}
            opacity={1}
            roughness={0.3}
            metalness={0.1}
          />
        </mesh>
      )}

      {/* Original empty slot rendering */}
      {!tile && (
        <mesh
          ref={meshRef}
          geometry={hexGeometry}
        >
          <meshStandardMaterial
            color={color}
            transparent={true}
            opacity={opacity}
            roughness={0.3}
            metalness={0.1}
          />
        </mesh>
      )}

      {/* Outline for empty slots */}
      {!tile && (
        <mesh
          position={[0, -getYPosition() + 0.01, 0]}
          geometry={hexGeometry}
        >
          <meshBasicMaterial
            color={isHovered && canPlace ? TILE_COLORS[selectedTileType] : '#666666'}
            transparent
            opacity={0.2}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Hover outline */}
      {isHovered && (
        <mesh
          ref={outlineRef}
          position={[0, tile ? 0.02 : -getYPosition() + 0.02, 0]}
          geometry={hexGeometry}
        >
          <meshBasicMaterial
            color={canPlace ? '#ffffff' : '#ff4444'}
            transparent
            opacity={0.5}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  );
};

export default HexTile;