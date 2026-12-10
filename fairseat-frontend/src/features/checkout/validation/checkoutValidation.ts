import { z } from 'zod';

export const checkoutSchema = z.object({
  cardHolderName: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(60, 'Name is too long'),
  cardNumber: z
    .string()
    .regex(/^\d{4}\s?\d{4}\s?\d{4}\s?\d{4}$/, 'Enter a valid 16-digit card number'),
  expiryMonth: z
    .string()
    .regex(/^(0[1-9]|1[0-2])$/, 'Invalid month (MM)'),
  expiryYear: z
    .string()
    .regex(/^\d{2}$/, 'Invalid year (YY)'),
  cvv: z
    .string()
    .regex(/^\d{3,4}$/, 'CVV must be 3 or 4 digits'),
});

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;
