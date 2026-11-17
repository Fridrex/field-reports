import { Pressable, StyleSheet, Text } from 'react-native';

type Props = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  tone?: 'primary' | 'secondary' | 'danger';
};

export function ReportButton({ label, onPress, disabled = false, tone = 'primary' }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, styles[tone], (pressed || disabled) && styles.faded]}
    >
      <Text style={[styles.text, tone === 'primary' && styles.white, tone === 'danger' && styles.red]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 48, borderRadius: 12, padding: 12, justifyContent: 'center' },
  primary: { backgroundColor: '#225543' },
  secondary: { backgroundColor: '#dceee1' },
  danger: { backgroundColor: '#fae5e2' },
  faded: { opacity: 0.7 },
  text: { fontSize: 16, color: '#183329', fontWeight: '700', textAlign: 'center' },
  white: { color: '#fff' },
  red: { color: '#8b2119' },
});
