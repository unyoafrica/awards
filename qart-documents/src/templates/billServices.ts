import { formatDate } from '../model/format'
import type { BillCategory, BillService, Fulfilment } from '../model/types'
import type { MaybeDetail } from '../components/details'

export const CATEGORY_LABEL: Record<BillCategory, string> = {
  electricity: 'Electricity',
  airtime: 'Airtime',
  data: 'Mobile data',
  cable: 'Cable TV',
  internet: 'Internet',
  other: 'Bill payment',
}

/**
 * The service rows for each kind of bill. Each category lists only its own fields, in the order a customer checks
 * them; nothing from one category (a meter number, a smart card) can appear on another.
 */
export function serviceRows(s: BillService): MaybeDetail[] {
  switch (s.category) {
    case 'electricity':
      return [
        { label: 'Electricity provider', value: s.provider },
        s.customerName && { label: 'Customer name', value: s.customerName },
        { label: 'Meter number', value: s.meterNumber, mono: true, copy: s.meterNumber },
        s.meterType && { label: 'Meter type', value: s.meterType },
        s.serviceAddress && { label: 'Service address', value: s.serviceAddress },
        s.units && { label: 'Units purchased', value: s.units },
      ]
    case 'airtime':
      return [
        { label: 'Network', value: s.provider },
        { label: 'Recipient number', value: s.phone, mono: true },
      ]
    case 'data':
      return [
        { label: 'Network', value: s.provider },
        { label: 'Recipient number', value: s.phone, mono: true },
        { label: 'Data plan', value: s.plan },
        { label: 'Data volume', value: s.volume },
        { label: 'Validity', value: s.validity },
      ]
    case 'cable':
      return [
        { label: 'Provider', value: s.provider },
        s.customerName && { label: 'Customer name', value: s.customerName },
        { label: 'Smart card number', value: s.cardNumber, mono: true, copy: s.cardNumber },
        { label: 'Package', value: s.package },
        { label: 'Duration', value: s.duration },
      ]
    case 'internet':
      return [
        { label: 'Internet provider', value: s.provider },
        s.customerName && { label: 'Customer name', value: s.customerName },
        { label: 'Account ID', value: s.accountId, mono: true, copy: s.accountId },
        { label: 'Plan', value: s.plan },
        { label: 'Subscription period', value: s.period },
      ]
    case 'other':
      return [{ label: 'Biller', value: s.provider }, ...s.fields.map((f) => ({ label: f.label, value: f.value }))]
  }
}

/** One sentence that says what the customer now has, in their terms. */
export function fulfilmentSummary(s: BillService, f: Fulfilment | undefined, tz?: string) {
  switch (s.category) {
    case 'electricity':
      return f?.kind === 'token'
        ? `Enter this token on meter ${s.meterNumber} to load your units.`
        : `Payment applied to meter ${s.meterNumber}.`
    case 'airtime':
      return f?.kind === 'pin' ? 'Dial the recharge code with this PIN to load the airtime.' : `Airtime sent to ${s.phone}.`
    case 'data':
      return `${s.volume} ${s.plan} is active on ${s.phone}, valid for ${s.validity.toLowerCase()}.`
    case 'cable':
      return f?.kind === 'subscription' && f.activeUntil
        ? `${s.package} is active until ${formatDate(f.activeUntil, tz)}.`
        : `${s.package} subscription renewed.`
    case 'internet':
      return f?.kind === 'subscription' && f.activeUntil
        ? `${s.plan} is active until ${formatDate(f.activeUntil, tz)}.`
        : `${s.plan} subscription renewed.`
    case 'other':
      return `${s.label} paid to ${s.provider}.`
  }
}
