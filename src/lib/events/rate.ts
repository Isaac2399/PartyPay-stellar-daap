export function formatCrc(amount: number): string {
  return `₡${Math.round(amount).toLocaleString('es-CR')}`
}

export function crcForAsset(
  amount: string,
  asset: string,
  crcPerUsd: number | undefined,
): number | null {
  const value = Number(amount)
  if (!Number.isFinite(value)) {
    return null
  }
  if (asset.toUpperCase() === 'ROJOS') {
    return Math.round(value * 1000)
  }
  if (asset.toUpperCase() === 'USDC' && crcPerUsd && crcPerUsd > 0) {
    return Math.round(value * crcPerUsd)
  }
  return null
}
