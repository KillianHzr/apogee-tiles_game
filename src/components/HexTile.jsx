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

// Component for the 3D barracks model
const BarracksModel = ({ position, scale = 1, rotation = 0 }) => {
  const { scene } = useGLTF('/src/assets/models/buildings/red/building_barracks_red.gltf');
  const modelRef = useRef();

  return (
    <primitive
      ref={modelRef}
      object={scene.clone()}
      position={position}
      scale={[scale, scale, scale]}
      rotation={[0, rotation, 0]}
    />
  );
};

// Component for the 3D home model
const HomeModel = ({ position, scale = 1, rotation = 0 }) => {
  const { scene } = useGLTF('/src/assets/models/buildings/red/building_home_A_red.gltf');
  const modelRef = useRef();

  return (
    <primitive
      ref={modelRef}
      object={scene.clone()}
      position={position}
      scale={[scale, scale, scale]}
      rotation={[0, rotation, 0]}
    />
  );
};

// Component for the 3D church model
const ChurchModel = ({ position, scale = 1, rotation = 0 }) => {
  const { scene } = useGLTF('/src/assets/models/buildings/red/building_church_red.gltf');
  const modelRef = useRef();

  return (
    <primitive
      ref={modelRef}
      object={scene.clone()}
      position={position}
      scale={[scale, scale, scale]}
      rotation={[0, rotation, 0]}
    />
  );
};

// Component for the 3D market model
const MarketModel = ({ position, scale = 1, rotation = 0 }) => {
  const { scene } = useGLTF('/src/assets/models/buildings/red/building_market_red.gltf');
  const modelRef = useRef();

  return (
    <primitive
      ref={modelRef}
      object={scene.clone()}
      position={position}
      scale={[scale, scale, scale]}
      rotation={[0, rotation, 0]}
    />
  );
};

// Component for the 3D castle model (for EMPIRE)
const CastleModel = ({ position, scale = 1, rotation = 0 }) => {
  const { scene } = useGLTF('/src/assets/models/buildings/red/building_castle_red.gltf');
  const modelRef = useRef();

  return (
    <primitive
      ref={modelRef}
      object={scene.clone()}
      position={position}
      scale={[scale, scale, scale]}
      rotation={[0, rotation, 0]}
    />
  );
};

// Component for the 3D tree models (for WOOD_PRODUCER)
const TreeModel = ({ position, scale = 1, rotation = 0, variant = 'large' }) => {
  const modelPath = variant === 'large'
    ? '/src/assets/models/decoration/nature/trees_A_large.gltf'
    : variant === 'medium'
    ? '/src/assets/models/decoration/nature/trees_A_medium.gltf'
    : '/src/assets/models/decoration/nature/trees_A_small.gltf';

  const { scene } = useGLTF(modelPath);
  const modelRef = useRef();

  return (
    <primitive
      ref={modelRef}
      object={scene.clone()}
      position={position}
      scale={[scale, scale, scale]}
      rotation={[0, rotation, 0]}
    />
  );
};

// Component for the 3D mine model (for STONE_PRODUCER)
const MineModel = ({ position, scale = 1, rotation = 0 }) => {
  const { scene } = useGLTF('/src/assets/models/buildings/red/building_mine_red.gltf');
  const modelRef = useRef();

  return (
    <primitive
      ref={modelRef}
      object={scene.clone()}
      position={position}
      scale={[scale, scale, scale]}
      rotation={[0, rotation, 0]}
    />
  );
};

// Component for the 3D blue mine model (for METAL_PRODUCER)
const MineBlueModel = ({ position, scale = 1, rotation = 0 }) => {
  const { scene } = useGLTF('/src/assets/models/buildings/blue/building_mine_blue.gltf');
  const modelRef = useRef();

  return (
    <primitive
      ref={modelRef}
      object={scene.clone()}
      position={position}
      scale={[scale, scale, scale]}
      rotation={[0, rotation, 0]}
    />
  );
};

// Component for the 3D yellow mine model (for GOLD_PRODUCER)
const MineYellowModel = ({ position, scale = 1, rotation = 0 }) => {
  const { scene } = useGLTF('/src/assets/models/buildings/yellow/building_mine_yellow.gltf');
  const modelRef = useRef();

  return (
    <primitive
      ref={modelRef}
      object={scene.clone()}
      position={position}
      scale={[scale, scale, scale]}
      rotation={[0, rotation, 0]}
    />
  );
};

