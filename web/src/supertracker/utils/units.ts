import type { Units } from '../api/common/superTrackerApi'
import { MAX_WEIGHT_KG, MIN_WEIGHT_KG } from '../api/progress/weighInApi'

// US and metric conversions for height and weight.

const CM_PER_INCH = 2.54
const KG_PER_POUND = 0.45359237

export function feetInchesToCm(feet: number, inches: number): number {
  return (feet * 12 + inches) * CM_PER_INCH
}

export function cmToFeetInches(cm: number): { feet: number; inches: number } {
  const total = Math.round(cm / CM_PER_INCH)
  return { feet: Math.floor(total / 12), inches: total % 12 }
}

export function poundsToKg(pounds: number): number {
  return pounds * KG_PER_POUND
}

export function kgToPounds(kg: number): number {
  return Math.round(kg / KG_PER_POUND)
}

export function oneDecimal(value: number): number {
  return Math.round(value * 10) / 10
}

// A weight or a weight change in the account's units, one decimal.
export function displayWeight(kg: number, units: Units): number {
  return oneDecimal(units === 'us' ? kg / KG_PER_POUND : kg)
}

// Allowed weigh-in range in the account's units, as whole numbers.
export function weightLimits(units: Units): { min: number; max: number } {
  if (units === 'metric') return { min: MIN_WEIGHT_KG, max: MAX_WEIGHT_KG }
  return { min: Math.ceil(MIN_WEIGHT_KG / KG_PER_POUND), max: Math.floor(MAX_WEIGHT_KG / KG_PER_POUND) }
}

// Typed weight (up to one decimal) to kg, or null when it is out of range.
export function parseWeight(text: string, units: Units): number | null {
  const value = text.trim()
  if (!/^\d{1,3}(\.\d)?$/.test(value)) return null
  const kg = units === 'us' ? poundsToKg(Number(value)) : Number(value)
  return kg >= MIN_WEIGHT_KG && kg <= MAX_WEIGHT_KG ? kg : null
}