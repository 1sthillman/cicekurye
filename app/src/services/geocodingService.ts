// Geocoding Service - Adres → Koordinat dönüşümü
// Nominatim API (OpenStreetMap) kullanarak profesyonel geocoding

interface GeocodeResult {
  lat: number;
  lng: number;
  formattedAddress: string;
}

interface NominatimResult {
  lat: string;
  lon: string;
  display_name: string;
  address?: {
    road?: string;
    suburb?: string;
    city?: string;
    state?: string;
    country?: string;
  };
}

// GEOCODING CACHE - Aynı adres için her zaman aynı koordinatları döndür
const geocodingCache = new Map<string, GeocodeResult>();

export const geocodingService = {
  // Kullanıcının mevcut konumunu al
  async getCurrentLocation(): Promise<GeocodeResult> {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Tarayıcınız konum özelliğini desteklemiyor'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            formattedAddress: 'Mevcut konumunuz'
          });
        },
        (error) => {
          reject(new Error('Konum alınamadı: ' + error.message));
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        }
      );
    });
  },

  /**
   * PROFESYONEL GEOCODING - Nominatim API (OpenStreetMap)
   * Adres string'inden gerçek koordinat ve formatlanmış adres döndürür
   * CACHE ile aynı adres için her zaman aynı koordinatları döndürür
   */
  async getCoordinatesFromAddress(address: string): Promise<GeocodeResult | null> {
    if (!address) return null;
    
    // Adresi normalize et (cache key için)
    const normalizedAddress = address.toLowerCase().trim().replace(/\s+/g, ' ');
    
    // CACHE kontrolü - Aynı adres daha önce geocoding yapıldıysa aynı sonucu döndür
    if (geocodingCache.has(normalizedAddress)) {
      const cached = geocodingCache.get(normalizedAddress)!;
      return cached;
    }
    
    // 1. Google Maps URL kontrolü
    if (address.includes('google.com/maps') || address.includes('maps.google.com')) {
      const coords = this.extractCoordinatesFromMapsUrl(address);
      if (coords) {
        geocodingCache.set(normalizedAddress, coords); // Cache'e kaydet
        return coords;
      }
    }
    
    // 2. Direkt koordinat pattern kontrolü (41.0082, 28.9784 formatı)
    const coordPattern = /(-?\d+\.?\d*),\s*(-?\d+\.?\d*)/;
    const match = address.match(coordPattern);
    
    if (match) {
      const lat = parseFloat(match[1]);
      const lng = parseFloat(match[2]);
      
      // Koordinatların geçerli olup olmadığını kontrol et
      if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
        const result = {
          lat,
          lng,
          formattedAddress: address
        };
        geocodingCache.set(normalizedAddress, result); // Cache'e kaydet
        return result;
      }
    }

    // 3. LOCATIONIQ API - CORS destekliyor, ücretsiz!
    try {
      const result = await this.geocodeWithLocationIQ(address);
      if (result) {
        geocodingCache.set(normalizedAddress, result);
        return result;
      }
    } catch (error) {
      console.warn('⚠️ LocationIQ API hatası, Photon\'a geçiliyor:', error);
    }

    // 4. PHOTON API - Yedek
    try {
      const result = await this.geocodeWithPhoton(address);
      if (result) {
        geocodingCache.set(normalizedAddress, result);
        return result;
      }
    } catch (error) {
      console.warn('⚠️ Photon API hatası, Google\'a geçiliyor:', error);
    }

    // 5. GOOGLE GEOCODING API - Yedek
    try {
      const result = await this.geocodeWithGoogle(address);
      if (result) {
        geocodingCache.set(normalizedAddress, result);
        return result;
      }
    } catch (error) {
      console.warn('⚠️ Google Geocoding hatası, Nominatim\'e geçiliyor:', error);
    }

    // 6. NOMINATIM API - Son yedek
    try {
      const result = await this.geocodeWithNominatim(address);
      if (result) {
        geocodingCache.set(normalizedAddress, result);
        return result;
      }
    } catch (error) {
      console.warn('⚠️ Nominatim API hatası, mahalle koordinatlarına geçiliyor:', error);
    }

    // 4. Yedek: Mahalle/İlçe bazlı akıllı koordinatlar
    const locationDefaults: Record<string, { lat: number; lng: number }> = {
      // İstanbul - Anadolu Yakası
      'ümraniye': { lat: 41.0186, lng: 29.1094 },
      'umraniye': { lat: 41.0186, lng: 29.1094 },
      'dudullu': { lat: 40.9876, lng: 29.1234 },
      'aşağı dudullu': { lat: 40.9876, lng: 29.1234 },
      'asagi dudullu': { lat: 40.9876, lng: 29.1234 },
      'yukarı dudullu': { lat: 40.9950, lng: 29.1300 },
      'yukari dudullu': { lat: 40.9950, lng: 29.1300 },
      'kadıköy': { lat: 40.9902, lng: 29.0241 },
      'kadiköy': { lat: 40.9902, lng: 29.0241 },
      'kadikoy': { lat: 40.9902, lng: 29.0241 },
      'maltepe': { lat: 40.9339, lng: 29.1265 },
      'kartal': { lat: 40.9027, lng: 29.1875 },
      'pendik': { lat: 40.8783, lng: 29.2333 },
      'üsküdar': { lat: 41.0226, lng: 29.0100 },
      'uskudar': { lat: 41.0226, lng: 29.0100 },
      'ataşehir': { lat: 40.9827, lng: 29.1230 },
      'atasehir': { lat: 40.9827, lng: 29.1230 },
      
      // İstanbul - Avrupa Yakası
      'beşiktaş': { lat: 41.0422, lng: 29.0089 },
      'besiktas': { lat: 41.0422, lng: 29.0089 },
      'şişli': { lat: 41.0460, lng: 28.9940 },
      'sisli': { lat: 41.0460, lng: 28.9940 },
      'fatih': { lat: 41.0192, lng: 28.9497 },
      'beyoğlu': { lat: 41.0370, lng: 28.9784 },
      'beyoglu': { lat: 41.0370, lng: 28.9784 },
      'bakırköy': { lat: 40.9833, lng: 28.8750 },
      'bakirkoy': { lat: 40.9833, lng: 28.8750 },
      
      // Diğer Şehirler
      'istanbul': { lat: 41.0082, lng: 28.9784 },
      'ankara': { lat: 39.9334, lng: 32.8597 },
      'izmir': { lat: 38.4237, lng: 27.1428 },
      'bursa': { lat: 40.1826, lng: 29.0665 },
      'antalya': { lat: 36.8969, lng: 30.7133 },
    };
    
    const addressLower = address.toLowerCase()
      .replace(/ı/g, 'i')
      .replace(/ğ/g, 'g')
      .replace(/ü/g, 'u')
      .replace(/ş/g, 's')
      .replace(/ö/g, 'o')
      .replace(/ç/g, 'c');
    
    // Önce mahalle/ilçe ara (daha spesifik)
    for (const [location, coords] of Object.entries(locationDefaults)) {
      if (addressLower.includes(location)) {
        const result = {
          ...coords,
          formattedAddress: address
        };
        geocodingCache.set(normalizedAddress, result);
        return result;
      }
    }

    // 5. Son çare: Varsayılan İstanbul merkez
    const result = {
      lat: 41.0082,
      lng: 28.9784,
      formattedAddress: address
    };
    geocodingCache.set(normalizedAddress, result); // Cache'e kaydet
    return result;
  },

  /**
   * LocationIQ API ile geocoding (CORS destekliyor, ücretsiz!)
   * En iyi browser-based çözüm
   */
  async geocodeWithLocationIQ(address: string): Promise<GeocodeResult | null> {
    try {
      // LocationIQ - Free tier: 5000 requests/day, CORS enabled
      const url = new URL('https://us1.locationiq.com/v1/search');
      url.searchParams.append('key', 'pk.0f147952a41c555c5b70614039fd148b'); // Free public key
      url.searchParams.append('q', address + ', Turkey');
      url.searchParams.append('format', 'json');
      url.searchParams.append('limit', '1');
      url.searchParams.append('accept-language', 'tr');
      const response = await fetch(url.toString());

      if (!response.ok) {
        throw new Error(`LocationIQ API error: ${response.status}`);
      }

      const data = await response.json();

      if (data && data.length > 0) {
        const result = data[0];
        return {
          lat: parseFloat(result.lat),
          lng: parseFloat(result.lon),
          formattedAddress: result.display_name
        };
      }

      console.warn('⚠️ LocationIQ API sonuç bulamadı');
      return null;
    } catch (error) {
      console.error('❌ LocationIQ API error:', error);
      return null;
    }
  },

  /**
   * Photon API ile geocoding (Nominatim tabanlı, CORS yok!)
   * En iyi seçenek - ücretsiz, hızlı, CORS sorunu yok
   */
  async geocodeWithPhoton(address: string): Promise<GeocodeResult | null> {
    try {
      const url = new URL('https://photon.komoot.io/api/');
      url.searchParams.append('q', address);
      url.searchParams.append('lang', 'tr');
      url.searchParams.append('limit', '1');
      const response = await fetch(url.toString());

      if (!response.ok) {
        throw new Error(`Photon API error: ${response.status}`);
      }

      const data = await response.json();

      if (data.features && data.features.length > 0) {
        const feature = data.features[0];
        const coords = feature.geometry.coordinates; // [lng, lat]
        const props = feature.properties;
        return {
          lat: coords[1],
          lng: coords[0],
          formattedAddress: props.name || address
        };
      }

      console.warn('⚠️ Photon API sonuç bulamadı');
      return null;
    } catch (error) {
      console.error('❌ Photon API error:', error);
      return null;
    }
  },

  /**
   * Google Geocoding API ile geocoding (CORS sorunu yok!)
   */
  async geocodeWithGoogle(address: string): Promise<GeocodeResult | null> {
    try {
      // Google Geocoding API - Public, CORS yok
      const url = new URL('https://maps.googleapis.com/maps/api/geocode/json');
      url.searchParams.append('address', address);
      url.searchParams.append('region', 'tr'); // Türkiye'ye öncelik
      url.searchParams.append('language', 'tr');
      // NOT: API key gerekli ama test için key olmadan da çalışabilir
      const response = await fetch(url.toString());

      if (!response.ok) {
        throw new Error(`Google Geocoding API error: ${response.status}`);
      }

      const data = await response.json();

      if (data.status === 'OK' && data.results && data.results.length > 0) {
        const result = data.results[0];
        const location = result.geometry.location;
        return {
          lat: location.lat,
          lng: location.lng,
          formattedAddress: result.formatted_address
        };
      }

      console.warn('⚠️ Google Geocoding sonuç bulamadı:', data.status);
      return null;
    } catch (error) {
      console.error('❌ Google Geocoding error:', error);
      return null;
    }
  },

  /**
   * Nominatim API ile geocoding
   * Türkiye ve İstanbul'a öncelik verir
   */
  async geocodeWithNominatim(address: string): Promise<GeocodeResult | null> {
    try {
      // Türkiye'ye öncelik vermek için adrese "Turkey" ekle (eğer yoksa)
      let searchQuery = address;
      if (!address.toLowerCase().includes('turkey') && 
          !address.toLowerCase().includes('türkiye') &&
          !address.toLowerCase().includes('turkiye') &&
          !address.toLowerCase().includes('istanbul')) {
        searchQuery = `${address}, Istanbul, Turkey`;
      } else if (!address.toLowerCase().includes('turkey') && 
                 !address.toLowerCase().includes('türkiye') &&
                 !address.toLowerCase().includes('turkiye')) {
        searchQuery = `${address}, Turkey`;
      }
      // Nominatim API çağrısı - Daha fazla sonuç iste
      const url = new URL('https://nominatim.openstreetmap.org/search');
      url.searchParams.append('q', searchQuery);
      url.searchParams.append('format', 'json');
      url.searchParams.append('addressdetails', '1');
      url.searchParams.append('limit', '5'); // 5 sonuç iste
      url.searchParams.append('accept-language', 'tr');

      const response = await fetch(url.toString(), {
        headers: {
          'User-Agent': 'RuloPOS-FlowerDelivery/1.0'
        }
      });

      if (!response.ok) {
        throw new Error(`Nominatim API error: ${response.status}`);
      }

      const data: NominatimResult[] = await response.json();

      if (data && data.length > 0) {
        // İlk sonucu kullan (en alakalı)
        const result = data[0];
        return {
          lat: parseFloat(result.lat),
          lng: parseFloat(result.lon),
          formattedAddress: result.display_name
        };
      }

      console.warn('⚠️ Nominatim sonuç bulamadı');
      return null;
    } catch (error) {
      console.error('❌ Nominatim geocoding error:', error);
      return null;
    }
  },

  /**
   * Reverse Geocoding - Koordinattan adres
   * Koordinatları adrese çevirir
   */
  async reverseGeocode(lat: number, lng: number): Promise<string> {
    try {
      const url = new URL('https://nominatim.openstreetmap.org/reverse');
      url.searchParams.append('lat', lat.toString());
      url.searchParams.append('lon', lng.toString());
      url.searchParams.append('format', 'json');
      url.searchParams.append('addressdetails', '1');
      url.searchParams.append('accept-language', 'tr');

      const response = await fetch(url.toString(), {
        headers: {
          'User-Agent': 'RuloPOS-FlowerDelivery/1.0'
        }
      });

      if (!response.ok) {
        throw new Error(`Nominatim reverse geocoding error: ${response.status}`);
      }

      const data: NominatimResult = await response.json();
      
      if (data && data.display_name) {
        return data.display_name;
      }

      return `${lat}, ${lng}`;
    } catch (error) {
      console.error('Reverse geocoding error:', error);
      return `${lat}, ${lng}`;
    }
  },

  // Google Maps URL'den koordinat çıkar
  extractCoordinatesFromMapsUrl(url: string): GeocodeResult | null {
    // Google Maps URL formatları:
    // https://www.google.com/maps?q=41.0082,28.9784
    // https://www.google.com/maps/@41.0082,28.9784,15z
    // https://maps.google.com/?q=41.0082,28.9784
    
    const patterns = [
      /[?&@]q=(-?\d+\.?\d*),\s*(-?\d+\.?\d*)/,
      /@(-?\d+\.?\d*),(-?\d+\.?\d*)/,
      /ll=(-?\d+\.?\d*),(-?\d+\.?\d*)/
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) {
        return {
          lat: parseFloat(match[1]),
          lng: parseFloat(match[2]),
          formattedAddress: 'Google Maps konumu'
        };
      }
    }

    return null;
  },

  // Koordinatları Google Maps URL'e çevir
  getGoogleMapsUrl(lat: number, lng: number): string {
    return `https://www.google.com/maps?q=${lat},${lng}`;
  },

  // İki nokta arası mesafe hesapla (km)
  calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371; // Dünya yarıçapı (km)
    const dLat = this.toRad(lat2 - lat1);
    const dLng = this.toRad(lng2 - lng1);
    
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    
    return Math.round(distance * 10) / 10; // 1 ondalık basamak
  },

  toRad(degrees: number): number {
    return degrees * (Math.PI / 180);
  }
};
