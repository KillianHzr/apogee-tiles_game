import { TILE_TYPES, RESOURCE_TYPES } from '../../utils/gameConstants.js';

// Import all SVG icons with explicit URL import
import woodSvg from './wood.svg?url';
import stoneSvg from './stone.svg?url';
import metalSvg from './metal.svg?url';
import goldSvg from './gold.svg?url';
import sawmillSvg from './sawmill.svg?url';
import mineSvg from './mine.svg?url';
import forgeSvg from './forge.svg?url';
import houseSvg from './house.svg?url';
import villageSvg from './village.svg?url';
import citySvg from './city.svg?url';
import castleSvg from './castle.svg?url';
import empireSvg from './empire.svg?url';
import emptySvg from './empty.svg?url';

// Resource icons mapping
export const RESOURCE_ICONS = {
  [RESOURCE_TYPES.WOOD]: woodSvg,
  [RESOURCE_TYPES.STONE]: stoneSvg,
  [RESOURCE_TYPES.METAL]: metalSvg,
  [RESOURCE_TYPES.GOLD]: goldSvg
};

// Tile icons mapping
export const TILE_ICONS = {
  [TILE_TYPES.EMPTY]: emptySvg,
  [TILE_TYPES.WOOD_PRODUCER]: woodSvg,
  [TILE_TYPES.STONE_PRODUCER]: stoneSvg,
  [TILE_TYPES.METAL_PRODUCER]: metalSvg,
  [TILE_TYPES.GOLD_PRODUCER]: goldSvg,
  [TILE_TYPES.PARK]: sawmillSvg,
  [TILE_TYPES.QUARRY]: mineSvg,
  [TILE_TYPES.FOUNDRY]: forgeSvg,
  [TILE_TYPES.HOUSE]: houseSvg,
  [TILE_TYPES.VILLAGE]: villageSvg,
  [TILE_TYPES.CITY]: citySvg,
  [TILE_TYPES.CASTLE]: castleSvg,
  [TILE_TYPES.EMPIRE]: empireSvg
};

// Simple color filters
const makeBlack = () => 'brightness(0) saturate(100%)';
const makeWhite = () => 'brightness(0) saturate(100%) invert(1)';
const makePurple = () => 'brightness(0) saturate(100%) invert(38%) sepia(84%) saturate(1685%) hue-rotate(245deg) brightness(93%) contrast(90%)';

// Helper component to render SVG icons with simple black/white coloring
export const SvgIcon = ({ src, alt, size = 24, className = '', style = {}, isWhite = false, isPurple = false }) => {
  let iconStyle = {
    width: size,
    height: size,
    display: 'inline-block',
    verticalAlign: 'middle',
    ...style
  };

  // Apply black, white or purple filter
  if (isPurple) {
    iconStyle.filter = makePurple();
  } else if (isWhite) {
    iconStyle.filter = makeWhite();
  } else {
    iconStyle.filter = makeBlack();
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      style={iconStyle}
    />
  );
};