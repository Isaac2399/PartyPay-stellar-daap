import assert from 'node:assert/strict'
import { test } from 'node:test'
import { publicCheckoutTarget, publicCutHash } from './publicCheckout.js'

test('sin hash de la red pública el corte sigue pendiente', () => {
  const previousHash = process.env.TRACTION_PUBLIC_HASH
  const previousContract = process.env.ESCROW_PUBLIC_CONTRACT_ID
  delete process.env.TRACTION_PUBLIC_HASH
  delete process.env.ESCROW_PUBLIC_CONTRACT_ID
  try {
    assert.equal(publicCutHash(), null)
    assert.equal(publicCheckoutTarget().status, 'pendiente')
  } finally {
    restore('TRACTION_PUBLIC_HASH', previousHash)
    restore('ESCROW_PUBLIC_CONTRACT_ID', previousContract)
  }
})

test('un hash inventado no cuenta como cobro', () => {
  const previousHash = process.env.TRACTION_PUBLIC_HASH
  process.env.TRACTION_PUBLIC_HASH = 'no-es-un-hash'
  try {
    assert.equal(publicCutHash(), null)
  } finally {
    restore('TRACTION_PUBLIC_HASH', previousHash)
  }
})

test('el hash de 64 hexadecimales marca el corte como cobrado', () => {
  const previousHash = process.env.TRACTION_PUBLIC_HASH
  const previousContract = process.env.ESCROW_PUBLIC_CONTRACT_ID
  process.env.TRACTION_PUBLIC_HASH =
    'bb45361e2e1f9bda9b6e45c8b1a17dd97f90727130a80a0b1654af82b6ee1f4a'
  process.env.ESCROW_PUBLIC_CONTRACT_ID = 'CC633M77TFTEUWK4X4R35DVUB2WXAP5WFN7ZBR2KI5BCFEMTBBX7A2S4'
  try {
    const cut = publicCheckoutTarget()
    assert.equal(cut.status, 'cobrado')
    assert.equal(cut.hash, 'bb45361e2e1f9bda9b6e45c8b1a17dd97f90727130a80a0b1654af82b6ee1f4a')
  } finally {
    restore('TRACTION_PUBLIC_HASH', previousHash)
    restore('ESCROW_PUBLIC_CONTRACT_ID', previousContract)
  }
})

function restore(name: string, value: string | undefined) {
  if (value == null) {
    delete process.env[name]
    return
  }
  process.env[name] = value
}
