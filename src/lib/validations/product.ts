import { z } from "zod";
import { CATEGORIES } from "@/lib/constants";

export const productSchema = z.object({
  name: z
    .string()
    .min(1, "商品名稱為必填")
    .max(100, "商品名稱最多 100 字"),
  description: z
    .string()
    .max(2000, "商品描述最多 2000 字")
    .optional()
    .or(z.literal("")),
  category: z.enum(CATEGORIES, { message: "請選擇分類" }),
  imageUrl: z
    .string()
    .url("請輸入有效的圖片網址")
    .optional()
    .or(z.literal("")),
  price: z
    .number({ message: "請輸入價格" })
    .int("價格請輸入整數")
    .min(0, "價格不可為負數")
    .max(99999999, "價格超出範圍"),
  url: z
    .string()
    .url("請輸入有效的商品連結")
    .min(1, "商品連結為必填"),
  sku: z
    .string()
    .max(50, "SKU 最多 50 字")
    .optional()
    .or(z.literal("")),
  specs: z
    .string()
    .max(5000, "規格資訊過長")
    .optional()
    .or(z.literal("")),
  stock: z
    .number()
    .int("庫存請輸入整數")
    .min(0, "庫存不可為負數")
    .optional()
    .nullable(),
  isActive: z.boolean().default(true),
});

export type ProductFormData = z.infer<typeof productSchema>;
