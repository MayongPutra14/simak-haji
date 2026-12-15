import z from 'zod';
import { DISTRICT_BY_ZONE, FINANCE_CATEGORY } from '../helpers/constant';

/**
 * ADMIN-ONLY FINANCE FORM SCHEMAS
 * Contract: docs/finance-simak/admin_only/documents/api-contract.md (§8–§10, §13).
 * Validation messages are the exact Indonesian strings from §13 so the form and
 * the PHP envelope show the same text. No fetch, no React — pure schemas only.
 */

// NOTE MESSAGES FROM CONTRACT §13 — REUSED BY EVERY NOTE FIELD
const NOTE_REQUIRED_MESSAGE = 'note wajib diisi untuk aksi ini.';
const NOTE_MAX_MESSAGE = 'note maksimal 255 karakter.';

// FORM VALUE HELPERS — EVERY STRING IS TRIMMED BEFORE VALIDATION
const trimText = (value) => (typeof value === 'string' ? value.trim() : value);

const numericInput = (value) => {
  if (typeof value === 'string') {
    const cleaned = value.replace(/[^\d.-]/g, '');

    return cleaned === '' ? undefined : Number(cleaned);
  }

  if (value === null || value === undefined) return undefined;

  return typeof value === 'number' && Number.isNaN(value) ? undefined : value;
};

const hasAtMostDecimals = (value, digits) => {
  const factor = 10 ** digits;

  return Math.abs(value * factor - Math.round(value * factor)) < 1e-9;
};

const requiredText = (max, requiredMessage, maxMessage) =>
  z.preprocess(
    trimText,
    z
      .string({ error: requiredMessage })
      .min(1, { message: requiredMessage })
      .max(max, { message: maxMessage }),
  );

const optionalText = (max, maxMessage) =>
  z.preprocess(
    (value) => (typeof value === 'string' ? value.trim() || null : value),
    z.string().max(max, { message: maxMessage }).nullable().optional(),
  );

const positiveInteger = (message) =>
  z.preprocess(
    numericInput,
    z
      .number({ error: message })
      .refine((value) => Number.isInteger(value) && value >= 1, { message }),
  );

// OPTIONAL ID: BLANK INPUT NORMALIZES TO `null`, NEVER `0` OR `NaN`
const optionalPositiveInteger = (message) =>
  z.preprocess(
    (value) => {
      if (value === '' || value === null || value === undefined) return null;

      return numericInput(value);
    },
    z
      .number({ error: message })
      .refine((value) => Number.isInteger(value) && value >= 1, { message })
      .nullable(),
  );

// IDR MONEY — INTEGER ≥ 1 (§5, §13)
const idrAmount = () =>
  z.preprocess(
    numericInput,
    z
      .number({ error: 'Nominal wajib diisi dan tidak boleh negatif' })
      .refine((value) => Number.isInteger(value) && value >= 1, {
        message: 'Nominal wajib diisi dan tidak boleh negatif',
      }),
  );

// SAR AMOUNT — > 0, MAX 2 DECIMALS (§5, §10.1)
const sarAmount = () =>
  z.preprocess(
    numericInput,
    z
      .number({ error: 'originalAmount harus berupa angka.' })
      .refine((value) => value > 0, {
        message: 'originalAmount harus lebih besar dari 0.',
      })
      .refine((value) => hasAtMostDecimals(value, 2), {
        message: 'originalAmount maksimal 2 desimal.',
      }),
  );

// OPTIONAL MONEY: BLANK INPUT SKIPS THE INNER SCHEMA INSTEAD OF FAILING IT
const blankToUndefined = (value) =>
  value === '' || value === null || value === undefined ? undefined : value;

const optionalIdrAmount = () =>
  z.preprocess(blankToUndefined, idrAmount().optional());

const optionalSarAmount = () =>
  z.preprocess(blankToUndefined, sarAmount().optional());

// PAYMENT CURRENCY — `IDR` SENDS `amount`, `SAR` SENDS `originalAmount` (§10.1)
const currencySchema = () =>
  z.enum(['IDR', 'SAR'], {
    error: 'currency harus salah satu dari IDR, SAR.',
  });

const FINANCE_ZONE_VALUES = Object.keys(DISTRICT_BY_ZONE);

const financeZoneSchema = () =>
  z.enum(FINANCE_ZONE_VALUES, {
    error: 'zone harus salah satu dari A, B, C, D, E, F.',
  });

// CURRENCY-CONDITIONAL AMOUNT CHECK SHARED BY RECORD AND CORRECTION FORMS
const refineCurrencyAmounts = (data, ctx) => {
  if (!data.currency) return;

  const hasAmount = data.amount !== undefined && data.amount !== null;
  const hasOriginalAmount =
    data.originalAmount !== undefined && data.originalAmount !== null;

  if (data.currency === 'SAR') {
    if (hasAmount) {
      ctx.addIssue({
        code: 'custom',
        path: ['amount'],
        message: 'amount harus dikosongkan untuk pembayaran SAR.',
      });
    }

    if (!hasOriginalAmount) {
      ctx.addIssue({
        code: 'custom',
        path: ['originalAmount'],
        message: 'originalAmount wajib diisi untuk pembayaran SAR.',
      });
    }

    return;
  }

  if (!hasAmount) {
    ctx.addIssue({
      code: 'custom',
      path: ['amount'],
      message: 'Nominal wajib diisi dan tidak boleh negatif',
    });
  }

  if (hasOriginalAmount) {
    ctx.addIssue({
      code: 'custom',
      path: ['originalAmount'],
      message: 'originalAmount harus dikosongkan untuk pembayaran IDR.',
    });
  }
};

