import { showToast } from '@/components/common/ToastProvider';

/**
 * Kullanıcının kimlik doğrulamasını kontrol eder
 */
export function checkUserVerification(user: any): {
  isVerified: boolean;
  needsIdCard: boolean;
  needsTerms: boolean;
  needsLocation: boolean;
} {
  const needsIdCard = !user?.idCardFront || !user?.idCardBack;
  const needsTerms = !user?.termsAcceptedAt;
  
  // KURYE İÇİN KONUM KONTROLÜ YAPMA!
  // Kurye sürekli hareket eder, sabit konum olmaz
  // Sadece çiçekçi için dükkan konumu gerekli
  const needsLocation = user?.role === 'flowerist' 
    ? (!user?.shopLat || !user?.shopLng || user?.shopLat === 0 || user?.shopLng === 0)
    : false; // Kurye için konum kontrolü YOK

  return {
    isVerified: !needsIdCard && !needsTerms && !needsLocation,
    needsIdCard,
    needsTerms,
    needsLocation
  };
}

/**
 * Kimlik doğrulama uyarısı gösterir ve profil sayfasına yönlendirir
 */
export function showVerificationWarning(
  verification: ReturnType<typeof checkUserVerification>,
  onNavigateToProfile: () => void
) {
  let message = 'Devam etmek için:';
  const issues: string[] = [];

  if (verification.needsIdCard) {
    issues.push('Kimlik kartınızı yükleyin');
  }
  if (verification.needsTerms) {
    issues.push('Kullanım sözleşmesini onaylayın');
  }
  if (verification.needsLocation) {
    issues.push('Dükkan konumunuzu kaydedin'); // Sadece çiçekçi için
  }

  showToast.error(
    'Kimlik Doğrulama Gerekli',
    `${message}\n${issues.join('\n')}`
  );
  
  // Profil sayfasına yönlendir
  setTimeout(() => {
    onNavigateToProfile();
  }, 1000);
}
