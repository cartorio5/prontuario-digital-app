import { SymbolView, type AndroidSymbol, type SFSymbol } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

export type AppIconName =
  | 'mail'
  | 'lock'
  | 'eye'
  | 'eyeOff'
  | 'arrow'
  | 'shield'
  | 'home'
  | 'people'
  | 'record'
  | 'document'
  | 'settings'
  | 'calendar'
  | 'clock'
  | 'person'
  | 'personAdd'
  | 'camera'
  | 'signature'
  | 'alert'
  | 'search'
  | 'chevron'
  | 'back';

const SYMBOLS: Record<AppIconName, { ios: SFSymbol; android: AndroidSymbol; web: AndroidSymbol }> = {
  mail: { ios: 'envelope', android: 'mail', web: 'mail' },
  lock: { ios: 'lock', android: 'lock', web: 'lock' },
  eye: { ios: 'eye', android: 'visibility', web: 'visibility' },
  eyeOff: { ios: 'eye.slash', android: 'visibility_off', web: 'visibility_off' },
  arrow: { ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' },
  shield: { ios: 'checkmark.shield', android: 'verified_user', web: 'verified_user' },
  home: { ios: 'house.fill', android: 'home', web: 'home' },
  people: { ios: 'person.2', android: 'group', web: 'group' },
  record: { ios: 'pencil', android: 'edit', web: 'edit' },
  document: { ios: 'doc', android: 'description', web: 'description' },
  settings: { ios: 'gearshape', android: 'settings', web: 'settings' },
  calendar: { ios: 'calendar', android: 'calendar_today', web: 'calendar_today' },
  clock: { ios: 'clock', android: 'schedule', web: 'schedule' },
  person: { ios: 'person', android: 'person', web: 'person' },
  personAdd: { ios: 'person.badge.plus', android: 'person_add', web: 'person_add' },
  camera: { ios: 'camera', android: 'photo_camera', web: 'photo_camera' },
  signature: { ios: 'signature', android: 'draw', web: 'draw' },
  alert: { ios: 'exclamationmark.circle', android: 'error', web: 'error' },
  search: { ios: 'magnifyingglass', android: 'search', web: 'search' },
  chevron: { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' },
  back: { ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' },
};

interface AppIconProps {
  name: AppIconName;
  size?: number;
  color?: string;
}

export function AppIcon({ name, size = 22, color }: AppIconProps) {
  const theme = useTheme();
  const tint = color ?? theme.jade;

  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.box}>
      <SymbolView name={SYMBOLS[name]} size={size} tintColor={tint} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
