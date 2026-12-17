import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface AuthFieldProps {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  error?: string;
  secureTextEntry?: boolean;
  autoComplete?: 'email' | 'password' | 'off';
  inputMode?: 'email' | 'text';
  editable?: boolean;
  onSubmitEditing?: () => void;
  returnKeyType?: 'next' | 'done' | 'go';
}

export function AuthField({
  label,
  value,
  onChangeText,
  error,
  secureTextEntry = false,
  autoComplete = 'off',
  inputMode = 'text',
  editable = true,
  onSubmitEditing,
  returnKeyType,
}: AuthFieldProps) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const hidden = secureTextEntry && !revealed;
  const textContentType =
    autoComplete === 'password' ? 'password' : autoComplete === 'email' ? 'emailAddress' : 'none';

  return (
    <View style={styles.field}>
      <ThemedText type="smallBold">{label}</ThemedText>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        editable={editable}
        secureTextEntry={hidden}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete={autoComplete}
        inputMode={inputMode}
        keyboardType={inputMode === 'email' ? 'email-address' : 'default'}
        textContentType={textContentType}
        accessibilityLabel={label}
        accessibilityHint={error}
        accessibilityState={{ disabled: !editable }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onSubmitEditing={onSubmitEditing}
        returnKeyType={returnKeyType}
        style={[
          styles.input,
          {
            color: theme.text,
            backgroundColor: theme.backgroundElement,
            borderColor: error ? theme.danger : focused ? theme.jade : theme.border,
          },
        ]}
      />
      {secureTextEntry ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={revealed ? 'Ocultar senha' : 'Mostrar senha'}
          onPress={() => setRevealed((current) => !current)}
          style={({ pressed }) => [styles.reveal, { opacity: pressed ? 0.85 : 1 }]}>
          <ThemedText type="smallBold" themeColor="accent">
            {revealed ? 'Ocultar senha' : 'Mostrar senha'}
          </ThemedText>
        </Pressable>
      ) : null}
      {error ? (
        <ThemedText accessibilityRole="alert" type="small" themeColor="danger">
          {error}
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: Spacing.one,
    alignSelf: 'stretch',
  },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderRadius: Radius.control,
    paddingHorizontal: Spacing.three,
    fontSize: 16,
  },
  reveal: {
    minHeight: 48,
    minWidth: 48,
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
});
