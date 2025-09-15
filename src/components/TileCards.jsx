import React, { useState } from 'react';
import { TILE_TYPES, TILE_COLORS, TILE_NAMES, TILE_DESCRIPTIONS, MAX_TILES_PER_TYPE, RESOURCE_TYPES } from '../utils/gameConstants';
import { calculateTileCost } from '../utils/costCalculations';
import { isUnlocked, calculateStructureRequirement } from '../utils/unlockConditions';

const TileCard = ({ tileType, isSelected, onClick, tileCounts, resources }) => {
  const [isHovered, setIsHovered] = useState(false);

  const currentCount = tileCounts[tileType];
  const maxCount = MAX_TILES_PER_TYPE[tileType];
  const cost = calculateTileCost(tileType, currentCount);
  const unlocked = isUnlocked(tileType, resources, tileCounts);
  const atMaxCapacity = currentCount >= maxCount;

  const resourceIcons = {
    [RESOURCE_TYPES.WOOD]: '🌳',
    [RESOURCE_TYPES.STONE]: '🪨',
    [RESOURCE_TYPES.METAL]: '⚙️',
    [RESOURCE_TYPES.GOLD]: '🪙'
  };

  // Get structure requirement if applicable
  const structureReq = calculateStructureRequirement(tileType, currentCount);

  const cardWidth = 'clamp(120px, 12vw, 140px)';
  const cardHeight = 'clamp(160px, 20vh, 200px)';

  const getTileIcon = () => {
    switch(tileType) {
      case TILE_TYPES.WOOD_PRODUCER: return '🌳';
      case TILE_TYPES.STONE_PRODUCER: return '🪨';
      case TILE_TYPES.METAL_PRODUCER: return '⚙️';
      case TILE_TYPES.GOLD_PRODUCER: return '🪙';
      case TILE_TYPES.HOUSE: return '🏠';
      case TILE_TYPES.VILLAGE: return '🏘️';
      case TILE_TYPES.CITY: return '🏙️';
      case TILE_TYPES.CASTLE: return '🏰';
      case TILE_TYPES.EMPIRE: return '👑';
      case TILE_TYPES.EMPTY: return '🌱';
      default: return '❓';
    }
  };

  return (
    <div
      style={{
        width: cardWidth,
        height: cardHeight,
        position: 'relative',
        zIndex: isHovered ? 1000 : 1,
        transition: 'all 0.3s ease-out',
        transform: isHovered ? 'translateY(-5px) scale(1.05)' : 'scale(1)'
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={() => setIsHovered(true)}
      onTouchEnd={() => setTimeout(() => setIsHovered(false), 2000)}
      onClick={() => {
        if (unlocked && !atMaxCapacity) {
          onClick(tileType);
        }
      }}
    >
      {/* Card */}
      <div
        style={{
          width: '100%',
          height: '100%',
          background: 'white',
          borderRadius: '16px',
          boxShadow: isHovered ? '0 20px 40px rgba(0, 0, 0, 0.4)' : '0 8px 16px rgba(0, 0, 0, 0.2)',
          cursor: unlocked && !atMaxCapacity ? 'pointer' : 'not-allowed',
          border: isSelected ? '3px solid #FFD166' : '2px solid rgba(0, 0, 0, 0.1)',
          opacity: unlocked ? 1 : 0.6,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          transition: 'all 0.3s ease-out'
        }}
      >
        {/* Header with tile color */}
        <div style={{
          height: '50px',
          background: `linear-gradient(135deg, ${unlocked ? TILE_COLORS[tileType] : '#666666'}, ${unlocked ? TILE_COLORS[tileType] + 'DD' : '#555555'})`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontSize: '24px',
          fontWeight: 'bold'
        }}>
          {getTileIcon()}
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
            {maxCount === Infinity ? `Count: ${currentCount}` : `${currentCount}/${maxCount}`}
          </div>

          {/* Always visible content */}
          <div style={{
            fontSize: '9px',
            color: '#444',
            lineHeight: '1.2'
          }}>
            {/* Description */}
            <div style={{ marginBottom: '6px', fontSize: '8px' }}>
              {TILE_DESCRIPTIONS[tileType]}
            </div>

            {/* Structure Requirements */}
            {structureReq && (
              <div style={{ marginBottom: '6px' }}>
                <div style={{ fontWeight: 'bold', marginBottom: '2px', fontSize: '8px' }}>Requires:</div>
                <div style={{
                  color: tileCounts[structureReq.type] >= structureReq.count ? '#22c55e' : '#ef4444',
                  fontSize: '8px'
                }}>
                  {structureReq.count} {TILE_NAMES[structureReq.type]}
                </div>
              </div>
            )}

            {/* Costs */}
            <div>
              {Object.keys(cost).length > 0 ? (
                <div>
                  <div style={{ fontWeight: 'bold', marginBottom: '2px', fontSize: '8px' }}>Cost:</div>
                  {Object.entries(cost).map(([resourceType, amount]) => (
                    <div key={resourceType} style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '2px',
                      marginBottom: '1px',
                      color: resources[resourceType] >= amount ? '#22c55e' : '#ef4444',
                      fontSize: '8px'
                    }}>
                      <span>{resourceIcons[resourceType]}</span>
                      <span>{amount}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ fontWeight: 'bold', color: '#22c55e', fontSize: '8px' }}>
                  Free!
                </div>
              )}

              {atMaxCapacity && (
                <div style={{
                  marginTop: '2px',
                  color: '#ef4444',
                  fontWeight: 'bold',
                  fontSize: '7px'
                }}>
                  MAX REACHED
                </div>
              )}

              {!unlocked && (
                <div style={{
                  marginTop: '2px',
                  color: '#ef4444',
                  fontWeight: 'bold',
                  fontSize: '7px'
                }}>
                  LOCKED
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};

const TileCards = ({ selectedTileType, setSelectedTileType, tileCounts, resources }) => {
  const tileTypes = [
    TILE_TYPES.EMPTY,
    TILE_TYPES.WOOD_PRODUCER,
    TILE_TYPES.STONE_PRODUCER,
    TILE_TYPES.METAL_PRODUCER,
    TILE_TYPES.GOLD_PRODUCER,
    TILE_TYPES.HOUSE,
    TILE_TYPES.VILLAGE,
    TILE_TYPES.CITY,
    TILE_TYPES.CASTLE,
    TILE_TYPES.EMPIRE
  ];

  return (
    <div style={{
      position: 'absolute',
      bottom: '0px',
      left: '50%',
      transform: 'translateX(-50%)',
      display: 'flex',
      gap: 'clamp(4px, 1vw, 10px)',
      zIndex: 100,
      padding: 'clamp(5px, 2vw, 20px)',
      maxWidth: '100vw',
      overflowX: 'auto',
      overflowY: 'visible',
      flexWrap: 'nowrap'
    }}>
      {tileTypes.map(tileType => (
        <TileCard
          key={tileType}
          tileType={tileType}
          isSelected={selectedTileType === tileType}
          onClick={setSelectedTileType}
          tileCounts={tileCounts}
          resources={resources}
        />
      ))}
    </div>
  );
};

export default TileCards;