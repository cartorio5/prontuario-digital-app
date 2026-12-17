import { type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BrandMark } from '@/components/ui/brand-mark';
import { SurfaceCard } from '@/components/ui/surface-card';
import { Spacing } from '@/constants/theme';
import { getDeviceLayout, type HomeLayout } from '@/lib/layout';

interface AuthScreenProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function authContentMaxWidth(layout: HomeLayout): number {
  return layout === 'tablet' ? 520 : 440;
}

export function AuthScreen({ title, subtitle, children }: AuthScreenProps) {
  const { width, height } = useWindowDimensions();
  const layout = getDeviceLayout(width, height);
  const tablet = layout === 'tablet';

  return (
    <ThemedView testID="auth-screen" style={styles.screen}>
      <SafeAreaView style={styles.screen} edges={['top', 'right', 'bottom', 'left']}>
        <KeyboardAvoidingView
          testID="auth-keyboard"
          style={styles.screen}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView
            testID="auth-scroll"
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[
              styles.content,
              {
                paddingHorizontal: tablet ? Spacing.five : Spacing.three,
                paddingVertical: tablet ? Spacing.five : Spacing.four,
              },
            ]}>
            <View
              testID="auth-panel"
              style={[styles.panel, { maxWidth: authContentMaxWidth(layout) }]}>
              <View style={styles.identity}>
                <BrandMark />
                <ThemedText type="brand" themeColor="accent">
                  Prontuário Digital
                </ThemedText>
              </View>
              <View style={styles.heading}>
                <ThemedText accessibilityRole="header" style={styles.title}>
                  {title}
                </ThemedText>
                <ThemedText themeColor="textSecondary">{subtitle}</ThemedText>
              </View>
              <SurfaceCard style={styles.form}>{children}</SurfaceCard>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  panel: {
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.four,
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  heading: {
    gap: Spacing.one,
  },
  title: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: 600,
  },
  form: {
    alignSelf: 'stretch',
    width: '100%',
    alignItems: 'stretch',
    gap: Spacing.three,
  },
});
