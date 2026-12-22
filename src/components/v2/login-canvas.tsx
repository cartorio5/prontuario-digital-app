import { createElement, type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppIcon } from '@/components/ui/app-icon';
import { AtelierText } from '@/components/v2/atelier-text';
import { BrandLockup } from '@/components/v2/brand-lockup';
import { Space } from '@/constants/theme';
import { authContentMaxWidth } from '@/components/auth/auth-screen';
import { getDeviceLayout } from '@/lib/layout';
import { useTheme } from '@/hooks/use-theme';

interface LoginCanvasProps {
  title: string;
  subtitle: string;
  eyebrow?: string;
  children: ReactNode;
  footer?: ReactNode;
  onSubmit?: () => void;
}

export function LoginCanvas({
  title,
  subtitle,
  eyebrow = 'Acesso profissional',
  children,
  footer,
  onSubmit,
}: LoginCanvasProps) {
  const { width, height } = useWindowDimensions();
  const layout = getDeviceLayout(width, height);
  const tablet = layout === 'tablet';
  const theme = useTheme();

  return (
    <View testID="auth-screen" style={[styles.screen, { backgroundColor: theme.background }]}>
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
                paddingHorizontal: tablet ? Space[8] : Space[6],
                paddingTop: Space[8],
                paddingBottom: 168,
              },
            ]}>
            <View
              testID="auth-panel"
              style={[styles.panel, { maxWidth: authContentMaxWidth(layout) }]}>
              <BrandLockup />
              <View style={styles.heading}>
                <AtelierText tone="label" color="jade" style={styles.eyebrow}>
                  {eyebrow}
                </AtelierText>
                <AtelierText accessibilityRole="header" tone="display">
                  {title}
                </AtelierText>
                <AtelierText color="textSecondary">{subtitle}</AtelierText>
              </View>
              <View style={styles.form}>
                {Platform.OS === 'web'
                  ? createElement(
                      'form',
                      {
                        onSubmit: (event: { preventDefault: () => void }) => {
                          event.preventDefault();
                          onSubmit?.();
                        },
                        style: { display: 'contents' },
                      },
                      children,
                    )
                  : children}
              </View>
              {footer ? (
                <View style={styles.footer}>
                  <View style={styles.secure}>
                    <View style={[styles.line, { backgroundColor: theme.border }]} />
                    <AppIcon name="shield" size={20} color={theme.jade} />
                    <View style={[styles.line, { backgroundColor: theme.border }]} />
                  </View>
                  {footer}
                </View>
              ) : null}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
      <View pointerEvents="none" style={styles.waveWrap}>
        <View style={[styles.wave, styles.waveBack, { backgroundColor: theme.sage }]} />
        <View style={[styles.wave, styles.waveFront, { backgroundColor: theme.muted }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
  },
  panel: {
    width: '100%',
    alignSelf: 'center',
    flexGrow: 1,
    zIndex: 1,
    minHeight: '100%',
  },
  heading: {
    marginTop: Space[10],
    gap: Space[2],
  },
  eyebrow: {
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
  },
  form: {
    width: '100%',
    marginTop: Space[8],
    gap: Space[4],
  },
  footer: {
    marginTop: 'auto',
    paddingTop: Space[10],
    paddingBottom: Space[6],
    gap: Space[3],
    alignItems: 'center',
  },
  secure: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space[3],
  },
  line: {
    flex: 1,
    height: 1,
  },
  waveWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 112,
    overflow: 'hidden',
    zIndex: 0,
  },
  wave: {
    position: 'absolute',
    width: '140%',
    height: 132,
    borderRadius: 90,
  },
  waveBack: {
    left: -48,
    bottom: -72,
    opacity: 0.85,
  },
  waveFront: {
    right: -56,
    bottom: -88,
    opacity: 0.95,
  },
});
