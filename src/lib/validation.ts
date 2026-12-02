import { z } from "zod";
import { REQUEST_STATUSES } from "./config";

export const PAK_PHONE_REGEX = /^(?:\+?92|0)?3\d{2}[-\s]?\d{7}$/;

export function normalizePakPhone(raw: string): string {
  const digits = raw.replace(/[^\d]/g, "");
  if (digits.startsWith("92") && digits.length === 12) {
    return `0${digits.slice(2)}`;
  }
  if (digits.startsWith("3") && digits.length === 10) {
    return `0${digits}`;
  }
  return digits;
}

export const createBookingSchema = z.object({
  serviceSlug: z.string().min(2).max(60),
  applianceType: z.string().min(2).max(80),
  applianceBrand: z.string().max(60).optional().default(""),
  applianceModel: z.string().max(80).optional().default(""),
  faultDescription: z
    .string()
    .min(8, "Please describe the issue in at least 8 characters.")
    .max(1200),
  customerName: z.string().min(2, "Full name is required.").max(100),
  customerPhone: z
    .string()
    .refine(
      (val) => PAK_PHONE_REGEX.test(val.trim()),
      "Enter a valid Pakistani mobile number (e.g. 0321 5099156 or +923215099156)."
    ),
  customerEmail: z
    .string()
    .email("Enter a valid email address.")
    .optional()
    .or(z.literal("")),
  areaName: z.string().min(2, "Select or enter your service area.").max(100),
  address: z
    .string()
    .min(6, "Please provide your street/house address for visit estimation.")
    .max(300),
  preferredDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Valid date required."),
  preferredWindow: z.string().min(3).max(80),
  consentAccepted: z.literal(true, {
    errorMap: () => ({
      message: "You must consent to contact and request processing.",
    }),
  }),
  websiteTrap: z.string().max(0, "Spam detected.").optional().default(""),
});

export const trackRequestSchema = z.object({
  referenceCode: z
    .string()
    .trim()
    .min(6, "Reference code is required.")
    .max(24),
  verification: z
    .string()
    .trim()
    .min(6, "Enter your 6-digit verification PIN or registered mobile number.")
    .max(24),
});

export const updateRequestAdminSchema = z.object({
  status: z.enum(REQUEST_STATUSES).optional(),
  priority: z.enum(["STANDARD", "URGENT"]).optional(),
  assignedTechId: z.string().nullable().optional(),
  scheduledDate: z.string().nullable().optional(),
  scheduledWindow: z.string().nullable().optional(),
  adminNotes: z.string().max(2000).optional(),
  timelineNote: z.string().max(600).optional(),
  isCustomerVisible: z.boolean().optional(),
});

export const invoiceItemSchema = z.object({
  description: z.string().min(1).max(200),
  qty: z.number().min(1).max(1000),
  unitPricePkr: z.number().min(0).max(5000000),
});

export const createInvoiceSchema = z.object({
  requestId: z.string().min(1),
  lineItems: z.array(invoiceItemSchema).min(1),
  taxRatePercent: z.number().min(0).max(50).default(0),
  taxLabel: z.string().max(100).default("Tax (if configured)"),
  paymentStatus: z.enum(["DRAFT", "SENT", "PARTIAL", "PAID", "VOID"]).default("DRAFT"),
  notes: z.string().max(800).optional(),
});
