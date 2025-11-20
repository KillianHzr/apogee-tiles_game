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
      color: 'white',
      padding: 'clamp(10px, 2vw, 16px) clamp(16px, 3vw, 30px)',
      display: 'flex',
      alignItems: 'center',
      gap: 'clamp(10px, 2vw, 24px)',
      zIndex: 100,
      flexWrap: 'wrap',
      justifyContent: 'center',
      maxWidth: '95vw',
      width: 'auto',
      background: 'var(--selected-tile-color, rgba(42, 40, 50, 1))',
      borderRadius: '0 0 16px 16px',
      transition: 'background 0.3s ease-out'
    }}>
      {Object.entries(resources).map(([resourceType, amount]) => (
        <div key={resourceType} style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'clamp(5px, 1vw, 10px)',
          fontSize: 'clamp(13px, 2.5vw, 17px)',
          fontWeight: 'bold',
          minWidth: 'fit-content',
          padding: '6px 10px',
          background: 'rgba(42, 40, 50, 1)',
          borderRadius: '8px',
          border: '1px solid rgba(255, 255, 255, 0.2)'
        }}>
          <SvgIcon
            src={resourceIcons[resourceType]}
            alt={resourceType}
            size={20}
            isPurple={true}
            className="imperial-resource-icon"
            style={{
              width: 'clamp(18px, 3vw, 22px)',
              height: 'clamp(18px, 3vw, 22px)'
            }}
          />
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <span className="imperial-resource-value" style={{ whiteSpace: 'nowrap' }}>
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
                whiteSpace: 'nowrap',
                textShadow: '0 0 8px rgba(144, 238, 144, 0.5)'
              }}>
                +{Math.round(resourcesPerSecond[resourceType])}/s
                {resourceType === RESOURCE_TYPES.WOOD && woodBonusPercent > 0 && (
                  <span className="imperial-resource-bonus">
                    {' '}(+{woodBonusPercent}%)
                  </span>
                )}
                {resourceType === RESOURCE_TYPES.STONE && stoneBonusPercent > 0 && (
                  <span className="imperial-resource-bonus">
                    {' '}(+{stoneBonusPercent}%)
                  </span>
                )}
                {resourceType === RESOURCE_TYPES.METAL && metalBonusPercent > 0 && (
                  <span className="imperial-resource-bonus">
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