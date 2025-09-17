import React from 'react';
import { RESOURCE_TYPES } from '../utils/gameConstants';

const ResourceDisplay = React.forwardRef(({ resources, resourcesPerSecond, baseResourcesPerSecond, woodBonusPercent, stoneBonusPercent, metalBonusPercent, onReset }, ref) => {
  const resourceIcons = {
    [RESOURCE_TYPES.WOOD]: '🌳',
    [RESOURCE_TYPES.STONE]: '🪨',
    [RESOURCE_TYPES.METAL]: '⚙️',
    [RESOURCE_TYPES.GOLD]: '🪙'
  };

  const resourceNames = {
    [RESOURCE_TYPES.WOOD]: 'Wood',
    [RESOURCE_TYPES.STONE]: 'Stone',
    [RESOURCE_TYPES.METAL]: 'Metal',
    [RESOURCE_TYPES.GOLD]: 'Gold'
  };

  return (
    <div ref={ref} style={{
      position: 'absolute',
      top: '10px',
      left: '50%',
      transform: 'translateX(-50%)',
      background: 'rgba(0, 0, 0, 0.8)',
      color: 'white',
      padding: 'clamp(8px, 2vw, 15px) clamp(12px, 3vw, 25px)',
      borderRadius: '10px',
      display: 'flex',
      alignItems: 'center',
      gap: 'clamp(8px, 2vw, 20px)',
      zIndex: 100,
      backdropFilter: 'blur(10px)',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      flexWrap: 'wrap',
      justifyContent: 'center',
      maxWidth: '95vw',
      width: 'auto'
    }}>
      {Object.entries(resources).map(([resourceType, amount]) => (
        <div key={resourceType} style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'clamp(4px, 1vw, 8px)',
          fontSize: 'clamp(12px, 2.5vw, 16px)',
          fontWeight: 'bold',
          minWidth: 'fit-content'
        }}>
          <span style={{ fontSize: 'clamp(16px, 3vw, 20px)' }}>
            {resourceIcons[resourceType]}
          </span>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <span style={{ whiteSpace: 'nowrap' }}>
              <span className="resource-name-desktop">{resourceNames[resourceType]}: </span>
              <span className="resource-name-mobile" style={{ display: 'none' }}>
                {resourceNames[resourceType].charAt(0)}:
              </span>
              {amount}
            </span>
            {resourcesPerSecond[resourceType] > 0 && (
              <span style={{
                fontSize: 'clamp(10px, 2vw, 12px)',
                color: '#90EE90',
                fontWeight: 'normal',
                whiteSpace: 'nowrap'
              }}>
                +{Math.round(resourcesPerSecond[resourceType])}/s
                {resourceType === RESOURCE_TYPES.WOOD && woodBonusPercent > 0 && (
                  <span style={{ color: '#FFD700' }}>
                    {' '}(+{woodBonusPercent}%)
                  </span>
                )}
                {resourceType === RESOURCE_TYPES.STONE && stoneBonusPercent > 0 && (
                  <span style={{ color: '#3498DB' }}>
                    {' '}(+{stoneBonusPercent}%)
                  </span>
                )}
                {resourceType === RESOURCE_TYPES.METAL && metalBonusPercent > 0 && (
                  <span style={{ color: '#9B59B6' }}>
                    {' '}(+{metalBonusPercent}%)
                  </span>
                )}
              </span>
            )}
          </div>
        </div>
      ))}

      <button
        onClick={onReset}
        style={{
          background: '#ff4444',
          color: 'white',
          border: 'none',
          padding: 'clamp(6px, 1.5vw, 8px) clamp(12px, 3vw, 16px)',
          borderRadius: '5px',
          cursor: 'pointer',
          fontWeight: 'bold',
          marginLeft: 'clamp(8px, 2vw, 20px)',
          fontSize: 'clamp(12px, 2.5vw, 14px)',
          whiteSpace: 'nowrap'
        }}
      >
        Reset
      </button>
    </div>
  );
});

export default ResourceDisplay;