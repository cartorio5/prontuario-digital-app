import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { VISUAL_DEMO_LABEL, type DemoScreenId } from '@/features/demonstracao/catalog';
import { openClinical } from '@/features/demonstracao/navigation';
import { useTheme } from '@/hooks/use-theme';

export function DemoScroll({ children }: { children: ReactNode }) {
  const theme = useTheme();

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.scroll}
      style={{ flex: 1, backgroundColor: theme.background }}>
      <View style={styles.page}>{children}</View>
    </ScrollView>
  );
}

export function DemoMark() {
  return (
    <ThemedText type="small" themeColor="textSecondary">
      {VISUAL_DEMO_LABEL}. Dados fictícios, sem gravação e sem validade jurídica.
    </ThemedText>
  );
}

export function DemoHero({
  kicker,
  title,
  detail,
  parent,
}: {
  kicker: string;
  title: string;
  detail: string;
  parent?: DemoScreenId;
}) {
  const theme = useTheme();

  return (
    <View style={styles.header}>
      {parent ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Voltar" onPress={() => openClinical(parent)}>
          <ThemedText type="smallBold" themeColor="jade">
            Voltar
          </ThemedText>
        </Pressable>
      ) : null}
      <View style={[styles.hairline, { backgroundColor: theme.champagne }]} />
      <ThemedText type="eyebrow" themeColor="jade">
        {kicker}
      </ThemedText>
      <ThemedText type="brand" style={styles.heroTitle} accessibilityRole="header">
        {title}
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {detail}
      </ThemedText>
    </View>
  );
}

export function DemoBand({ title, detail }: { title: string; detail: string }) {
  const theme = useTheme();

  return (
    <View style={[styles.hero, { backgroundColor: theme.accent }]}>
      <View style={[styles.hairline, { backgroundColor: theme.champagne }]} />
      <ThemedText type="brand" style={[styles.heroTitle, { color: theme.onAccent }]}>
        {title}
      </ThemedText>
      <ThemedText type="small" style={{ color: theme.onAccent }}>
        {detail}
      </ThemedText>
    </View>
  );
}

export function DemoSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <ThemedText type="eyebrow" themeColor="jade">
        {title}
      </ThemedText>
      {children}
    </View>
  );
}

export function DemoCard({ children }: { children: ReactNode }) {
  const theme = useTheme();

  return (
    <View style={[styles.card, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
      {children}
    </View>
  );
}

export function DemoMetric({ value, label }: { value: string; label: string }) {
  const theme = useTheme();

  return (
    <View style={[styles.metric, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
      <ThemedText type="subtitle">{value}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
    </View>
  );
}

export function DemoField({
  label,
  value,
  onChangeText,
  hint,
  error,
  multiline = false,
  editable = true,
}: {
  label: string;
  value: string;
  onChangeText?: (value: string) => void;
  hint?: string;
  error?: string;
  multiline?: boolean;
  editable?: boolean;
}) {
  const theme = useTheme();

  return (
    <View style={styles.field}>
      <ThemedText type="smallBold">{label}</ThemedText>
      <TextInput
        accessibilityLabel={label}
        editable={editable}
        multiline={multiline}
        value={value}
        onChangeText={onChangeText}
        placeholderTextColor={theme.textSecondary}
        style={[
          styles.input,
          multiline ? styles.inputMulti : null,
          {
            color: theme.text,
            borderColor: error ? theme.danger : theme.border,
            backgroundColor: editable ? theme.background : theme.sage,
          },
        ]}
      />
      {error ? (
        <ThemedText type="small" themeColor="danger">
          {error}
        </ThemedText>
      ) : null}
      {hint ? (
        <ThemedText type="small" themeColor="textSecondary">
          {hint}
        </ThemedText>
      ) : null}
    </View>
  );
}

export function DemoChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? theme.sage : theme.backgroundElement,
          borderColor: selected ? theme.jade : theme.border,
        },
      ]}>
      <ThemedText type="smallBold" themeColor={selected ? 'accent' : 'textSecondary'}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

export function DemoAction({ label, onPress }: { label: string; onPress: () => void }) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.action,
        { backgroundColor: theme.accent, opacity: pressed ? 0.88 : 1 },
      ]}>
      <ThemedText type="smallBold" style={{ color: theme.onAccent }}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

export function DemoQuiet({ label, onPress }: { label: string; onPress: () => void }) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.action,
        {
          backgroundColor: theme.backgroundElement,
          borderWidth: 1,
          borderColor: theme.border,
          opacity: pressed ? 0.88 : 1,
        },
      ]}>
      <ThemedText type="smallBold" themeColor="accent">
        {label}
      </ThemedText>
    </Pressable>
  );
}

export function DemoNotice({ children }: { children: string }) {
  const theme = useTheme();

  return (
    <View style={[styles.notice, { backgroundColor: theme.successSurface, borderColor: theme.success }]}>
      <ThemedText type="small">{children}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: {
    width: '100%',
    padding: Spacing.three,
    paddingBottom: Spacing.six,
  },
  page: {
    width: '100%',
    maxWidth: 1080,
    alignSelf: 'center',
    gap: Spacing.three,
  },
  mark: {
    gap: Spacing.one,
    borderWidth: 1,
    borderRadius: Radius.card,
    padding: Spacing.three,
  },
  header: {
    gap: Spacing.one,
    paddingBottom: Spacing.two,
  },
  hero: {
    gap: Spacing.two,
    overflow: 'hidden',
    borderRadius: Radius.card,
    padding: Spacing.four,
  },
  hairline: {
    height: 3,
    width: 56,
    borderRadius: Radius.pill,
  },
  heroTitle: {
    fontFamily: Fonts.serif,
    fontSize: 32,
    lineHeight: 38,
  },
  section: {
    gap: Spacing.two,
  },
  card: {
    gap: Spacing.two,
    borderWidth: 1,
    borderRadius: Radius.card,
    padding: Spacing.three,
  },
  metric: {
    flexGrow: 1,
    flexBasis: 150,
    gap: Spacing.one,
    borderWidth: 1,
    borderRadius: Radius.card,
    padding: Spacing.three,
  },
  field: {
    gap: Spacing.one,
  },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderRadius: Radius.control,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    fontSize: 16,
  },
  inputMulti: {
    minHeight: 120,
    textAlignVertical: 'top',
  },
  chip: {
    minHeight: 40,
    borderWidth: 1,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.three,
    alignItems: 'center',
    justifyContent: 'center',
  },
  action: {
    minHeight: 48,
    borderRadius: Radius.control,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
  },
  notice: {
    borderWidth: 1,
    borderRadius: Radius.control,
    padding: Spacing.three,
  },
});
