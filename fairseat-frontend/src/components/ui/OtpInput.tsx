import React, { memo, useRef } from 'react';
import {
  NativeSyntheticEvent,
  StyleSheet,
  TextInput,
  TextInputKeyPressEventData,
  View,
} from 'react-native';
import { colors } from '../../theme/colors';
import { radius } from '../../theme/radius';
import { textVariants } from '../../theme/typography';

const OTP_LENGTH = 6;

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  hasError?: boolean;
}

const OtpInput = memo(function OtpInput({
  value,
  onChange,
  hasError = false,
}: OtpInputProps) {
  const inputRefs = useRef<(TextInput | null)[]>(Array(OTP_LENGTH).fill(null));
  const digits = value.padEnd(OTP_LENGTH, '').split('').slice(0, OTP_LENGTH);

  const handleChange = (text: string, index: number) => {
    const cleaned = text.replace(/\D/g, '').slice(-1);
    const newDigits = [...digits];
    newDigits[index] = cleaned;
    onChange(newDigits.join(''));

    if (cleaned && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (
    e: NativeSyntheticEvent<TextInputKeyPressEventData>,
    index: number,
  ) => {
    if (e.nativeEvent.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  return (
    <View style={styles.row} accessibilityLabel="One-time password input">
      {Array.from({ length: OTP_LENGTH }).map((_, index) => {
        const isFilled = !!digits[index];
        return (
          <TextInput
            key={index}
            ref={(ref) => {
              inputRefs.current[index] = ref;
            }}
            style={[
              styles.cell,
              isFilled && styles.cellFilled,
              hasError && styles.cellError,
            ]}
            value={digits[index]}
            onChangeText={(text) => handleChange(text, index)}
            onKeyPress={(e) => handleKeyPress(e, index)}
            keyboardType="number-pad"
            maxLength={1}
            textContentType="oneTimeCode"
            accessibilityLabel={`Digit ${index + 1}`}
            caretHidden
            selectTextOnFocus
          />
        );
      })}
    </View>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  cell: {
    flex: 1,
    height: 52,
    backgroundColor: colors.inputBackground,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    textAlign: 'center',
    ...textVariants.h3,
    color: colors.textPrimary,
  },
  cellFilled: {
    borderColor: colors.inputBorderFocused,
    backgroundColor: colors.primaryMuted,
  },
  cellError: {
    borderColor: colors.inputBorderError,
  },
});

export default OtpInput;
