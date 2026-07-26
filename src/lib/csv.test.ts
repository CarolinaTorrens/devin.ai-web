import { describe, expect, it } from 'vitest'
import { makeExpense } from '../test/factories'
import { toCsv } from './csv'

describe('toCsv', () => {
  it('always writes the header', () => {
    expect(toCsv([])).toBe('fecha,categoria,importe,nota')
  })

  it('writes one row per expense with two decimals', () => {
    const csv = toCsv([makeExpense({ amount: 12.5, category: 'Ocio', date: '2026-07-04' })])
    expect(csv.split('\n')[1]).toBe('2026-07-04,Ocio,12.50,')
  })

  it('quotes notes containing commas, quotes or newlines', () => {
    expect(toCsv([makeExpense({ note: 'pan, leche' })])).toContain('"pan, leche"')
    expect(toCsv([makeExpense({ note: 'dijo "hola"' })])).toContain('"dijo ""hola"""')
    expect(toCsv([makeExpense({ note: 'linea1\nlinea2' })])).toContain('"linea1\nlinea2"')
  })
})
