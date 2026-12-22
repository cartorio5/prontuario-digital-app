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
import { Fonts, Space } from '@/constants/theme';
import { getDeviceLayout, type HomeLayout } from '@/lib/layout';
import { useTheme } from '@/hooks/use-theme';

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
  const theme = useTheme();

  return (
    <ThemedView testID="auth-screen" style={[styles.screen, { backgroundColor: theme.background }]}>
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
                paddingHorizontal: tablet ? Space[6] : Space[4],
                paddingVertical: tablet ? Space[8] : Space[6],
              },
            ]}>
            <View
              testID="auth-panel"
              style={[styles.panel, { maxWidth: authContentMaxWidth(layout) }]}>
              <View style={styles.identity}>
                <BrandMark size={32} />
                <ThemedText type="smallBold" themeColor="accent">
                  Prontuário Digital
                </ThemedText>
              </View>
              <View style={styles.heading}>
                <ThemedText accessibilityRole="header" style={[styles.title, { fontFamily: Fonts.sans }]}>
                  {title}
                </ThemedText>
                <ThemedText themeColor="textSecondary">{subtitle}</ThemedText>
              </View>
              <View style={styles.form}>{children}</View>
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
    gap: Space[6],
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space[3],
  },
  heading: {
    gap: Space[2],
  },
  title: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '600',
  },
  form: {
    alignSelf: 'stretch',
    width: '100%',
    gap: Space[4],
  },
});
