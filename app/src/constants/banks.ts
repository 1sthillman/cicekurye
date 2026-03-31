// Türkiye'deki Gerçek Bankalar (Sadece aktif bankalar)

export interface Bank {
  code: string;
  name: string;
  logo?: string;
}

export const TURKISH_BANKS: Bank[] = [
  // Kamu Bankaları
  { code: '0001', name: 'T.C. Ziraat Bankası A.Ş.' },
  { code: '0012', name: 'Türkiye Halk Bankası A.Ş.' },
  { code: '0015', name: 'Türkiye Vakıflar Bankası T.A.O.' },
  
  // Özel Bankalar
  { code: '0032', name: 'Türkiye İş Bankası A.Ş.' },
  { code: '0046', name: 'Akbank T.A.Ş.' },
  { code: '0059', name: 'Şekerbank T.A.Ş.' },
  { code: '0062', name: 'Türkiye Garanti Bankası A.Ş.' },
  { code: '0064', name: 'Türkiye Ekonomi Bankası A.Ş. (TEB)' },
  { code: '0067', name: 'Yapı ve Kredi Bankası A.Ş.' },
  { code: '0099', name: 'ING Bank A.Ş.' },
  { code: '0103', name: 'Fibabanka A.Ş.' },
  { code: '0109', name: 'HSBC Bank A.Ş.' },
  { code: '0111', name: 'QNB Finansbank A.Ş.' },
  { code: '0115', name: 'Denizbank A.Ş.' },
  { code: '0121', name: 'Odeabank A.Ş.' },
  { code: '0123', name: 'Alternatifbank A.Ş.' },
  { code: '0124', name: 'Burgan Bank A.Ş.' },
  { code: '0135', name: 'Anadolubank A.Ş.' },
  { code: '0142', name: 'Turkland Bank A.Ş.' },
  
  // Katılım Bankaları
  { code: '0134', name: 'Kuveyt Türk Katılım Bankası A.Ş.' },
  { code: '0143', name: 'Albaraka Türk Katılım Bankası A.Ş.' },
  { code: '0205', name: 'Vakıf Katılım Bankası A.Ş.' },
  { code: '0206', name: 'Ziraat Katılım Bankası A.Ş.' },
  { code: '0209', name: 'Emlak Katılım Bankası A.Ş.' },
  { code: '0092', name: 'Türkiye Finans Katılım Bankası A.Ş.' },
  
  // Yabancı Bankalar
  { code: '0300', name: 'Citibank A.Ş.' },
  { code: '0301', name: 'Deutsche Bank A.Ş.' },
  { code: '0302', name: 'JPMorgan Chase Bank N.A.' },
  { code: '0303', name: 'Société Générale (SA)' },
  { code: '0304', name: 'BNP Paribas' },
  { code: '0309', name: 'Industrial and Commercial Bank of China Turkey A.Ş.' },
  
  // Diğer
  { code: '9999', name: 'Diğer (Banka adını yazın)' },
];

// Popüler bankalar (dropdown'da üstte gösterilecek)
export const POPULAR_BANKS = [
  '0001', // Ziraat
  '0012', // Halk
  '0015', // Vakıfbank
  '0032', // İş Bankası
  '0046', // Akbank
  '0062', // Garanti
  '0064', // TEB
  '0067', // Yapı Kredi
  '0111', // QNB Finansbank
  '0115', // Denizbank
  '0134', // Kuveyt Türk
  '0143', // Albaraka Türk
];

// IBAN doğrulama
export function validateIBAN(iban: string): boolean {
  // TR ile başlamalı
  if (!iban.startsWith('TR')) return false;
  
  // Boşlukları temizle
  const cleaned = iban.replace(/\s/g, '');
  
  // TR + 24 hane = 26 karakter
  if (cleaned.length !== 26) return false;
  
  // Sadece harf ve rakam
  if (!/^TR\d{24}$/.test(cleaned)) return false;
  
  return true;
}

// IBAN formatla (TR00 0000 0000 0000 0000 0000 00)
export function formatIBAN(iban: string): string {
  // Boşlukları temizle ve büyük harfe çevir
  let cleaned = iban.replace(/\s/g, '').toUpperCase();
  
  // TR yoksa otomatik ekle
  if (!cleaned.startsWith('TR')) {
    cleaned = 'TR' + cleaned;
  }
  
  // TR00 0000 0000 0000 0000 0000 00 formatı
  const formatted = cleaned.match(/.{1,4}/g)?.join(' ') || cleaned;
  return formatted;
}

// IBAN'dan banka kodunu çıkar
export function getBankCodeFromIBAN(iban: string): string {
  const cleaned = iban.replace(/\s/g, '');
  if (cleaned.length < 9) return '';
  
  // TR + 2 kontrol hanesi + 5 banka kodu
  return cleaned.substring(4, 9);
}

// Banka kodundan banka adını bul
export function getBankNameByCode(code: string): string {
  const bank = TURKISH_BANKS.find(b => b.code === code);
  return bank?.name || 'Bilinmeyen Banka';
}

// IBAN'dan banka adını bul
export function getBankNameFromIBAN(iban: string): string {
  const bankCode = getBankCodeFromIBAN(iban);
  return getBankNameByCode(bankCode);
}
