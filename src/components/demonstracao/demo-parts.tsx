import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { DemoNotice as Notice } from '@/components/ui/demo-notice';
import { Field } from '@/components/ui/field';
import { PrimaryButton } from '@/components/ui/primary-button';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { SecondaryButton } from '@/components/ui/secondary-button';
import { Space } from '@/constants/theme';
import type { DemoScreenId } from '@/features/demonstracao/catalog';
import { openClinical } from '@/features/demonstracao/navigation';

export function DemoScroll({ children }: { children: ReactNode }) {
  return (
    <Screen scroll avoidKeyboard>
      <View style={styles.page}>{children}</View>
    </Screen>
  );
}

export function DemoMark() {
  return <Notice />;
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
  parent?: DemoScreenId | 'mapa';
}) {
  return (
    <ScreenHeader
      kicker={kicker}
      title={title}
      detail={detail}
      onBack={parent ? () => openClinical(parent) : undefined}
    />
  );
}

export function DemoBand({ title, detail }: { title: string; detail: string }) {
  return <ScreenHeader title={title} detail={detail} />;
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
  return <View style={styles.card}>{children}</View>;
}

export function DemoMetric({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.metric}>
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
  return (
    <Field
      label={label}
      value={value}
      onChangeText={onChangeText}
      hint={hint}
      error={error}
      multiline={multiline}
      editable={editable}
    />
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
  return (
    <SecondaryButton label={label} onPress={onPress} />
  );
}

export function DemoAction({ label, onPress }: { label: string; onPress: () => void }) {
  return <PrimaryButton label={label} onPress={onPress} />;
}

export function DemoQuiet({ label, onPress }: { label: string; onPress: () => void }) {
  return <SecondaryButton label={label} onPress={onPress} />;
}

export function DemoNotice({ children }: { children: string }) {
  return <Notice>{children}</Notice>;
}

const styles = StyleSheet.create({
  page: {
    width: '100%',
    maxWidth: '100%',
    minWidth: 0,
    gap: Space[4],
  },
  section: {
    gap: Space[2],
  },
  card: {
    gap: Space[3],
  },
  metric: {
    flexGrow: 1,
    flexBasis: 140,
    gap: Space[1],
  },
});
