import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Shadow, Space, Touch } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface FieldProps {
  label: string;
  value: string;
  onChangeText?: (value: string) => void;
  hint?: string;
  error?: string;
  multiline?: boolean;
  editable?: boolean;
}

export function Field({
  label,
  value,
  onChangeText,
  hint,
  error,
  multiline = false,
  editable = true,
}: FieldProps) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.field}>
      <ThemedText type="smallBold">{label}</ThemedText>
      <TextInput
        accessibilityLabel={label}
        accessibilityHint={error ?? hint}
        editable={editable}
        multiline={multiline}
        value={value}
        onChangeText={onChangeText}
        placeholderTextColor={theme.textSecondary}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[
          styles.input,
          Shadow.card,
          multiline ? styles.multiline : null,
          {
            color: theme.text,
            borderColor: error ? theme.danger : focused ? theme.jade : theme.border,
            backgroundColor: editable ? theme.backgroundElement : theme.sage,
          },
        ]}
      />
      {error ? (
        <ThemedText accessibilityRole="alert" type="small" themeColor="danger">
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

const styles = StyleSheet.create({
  field: {
    alignSelf: 'stretch',
    gap: Space[2],
  },
  input: {
    minHeight: Touch.field,
    borderWidth: 1,
    borderRadius: Radius.control,
    paddingHorizontal: Space[4],
    paddingVertical: Space[3],
    fontSize: 16,
  },
  multiline: {
    minHeight: 132,
    textAlignVertical: 'top',
  },
});
