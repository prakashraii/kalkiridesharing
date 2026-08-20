import { centsToNprInput, moneyLabel, nprInputToCents } from './common'
import { compactErrors, required, type FieldErrors } from './options'

export type VehicleDto = {
  sn: number
  id: string
  publicId: string
  name: string
  type: string
  ownerName: string
  regNumber: string
  rateCents: number
  status: string
}

export type VehicleVM = VehicleDto & { rateLabel: string }

export type VehicleForm = {
  name: string
  type: string
  ownerName: string
  regNumber: string
  rateNpr: string
  status: string
}

export function toVehicleVM(row: VehicleDto): VehicleVM {
  return { ...row, rateLabel: moneyLabel(row.rateCents) }
}

export function emptyVehicleForm(): VehicleForm {
  return { name: '', type: 'Car', ownerName: '', regNumber: '', rateNpr: '', status: 'AVAILABLE' }
}

export function toVehicleForm(row: VehicleDto): VehicleForm {
  return {
    name: row.name,
    type: row.type,
    ownerName: row.ownerName,
    regNumber: row.regNumber,
    rateNpr: String(centsToNprInput(row.rateCents)),
    status: row.status,
  }
}

export function toVehiclePayload(form: VehicleForm) {
  return {
    name: form.name.trim(),
    type: form.type,
    ownerName: form.ownerName.trim(),
    regNumber: form.regNumber.trim(),
    rateCents: nprInputToCents(form.rateNpr),
    status: form.status,
  }
}

export function validateVehicleForm(form: VehicleForm): FieldErrors {
  const rate = Number(form.rateNpr)
  return compactErrors({
    name: required(form.name, 'Name'),
    type: required(form.type, 'Type'),
    ownerName: required(form.ownerName, 'Owner'),
    regNumber: required(form.regNumber, 'Registration number'),
    rateNpr: !form.rateNpr.trim() || !Number.isFinite(rate) || rate < 0 ? 'Enter a valid rate in NPR' : undefined,
  })
}