// §8.2 / §8.3 — CREATE AND EDIT PAYMENT ITEM (CREATE HAS NO STATUS TOGGLE)
export const paymentItemFormSchema = z.object({
  name: requiredText(
    150,
    'Nama item pembayaran wajib diisi.',
    'name maksimal 150 karakter.',
  ),
  description: optionalText(255, 'description maksimal 255 karakter.'),
  category: z.enum(
    [FINANCE_CATEGORY.PILGRIM_PAYMENT, FINANCE_CATEGORY.HOLY_LAND_PAYMENT],
    {
      error:
        'category harus salah satu dari all, pilgrim_payment, holy_land_payment.',
    },
  ),
  amount: idrAmount(),
});

// RAW FORM STATE IS NORMALIZED FIRST: BLANK STRINGS BECOME ABSENT OPTIONALS AND
// IDS BECOME INTEGERS, SO A VALID FORM NEVER FAILS ON ITS OWN EMPTY FIELDS
const normalizePaymentForm = (values) => {
  const source = values && typeof values === 'object' ? values : {};

  const text = (value) => {
    if (typeof value !== 'string') return value;

    const trimmed = value.trim();

    return trimmed === '' ? undefined : trimmed;
  };

  return {
    obligationId: numericInput(source.obligationId),
    currency: source.currency,
    amount: numericInput(source.amount),
    originalAmount: numericInput(source.originalAmount),
    paidAt: text(source.paidAt),
    method: text(source.method),
    notes: text(source.notes),
    note: text(source.note),
  };
};

// §10.1 — RECORD JAMAHA PAYMENT (PENDING ON INSERT, FX RESOLVED SERVER-SIDE)
export const jamaahPaymentFormSchema = z.preprocess(
  normalizePaymentForm,
  z
    .object({
      obligationId: positiveInteger(
        'obligationId harus bilangan bulat positif.',
      ),
      currency: currencySchema(),
      amount: optionalIdrAmount(),
      originalAmount: optionalSarAmount(),
      paidAt: requiredText(
        30,
        'Tanggal pembayaran wajib diisi.',
        'Format tanggal pembayaran tidak valid.',
      ),
      method: optionalText(60, 'method maksimal 60 karakter.'),
      notes: optionalText(255, 'notes maksimal 255 karakter.'),
      note: optionalText(255, NOTE_MAX_MESSAGE),
    })
    .superRefine(refineCurrencyAmounts),
);

// §10.2 — CORRECT A PAYMENT (REASON IS MANDATORY, CURRENCY DEFAULTS TO STORED)
export const jamaahPaymentCorrectionSchema = z
  .object({
    transactionId: positiveInteger(
      'transactionId harus bilangan bulat positif.',
    ),
    currency: currencySchema().optional(),
    amount: optionalIdrAmount(),
    originalAmount: optionalSarAmount(),
    paidAt: optionalText(30, 'Format tanggal pembayaran tidak valid.'),
    method: optionalText(60, 'method maksimal 60 karakter.'),
    notes: optionalText(255, 'notes maksimal 255 karakter.'),
    note: requiredText(255, NOTE_REQUIRED_MESSAGE, NOTE_MAX_MESSAGE),
  })
  .superRefine(refineCurrencyAmounts);

// §10.5 — MANUAL OBLIGATION OVERRIDE (statusNote IS 1–255 CHARS)
export const overrideObligationSchema = z.object({
  obligationId: positiveInteger('obligationId harus bilangan bulat positif.'),
  status: z.enum(['paid', 'partial', 'unpaid'], {
    error: 'status harus salah satu dari paid, partial, unpaid.',
  }),
  statusNote: requiredText(
    255,
    'Deskripsi perubahan status wajib diisi.',
    'Maksimal 255 karakter yang di perbolehkan.',
  ),
});

// §10.6 / §10.7 — ORGANIZATION TRANSACTION; EDIT MODE REQUIRES A CORRECTION NOTE
export const organizationTransactionFormSchema = z
  .object({
    isEdit: z.boolean().optional(),
    zone: financeZoneSchema().nullable().optional(),
    type: z.enum(['income', 'expense'], {
      error: 'type harus salah satu dari income, expense.',
    }),
    amount: idrAmount(),
    description: requiredText(
      255,
      'Deskripsi transaksi wajib diisi.',
      'description maksimal 255 karakter.',
    ),
    party: optionalText(150, 'party maksimal 150 karakter.'),
    relatedUserId: optionalPositiveInteger(
      'relatedUserId harus bilangan bulat positif.',
    ),
    occurredAt: requiredText(
      30,
      'Tanggal transaksi wajib diisi.',
      'Format tanggal transaksi tidak valid.',
    ),
    notes: optionalText(255, 'notes maksimal 255 karakter.'),
    note: optionalText(255, NOTE_MAX_MESSAGE),
  })
  .superRefine((data, ctx) => {
    if (!data.isEdit) return;

    if (!data.note) {
      ctx.addIssue({
        code: 'custom',
        path: ['note'],
        message: 'note wajib diisi untuk aksi ini.',
      });
    }
  });

/**
 * CONFIRM-NOTE SCHEMA FOR VERIFY / DEACTIVATE / VOID DIALOGS (§8.4, §10.3, §10.8).
 * Pass `true` for actions whose contract note is mandatory (reject, void).
 * Example: confirmNoteSchema(true).safeParse({ note: '' }) → success: false
 */
export const confirmNoteSchema = (required = false) =>
  z.object({
    note: required
      ? requiredText(255, NOTE_REQUIRED_MESSAGE, NOTE_MAX_MESSAGE)
      : optionalText(255, NOTE_MAX_MESSAGE),
  });
