import { z } from 'zod';

export const phoneSchema = z.object({
  phone: z
    .string()
    .min(8, 'Phone number is too short')
    .max(20, 'Phone number is too long')
    .regex(/^\+?[\d\s\-()]{8,20}$/, 'Enter a valid phone number'),
});

export const otpSchema = z.object({
  otp: z
    .string()
    .length(6, 'OTP must be exactly 6 digits')
    .regex(/^\d{6}$/, 'OTP must contain only digits'),
});

// ⬇️ THE FIX: We make 'otp' optional so step 1 can successfully submit!
export const onboardingSchema = z.object({
  phone: phoneSchema.shape.phone,
  otp: z.string().optional(), 
});

export type PhoneFormValues = z.infer<typeof phoneSchema>;
export type OtpFormValues = z.infer<typeof otpSchema>;
export type OnboardingFormValues = z.infer<typeof onboardingSchema>;