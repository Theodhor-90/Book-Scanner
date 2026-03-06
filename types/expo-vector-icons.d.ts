declare module '@expo/vector-icons' {
  import { ComponentType } from 'react';

  interface IconProps {
    name: string;
    size?: number;
    color?: string;
  }

  export const Ionicons: ComponentType<IconProps>;
}
