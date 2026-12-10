import React, { useCallback } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { Button, TextField } from '../../../components/ui';
import marketplaceApi from '../api/marketplaceApi';
import { colors } from '../../../theme/colors';
import { textVariants } from '../../../theme/typography';
import { radius } from '../../../theme/radius';

// ⬇️ Import your actual backend TicketDTO
import { type TicketDTO } from '../../tickets/api/ticketsApi'; 

const resaleSchema = z.object({
  resalePrice: z
    .string()
    .regex(/^\d+(\.\d{1,2})?$/, 'Enter a valid price')
    .refine((val) => parseFloat(val) > 0, 'Price must be greater than 0'),
});
type ResaleFormValues = z.infer<typeof resaleSchema>;

interface ResaleModalProps {
  visible: boolean;
  ticket: TicketDTO | null; // ⬇️ Updated to TicketDTO
  onClose: () => void;
  onSuccess: () => void;
}

export default function ResaleModal({
  visible,
  ticket,
  onClose,
  onSuccess,
}: ResaleModalProps) {
  const queryClient = useQueryClient();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ResaleFormValues>({
    resolver: zodResolver(resaleSchema),
    defaultValues: { resalePrice: '' },
  });

  const listMutation = useMutation({
    mutationFn: (data: ResaleFormValues) =>
      marketplaceApi.createListing({
        ticketId: ticket?.id ?? '',
        gameId: ticket?.gameId?.toString() ?? '', 
        price: parseFloat(data.resalePrice),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['marketplace', 'listings'] });
      void queryClient.invalidateQueries({ queryKey: ['wallet'] });
      reset();
      onSuccess();
    },
  });

  const handleClose = useCallback(() => {
    reset();
    onClose();
  }, [reset, onClose]);

  const onSubmit = handleSubmit((data) => listMutation.mutate(data));

  if (!ticket) return null;

  // 💡 Temporarily removed the retailPrice variable to match the DTO

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Pressable style={styles.backdrop} onPress={handleClose} />
        <View style={styles.sheet}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>List on marketplace</Text>
            <Pressable
              onPress={handleClose}
              style={styles.closeBtn}
              accessibilityLabel="Close modal"
              hitSlop={12}
            >
              <Text style={styles.closeIcon}>✕</Text>
            </Pressable>
          </View>

          {/* Event info box */}
          <View style={styles.infoBox}>
            <Text style={styles.infoTitle}>Game #{ticket.gameId}</Text>
            
            {/* 💡 Swapped seatNumber for bookingId! */}
            <Text style={styles.infoText}>
              Booking #{ticket.bookingId}
            </Text>
            
            {/* 💡 Removed the Original Retail Price text here */}
          </View>

          {/* Price input */}
          <Controller
            control={control}
            name="resalePrice"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextField
                label="Your resale price (MAD)"
                placeholder="e.g. 55.00"
                keyboardType="decimal-pad"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.resalePrice?.message}
              />
            )}
          />

          {/* 💡 Temporarily removed the Fair Cap Warning box to allow the app to compile */}

          {listMutation.isError && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>
                Failed to list ticket. Please try again.
              </Text>
            </View>
          )}

          <Button
            variant="primary"
            size="lg"
            label={listMutation.isPending ? 'Listing…' : 'Confirm Resale Listing'}
            loading={listMutation.isPending}
            onPress={onSubmit}
            fullWidth
          />
          <Button
            variant="ghost"
            size="md"
            label="Cancel"
            onPress={handleClose}
            fullWidth
          />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: colors.overlay },
  sheet: {
    backgroundColor: colors.surfaceElevated,
    borderTopLeftRadius: radius['3xl'],
    borderTopRightRadius: radius['3xl'],
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
    padding: 24,
    gap: 16,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { ...textVariants.h3, color: colors.textPrimary },
  closeBtn: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
  closeIcon: { ...textVariants.bodyLg, color: colors.textSecondary },
  infoBox: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: 12, gap: 4 },
  infoTitle: { ...textVariants.bodyLg, color: colors.textPrimary, fontWeight: '600' },
  infoText: { ...textVariants.bodyMd, color: colors.textSecondary },
  warnBox: { backgroundColor: colors.warningBg, borderRadius: radius.md, padding: 10 },
  warnText: { ...textVariants.bodySm, color: colors.warning },
  errorBox: { backgroundColor: colors.errorBg, borderRadius: radius.md, padding: 10 },
  errorText: { ...textVariants.bodySm, color: colors.error },
});