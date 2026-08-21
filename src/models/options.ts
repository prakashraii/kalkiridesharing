export type Option = { value: string; label: string }

export const accountStatusOptions: Option[] = [
  { value: 'ACTIVE', label: 'Active' },
  { value: 'INACTIVE', label: 'Inactive' },
  { value: 'SUSPENDED', label: 'Suspended' },
]

export const rideStatusOptions: Option[] = [
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'SCHEDULED', label: 'Scheduled' },
  { value: 'CANCELLED', label: 'Cancelled' },
]

export const vehicleStatusOptions: Option[] = [
  { value: 'AVAILABLE', label: 'Available' },
  { value: 'RENTED', label: 'Rented' },
  { value: 'MAINTENANCE', label: 'Maintenance' },
  { value: 'UNAVAILABLE', label: 'Unavailable' },
]

export const foodOrderStatusOptions: Option[] = [
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'DELIVERED', label: 'Delivered' },
  { value: 'CANCELLED', label: 'Cancelled' },
]

export const bookStatusOptions: Option[] = [
  { value: 'AVAILABLE', label: 'Available' },
  { value: 'OUT_OF_STOCK', label: 'Out of Stock' },
  { value: 'INACTIVE', label: 'Inactive' },
]

export const bookOrderStatusOptions: Option[] = foodOrderStatusOptions

export const bookCategoryOptions: Option[] = [
  { value: 'Fiction', label: 'Fiction' },
  { value: 'Non-fiction', label: 'Non-fiction' },
  { value: 'History', label: 'History' },
  { value: 'Education', label: 'Education' },
  { value: "Children's", label: "Children's" },
  { value: 'Biography', label: 'Biography' },
  { value: 'Poetry', label: 'Poetry' },
  { value: 'Technology', label: 'Technology' },
]

export const walletStatusOptions: Option[] = [
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'FAILED', label: 'Failed' },
]

export const vehicleTypeOptions: Option[] = [
  { value: 'Car', label: 'Car' },
  { value: 'Bike', label: 'Bike' },
  { value: 'Scooter', label: 'Scooter' },
  { value: 'Van', label: 'Van' },
]

export const rentalTypeOptions: Option[] = [
  { value: 'Car', label: 'Car' },
  { value: 'Bike', label: 'Bike' },
  { value: 'Scooter', label: 'Scooter' },
  { value: 'SUV', label: 'SUV' },
]

export type FieldErrors = Record<string, string>

export function required(value: string, label: string) {
  return value.trim() ? undefined : `${label} is required`
}

export function optionalEmail(value: string) {
  if (!value.trim()) return undefined
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? undefined : 'Enter a valid email'
}

export function phoneRule(value: string) {
  if (!value.trim()) return 'Phone is required'
  return value.trim().length >= 7 ? undefined : 'Enter a valid phone number'
}

export function compactErrors(errors: FieldErrors): FieldErrors {
  return Object.fromEntries(Object.entries(errors).filter(([, v]) => Boolean(v)))
}
