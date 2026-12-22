import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { useShellEdges } from '@/components/shell/shell-edges';
import { Space } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { getDeviceLayout, getHomeContentMaxWidth } from '@/lib/layout';

interface ScreenProps {
  children: ReactNode;
  scroll?: boolean;
  avoidKeyboard?: boolean;
  edges?: readonly Edge[];
}

export function Screen({ children, scroll = false, avoidKeyboard = false, edges }: ScreenProps) {
  const theme = useTheme();
  const shellEdges = useShellEdges();
  const resolvedEdges = edges ?? shellEdges ?? (['top', 'right', 'bottom', 'left'] as const);
  const { width, height } = useWindowDimensions();
  const layout = getDeviceLayout(width, height);
  const isTablet = layout === 'tablet';
  const contentStyle = [
    styles.content,
    {
      maxWidth: getHomeContentMaxWidth(layout),
      paddingHorizontal: isTablet ? Space[6] : Space[5],
      paddingTop: isTablet ? Space[6] : Space[5],
      paddingBottom: isTablet ? Space[8] : Space[16],
    },
  ];

  const body = scroll ? (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={contentStyle}
      style={styles.fill}>
      {children}
    </ScrollView>
  ) : (
    <View style={[contentStyle, styles.fill]}>{children}</View>
  );

  const safe = (
    <SafeAreaView edges={resolvedEdges} style={[styles.fill, { backgroundColor: theme.background }]}>
      {body}
    </SafeAreaView>
  );

  if (!avoidKeyboard) {
    return safe;
  }

  return (
    <KeyboardAvoidingView
      style={[styles.fill, { backgroundColor: theme.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {safe}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
    width: '100%',
  },
  content: {
    alignSelf: 'center',
    flexGrow: 1,
    width: '100%',
    maxWidth: '100%',
  },
});
