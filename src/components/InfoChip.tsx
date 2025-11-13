import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';

type InfoChipProps = {
  icon: string;
  text: string;
  subtle?: boolean;
  style?: StyleProp<ViewStyle>;
};

export default function InfoChip({ icon, text, subtle, style }: InfoChipProps) {
  return (
    <View style={[styles.infoChip, subtle && styles.infoChipSubtle, style]}>
      <Text style={styles.infoChipIcon}>{icon}</Text>
      <Text style={[styles.infoChipText, subtle && styles.infoChipTextSubtle]} numberOfLines={1}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  infoChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 18,
    backgroundColor: 'rgba(15,23,42,0.78)',
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.2)',
    marginRight: 12,
    marginBottom: 8,
    flexShrink: 1,
  },
  infoChipSubtle: {
    backgroundColor: 'rgba(148,163,184,0.18)',
    borderColor: 'rgba(226,232,240,0.12)',
  },
  infoChipIcon: {
    fontSize: 14,
    marginRight: 8,
    color: '#f8fafc',
  },
  infoChipText: {
    color: '#f8fafc',
    fontSize: 12,
    fontWeight: '500',
  },
  infoChipTextSubtle: {
    color: 'rgba(226,232,240,0.9)',
  },
});

