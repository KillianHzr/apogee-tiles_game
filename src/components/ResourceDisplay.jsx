import React from 'react';
import { RESOURCE_TYPES } from '../utils/gameConstants';
import { RESOURCE_ICONS, SvgIcon } from '../assets/icons/index.jsx';

const ResourceDisplay = React.forwardRef(({ resources, resourcesPerSecond, baseResourcesPerSecond, woodBonusPercent, stoneBonusPercent, metalBonusPercent }, ref) => {
  const resourceIcons = RESOURCE_ICONS;

  const resourceNames = {
    [RESOURCE_TYPES.WOOD]: 'Wood',
    [RESOURCE_TYPES.STONE]: 'Stone',
    [RESOURCE_TYPES.METAL]: 'Metal',
    [RESOURCE_TYPES.GOLD]: 'Gold'
  };

  return (
    <div ref={ref} style={{
      position: 'absolute',
      top: '7px',
      left: '50%',
      transform: 'translateX(-50%)',
      background: 'rgba(40, 44, 52, 1)',
      color: 'white',
      padding: 'clamp(8px, 2vw, 15px) clamp(12px, 3vw, 25px)',
      borderRadius: '10px',
      display: 'flex',
      alignItems: 'center',
      gap: 'clamp(8px, 2vw, 20px)',
      zIndex: 100,
      backdropFilter: 'blur(10px)',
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
          <SvgIcon
            src={resourceIcons[resourceType]}
            alt={resourceType}
            size={20}
            isWhite={true}
            style={{
              width: 'clamp(16px, 3vw, 20px)',
              height: 'clamp(16px, 3vw, 20px)'
            }}
          />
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
    </div>
  );
});

export default ResourceDisplay;