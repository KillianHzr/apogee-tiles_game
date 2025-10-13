import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { hexToWorldPosition } from '../utils/hexUtils';
import { TILE_COLORS, TILE_TYPES } from '../utils/gameConstants';

// Preload all models at startup for better performance
useGLTF.preload('/src/assets/models/tiles/base/hex_grass.gltf');
useGLTF.preload('/src/assets/models/buildings/red/building_barracks_red.gltf');
useGLTF.preload('/src/assets/models/buildings/red/building_home_A_red.gltf');
useGLTF.preload('/src/assets/models/buildings/red/building_church_red.gltf');
useGLTF.preload('/src/assets/models/buildings/red/building_market_red.gltf');
useGLTF.preload('/src/assets/models/buildings/red/building_castle_red.gltf');
useGLTF.preload('/src/assets/models/decoration/nature/trees_A_large.gltf');
useGLTF.preload('/src/assets/models/decoration/nature/trees_A_medium.gltf');
useGLTF.preload('/src/assets/models/decoration/nature/trees_A_small.gltf');
useGLTF.preload('/src/assets/models/buildings/red/building_mine_red.gltf');
useGLTF.preload('/src/assets/models/buildings/blue/building_mine_blue.gltf');
useGLTF.preload('/src/assets/models/buildings/yellow/building_mine_yellow.gltf');
useGLTF.preload('/src/assets/models/buildings/red/building_lumbermill_red.gltf');
useGLTF.preload('/src/assets/models/buildings/neutral/building_scaffolding.gltf');
useGLTF.preload('/src/assets/models/buildings/red/building_blacksmith_red.gltf');

// Preload road models
useGLTF.preload('/src/assets/models/tiles/roads/hex_road_A.gltf');
useGLTF.preload('/src/assets/models/tiles/roads/hex_road_B.gltf');
useGLTF.preload('/src/assets/models/tiles/roads/hex_road_C.gltf');
useGLTF.preload('/src/assets/models/tiles/roads/hex_road_D.gltf');
useGLTF.preload('/src/assets/models/tiles/roads/hex_road_E.gltf');
useGLTF.preload('/src/assets/models/tiles/roads/hex_road_F.gltf');
useGLTF.preload('/src/assets/models/tiles/roads/hex_road_G.gltf');
useGLTF.preload('/src/assets/models/tiles/roads/hex_road_H.gltf');
useGLTF.preload('/src/assets/models/tiles/roads/hex_road_I.gltf');
useGLTF.preload('/src/assets/models/tiles/roads/hex_road_J.gltf');
useGLTF.preload('/src/assets/models/tiles/roads/hex_road_K.gltf');
useGLTF.preload('/src/assets/models/tiles/roads/hex_road_L.gltf');
useGLTF.preload('/src/assets/models/tiles/roads/hex_road_M.gltf');

// Component for the 3D grass model
const HexGrassModel = ({ position, scale = 1, opacity = 1 }) => {
  const { scene } = useGLTF('/src/assets/models/tiles/base/hex_grass.gltf');
  const modelRef = useRef();

  // Clone only once and reuse the geometry/materials
  const clonedScene = useMemo(() => {
    const cloned = scene.clone();
    cloned.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return cloned;
  }, [scene]);

  return (
    <primitive
      ref={modelRef}
      object={clonedScene}
      position={position}
      scale={[scale, scale, scale]}
      userData={{ opacity }}
    />
  );
};

// Helper function to enable shadows on a cloned scene
const enableShadows = (scene) => {
  const cloned = scene.clone();
  cloned.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
  return cloned;
};

// Component for the 3D barracks model
const BarracksModel = ({ position, scale = 1, rotation = 0 }) => {
  const { scene } = useGLTF('/src/assets/models/buildings/red/building_barracks_red.gltf');
  const clonedScene = useMemo(() => enableShadows(scene), [scene]);

  return (
    <primitive
      object={clonedScene}
      position={position}
      scale={[scale, scale, scale]}
      rotation={[0, rotation, 0]}
    />
  );
};

