import React from 'react';
import Svg, { Path, Circle, Rect, Ellipse } from 'react-native-svg';

interface SvgIconProps {
  name: string;
  size?: number;
  color?: string;
  className?: string;
}

export const SvgIcon: React.FC<SvgIconProps> = ({
  name,
  size = 24,
  color = '#111827',
  className = '',
}) => {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: color,
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className,
  };

  switch (name) {
    case 'home':
      return (
        <Svg {...props}>
          <Path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <Path d="M9 22V12h6v10" />
        </Svg>
      );
    case 'chart':
      return (
        <Svg {...props}>
          <Path d="M3 3v18h18" />
          <Path d="m19 9-5 5-4-4-3 3" />
        </Svg>
      );
    case 'plus':
      return (
        <Svg {...props}>
          <Path d="M5 12h14" />
          <Path d="M12 5v14" />
        </Svg>
      );
    case 'settings':
      return (
        <Svg {...props}>
          <Circle cx="12" cy="12" r="3" />
          <Path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </Svg>
      );
    case 'bell':
      return (
        <Svg {...props}>
          <Path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <Path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </Svg>
      );
    case 'user':
      return (
        <Svg {...props}>
          <Path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
          <Circle cx="12" cy="7" r="4" />
        </Svg>
      );
    case 'chevron-left':
      return (
        <Svg {...props}>
          <Path d="m15 18-6-6 6-6" />
        </Svg>
      );
    case 'chevron-right':
      return (
        <Svg {...props}>
          <Path d="m9 18 6-6-6-6" />
        </Svg>
      );
    case 'sync':
      return (
        <Svg {...props}>
          <Path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
        </Svg>
      );
    case 'trash':
      return (
        <Svg {...props}>
          <Path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
          <Path d="M10 11v6M14 11v6" />
        </Svg>
      );
    case 'edit':
      return (
        <Svg {...props}>
          <Path d="M12 20h9" />
          <Path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
        </Svg>
      );
    case 'calendar':
      return (
        <Svg {...props}>
          <Rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
          <Path d="M16 2v4M8 2v4M3 10h18" />
        </Svg>
      );
    case 'tag':
      return (
        <Svg {...props}>
          <Path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z" />
          <Path d="M7 7h.01" />
        </Svg>
      );
    case 'logout':
      return (
        <Svg {...props}>
          <Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
        </Svg>
      );
    case 'check':
      return (
        <Svg {...props}>
          <Path d="m20 6-11 11-5-5" />
        </Svg>
      );
    case 'lock':
      return (
        <Svg {...props}>
          <Rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
          <Path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </Svg>
      );
    case 'receipt':
      return (
        <Svg {...props}>
          <Path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z" />
          <Path d="M16 8H8M16 12H8M12 16H8" />
        </Svg>
      );
    case 'search':
      return (
        <Svg {...props}>
          <Circle cx="11" cy="11" r="8" />
          <Path d="m21 21-4.3-4.3" />
        </Svg>
      );
    case 'filter':
      return (
        <Svg {...props}>
          <Path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z" />
        </Svg>
      );
    case 'database':
      return (
        <Svg {...props}>
          <Ellipse cx="12" cy="5" rx="9" ry="3" />
          <Path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
          <Path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3" />
        </Svg>
      );
    case 'document-text':
      return (
        <Svg {...props}>
          <Path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
          <Path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" />
        </Svg>
      );
    case 'eye':
      return (
        <Svg {...props}>
          <Path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
          <Circle cx="12" cy="12" r="3" />
        </Svg>
      );
    case 'arrow-up-right':
      return (
        <Svg {...props}>
          <Path d="M7 17 17 7M7 7h10v10" />
        </Svg>
      );
    case 'arrow-down-left':
      return (
        <Svg {...props}>
          <Path d="m17 7-10 10M17 17H7V7" />
        </Svg>
      );
    default:
      // Fallback: question mark info icon
      return (
        <Svg {...props}>
          <Circle cx="12" cy="12" r="10" />
          <Path d="M12 16v-4M12 8h.01" />
        </Svg>
      );
  }
};
