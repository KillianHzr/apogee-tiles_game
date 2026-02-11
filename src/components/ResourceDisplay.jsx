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
      padding: '8px 12px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      zIndex: 100,
      flexWrap: 'nowrap',
      justifyContent: 'center',
      maxWidth: '98vw',
      width: 'auto',
      background: 'var(--selected-tile-color, rgba(42, 40, 50, 1))',
      borderRadius: '0 0 16px 16px',
      transition: 'background 0.3s ease-out'
    }}>
      {Object.entries(resources).map(([resourceType, amount]) => (
        <div key={resourceType} style={{
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          fontSize: 'clamp(11px, 2.8vw, 15px)',
          fontWeight: 'bold',
          minWidth: 'fit-content',
          padding: '4px 8px',
          background: 'rgba(42, 40, 50, 0.6)',
          borderRadius: '6px',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          flex: '1 1 auto'
        }}>
          <SvgIcon
            src={resourceIcons[resourceType]}
            alt={resourceType}
            size={18}
            isWhite={true}
            className="imperial-resource-icon"
            style={{
              width: 'clamp(14px, 3.5vw, 18px)',
              height: 'clamp(14px, 3.5vw, 18px)'
            }}
          />
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <span className="imperial-resource-value" style={{ whiteSpace: 'nowrap', lineHeight: '1.2' }}>
              {amount}
            </span>
            {resourcesPerSecond[resourceType] > 0 && (
              <span style={{
                fontSize: 'clamp(8px, 2vw, 10px)',
                color: '#90EE90',
                fontWeight: 'normal',
                whiteSpace: 'nowrap',
                textShadow: '0 0 4px rgba(144, 238, 144, 0.5)',
                lineHeight: '1'
              }}>
                +{Math.round(resourcesPerSecond[resourceType])}/s
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
});

export default ResourceDisplay;