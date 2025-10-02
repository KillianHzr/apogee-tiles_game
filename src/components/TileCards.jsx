import React, { useState, useEffect, useRef, useCallback } from 'react';
import { TILE_TYPES, TILE_COLORS, TILE_NAMES, TILE_DESCRIPTIONS, MAX_TILES_PER_TYPE, RESOURCE_TYPES } from '../utils/gameConstants';
import { calculateTileCost } from '../utils/costCalculations';
import { isUnlocked, calculateStructureRequirement } from '../utils/unlockConditions';
import { RESOURCE_ICONS, TILE_ICONS, SvgIcon } from '../assets/icons/index.jsx';

const TileCard = ({ tileType, isSelected, onClick, tileCounts, resources, uniformHeight, onHeightMeasured, allStructuresUnlocked }) => {
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef(null);

  const currentCount = tileCounts[tileType] || 0;
  const maxCount = MAX_TILES_PER_TYPE[tileType];
  const cost = calculateTileCost(tileType, currentCount);
  const unlocked = isUnlocked(tileType, resources, tileCounts, allStructuresUnlocked);
  const atMaxCapacity = currentCount >= maxCount;

  const resourceIcons = RESOURCE_ICONS;

  // Get structure requirement if applicable
  const structureReq = calculateStructureRequirement(tileType, currentCount);

  const cardWidth = 'clamp(120px, 12vw, 140px)';

  // Measure card height only when it mounts
  useEffect(() => {
    if (cardRef.current && onHeightMeasured) {
      const height = cardRef.current.scrollHeight;
      onHeightMeasured(tileType, height);
    }
  }, [tileType, onHeightMeasured]);

  const getTileIcon = () => {
    return TILE_ICONS[tileType] || TILE_ICONS[TILE_TYPES.EMPTY];
  };

  return (
    <div
      style={{
        width: cardWidth,
        height: uniformHeight || 'auto',
        position: 'relative',
        minHeight: uniformHeight ? uniformHeight : 'auto'
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={() => setIsHovered(true)}
      onTouchEnd={() => setTimeout(() => setIsHovered(false), 2000)}
      onClick={() => {
        if (unlocked && !atMaxCapacity) {
          // If already selected, deselect it
          if (isSelected) {
            onClick(null);
          } else {
            onClick(tileType);
          }
        }
      }}
    >
      {/* Card */}
      <div
        ref={cardRef}
        style={{
          width: '100%',
          height: uniformHeight || 'auto',
          background: 'white',
          borderRadius: '16px',
          boxShadow: isHovered ? '0 20px 40px rgba(0, 0, 0, 0.4)' : '0 8px 16px rgba(0, 0, 0, 0.2)',
          cursor: unlocked && !atMaxCapacity ? 'pointer' : 'not-allowed',
          border: isSelected ? '5px solid #FFD166' : `4px solid ${(unlocked && !atMaxCapacity) ? TILE_COLORS[tileType] : 'rgba(0, 0, 0, 0.1)'}`,
          filter: (unlocked && !atMaxCapacity) ? 'none' : 'grayscale(70%) brightness(0.7)',
          display: 'flex',
          flexDirection: 'column',
          overflow: uniformHeight ? 'hidden' : 'visible',
          transition: 'all 0.3s ease-out'
        }}
      >
        {/* Header with tile color */}
        <div style={{
          height: '50px',
          background: `linear-gradient(135deg, ${(unlocked && !atMaxCapacity) ? TILE_COLORS[tileType] : '#666666'}, ${(unlocked && !atMaxCapacity) ? TILE_COLORS[tileType] + 'DD' : '#555555'})`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontSize: '24px',
          fontWeight: 'bold'
        }}>
          <SvgIcon
            src={getTileIcon()}
            alt={TILE_NAMES[tileType]}
            size={24}
            isWhite={!unlocked}
          />
        </div>

        {/* Content */}
        <div style={{
          flex: 1,
          padding: '12px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between'
        }}>
          {/* Title */}
          <div style={{
            fontSize: 'clamp(12px, 2vw, 14px)',
            fontWeight: 'bold',
            color: '#333',
            textAlign: 'center',
            marginBottom: '8px',
            lineHeight: '1.2'
          }}>
            {TILE_NAMES[tileType]}
          </div>

          {/* Count */}
          <div style={{
            fontSize: 'clamp(10px, 1.8vw, 12px)',
            color: '#666',
            textAlign: 'center',
            marginBottom: '8px'
          }}>
            {maxCount === Infinity ? `Count: ${currentCount || 0}` : `${currentCount || 0}/${maxCount}`}
          </div>

          {/* Always visible content */}
          <div style={{
            fontSize: '11px',
            color: '#444',
            lineHeight: '1.3'
          }}>
            {/* Description */}
            <div style={{ marginBottom: '8px', fontSize: '10px' }}>
              {TILE_DESCRIPTIONS[tileType]}
            </div>

            {/* Structure Requirements */}
            {structureReq && !allStructuresUnlocked && (
              <div style={{ marginBottom: '8px' }}>
                <div style={{ fontWeight: 'bold', marginBottom: '3px', fontSize: '10px' }}>Requires:</div>
                <div style={{
                  color: tileCounts[structureReq.type] >= structureReq.count ? '#22c55e' : '#ef4444',
                  fontSize: '10px'
                }}>
                  {structureReq.count} {TILE_NAMES[structureReq.type]}
                </div>
              </div>
            )}

            {/* Costs */}
            <div>
              {Object.keys(cost).length > 0 ? (
                <div>
                  <div style={{ fontWeight: 'bold', marginBottom: '3px', fontSize: '10px' }}>Cost:</div>
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gridTemplateRows: '1fr 1fr',
                    gap: '2px',
                    gridAutoFlow: 'column' // Fill first column, then second column
                  }}>
                    {Object.entries(cost).map(([resourceType, amount]) => (
                      <div key={resourceType} style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '3px',
                        color: resources[resourceType] >= amount ? '#22c55e' : '#ef4444',
                        fontSize: '10px'
                      }}>
                        <SvgIcon
                          src={resourceIcons[resourceType]}
                          alt={resourceType}
                          size={12}
                          isWhite={false}
                        />
                        <span>{amount || 0}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div style={{ fontWeight: 'bold', color: '#22c55e', fontSize: '10px' }}>
                  Free!
                </div>
              )}

              {atMaxCapacity && (
                <div style={{
                  marginTop: '3px',
                  color: '#ef4444',
                  fontWeight: 'bold',
                  fontSize: '9px'
                }}>
                  MAX REACHED
                </div>
              )}

            </div>
          </div>
        </div>
      </div>

    </div>
  );
};

const TileCards = ({ selectedTileType, setSelectedTileType, tileCounts, resources, allStructuresUnlocked }) => {
  const [cardHeights, setCardHeights] = useState({});
  const [uniformHeight, setUniformHeight] = useState(null);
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

  // Handle height measurement from cards
  const handleHeightMeasured = useCallback((tileType, height) => {
    setCardHeights(prev => {
      // Only update if height actually changed
      if (prev[tileType] === height) {
        return prev;
      }
      return { ...prev, [tileType]: height };
    });
  }, []);

  // Handle category switching with smooth transitions
  const handleCategoryChange = (newCategory) => {
    if (newCategory === activeCategory || isTransitioning) return;

    // Deselect current tile when changing category
    setSelectedTileType(null);

    setIsTransitioning(true);

    // After animation completes, switch category
    setTimeout(() => {
      setActiveCategory(newCategory);
      setCardHeights({}); // Reset heights for new category
      setUniformHeight(null);

      // Immediately start showing new cards
      setIsTransitioning(false);
    }, 300); // Wait for full slide down animation
  };

  // Update uniform height when card heights change
  useEffect(() => {
    const relevantHeights = currentTileTypes.map(type => cardHeights[type]).filter(h => h > 0);
    if (relevantHeights.length === currentTileTypes.length) {
      const maxHeight = Math.max(...relevantHeights);
      if (maxHeight !== uniformHeight) {
        setUniformHeight(maxHeight);
      }
    }
  }, [cardHeights, currentTileTypes, uniformHeight]);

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
        zIndex: 100,
        padding: 'clamp(5px, 2vw, 20px)',
        maxWidth: '100vw',
        overflowX: 'auto',
        overflowY: 'visible',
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
            uniformHeight={uniformHeight}
            onHeightMeasured={handleHeightMeasured}
            allStructuresUnlocked={allStructuresUnlocked}
          />
        ))}
      </div>
    </>
  );
};

export default TileCards;