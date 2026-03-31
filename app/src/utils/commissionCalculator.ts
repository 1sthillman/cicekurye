// Komisyon Hesaplama Utilities

// Platform komisyon oranları
export const COURIER_COMMISSION_RATE = 0.20; // %20 kuryeden
export const FLOWERIST_COMMISSION_RATE = 0.20; // %20 çiçekçiden
export const TOTAL_PLATFORM_COMMISSION_RATE = COURIER_COMMISSION_RATE + FLOWERIST_COMMISSION_RATE; // %40 toplam

// iyzico komisyon oranı
export const IYZICO_COMMISSION_RATE = 0.0299; // %2.99
export const IYZICO_FIXED_FEE = 0.25; // ₺0.25

/**
 * YENİ SİSTEM: %20 kurye + %20 çiçekçi = %40 platform
 * 
 * Örnek: Kurye ₺100 teklif verir
 * - Kurye alır: ₺80 (₺100 - %20)
 * - Çiçekçi öder: ₺120 (₺100 + %20)
 * - Platform alır: ₺40 (₺20 + ₺20)
 */

/**
 * Kurye'nin alacağı net tutarı hesapla
 * Kurye teklif tutarından %20 komisyon kesilir
 */
export function calculateCourierNetAmount(bidAmount: number): number {
  const commission = bidAmount * COURIER_COMMISSION_RATE;
  const netAmount = bidAmount - commission;
  return Math.round(netAmount * 100) / 100; // 2 decimal
}

/**
 * Çiçekçinin ödeyeceği toplam tutarı hesapla
 * Kurye teklif tutarına %20 komisyon eklenir
 */
export function calculateFloweristPayment(bidAmount: number): number {
  const commission = bidAmount * FLOWERIST_COMMISSION_RATE;
  const totalPayment = bidAmount + commission;
  return Math.round(totalPayment * 100) / 100;
}

/**
 * Platform'un alacağı toplam komisyonu hesapla
 */
export function calculatePlatformCommission(bidAmount: number): number {
  const courierCommission = bidAmount * COURIER_COMMISSION_RATE;
  const floweristCommission = bidAmount * FLOWERIST_COMMISSION_RATE;
  const totalCommission = courierCommission + floweristCommission;
  return Math.round(totalCommission * 100) / 100;
}

/**
 * iyzico komisyonunu hesapla
 */
export function calculateIyzicoCommission(amount: number): number {
  const commission = (amount * IYZICO_COMMISSION_RATE) + IYZICO_FIXED_FEE;
  return Math.round(commission * 100) / 100;
}

/**
 * Detaylı maliyet dökümü
 */
export interface CostBreakdown {
  bidAmount: number;              // Kurye teklif tutarı
  courierNetAmount: number;       // Kurye'nin alacağı (teklif - %15)
  courierCommission: number;      // Kuryeden kesilen (%15)
  floweristPayment: number;       // Çiçekçinin ödeyeceği (teklif + %15)
  floweristCommission: number;    // Çiçekçiden alınan (%15)
  platformTotalCommission: number; // Platform toplam (%30)
  iyzicoCommission: number;       // iyzico komisyonu
  floweristTotalPayment: number;  // Çiçekçi toplam ödeme (iyzico dahil)
}

/**
 * Tüm maliyetleri hesapla
 */
export function calculateCostBreakdown(bidAmount: number): CostBreakdown {
  const courierCommission = bidAmount * COURIER_COMMISSION_RATE;
  const courierNetAmount = bidAmount - courierCommission;
  
  const floweristCommission = bidAmount * FLOWERIST_COMMISSION_RATE;
  const floweristPayment = bidAmount + floweristCommission;
  
  const platformTotalCommission = courierCommission + floweristCommission;
  
  const iyzicoCommission = calculateIyzicoCommission(floweristPayment);
  const floweristTotalPayment = floweristPayment + iyzicoCommission;

  return {
    bidAmount,
    courierNetAmount,
    courierCommission,
    floweristPayment,
    floweristCommission,
    platformTotalCommission,
    iyzicoCommission,
    floweristTotalPayment,
  };
}

/**
 * Kurye için tutar formatla
 */
export function formatCourierAmount(bidAmount: number): string {
  const netAmount = calculateCourierNetAmount(bidAmount);
  return `₺${netAmount.toFixed(2)}`;
}

/**
 * Çiçekçi için tutar formatla
 */
export function formatFloweristAmount(bidAmount: number): string {
  const payment = calculateFloweristPayment(bidAmount);
  return `₺${payment.toFixed(2)}`;
}

/**
 * Örnek hesaplama göster
 */
export function getExampleCalculation(bidAmount: number = 100): string {
  const breakdown = calculateCostBreakdown(bidAmount);
  
  return `
Kurye Teklifi:           ₺${breakdown.bidAmount.toFixed(2)}

KURYE TARAF:
  Teklif Tutarı:         ₺${breakdown.bidAmount.toFixed(2)}
  Komisyon (-%15):       -₺${breakdown.courierCommission.toFixed(2)}
  Net Kazanç:            ₺${breakdown.courierNetAmount.toFixed(2)}

ÇİÇEKÇİ TARAF:
  Kurye Ücreti:          ₺${breakdown.bidAmount.toFixed(2)}
  Komisyon (+%15):       +₺${breakdown.floweristCommission.toFixed(2)}
  Ara Toplam:            ₺${breakdown.floweristPayment.toFixed(2)}
  iyzico Komisyon:       +₺${breakdown.iyzicoCommission.toFixed(2)}
  Toplam Ödeme:          ₺${breakdown.floweristTotalPayment.toFixed(2)}

PLATFORM:
  Kurye Komisyonu:       ₺${breakdown.courierCommission.toFixed(2)}
  Çiçekçi Komisyonu:     ₺${breakdown.floweristCommission.toFixed(2)}
  Toplam Kazanç:         ₺${breakdown.platformTotalCommission.toFixed(2)}
  `.trim();
}
