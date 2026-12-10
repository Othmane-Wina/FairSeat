import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';

import { AppBar, Button, Card, StepIndicator, TextField } from '../../../components/ui';
import checkoutApi from '../api/checkoutApi';
import {
  checkoutSchema,
  type CheckoutFormValues,
} from '../validation/checkoutValidation';
import { colors } from '../../../theme/colors';
import { textVariants } from '../../../theme/typography';
import { insets as themeInsets } from '../../../theme/spacing';
import { type EventsStackParamList } from '../../../types';

const FLOW_STEPS = [{ label: 'Queue' }, { label: 'Seats' }, { label: 'Pay' }];

interface Props {
  navigation: NativeStackNavigationProp<EventsStackParamList, 'Checkout'>;
  route: RouteProp<EventsStackParamList, 'Checkout'>;
}

export default function CheckoutScreen({ navigation, route }: Props) {
  const safeArea = useSafeAreaInsets();
  
  // 1. Extract dynamic data from the router params
  const { eventId, seatNumbers, seatPrice } = route.params;

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      cardHolderName: '',
      cardNumber: '',
      expiryMonth: '',
      expiryYear: '',
      cvv: '',
    },
    mode: 'onBlur',
  });

  const payMutation = useMutation({
    // 2. Call your single-step distributed transaction
    mutationFn: (_data: CheckoutFormValues) =>
      checkoutApi.reserveTickets(eventId, seatNumbers), 
      
    onSuccess: (res) => {
      // 3. Navigate using the real Postgres ID returned from your Booking Service
      navigation.replace('OrderConfirmation', { orderId: String(res.id) });
    },
  });

  const onSubmit = handleSubmit((data) => {
    payMutation.mutate(data);
  });

  // Calculate strict totals with no hidden fees
  const ORDER_TOTAL = seatPrice * seatNumbers.length;

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <AppBar title="FairSeat" />
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: safeArea.bottom + 32 },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <StepIndicator steps={FLOW_STEPS} currentStep={2} />

        <Text style={styles.title}>Secure checkout</Text>

        {/* Urgency banner */}
        <View style={styles.warnBar}>
          <Text style={styles.warnText}>
            ⚠️ Seats are not reserved until payment is confirmed. High demand expected—complete checkout quickly!
          </Text>
        </View>

        {/* Order summary */}
        <Card>
          <Text style={styles.sectionTitle}>Order summary</Text>
          <View style={styles.divider} />
          <View style={styles.orderRow}>
            <Text style={styles.orderLabel}>Real Madrid vs. Barcelona</Text>
          </View>
          <View style={styles.orderRow}>
            <Text style={styles.orderLabel}>Selected Seats ({seatNumbers.length})</Text>
            <Text style={styles.orderValue}>MAD {ORDER_TOTAL.toFixed(2)}</Text>
          </View>
          <View style={[styles.divider, { marginVertical: 8 }]} />
          <View style={styles.orderRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>MAD {ORDER_TOTAL.toFixed(2)}</Text>
          </View>
        </Card>

        {/* Card details form */}
        <Card style={styles.formCard}>
          <Text style={styles.sectionTitle}>Card details</Text>

          <Controller
            control={control}
            name="cardHolderName"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextField
                label="Cardholder name"
                placeholder="Youssef Benali"
                autoComplete="name"
                textContentType="name"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.cardHolderName?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="cardNumber"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextField
                label="Card number"
                placeholder="4242 4242 4242 4242"
                keyboardType="number-pad"
                maxLength={19}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.cardNumber?.message}
              />
            )}
          />

          <View style={styles.twoCol}>
            <Controller
              control={control}
              name="expiryMonth"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextField
                  label="Expiry"
                  placeholder="MM"
                  keyboardType="number-pad"
                  maxLength={2}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.expiryMonth?.message}
                  containerStyle={styles.colField}
                />
              )}
            />
            <Controller
              control={control}
              name="expiryYear"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextField
                  label=" "
                  placeholder="YY"
                  keyboardType="number-pad"
                  maxLength={2}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.expiryYear?.message}
                  containerStyle={styles.colField}
                />
              )}
            />
            <Controller
              control={control}
              name="cvv"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextField
                  label="CVV"
                  placeholder="***"
                  keyboardType="number-pad"
                  maxLength={4}
                  secureTextEntry
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.cvv?.message}
                  containerStyle={styles.colField}
                />
              )}
            />
          </View>
        </Card>

        {payMutation.isError && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>
              Payment failed. Please check your card details and try again.
            </Text>
          </View>
        )}

        <Button
          variant="primary"
          size="lg"
          label={payMutation.isPending ? 'Processing…' : `Confirm Payment - MAD ${ORDER_TOTAL.toFixed(2)}`}
          loading={payMutation.isPending}
          onPress={onSubmit}
          fullWidth
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  scroll: {
    paddingHorizontal: themeInsets.screenHorizontal,
    paddingTop: 16,
    gap: 16,
  },
  title: { ...textVariants.h2, color: colors.textPrimary },
  warnBar: {
    backgroundColor: colors.warningBg,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.warning + '40',
    padding: 12,
  },
  warnText: { ...textVariants.bodySm, color: colors.warning },
  sectionTitle: { ...textVariants.h4, color: colors.textPrimary, marginBottom: 8 },
  divider: { height: 1, backgroundColor: colors.surfaceBorder, marginVertical: 4 },
  orderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  orderLabel: { ...textVariants.bodyMd, color: colors.textSecondary },
  orderValue: { ...textVariants.bodyMd, color: colors.textPrimary },
  totalLabel: { ...textVariants.bodyLg, color: colors.textPrimary, fontWeight: '700' },
  totalValue: {
    ...textVariants.bodyLg,
    color: colors.primary,
    fontWeight: '700',
    fontFamily: 'DMMono-Medium',
  },
  formCard: { gap: 14 },
  twoCol: { flexDirection: 'row', gap: 8 },
  colField: { flex: 1 },
  errorBox: {
    backgroundColor: colors.errorBg,
    borderRadius: 8,
    padding: 12,
  },
  errorText: { ...textVariants.bodySm, color: colors.error },
});