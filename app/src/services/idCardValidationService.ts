import Tesseract from 'tesseract.js';

interface IDCardValidationResult {
  isValid: boolean;
  tcNo?: string;
  name?: string;
  surname?: string;
  birthDate?: string;
  errors: string[];
  confidence: number;
}

interface ValidationOptions {
  onProgress?: (message: string) => void;
}

/**
 * HIZLI KİMLİK KARTI OKUMA - OCR İLE
 * - Tesseract.js ile TC Kimlik No okuma
 * - Sadece bilgi çıkarma, validasyon yok
 * - Hızlı ve basit
 */
export class IDCardValidationService {
  
  /**
   * Kimlik kartını oku - OCR ile bilgi çıkar
   */
  static async validateIDCard(
    file: File,
    side: 'front' | 'back',
    expectedTcNo?: string,
    options?: ValidationOptions
  ): Promise<IDCardValidationResult> {
    const setProgress = options?.onProgress || (() => {});

    try {
      setProgress('Dosya kontrol ediliyor...');
      
      // 1. Dosya tipi kontrolü
      if (!file.type.startsWith('image/')) {
        return {
          isValid: false,
          errors: ['Geçersiz dosya tipi - sadece resim dosyaları'],
          confidence: 0
        };
      }

      // 2. Dosya boyutu kontrolü (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        return {
          isValid: false,
          errors: ['Dosya çok büyük (max 10MB)'],
          confidence: 0
        };
      }

      // 3. Minimum dosya boyutu (min 10KB)
      if (file.size < 10 * 1024) {
        return {
          isValid: false,
          errors: ['Dosya çok küçük - net bir fotoğraf yükleyin'],
          confidence: 0
        };
      }

      // Dosya her zaman kabul edilir - OCR arka planda çalışır
      setProgress('Kimlik kartı kabul edildi');
      
      // OCR'ı arka planda başlat (await etme)
      this.performBackgroundOCR(file, side, setProgress).catch(err => {
        console.error('Background OCR error:', err);
      });
      
      return {
        isValid: true,
        errors: [],
        confidence: 100
      };

    } catch (error) {
      console.error('ID Card validation error:', error);
      return {
        isValid: false,
        errors: ['Dosya işlenirken hata oluştu'],
        confidence: 0
      };
    }
  }

  /**
   * Arka planda OCR çalıştır - sonucu console'a yaz
   */
  private static async performBackgroundOCR(
    file: File,
    side: 'front' | 'back',
    setProgress: (msg: string) => void
  ): Promise<void> {
    try {
      setProgress('Kimlik bilgileri okunuyor...');
      
      // Görüntüyü base64'e çevir
      const imageUrl = await this.fileToDataURL(file);
      
      // Tesseract.js ile OCR - Türkçe
      const { data } = await Tesseract.recognize(
        imageUrl,
        'tur',
        {
          logger: (m) => {
            if (m.status === 'recognizing text') {
              const percent = Math.round(m.progress * 100);
              setProgress(`Metin okunuyor: %${percent}`);
            }
          }
        }
      );

      const text = data.text;
      if (side === 'front') {
        const result = this.extractFrontData(text, data.confidence);
        // TC Kimlik No'yu event olarak gönder
        if (result.tcNo) {
          window.dispatchEvent(new CustomEvent('idCardOCR', { 
            detail: { 
              tcNo: result.tcNo,
              name: result.name,
              surname: result.surname,
              side: 'front'
            } 
          }));
        }
      } else {
        const result = this.extractBackData(text, data.confidence);
        if (result.tcNo) {
          window.dispatchEvent(new CustomEvent('idCardOCR', { 
            detail: { 
              tcNo: result.tcNo,
              side: 'back'
            } 
          }));
        }
      }

      setProgress('Kimlik bilgileri okundu');

    } catch (error) {
      console.error('OCR Error:', error);
      setProgress('');
    }
  }

  /**
   * Dosyayı Data URL'e çevir
   */
  private static fileToDataURL(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  /**
   * Ön yüzden bilgi çıkar
   */
  private static extractFrontData(text: string, confidence: number): {
    success: boolean;
    tcNo?: string;
    name?: string;
    surname?: string;
    birthDate?: string;
    confidence: number;
  } {
    // TC Kimlik No ara (11 haneli sayı)
    const tcNoMatch = text.match(/\b\d{11}\b/);
    const tcNo = tcNoMatch ? tcNoMatch[0] : undefined;

    // İsim soyisim ara (büyük harflerle yazılmış kelimeler)
    const namePattern = /[A-ZÇĞİÖŞÜ]{2,}/g;
    const names = text.match(namePattern) || [];
    
    // İlk iki büyük kelime genellikle ad ve soyadır
    const name = names[0];
    const surname = names[1];

    // Doğum tarihi ara (DD.MM.YYYY veya DD/MM/YYYY)
    const birthDateMatch = text.match(/\b\d{2}[./]\d{2}[./]\d{4}\b/);
    const birthDate = birthDateMatch ? birthDateMatch[0] : undefined;

    return {
      success: true,
      tcNo,
      name,
      surname,
      birthDate,
      confidence
    };
  }

  /**
   * Arka yüzden bilgi çıkar (MRZ)
   */
  private static extractBackData(text: string, confidence: number): {
    success: boolean;
    tcNo?: string;
    confidence: number;
  } {
    // MRZ formatında TC Kimlik No ara
    // Format: IDTUR12345678901<<<<<<<<<<<<<<<
    const mrzMatch = text.match(/IDTUR(\d{11})/);
    const tcNo = mrzMatch ? mrzMatch[1] : undefined;

    // Alternatif: Düz 11 haneli sayı ara
    if (!tcNo) {
      const tcNoMatch = text.match(/\b\d{11}\b/);
      return {
        success: true,
        tcNo: tcNoMatch ? tcNoMatch[0] : undefined,
        confidence
      };
    }

    return {
      success: true,
      tcNo,
      confidence
    };
  }

  /**
   * TC Kimlik No algoritma kontrolü
   */
  static validateTCNo(tcNo: string): boolean {
    if (!tcNo || tcNo.length !== 11) return false;
    
    const digits = tcNo.split('').map(Number);
    
    // İlk hane 0 olamaz
    if (digits[0] === 0) return false;
    
    // 10. hane kontrolü
    const sum1 = (digits[0] + digits[2] + digits[4] + digits[6] + digits[8]) * 7;
    const sum2 = digits[1] + digits[3] + digits[5] + digits[7];
    const digit10 = (sum1 - sum2) % 10;
    
    if (digits[9] !== digit10) return false;
    
    // 11. hane kontrolü
    const sum3 = digits.slice(0, 10).reduce((a, b) => a + b, 0);
    const digit11 = sum3 % 10;
    
    return digits[10] === digit11;
  }
}

export default IDCardValidationService;
