import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("請輸入有效的 Email"),
  password: z.string().min(6, "密碼至少 6 個字元"),
});

export const registerVendorSchema = z.object({
  name: z.string().min(1, "請輸入姓名"),
  email: z.string().email("請輸入有效的 Email"),
  password: z.string().min(6, "密碼至少 6 個字元"),
  companyName: z.string().min(1, "請輸入公司名稱"),
  taxId: z.string().optional(),
  phone: z.string().optional(),
});

export const registerKolSchema = z.object({
  name: z.string().min(1, "請輸入姓名"),
  email: z.string().email("請輸入有效的 Email"),
  password: z.string().min(6, "密碼至少 6 個字元"),
  bio: z.string().optional(),
  socialLinks: z.string().optional(),
  phone: z.string().optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterVendorInput = z.infer<typeof registerVendorSchema>;
export type RegisterKolInput = z.infer<typeof registerKolSchema>;
