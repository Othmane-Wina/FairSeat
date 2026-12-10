import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../theme/colors';
import { radius } from '../../theme/radius';
import { textVariants } from '../../theme/typography';

export interface Step {
  label: string;
}

interface StepIndicatorProps {
  steps: Step[];
  currentStep: number; // 0-indexed
}

const StepIndicator = memo(function StepIndicator({
  steps,
  currentStep,
}: StepIndicatorProps) {
  return (
    <View style={styles.row}>
      {steps.map((step, index) => {
        const isCompleted = index < currentStep;
        const isActive = index === currentStep;

        return (
          <React.Fragment key={step.label}>
            <View style={styles.stepContainer}>
              <View
                style={[
                  styles.dot,
                  isCompleted && styles.dotCompleted,
                  isActive && styles.dotActive,
                ]}
              >
                <Text
                  style={[
                    styles.dotText,
                    isCompleted && styles.dotTextCompleted,
                    isActive && styles.dotTextActive,
                  ]}
                >
                  {isCompleted ? '✓' : String(index + 1)}
                </Text>
              </View>
              <Text
                style={[
                  styles.stepLabel,
                  isActive && styles.stepLabelActive,
                  isCompleted && styles.stepLabelCompleted,
                ]}
              >
                {step.label}
              </Text>
            </View>
            {index < steps.length - 1 && (
              <View
                style={[
                  styles.connector,
                  isCompleted && styles.connectorCompleted,
                ]}
              />
            )}
          </React.Fragment>
        );
      })}
    </View>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 0,
  },
  stepContainer: {
    alignItems: 'center',
    gap: 4,
  },
  dot: {
    width: 28,
    height: 28,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  dotCompleted: {
    backgroundColor: colors.primaryMuted,
    borderColor: colors.primary,
  },
  dotText: {
    ...textVariants.labelSm,
    color: colors.textTertiary,
  },
  dotTextActive: {
    color: colors.textOnPrimary,
  },
  dotTextCompleted: {
    color: colors.primary,
  },
  stepLabel: {
    ...textVariants.caption,
    color: colors.textTertiary,
  },
  stepLabelActive: {
    color: colors.primary,
  },
  stepLabelCompleted: {
    color: colors.textSecondary,
  },
  connector: {
    flex: 1,
    height: 1.5,
    backgroundColor: colors.surfaceBorder,
    marginTop: 13,
    marginHorizontal: 4,
  },
  connectorCompleted: {
    backgroundColor: colors.primary,
  },
});

export default StepIndicator;