// Component for the 3D home model
const HomeModel = ({ position, scale = 1, rotation = 0 }) => {
  const { scene } = useGLTF('/src/assets/models/buildings/red/building_home_A_red.gltf');
  const clonedScene = useMemo(() => enableShadows(scene), [scene]);
  return <primitive object={clonedScene} position={position} scale={[scale, scale, scale]} rotation={[0, rotation, 0]} />;
};

// Component for the 3D church model
const ChurchModel = ({ position, scale = 1, rotation = 0 }) => {
  const { scene } = useGLTF('/src/assets/models/buildings/red/building_church_red.gltf');
  const clonedScene = useMemo(() => enableShadows(scene), [scene]);
  return <primitive object={clonedScene} position={position} scale={[scale, scale, scale]} rotation={[0, rotation, 0]} />;
};

// Component for the 3D market model
const MarketModel = ({ position, scale = 1, rotation = 0 }) => {
  const { scene } = useGLTF('/src/assets/models/buildings/red/building_market_red.gltf');
  const clonedScene = useMemo(() => enableShadows(scene), [scene]);
  return <primitive object={clonedScene} position={position} scale={[scale, scale, scale]} rotation={[0, rotation, 0]} />;
};

// Component for the 3D castle model (for EMPIRE)
const CastleModel = ({ position, scale = 1, rotation = 0 }) => {
  const { scene } = useGLTF('/src/assets/models/buildings/red/building_castle_red.gltf');
  const clonedScene = useMemo(() => enableShadows(scene), [scene]);
  return <primitive object={clonedScene} position={position} scale={[scale, scale, scale]} rotation={[0, rotation, 0]} />;
};

// Component for the 3D tree models (for WOOD_PRODUCER)
const TreeModel = ({ position, scale = 1, rotation = 0, variant = 'large' }) => {
  const modelPath = variant === 'large'
    ? '/src/assets/models/decoration/nature/trees_A_large.gltf'
    : variant === 'medium'
    ? '/src/assets/models/decoration/nature/trees_A_medium.gltf'
    : '/src/assets/models/decoration/nature/trees_A_small.gltf';
  const { scene } = useGLTF(modelPath);
  const clonedScene = useMemo(() => enableShadows(scene), [scene]);
  return <primitive object={clonedScene} position={position} scale={[scale, scale, scale]} rotation={[0, rotation, 0]} />;
};

// Component for the 3D mine model (for STONE_PRODUCER)
const MineModel = ({ position, scale = 1, rotation = 0 }) => {
  const { scene } = useGLTF('/src/assets/models/buildings/red/building_mine_red.gltf');
  const clonedScene = useMemo(() => enableShadows(scene), [scene]);
  return <primitive object={clonedScene} position={position} scale={[scale, scale, scale]} rotation={[0, rotation, 0]} />;
};

// Component for the 3D blue mine model (for METAL_PRODUCER)
const MineBlueModel = ({ position, scale = 1, rotation = 0 }) => {
  const { scene } = useGLTF('/src/assets/models/buildings/blue/building_mine_blue.gltf');
  const clonedScene = useMemo(() => enableShadows(scene), [scene]);
  return <primitive object={clonedScene} position={position} scale={[scale, scale, scale]} rotation={[0, rotation, 0]} />;
};

// Component for the 3D yellow mine model (for GOLD_PRODUCER)
const MineYellowModel = ({ position, scale = 1, rotation = 0 }) => {
  const { scene } = useGLTF('/src/assets/models/buildings/yellow/building_mine_yellow.gltf');
  const clonedScene = useMemo(() => enableShadows(scene), [scene]);
  return <primitive object={clonedScene} position={position} scale={[scale, scale, scale]} rotation={[0, rotation, 0]} />;
};

