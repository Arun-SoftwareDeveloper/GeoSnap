import { useWindowDimensions } from 'react-native';

export function useResponsiveLayout() {
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const shortestSide = Math.min(width, height);
  const isTablet = shortestSide >= 600 || width >= 768;

  return {
    width,
    height,
    isLandscape,
    isTablet,
  };
}
