export interface TooltipConfig {
  id: string;
  target: string;
  title: string;
  message: string;
  position: 'top' | 'bottom' | 'left' | 'right';
  actionButton?: {
    text: string;
    route?: string;
    action?: () => void;
  };
  duration?: number; // u milisekundama, default 8000
  illustration?: 'backpack' | 'map' | 'mountain' | 'compass' | 'cart' | 'message';
}

export interface TooltipState {
  [tooltipId: string]: boolean; 
}