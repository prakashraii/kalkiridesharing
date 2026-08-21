import { centsToNprInput, moneyLabel, nprInputToCents } from './common'
import { compactErrors, required, type FieldErrors } from './options'

export type BookDto = {
  sn: number
  id: string
  publicId: string
  title: string
  author: string
  category: string
  priceCents: number
  stock: number
  status: string
  createdAt?: string
}

export type BookVM = BookDto & { priceLabel: string }

export type BookForm = {
  title: string
  author: string
  category: string
  priceNpr: string
  stock: string
  status: string
}

export function toBookVM(row: BookDto): BookVM {
  return { ...row, priceLabel: moneyLabel(row.priceCents) }
}

export function emptyBookForm(): BookForm {
  return { title: '', author: '', category: 'Fiction', priceNpr: '', stock: '0', status: 'AVAILABLE' }
}

export function toBookForm(row: BookDto): BookForm {
  return {
    title: row.title,
    author: row.author,
    category: row.category,
    priceNpr: String(centsToNprInput(row.priceCents)),
    stock: String(row.stock),
    status: row.status,
  }
}

export function toBookPayload(form: BookForm) {
  return {
    title: form.title.trim(),
    author: form.author.trim(),
    category: form.category.trim(),
    priceCents: nprInputToCents(form.priceNpr),
    stock: Math.max(0, Number(form.stock) || 0),
    status: form.status,
  }
}

export function validateBookForm(form: BookForm): FieldErrors {
  const price = Number(form.priceNpr)
  const stock = Number(form.stock)
  return compactErrors({
    title: required(form.title, 'Title'),
    author: required(form.author, 'Author'),
    category: required(form.category, 'Category'),
    priceNpr: !form.priceNpr.trim() || !Number.isFinite(price) || price < 0 ? 'Enter a valid price in NPR' : undefined,
    stock: !Number.isFinite(stock) || stock < 0 || !Number.isInteger(stock) ? 'Enter a valid stock count' : undefined,
  })
}
