import assert from 'node:assert/strict'
import { test } from 'node:test'
import { AuthError } from '../errors.js'
import { acceptedClaimReceipt } from './claimReceipt.js'

const jpeg = `data:image/jpeg;base64,${'A'.repeat(32)}`

test('un reclamo sin foto no exige imagen', () => {
  assert.equal(acceptedClaimReceipt(undefined), undefined)
  assert.equal(acceptedClaimReceipt(''), undefined)
  assert.equal(acceptedClaimReceipt(null), undefined)
})

test('guarda solo un jpeg en data URL', () => {
  assert.equal(acceptedClaimReceipt(jpeg), jpeg)
  assert.throws(() => acceptedClaimReceipt('data:image/png;base64,AAAA'), AuthError)
  assert.throws(() => acceptedClaimReceipt('no-es-imagen'), AuthError)
  assert.throws(() => acceptedClaimReceipt(`${jpeg}${'A'.repeat(350_000)}`), AuthError)
})
