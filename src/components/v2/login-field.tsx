import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppIcon } from '@/components/ui/app-icon';
import { AtelierText } from '@/components/v2/atelier-text';
import { Fonts, Radius, Shadow, Space, Touch } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface LoginFieldProps {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  error?: string;
  secureTextEntry?: boolean;
  autoComplete?: 'email' | 'password' | 'current-password' | 'off';
  inputMode?: 'email' | 'text';
  editable?: boolean;
  onSubmitEditing?: () => void;
  returnKeyType?: 'next' | 'done' | 'go';
  placeholder?: string;
}

export function LoginField({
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
  placeholder,
}: LoginFieldProps) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const hidden = secureTextEntry && !revealed;
  const textContentType =
    autoComplete === 'password' || autoComplete === 'current-password'
      ? 'password'
      : autoComplete === 'email'
        ? 'emailAddress'
        : 'none';
  const borderColor = error ? theme.danger : focused ? theme.jade : theme.border;
  const fieldId = secureTextEntry ? 'senha' : autoComplete === 'email' ? 'email' : undefined;
  const fieldName = secureTextEntry ? 'password' : autoComplete === 'email' ? 'email' : undefined;
  const valueRef = useRef(value);
  const onChangeTextRef = useRef(onChangeText);

  useEffect(() => {
    valueRef.current = value;
    onChangeTextRef.current = onChangeText;
  }, [onChangeText, value]);

  useEffect(() => {
    if (Platform.OS !== 'web' || !fieldId || typeof document === 'undefined') {
      return;
    }

    const syncFromDom = () => {
      const node = document.getElementById(fieldId);
      if (!(node instanceof HTMLInputElement)) {
        return;
      }
      if (fieldName) {
        node.setAttribute('name', fieldName);
      }
      if (node.value !== valueRef.current) {
        onChangeTextRef.current(node.value);
      }
    };

    const onAnimationStart = (event: AnimationEvent) => {
      if (event.animationName === 'pd-autofill-start') {
        syncFromDom();
      }
    };

    const node = document.getElementById(fieldId);
    node?.addEventListener('input', syncFromDom);
    node?.addEventListener('change', syncFromDom);
    document.addEventListener('animationstart', onAnimationStart, true);
    syncFromDom();
    const timers = [0, 120, 400, 1000].map((delay) => setTimeout(syncFromDom, delay));

    return () => {
      node?.removeEventListener('input', syncFromDom);
      node?.removeEventListener('change', syncFromDom);
      document.removeEventListener('animationstart', onAnimationStart, true);
      timers.forEach((timer) => clearTimeout(timer));
    };
  }, [fieldId, fieldName, hidden]);

  return (
    <View style={styles.field}>
      <AtelierText tone="label">{label}</AtelierText>
      <View
        style={[
          styles.control,
          Shadow.card,
          {
            backgroundColor: theme.backgroundElement,
            borderColor,
          },
        ]}>
        <View style={styles.leading}>
          <AppIcon name={secureTextEntry ? 'lock' : 'mail'} color={theme.jade} />
        </View>
        <TextInput
          nativeID={fieldId}
          {...(Platform.OS === 'web' && fieldId && fieldName
            ? ({ id: fieldId, name: fieldName } as Record<string, string>)
            : null)}
          value={value}
          onChangeText={onChangeText}
          editable={editable}
          secureTextEntry={hidden}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete={autoComplete}
          importantForAutofill={secureTextEntry || autoComplete === 'email' ? 'yes' : 'auto'}
          inputMode={inputMode}
          keyboardType={inputMode === 'email' ? 'email-address' : 'default'}
          textContentType={textContentType}
          accessibilityLabel={label}
          accessibilityHint={error}
          accessibilityState={{ disabled: !editable }}
          placeholder={placeholder}
          placeholderTextColor={theme.textSecondary}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onSubmitEditing={onSubmitEditing}
          returnKeyType={returnKeyType}
          style={[
            styles.input,
            {
              color: theme.text,
              backgroundColor: theme.backgroundElement,
              borderColor,
              fontFamily: Fonts.sans,
            },
          ]}
        />
        {secureTextEntry ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={revealed ? 'Ocultar senha' : 'Mostrar senha'}
            onPress={() => setRevealed((current) => !current)}
            style={({ pressed }) => [styles.reveal, { opacity: pressed ? 0.7 : 1 }]}>
            <AppIcon name={revealed ? 'eye' : 'eyeOff'} color={theme.textSecondary} />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <AtelierText accessibilityRole="alert" tone="meta" color="danger">
          {error}
        </AtelierText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: Space[2],
    alignSelf: 'stretch',
  },
  control: {
    minHeight: Touch.field,
    borderWidth: 1,
    borderRadius: Radius.control,
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: Space[2],
  },
  leading: {
    paddingLeft: Space[4],
  },
  input: {
    flex: 1,
    minHeight: Touch.field,
    borderWidth: 0,
    paddingHorizontal: Space[3],
    fontSize: 16,
  },
  reveal: {
    minHeight: Touch.min,
    minWidth: Touch.min,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Space[2],
  },
});
