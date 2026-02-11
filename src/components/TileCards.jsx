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
  [TILE_TYPES.EMPTY]: '/assets/cards/LAND.png',
  [TILE_TYPES.WOOD_PRODUCER]: '/assets/cards/FOREST_WOOD.png',
  [TILE_TYPES.STONE_PRODUCER]: '/assets/cards/MINE_STONE.png',
  [TILE_TYPES.METAL_PRODUCER]: '/assets/cards/MINE_METAL.png',
  [TILE_TYPES.GOLD_PRODUCER]: '/assets/cards/MINE_GOLD.png',
  [TILE_TYPES.PARK]: '/assets/cards/SAWMILL_WOOD.png',
  [TILE_TYPES.QUARRY]: '/assets/cards/QUARRY_STONE.png',
  [TILE_TYPES.FOUNDRY]: '/assets/cards/FORGE.png',
  [TILE_TYPES.HOUSE]: '/assets/cards/HOUSE.png',
  [TILE_TYPES.VILLAGE]: '/assets/cards/CHURCH.png',
  [TILE_TYPES.CITY]: '/assets/cards/MARKET.png',
  [TILE_TYPES.CASTLE]: '/assets/cards/CASTLE.png',
  [TILE_TYPES.EMPIRE]: '/assets/cards/EMPIRE.png'
};

// Structure icon mapping
const STRUCTURE_ICONS = {
  [TILE_TYPES.HOUSE]: houseIcon,
  [TILE_TYPES.VILLAGE]: churchIcon,
  [TILE_TYPES.CITY]: cityIcon,
  [TILE_TYPES.CASTLE]: castleIcon,
  [TILE_TYPES.EMPIRE]: empireIcon
};

const TileCard = ({ tileType, isSelected, onClick, tileCounts, resources, allStructuresUnlocked, isMobileView = false }) => {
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

  const cardWidth = isMobileView ? '100%' : 'clamp(120px, 12vw, 140px)';

  return (
    <div
      style={{
        width: cardWidth,
        position: 'relative',
        cursor: canPlace ? 'pointer' : 'not-allowed',
        transform: isHovered && !isMobileView ? 'scale(1.2)' : 'scale(1)',
        transformOrigin: 'bottom center',
        transition: 'transform 0.2s ease-out',
        zIndex: isHovered ? 1000 : 1
      }}
      onMouseEnter={() => !isMobileView && setIsHovered(true)}
      onMouseLeave={() => !isMobileView && setIsHovered(false)}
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
          border: isSelected
            ? '4px solid var(--imperial-purple-light)'
            : '3px solid rgba(255, 255, 255, 0.3)',
          boxShadow: isSelected
            ? 'var(--imperial-shadow-large), var(--imperial-glow)'
            : 'var(--imperial-shadow-small)',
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
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  // Detect mobile screen
  React.useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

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
      {/* Mobile Build Button */}
      {isMobile && !isMobileMenuOpen && (
        <div style={{
          position: 'absolute',
          bottom: '70px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 1000,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '8px'
        }}>
          {selectedTileType && (
            <div style={{
              background: 'rgba(255, 209, 102, 0.95)',
              color: '#4A0C6A',
              padding: '4px 12px',
              borderRadius: '12px',
              fontSize: '13px',
              fontWeight: 'bold',
              textTransform: 'uppercase',
              boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
              whiteSpace: 'nowrap',
              border: '1px solid white',
              animation: 'fadeIn 0.3s ease-out'
            }}>
              {TILE_NAMES[selectedTileType]}
            </div>
          )}
          <button
            onClick={() => setIsMobileMenuOpen(true)}
            className="imperial-button"
            style={{
              padding: '12px 40px',
              fontSize: '20px',
              borderRadius: '30px',
              background: selectedTileType ? 'var(--imperial-purple-medium)' : 'rgba(42, 40, 50, 1)',
              borderColor: selectedTileType ? 'var(--imperial-white)' : 'rgba(255, 255, 255, 0.3)',
              boxShadow: 'var(--imperial-shadow-large), var(--imperial-glow)',
              letterSpacing: '2px'
            }}
          >
            BUILD
          </button>
        </div>
      )}

      {/* Mobile Selection Menu */}
      {isMobile && isMobileMenuOpen && (
        <div className="imperial-backdrop" style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          zIndex: 5000,
          display: 'flex',
          flexDirection: 'column',
          padding: '16px',
          boxSizing: 'border-box'
        }}>
          <div className="imperial-panel" style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            padding: '16px',
            overflow: 'hidden'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 className="imperial-title" style={{ margin: 0, fontSize: '22px' }}>Buildings</h2>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="imperial-button"
                style={{ padding: '8px 16px', fontSize: '14px' }}
              >
                Close
              </button>
            </div>

            <div className="imperial-menu" style={{
              display: 'flex',
              gap: '8px',
              padding: '8px',
              justifyContent: 'center',
              flexWrap: 'wrap'
            }}>
              {Object.keys(tileCategories).map(category => (
                <button
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={`imperial-menu-item ${activeCategory === category ? 'active' : ''}`}
                  style={{ 
                    padding: '10px 16px', 
                    fontSize: '15px',
                    textTransform: 'uppercase',
                    letterSpacing: '1px'
                  }}
                >
                  {category}
                </button>
              ))}
            </div>

            <div style={{
              flex: 1,
              overflowY: 'auto',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
              gap: '20px',
              padding: '10px'
            }}>
              {currentTileTypes.map(tileType => (
                <div key={tileType} onClick={() => {
                  setSelectedTileType(tileType);
                  setIsMobileMenuOpen(false);
                }} style={{ 
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px'
                }}>
                  <div style={{ position: 'relative' }}>
                    <TileCard
                      tileType={tileType}
                      isSelected={selectedTileType === tileType}
                      onClick={() => {}} // Handle click in parent div
                      tileCounts={tileCounts}
                      resources={resources}
                      allStructuresUnlocked={allStructuresUnlocked}
                      isMobileView={true}
                    />
                  </div>
                  <div style={{
                    color: 'white',
                    fontSize: '13px',
                    textAlign: 'center',
                    fontWeight: 'bold',
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    textShadow: '0 2px 4px rgba(0,0,0,0.5)'
                  }}>
                    {TILE_NAMES[tileType]}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Desktop UI */}
      {!isMobile && (
        <>
          {/* Category Menu */}
          <div className="imperial-menu" style={{
            position: 'absolute',
            bottom: '250px',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            gap: '10px',
            zIndex: 101,
            padding: '10px'
          }}>
            {Object.keys(tileCategories).map(category => (
              <button
                key={category}
                onClick={() => handleCategoryChange(category)}
                className={`imperial-menu-item ${activeCategory === category ? 'active' : ''}`}
                style={{
                  padding: '10px 20px',
                  letterSpacing: '1px'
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
      )}
    </>
  );
};

export default TileCards;