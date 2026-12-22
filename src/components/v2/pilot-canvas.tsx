import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { useShellEdges } from '@/components/shell/shell-edges';
import { Space } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { getDeviceLayout, getHomeContentMaxWidth } from '@/lib/layout';

interface PilotCanvasProps {
  children: ReactNode;
}

export function PilotCanvas({ children }: PilotCanvasProps) {
  const theme = useTheme();
  const shellEdges = useShellEdges();
  const edges = (shellEdges ?? (['top', 'right', 'bottom', 'left'] as const)) as readonly Edge[];
  const { width, height } = useWindowDimensions();
  const layout = getDeviceLayout(width, height);
  const tablet = layout === 'tablet';

  return (
    <SafeAreaView edges={edges} style={[styles.fill, { backgroundColor: theme.background }]}>
      <KeyboardAvoidingView
        style={styles.fill}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.content,
            {
              maxWidth: getHomeContentMaxWidth(layout),
              paddingHorizontal: tablet ? Space[8] : Space[6],
              paddingTop: Space[5],
              paddingBottom: tablet ? Space[8] : Space[12],
            },
          ]}>
          <View style={styles.stack}>{children}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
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
  },
  stack: {
    width: '100%',
    gap: Space[6],
  },
});
