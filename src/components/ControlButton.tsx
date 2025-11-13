import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

type ControlButtonProps = {
  icon: string;
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
};

export default function ControlButton({
  icon,
  label,
  onPress,
  variant = 'secondary',
  disabled,
}: ControlButtonProps) {
  const isPrimary = variant === 'primary';
  const isDanger = variant === 'danger';

  const gradientColors =
    isPrimary ? ['#38bdf8', '#2563eb'] : isDanger ? ['#f87171', '#ef4444'] : undefined;

  const circle =
    gradientColors != null ? (
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 1 }}
        end={{ x: 1, y: 0 }}
        style={styles.controlCircle}
      >
        <Text style={styles.controlIcon}>{icon}</Text>
      </LinearGradient>
    ) : (
      <View style={[styles.controlCircle, styles.controlCircleSecondary]}>
        <Text style={styles.controlIcon}>{icon}</Text>
      </View>
    );

  const content = (
    <View style={styles.controlButton}>
      {circle}
      <Text style={styles.controlButtonLabel}>{label}</Text>
    </View>
  );

  if (disabled) {
    return <View style={[styles.controlButtonContainer, { opacity: 0.4 }]}>{content}</View>;
  }

  return (
    <TouchableOpacity style={styles.controlButtonContainer} onPress={onPress} activeOpacity={0.8}>
      {content}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  controlButtonContainer: {
    alignItems: 'center',
    width: 80,
  },
  controlButton: {
    alignItems: 'center',
  },
  controlCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  controlCircleSecondary: {
    backgroundColor: 'rgba(148,163,184,0.22)',
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.25)',
  },
  controlIcon: {
    fontSize: 28,
    color: '#f8fafc',
  },
  controlButtonLabel: {
    color: '#e2e8f0',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
});

