import React from 'react';
import {
  Activity,
  Brain,
  Clock,
  Ear,
  Footprints,
  Hand,
  MessageCircle,
  Puzzle,
  Smile,
  Users,
  Utensils,
} from 'lucide-react';
import { DomainId } from '../../types';

interface DomainIconProps {
  domainId: DomainId;
  className?: string;
}

/**
 * Crisp inline SVG domain icons (zero external icon-font CDN dependency).
 * Works reliably offline on Chrome Android and Safari iOS.
 */
export const MobileDomainIcon: React.FC<DomainIconProps> = ({
  domainId,
  className = 'w-5 h-5',
}) => {
  switch (domainId) {
    case 'communication':
      return <MessageCircle className={className} aria-hidden="true" />;
    case 'understanding':
      return <Ear className={className} aria-hidden="true" />;
    case 'social':
      return <Users className={className} aria-hidden="true" />;
    case 'play':
      return <Puzzle className={className} aria-hidden="true" />;
    case 'movement':
      return <Footprints className={className} aria-hidden="true" />;
    case 'fine_motor':
      return <Hand className={className} aria-hidden="true" />;
    case 'sensory':
      return <Brain className={className} aria-hidden="true" />;
    case 'feeding':
      return <Utensils className={className} aria-hidden="true" />;
    case 'behaviour':
      return <Smile className={className} aria-hidden="true" />;
    case 'routines':
      return <Clock className={className} aria-hidden="true" />;
    default:
      return <Activity className={className} aria-hidden="true" />;
  }
};
