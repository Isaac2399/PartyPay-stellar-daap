import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  SINPE_CREDIT_PATHS,
  duplicateCreditBlocked,
} from './duplicateGuard.js'

test('los cuatro caminos de crédito bloquean una referencia ya acreditada', () => {
  assert.deepEqual([...SINPE_CREDIT_PATHS], ['automatic', 'manual', 'claim', 'retry'])
  for (const path of SINPE_CREDIT_PATHS) {
    assert.equal(
      duplicateCreditBlocked({ transactionCompleted: true }),
      true,
      path,
    )
    assert.equal(duplicateCreditBlocked({ depositResolved: true }), true, path)
    assert.equal(duplicateCreditBlocked({}), false, path)
  }
})
