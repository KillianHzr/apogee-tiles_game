import React, { useState } from 'react';
import { TILE_TYPES, TILE_NAMES, MAX_TILES_PER_TYPE } from '../utils/gameConstants';
import { calculateTileCost } from '../utils/costCalculations';
import { isUnlocked, calculateStructureRequirement } from '../utils/unlockConditions';
import { SvgIcon } from '../assets/icons/index.jsx';
import houseIcon from '../assets/icons/house.svg';
import churchIcon from '../assets/icons/church.svg';
import cityIcon from '../assets/icons/city.svg';
import castleIcon from '../assets/icons/castle.svg';
import empireIcon from '../assets/icons/empire.svg';

// Card image mapping
const CARD_IMAGES = {
  [TILE_TYPES.EMPTY]: '/src/assets/cards/LAND.png',
  [TILE_TYPES.WOOD_PRODUCER]: '/src/assets/cards/FOREST_WOOD.png',
  [TILE_TYPES.STONE_PRODUCER]: '/src/assets/cards/MINE_STONE.png',
  [TILE_TYPES.METAL_PRODUCER]: '/src/assets/cards/MINE_METAL.png',
  [TILE_TYPES.GOLD_PRODUCER]: '/src/assets/cards/MINE_GOLD.png',
  [TILE_TYPES.PARK]: '/src/assets/cards/SAWMILL_WOOD.png',
  [TILE_TYPES.QUARRY]: '/src/assets/cards/QUARRY_STONE.png',
  [TILE_TYPES.FOUNDRY]: '/src/assets/cards/FORGE.png',
  [TILE_TYPES.HOUSE]: '/src/assets/cards/HOUSE.png',
  [TILE_TYPES.VILLAGE]: '/src/assets/cards/CHURCH.png',
  [TILE_TYPES.CITY]: '/src/assets/cards/MARKET.png',
  [TILE_TYPES.CASTLE]: '/src/assets/cards/CASTLE.png',
  [TILE_TYPES.EMPIRE]: '/src/assets/cards/EMPIRE.png'
};

// Structure icon mapping
const STRUCTURE_ICONS = {
  [TILE_TYPES.HOUSE]: houseIcon,
  [TILE_TYPES.VILLAGE]: churchIcon,
  [TILE_TYPES.CITY]: cityIcon,
  [TILE_TYPES.CASTLE]: castleIcon,
  [TILE_TYPES.EMPIRE]: empireIcon
};