// Component for the 3D lumbermill model (for PARK)
const LumbermillModel = ({ position, scale = 1, rotation = 0 }) => {
  const { scene } = useGLTF('/src/assets/models/buildings/red/building_lumbermill_red.gltf');
  const clonedScene = useMemo(() => enableShadows(scene), [scene]);
  return <primitive object={clonedScene} position={position} scale={[scale, scale, scale]} rotation={[0, rotation, 0]} />;
};

// Component for the 3D scaffolding model (for QUARRY)
const ScaffoldingModel = ({ position, scale = 1, rotation = 0 }) => {
  const { scene } = useGLTF('/src/assets/models/buildings/neutral/building_scaffolding.gltf');
  const clonedScene = useMemo(() => enableShadows(scene), [scene]);
  return <primitive object={clonedScene} position={position} scale={[scale, scale, scale]} rotation={[0, rotation, 0]} />;
};

// Component for the 3D blacksmith model (for FOUNDRY)
const BlacksmithModel = ({ position, scale = 1, rotation = 0 }) => {
  const { scene } = useGLTF('/src/assets/models/buildings/red/building_blacksmith_red.gltf');
  const clonedScene = useMemo(() => enableShadows(scene), [scene]);
  return <primitive object={clonedScene} position={position} scale={[scale, scale, scale]} rotation={[0, rotation, 0]} />;
};

// Component for the 3D road models
const RoadModel = ({ position, scale = 1, rotation = 0, model = 'M' }) => {
  const modelPath = `/src/assets/models/tiles/roads/hex_road_${model}.gltf`;
  const { scene } = useGLTF(modelPath);
  const clonedScene = useMemo(() => enableShadows(scene), [scene]);
  return <primitive object={clonedScene} position={position} scale={[scale, scale, scale]} rotation={[0, rotation, 0]} />;
};