// Component for the 3D lumbermill model (for PARK)
const LumbermillModel = ({ position, scale = 1, rotation = 0 }) => {
  const { scene } = useGLTF('/src/assets/models/buildings/red/building_lumbermill_red.gltf');
  const modelRef = useRef();

  return (
    <primitive
      ref={modelRef}
      object={scene.clone()}
      position={position}
      scale={[scale, scale, scale]}
      rotation={[0, rotation, 0]}
    />
  );
};

// Component for the 3D scaffolding model (for QUARRY)
const ScaffoldingModel = ({ position, scale = 1, rotation = 0 }) => {
  const { scene } = useGLTF('/src/assets/models/buildings/neutral/building_scaffolding.gltf');
  const modelRef = useRef();

  return (
    <primitive
      ref={modelRef}
      object={scene.clone()}
      position={position}
      scale={[scale, scale, scale]}
      rotation={[0, rotation, 0]}
    />
  );
};

// Component for the 3D blacksmith model (for FOUNDRY)
const BlacksmithModel = ({ position, scale = 1, rotation = 0 }) => {
  const { scene } = useGLTF('/src/assets/models/buildings/red/building_blacksmith_red.gltf');
  const modelRef = useRef();

  return (
    <primitive
      ref={modelRef}
      object={scene.clone()}
      position={position}
      scale={[scale, scale, scale]}
      rotation={[0, rotation, 0]}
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
    // All tiles have the same height now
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
    // All tiles have the same height now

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

      {/* 3D Model for CASTLE tile type */}
      {tile && tile.type === TILE_TYPES.CASTLE && (
        <>
          {/* Base grass tile - same height as EMPTY */}
          <HexGrassModel
            position={[0, 0.5, 0]}
            scale={0.87}
            opacity={1}
          />
          {/* Barracks building on top */}
          <BarracksModel
            position={[0, 0.5, 0]}
            scale={0.87}
            rotation={tile.rotation || 0}
          />
        </>
      )}

      {/* 3D Model for HOUSE tile type */}
      {tile && tile.type === TILE_TYPES.HOUSE && (
        <>
          {/* Base grass tile - same height as EMPTY */}
          <HexGrassModel
            position={[0, 0.5, 0]}
            scale={0.87}
            opacity={1}
          />
          {/* Home building on top */}
          <HomeModel
            position={[0, 0.5, 0]}
            scale={0.87}
            rotation={tile.rotation || 0}
          />
        </>
      )}

      {/* 3D Model for VILLAGE tile type */}
      {tile && tile.type === TILE_TYPES.VILLAGE && (
        <>
          {/* Base grass tile - same height as EMPTY */}
          <HexGrassModel
            position={[0, 0.5, 0]}
            scale={0.87}
            opacity={1}
          />
          {/* Church building on top */}
          <ChurchModel
            position={[0, 0.5, 0]}
            scale={0.87}
            rotation={tile.rotation || 0}
          />
        </>
      )}

      {/* 3D Model for CITY tile type */}
      {tile && tile.type === TILE_TYPES.CITY && (
        <>
          {/* Base grass tile - same height as EMPTY */}
          <HexGrassModel
            position={[0, 0.5, 0]}
            scale={0.87}
            opacity={1}
          />
          {/* Market building on top */}
          <MarketModel
            position={[0, 0.5, 0]}
            scale={0.87}
            rotation={tile.rotation || 0}
          />
        </>
      )}

      {/* 3D Model for EMPIRE tile type */}
      {tile && tile.type === TILE_TYPES.EMPIRE && (
        <>
          {/* Base grass tile - same height as EMPTY */}
          <HexGrassModel
            position={[0, 0.5, 0]}
            scale={0.87}
            opacity={1}
          />
          {/* Castle building on top */}
          <CastleModel
            position={[0, 0.5, 0]}
            scale={0.87}
            rotation={tile.rotation || 0}
          />
        </>
      )}

      {/* 3D Model for WOOD_PRODUCER tile type */}
      {tile && tile.type === TILE_TYPES.WOOD_PRODUCER && (
        <>
          {/* Base grass tile - same height as EMPTY */}
          <HexGrassModel
            position={[0, 0.5, 0]}
            scale={0.87}
            opacity={1}
          />
          {/* Tree model on top */}
          <TreeModel
            position={[0, 0.5, 0]}
            scale={0.87}
            rotation={tile.rotation || 0}
            variant={tile.variant || 'large'}
          />
        </>
      )}

      {/* 3D Model for STONE_PRODUCER tile type */}
      {tile && tile.type === TILE_TYPES.STONE_PRODUCER && (
        <>
          {/* Base grass tile - same height as EMPTY */}
          <HexGrassModel
            position={[0, 0.5, 0]}
            scale={0.87}
            opacity={1}
          />
          {/* Mine building on top */}
          <MineModel
            position={[0, 0.5, 0]}
            scale={0.87}
            rotation={tile.rotation || 0}
          />
        </>
      )}

      {/* 3D Model for METAL_PRODUCER tile type */}
      {tile && tile.type === TILE_TYPES.METAL_PRODUCER && (
        <>
          {/* Base grass tile - same height as EMPTY */}
          <HexGrassModel
            position={[0, 0.5, 0]}
            scale={0.87}
            opacity={1}
          />
          {/* Blue mine building on top */}
          <MineBlueModel
            position={[0, 0.5, 0]}
            scale={0.87}
            rotation={tile.rotation || 0}
          />
        </>
      )}

      {/* 3D Model for GOLD_PRODUCER tile type */}
      {tile && tile.type === TILE_TYPES.GOLD_PRODUCER && (
        <>
          {/* Base grass tile - same height as EMPTY */}
          <HexGrassModel
            position={[0, 0.5, 0]}
            scale={0.87}
            opacity={1}
          />
          {/* Yellow mine building on top */}
          <MineYellowModel
            position={[0, 0.5, 0]}
            scale={0.87}
            rotation={tile.rotation || 0}
          />
        </>
      )}

      {/* 3D Model for PARK tile type */}
      {tile && tile.type === TILE_TYPES.PARK && (
        <>
          {/* Base grass tile - same height as EMPTY */}
          <HexGrassModel
            position={[0, 0.5, 0]}
            scale={0.87}
            opacity={1}
          />
          {/* Lumbermill building on top */}
          <LumbermillModel
            position={[0, 0.5, 0]}
            scale={0.87}
            rotation={tile.rotation || 0}
          />
        </>
      )}

      {/* 3D Model for QUARRY tile type */}
      {tile && tile.type === TILE_TYPES.QUARRY && (
        <>
          {/* Base grass tile - same height as EMPTY */}
          <HexGrassModel
            position={[0, 0.5, 0]}
            scale={0.87}
            opacity={1}
          />
          {/* Scaffolding building on top */}
          <ScaffoldingModel
            position={[0, 0.5, 0]}
            scale={0.87}
            rotation={tile.rotation || 0}
          />
        </>
      )}

      {/* 3D Model for FOUNDRY tile type */}
      {tile && tile.type === TILE_TYPES.FOUNDRY && (
        <>
          {/* Base grass tile - same height as EMPTY */}
          <HexGrassModel
            position={[0, 0.5, 0]}
            scale={0.87}
            opacity={1}
          />
          {/* Blacksmith building on top */}
          <BlacksmithModel
            position={[0, 0.5, 0]}
            scale={0.87}
            rotation={tile.rotation || 0}
          />
        </>
      )}

      {/* Regular tiles (non-EMPTY, non-CASTLE, non-HOUSE, non-VILLAGE, non-CITY, non-EMPIRE, non-WOOD_PRODUCER, non-STONE_PRODUCER, non-METAL_PRODUCER, non-GOLD_PRODUCER, non-PARK, non-QUARRY, non-FOUNDRY) */}
      {tile && tile.type !== TILE_TYPES.EMPTY && tile.type !== TILE_TYPES.CASTLE && tile.type !== TILE_TYPES.HOUSE && tile.type !== TILE_TYPES.VILLAGE && tile.type !== TILE_TYPES.CITY && tile.type !== TILE_TYPES.EMPIRE && tile.type !== TILE_TYPES.WOOD_PRODUCER && tile.type !== TILE_TYPES.STONE_PRODUCER && tile.type !== TILE_TYPES.METAL_PRODUCER && tile.type !== TILE_TYPES.GOLD_PRODUCER && tile.type !== TILE_TYPES.PARK && tile.type !== TILE_TYPES.QUARRY && tile.type !== TILE_TYPES.FOUNDRY && (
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