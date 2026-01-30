import { TouchableOpacity, type TouchableOpacityProps, ActivityIndicator } from 'react-native';

import { useThemeColor } from '@/hooks/use-theme-color';
import { ThemedText } from './themed-text';

export type ThemedButtonProps = TouchableOpacityProps & {
  lightColor?: string;
  darkColor?: string;
  loading?: boolean;
  children?: React.ReactNode;
};

export function ThemedButton({ 
  style, 
  lightColor, 
  darkColor, 
  disabled,
  loading,
  children,
  ...otherProps 
}: ThemedButtonProps) {
  const backgroundColor = useThemeColor(
    { light: lightColor || '#007AFF', dark: darkColor || '#0A84FF' }, 
    'tint'
  );

  return (
    <TouchableOpacity
      style={[
        {
          backgroundColor: disabled ? '#ccc' : backgroundColor,
          opacity: disabled ? 0.6 : 1,
        },
        style,
      ]}
      disabled={disabled || loading}
      {...otherProps}
    >
      {loading ? (
        <ActivityIndicator color="#fff" />
      ) : (
        children
      )}
    </TouchableOpacity>
  );
}