const HexTile = ({ hex, tile, isHovered, onClick, onHover, selectedTileType, canPlace, isFalling, currentTheme, roadData, isNewlyPlaced }) => {
  const meshRef = useRef();
  const outlineRef = useRef();
  const groupRef = useRef();
  const popScaleRef = useRef(1); // For pop animation
  const isAnimatingRef = useRef(false); // Track if animation is running

  const position = hexToWorldPosition(hex, 1.0); // Adjusted for touching hexagons

  // All tiles at ground level (Y=0)
  const worldPosition = [position.x, 0, position.z];

  // Pop animation when a new tile is placed
  React.useEffect(() => {
    if (isNewlyPlaced && !isFalling) {
      popScaleRef.current = 0.1;
      isAnimatingRef.current = true;
    }
  }, [isNewlyPlaced, isFalling]);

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
    const geometry = new THREE.CylinderGeometry(0.866, 0.866, height, 6);
    return geometry;
  }, [tile]);

  // Fixed Y position for all 3D models
  const modelYPosition = 0.8;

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

  // Reset rotation and position when not falling
  React.useEffect(() => {
    if (groupRef.current && !isFalling) {
      groupRef.current.rotation.x = 0;
      groupRef.current.rotation.z = 0;
      groupRef.current.position.y = 0; // Reset to relative position (worldPosition handles absolute Y)
    }
  }, [isFalling, tile]); // Also reset when tile changes (for new tiles after reset)

  // Handle hover, falling, and pop animations
  useFrame(() => {
    if (isFalling && groupRef.current) {
      // Falling animation - accelerate downward (apply to whole group)
      groupRef.current.position.y -= 0.2;
      groupRef.current.rotation.x += 0.1;
      groupRef.current.rotation.z += 0.05;
    } else if (meshRef.current && !tile) {
      // Only animate hover for non-falling empty tiles
      const targetY = isHovered ? 0.1 : 0;
      meshRef.current.position.y = targetY;
    }

    // Pop animation for newly placed tiles - only run if animating
    if (isAnimatingRef.current && tile && groupRef.current) {
      popScaleRef.current += 0.08;

      // Bounce effect: overshoot to 1.1 then settle back to 1
      let scale;
      if (popScaleRef.current < 1.1) {
        scale = popScaleRef.current;
      } else if (popScaleRef.current < 1.4) {
        // Bounce back from 1.1 to 1.0
        const progress = (popScaleRef.current - 1.1) / 0.3;
        scale = 1.1 - (progress * 0.1);
      } else {
        // Animation complete
        scale = 1;
        isAnimatingRef.current = false;
        popScaleRef.current = 1;
      }

      groupRef.current.scale.set(scale, scale, scale);
    }
  });

  return (
    <group ref={groupRef} position={worldPosition}>
      {/* Invisible detection zone for better interaction */}
      <mesh
        geometry={detectionGeometry}
        position={[0, 0, 0]}
        onClick={onClick}
        onPointerOver={() => onHover(true)}
        onPointerOut={() => onHover(false)}
        visible={false}
      />

      {/* 3D Model for EMPTY tile type */}
      {tile && tile.type === TILE_TYPES.EMPTY && (
        <>
          {roadData ? (
            <RoadModel
              position={[0, modelYPosition, 0]}
              scale={0.87}
              rotation={roadData.rotation}
              model={roadData.model}
            />
          ) : (
            <HexGrassModel
              position={[0, modelYPosition, 0]}
              scale={0.87}
              opacity={1}
            />
          )}
        </>
      )}

      {/* 3D Model for CASTLE tile type */}
      {tile && tile.type === TILE_TYPES.CASTLE && (
        <>
          {roadData ? (
            <RoadModel position={[0, modelYPosition, 0]} scale={0.87} rotation={roadData.rotation} model={roadData.model} />
          ) : (
            <HexGrassModel position={[0, modelYPosition, 0]} scale={0.87} opacity={1} />
          )}
          <BarracksModel position={[0, modelYPosition, 0]} scale={0.87} rotation={tile.rotation || 0} />
        </>
      )}

      {/* 3D Model for HOUSE tile type */}
      {tile && tile.type === TILE_TYPES.HOUSE && (
        <>
          {roadData ? (
            <RoadModel position={[0, modelYPosition, 0]} scale={0.87} rotation={roadData.rotation} model={roadData.model} />
          ) : (
            <HexGrassModel position={[0, modelYPosition, 0]} scale={0.87} opacity={1} />
          )}
          <HomeModel position={[0, modelYPosition, 0]} scale={0.87} rotation={tile.rotation || 0} />
        </>
      )}

      {/* 3D Model for VILLAGE tile type */}
      {tile && tile.type === TILE_TYPES.VILLAGE && (
        <>
          {roadData ? (
            <RoadModel position={[0, modelYPosition, 0]} scale={0.87} rotation={roadData.rotation} model={roadData.model} />
          ) : (
            <HexGrassModel position={[0, modelYPosition, 0]} scale={0.87} opacity={1} />
          )}
          <ChurchModel position={[0, modelYPosition, 0]} scale={0.87} rotation={tile.rotation || 0} />
        </>
      )}

      {/* 3D Model for CITY tile type */}
      {tile && tile.type === TILE_TYPES.CITY && (
        <>
          {roadData ? (
            <RoadModel position={[0, modelYPosition, 0]} scale={0.87} rotation={roadData.rotation} model={roadData.model} />
          ) : (
            <HexGrassModel position={[0, modelYPosition, 0]} scale={0.87} opacity={1} />
          )}
          <MarketModel position={[0, modelYPosition, 0]} scale={0.87} rotation={tile.rotation || 0} />
        </>
      )}

      {/* 3D Model for EMPIRE tile type */}
      {tile && tile.type === TILE_TYPES.EMPIRE && (
        <>
          {roadData ? (
            <RoadModel position={[0, modelYPosition, 0]} scale={0.87} rotation={roadData.rotation} model={roadData.model} />
          ) : (
            <HexGrassModel position={[0, modelYPosition, 0]} scale={0.87} opacity={1} />
          )}
          <CastleModel position={[0, modelYPosition, 0]} scale={0.87} rotation={tile.rotation || 0} />
        </>
      )}

      {/* 3D Model for WOOD_PRODUCER tile type */}
      {tile && tile.type === TILE_TYPES.WOOD_PRODUCER && (
        <>
          {roadData ? (
            <RoadModel position={[0, modelYPosition, 0]} scale={0.87} rotation={roadData.rotation} model={roadData.model} />
          ) : (
            <HexGrassModel position={[0, modelYPosition, 0]} scale={0.87} opacity={1} />
          )}
          <TreeModel position={[0, modelYPosition, 0]} scale={0.87} rotation={tile.rotation || 0} variant={tile.variant || 'large'} />
        </>
      )}

      {/* 3D Model for STONE_PRODUCER tile type */}
      {tile && tile.type === TILE_TYPES.STONE_PRODUCER && (
        <>
          {roadData ? (
            <RoadModel position={[0, modelYPosition, 0]} scale={0.87} rotation={roadData.rotation} model={roadData.model} />
          ) : (
            <HexGrassModel position={[0, modelYPosition, 0]} scale={0.87} opacity={1} />
          )}
          <MineModel position={[0, modelYPosition, 0]} scale={0.87} rotation={tile.rotation || 0} />
        </>
      )}

      {/* 3D Model for METAL_PRODUCER tile type */}
      {tile && tile.type === TILE_TYPES.METAL_PRODUCER && (
        <>
          {roadData ? (
            <RoadModel position={[0, modelYPosition, 0]} scale={0.87} rotation={roadData.rotation} model={roadData.model} />
          ) : (
            <HexGrassModel position={[0, modelYPosition, 0]} scale={0.87} opacity={1} />
          )}
          <MineBlueModel position={[0, modelYPosition, 0]} scale={0.87} rotation={tile.rotation || 0} />
        </>
      )}

      {/* 3D Model for GOLD_PRODUCER tile type */}
      {tile && tile.type === TILE_TYPES.GOLD_PRODUCER && (
        <>
          {roadData ? (
            <RoadModel position={[0, modelYPosition, 0]} scale={0.87} rotation={roadData.rotation} model={roadData.model} />
          ) : (
            <HexGrassModel position={[0, modelYPosition, 0]} scale={0.87} opacity={1} />
          )}
          <MineYellowModel position={[0, modelYPosition, 0]} scale={0.87} rotation={tile.rotation || 0} />
        </>
      )}

      {/* 3D Model for PARK tile type */}
      {tile && tile.type === TILE_TYPES.PARK && (
        <>
          {roadData ? (
            <RoadModel position={[0, modelYPosition, 0]} scale={0.87} rotation={roadData.rotation} model={roadData.model} />
          ) : (
            <HexGrassModel position={[0, modelYPosition, 0]} scale={0.87} opacity={1} />
          )}
          <LumbermillModel position={[0, modelYPosition, 0]} scale={0.87} rotation={tile.rotation || 0} />
        </>
      )}

      {/* 3D Model for QUARRY tile type */}
      {tile && tile.type === TILE_TYPES.QUARRY && (
        <>
          {roadData ? (
            <RoadModel position={[0, modelYPosition, 0]} scale={0.87} rotation={roadData.rotation} model={roadData.model} />
          ) : (
            <HexGrassModel position={[0, modelYPosition, 0]} scale={0.87} opacity={1} />
          )}
          <ScaffoldingModel position={[0, modelYPosition, 0]} scale={0.87} rotation={tile.rotation || 0} />
        </>
      )}

      {/* 3D Model for FOUNDRY tile type */}
      {tile && tile.type === TILE_TYPES.FOUNDRY && (
        <>
          {roadData ? (
            <RoadModel position={[0, modelYPosition, 0]} scale={0.87} rotation={roadData.rotation} model={roadData.model} />
          ) : (
            <HexGrassModel position={[0, modelYPosition, 0]} scale={0.87} opacity={1} />
          )}
          <BlacksmithModel position={[0, modelYPosition, 0]} scale={0.87} rotation={tile.rotation || 0} />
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
          position={[0, 0.01, 0]}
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
          position={[0, tile ? 0.02 : 0.02, 0]}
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