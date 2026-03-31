// Simple Manual ID Card Capture - No Auto Detection
import Tesseract from 'tesseract.js';

export interface DetectionResult {
  cardDetected: boolean;
  corners: { x: number; y: number }[];
  confidence: number;
  warnings: string[];
  brightness: number;
  blur: number;
  angle: number;
  readyToCapture: boolean;
  textDetected?: boolean;
  tcNoFound?: boolean;
}

export class IDCardDetectionService {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  constructor() {
    this.canvas = document.createElement('canvas');
    const ctx = this.canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) throw new Error('Canvas context not available');
    this.ctx = ctx;
  }

  // SADECE GÖRÜNTÜ KALÝTESÝ KONTROLÜ - Basit ve Hýzlý
  async detectCard(video: HTMLVideoElement, side: 'front' | 'back'): Promise<DetectionResult> {
    if (!video.videoWidth || !video.videoHeight) {
      return this.emptyResult();
    }

    const scale = 0.5;
    const width = Math.floor(video.videoWidth * scale);
    const height = Math.floor(video.videoHeight * scale);

    this.canvas.width = width;
    this.canvas.height = height;
    this.ctx.imageSmoothingEnabled = false;
    this.ctx.drawImage(video, 0, 0, width, height);

    const imageData = this.ctx.getImageData(0, 0, width, height);
    
    // Sadece temel kontroller
    const brightness = this.analyzeBrightness(imageData);
    const blur = this.analyzeSharpness(imageData);
    
    const warnings: string[] = [];
    let readyToCapture = true;

    // Basit uyarýlar
    if (brightness < 40) {
      warnings.push('Daha aydýnlýk ortamda taratýn');
      readyToCapture = false;
    } else if (brightness > 240) {
      warnings.push('Çok fazla ýþýk var');
      readyToCapture = false;
    }

    if (blur < 3) {
      warnings.push('Kamerayý sabit tutun');
      readyToCapture = false;
    }

    // Hazýr mesajý
    if (readyToCapture) {
      warnings.push('Fotoðraf çekmek için butona basýn');
    }

    // Basit güven skoru
    let confidence = 0;
    if (brightness >= 40 && brightness <= 240) confidence += 50;
    if (blur >= 3) confidence += 50;

    return {
      cardDetected: true,
      corners: [],
      confidence,
      warnings,
      brightness,
      blur,
      angle: 0,
      readyToCapture,
      textDetected: false,
      tcNoFound: false
    };
  }

  private analyzeBrightness(imageData: ImageData): number {
    const data = imageData.data;
    let sum = 0;
    let count = 0;
    // Daha hýzlý - her 60. pixel
    for (let i = 0; i < data.length; i += 60) {
      sum += (data[i] + data[i + 1] + data[i + 2]) / 3;
      count++;
    }
    return sum / count;
  }

  private analyzeSharpness(imageData: ImageData): number {
    const data = imageData.data;
    const width = imageData.width;
    const height = imageData.height;
    let sum = 0;
    let count = 0;
    
    // Merkez bölge
    const centerY = Math.floor(height * 0.4);
    const centerH = Math.floor(height * 0.2);
    const centerX = Math.floor(width * 0.4);
    const centerW = Math.floor(width * 0.2);
    
    for (let y = centerY; y < centerY + centerH - 1; y += 3) {
      for (let x = centerX; x < centerX + centerW - 1; x += 3) {
        const i = (y * width + x) * 4;
        const i2 = ((y + 1) * width + x) * 4;
        const diff = Math.abs(
          (data[i] + data[i + 1] + data[i + 2]) / 3 - 
          (data[i2] + data[i2 + 1] + data[i2 + 2]) / 3
        );
        sum += diff;
        count++;
      }
    }
    return sum / count;
  }

  private emptyResult(): DetectionResult {
    return {
      cardDetected: false,
      corners: [],
      confidence: 0,
      warnings: ['Kamera baþlatýlýyor...'],
      brightness: 0,
      blur: 0,
      angle: 0,
      readyToCapture: false,
      textDetected: false,
      tcNoFound: false
    };
  }
}
