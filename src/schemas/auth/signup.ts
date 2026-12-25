import { z } from 'zod'

const usernameSchema = z
  .string()
  .min(3, 'Username must be at least 3 characters')
  .max(50, 'Username must be less than 50 characters')
  .regex(
    /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/,
    'Use lowercase letters, numbers, hyphens, or underscores'
  )

export const orgSchema = z
  .object({
    orgName: z.string().min(1, 'Organization Name is required'),
    username: usernameSchema,
    orgEmail: z.string().email('Invalid email'),
    orgType: z.string().min(1, 'Organization Type is required'),
    orgTypeOther: z.string().optional(),
    province: z.string().min(1, 'Province is required'),
    district: z.string().min(1, 'District is required'),
    adminName: z.string().min(1, 'Admin Full Name is required'),
    password: z.string().min(7, 'Password must be at least 7 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match.",
    path: ['confirmPassword'],
  })

export const indSchema = z
  .object({
    fullName: z.string().min(1, 'Full Name is required'),
    username: usernameSchema,
    email: z.string().email('Invalid email'),
    iAm: z.string().min(1, 'Please select what you are.'),
    password: z.string().min(7, 'Password must be at least 7 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match.",
    path: ['confirmPassword'],
  })
