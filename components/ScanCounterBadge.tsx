import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

interface ScanCounterBadgeProps {
  count: number;
}

export default function ScanCounterBadge({ count }: ScanCounterBadgeProps) {
  const theme = useTheme();

  return (
    <View style={[styles.badge, { backgroundColor: theme.badgeBackground }]}>
      <Text style={[styles.text, { color: theme.background }]}>{count}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    position: 'absolute',
    top: 16,
    right: 16,
    minWidth: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  text: {
    fontSize: 20,
    fontWeight: 'bold',
  },
});