const TileCard = ({ tileType, isSelected, onClick, tileCounts, resources, allStructuresUnlocked }) => {
  const [isHovered, setIsHovered] = useState(false);

  const currentCount = tileCounts[tileType] || 0;
  const maxCount = MAX_TILES_PER_TYPE[tileType];
  const cost = calculateTileCost(tileType, currentCount);
  const unlocked = isUnlocked(tileType, resources, tileCounts, allStructuresUnlocked);
  const atMaxCapacity = currentCount >= maxCount;

  // Get all possible resource types for this tile (including future ones at 0)
  const getAllPossibleCosts = (tileType) => {
    const currentCost = calculateTileCost(tileType, currentCount);
    const futureCost = calculateTileCost(tileType, currentCount + 1);
    const allResources = { ...currentCost };

    // Add future resources with 0 if not in current cost
    Object.keys(futureCost).forEach(resourceType => {
      if (!(resourceType in allResources)) {
        allResources[resourceType] = 0;
      }
    });

    return allResources;
  };

  const displayCost = getAllPossibleCosts(tileType);

  // Get structure requirement if applicable
  let structureReq = calculateStructureRequirement(tileType, currentCount);

  // Special case for EMPIRE - always needs 5 castles
  if (tileType === TILE_TYPES.EMPIRE && !structureReq) {
    structureReq = { type: TILE_TYPES.CASTLE, count: 5 };
  }

  // Check if card can be placed
  const canAfford = Object.entries(cost).every(([resourceType, amount]) => resources[resourceType] >= amount);
  const hasRequirements = !structureReq || allStructuresUnlocked || (tileCounts[structureReq.type] >= structureReq.count);
  const canPlace = unlocked && !atMaxCapacity && canAfford && hasRequirements;

  // Check if this is a completed structure
  const isStructure = [TILE_TYPES.HOUSE, TILE_TYPES.VILLAGE, TILE_TYPES.CITY, TILE_TYPES.CASTLE, TILE_TYPES.EMPIRE].includes(tileType);
  const isCompleted = isStructure && atMaxCapacity;

  const cardWidth = 'clamp(120px, 12vw, 140px)';

  return (
    <div
      style={{
        width: cardWidth,
        position: 'relative',
        cursor: canPlace ? 'pointer' : 'not-allowed',
        transform: isHovered ? 'scale(1.2)' : 'scale(1)',
        transformOrigin: 'bottom center',
        transition: 'transform 0.2s ease-out',
        zIndex: isHovered ? 1000 : 1
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={() => setIsHovered(true)}
      onTouchEnd={() => setTimeout(() => setIsHovered(false), 2000)}
      onClick={() => {
        if (canPlace) {
          // If already selected, deselect it
          if (isSelected) {
            onClick(null);
          } else {
            onClick(tileType);
          }
        }
      }}
    >
      {/* Card Image */}
      <img
        src={CARD_IMAGES[tileType]}
        alt={TILE_NAMES[tileType]}
        style={{
          width: '100%',
          height: 'auto',
          display: 'block',
          borderRadius: '12px',
          border: isSelected ? '4px solid #FFD166' : '4px solid transparent',
          filter: isCompleted
            ? 'sepia(100%) saturate(200%) hue-rotate(80deg) brightness(0.6)'
            : (canPlace ? 'none' : 'grayscale(100%) brightness(0.6)'),
          transition: 'all 0.3s ease-out'
        }}
      />

      {/* Structure Requirement */}
      {structureReq && !allStructuresUnlocked && (
        <div style={{
          position: 'absolute',
          bottom: tileType === TILE_TYPES.EMPIRE ? '50px' : '60px',
          left: '4px',
          width: '100%',
          textAlign: 'center',
          display: 'flex',
          justifyContent: 'center',
          gap: '6px',
          color: '#ffffff',
          fontSize: '15px',
          fontWeight: 'bold'
        }}>
          <span>Needs {structureReq.count}</span>
          <img
            src={STRUCTURE_ICONS[structureReq.type]}
            alt={TILE_NAMES[structureReq.type]}
            style={{
              width: 'auto',
              height: 'auto',
              maxWidth: '20px',
              maxHeight: '20px',
              filter: 'drop-shadow(1px 1px 2px rgba(0, 0, 0, 0.8))'
            }}
          />
        </div>
      )}

      {/* Resource Costs */}
      {Object.keys(displayCost).length > 0 && (() => {
        const costEntries = Object.entries(displayCost);
        const leftResources = costEntries.slice(0, 2); // First 2 resources on left
        const rightResources = costEntries.slice(2, 4); // Next 2 resources on right

        return (
          <>
            {/* Left side resources */}
            <div style={{
              position: 'absolute',
              bottom: '20px',
              left: '30px',
              display: 'flex',
              flexDirection: 'column-reverse',
              gap: '2px',
              alignItems: 'flex-start'
            }}>
              {leftResources.map(([resourceType, amount]) => (
                <div key={resourceType} style={{
                  color: '#ffffff',
                  fontSize: '10px',
                  fontWeight: 'bold',
                  lineHeight: '13px'
                }}>
                  {amount || 0}
                </div>
              ))}
            </div>

            {/* Right side resources (only if 3 or 4 resources) */}
            {rightResources.length > 0 && (
              <div style={{
                position: 'absolute',
                bottom: '20px',
                right: '22px',
                display: 'flex',
                flexDirection: 'column-reverse',
                gap: '2px',
                alignItems: 'flex-end'
              }}>
                {rightResources.map(([resourceType, amount]) => (
                  <div key={resourceType} style={{
                    color: '#ffffff',
                    fontSize: '10px',
                    fontWeight: 'bold',
                    lineHeight: '13px'
                  }}>
                    {amount || 0}
                  </div>
                ))}
              </div>
            )}
          </>
        );
      })()}
    </div>
  );
};

const TileCards = ({ selectedTileType, setSelectedTileType, tileCounts, resources, allStructuresUnlocked }) => {
  const [activeCategory, setActiveCategory] = useState('productions');
  const [isTransitioning, setIsTransitioning] = useState(false);

  const tileCategories = {
    productions: [
      TILE_TYPES.WOOD_PRODUCER,
      TILE_TYPES.STONE_PRODUCER,
      TILE_TYPES.METAL_PRODUCER,
      TILE_TYPES.GOLD_PRODUCER
    ],
    upgrades: [
      TILE_TYPES.PARK,
      TILE_TYPES.QUARRY,
      TILE_TYPES.FOUNDRY
    ],
    structures: [
      TILE_TYPES.EMPTY,
      TILE_TYPES.HOUSE,
      TILE_TYPES.VILLAGE,
      TILE_TYPES.CITY,
      TILE_TYPES.CASTLE,
      TILE_TYPES.EMPIRE
    ]
  };

  const currentTileTypes = tileCategories[activeCategory];

  // Handle category switching with smooth transitions
  const handleCategoryChange = (newCategory) => {
    if (newCategory === activeCategory || isTransitioning) return;

    // Deselect current tile when changing category
    setSelectedTileType(null);

    setIsTransitioning(true);

    // After animation completes, switch category
    setTimeout(() => {
      setActiveCategory(newCategory);

      // Immediately start showing new cards
      setIsTransitioning(false);
    }, 300); // Wait for full slide down animation
  };

  return (
    <>
      {/* Category Menu */}
      <div style={{
        position: 'absolute',
        bottom: '250px',
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        gap: '10px',
        zIndex: 101,
        background: 'rgba(40, 44, 52, 1)',
        borderRadius: '12px',
        padding: '8px'
      }}>
        {Object.keys(tileCategories).map(category => (
          <button
            key={category}
            onClick={() => handleCategoryChange(category)}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              background: activeCategory === category ? '#FFD166' : 'rgba(255, 255, 255, 0.2)',
              color: activeCategory === category ? '#333' : 'white',
              fontWeight: 'bold',
              cursor: 'pointer',
              textTransform: 'capitalize',
              transition: 'all 0.3s ease'
            }}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Cards Container */}
      <div style={{
        position: 'absolute',
        bottom: '0px',
        left: '50%',
        transform: `translateX(-50%) translateY(${isTransitioning ? '200px' : '0px'})`,
        display: 'flex',
        gap: 'clamp(9px, 1vw, 15px)',
        zIndex: 1000,
        padding: 'clamp(5px, 2vw, 20px)',
        maxWidth: '100vw',
        overflow: 'visible',
        flexWrap: 'nowrap',
        transition: 'transform 0.3s ease-in-out'
      }}>
        {currentTileTypes.map(tileType => (
          <TileCard
            key={tileType}
            tileType={tileType}
            isSelected={selectedTileType === tileType}
            onClick={setSelectedTileType}
            tileCounts={tileCounts}
            resources={resources}
            allStructuresUnlocked={allStructuresUnlocked}
          />
        ))}
      </div>
    </>
  );
};

export default TileCards;