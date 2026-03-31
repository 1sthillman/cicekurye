#!/bin/bash

# Firebase Setup Script
# Bu script Firebase projesini otomatik olarak kurar

echo "🔥 Firebase Kurulum Başlıyor..."

# Renk kodları
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Firebase CLI kontrolü
if ! command -v firebase &> /dev/null
then
    echo -e "${YELLOW}⚠️  Firebase CLI bulunamadı. Kuruluyor...${NC}"
    npm install -g firebase-tools
    
    if [ $? -ne 0 ]; then
        echo -e "${RED}❌ Firebase CLI kurulumu başarısız!${NC}"
        exit 1
    fi
    
    echo -e "${GREEN}✅ Firebase CLI kuruldu${NC}"
fi

# Firebase login
echo -e "${BLUE}🔐 Firebase'e login olunuyor...${NC}"
firebase login

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Firebase login başarısız!${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Firebase login başarılı${NC}"

# .env dosyası kontrolü
if [ ! -f .env ]; then
    echo -e "${YELLOW}⚠️  .env dosyası bulunamadı. Oluşturuluyor...${NC}"
    cp .env.example .env
    echo -e "${YELLOW}📝 Lütfen .env dosyasını düzenleyin ve Firebase config değerlerini girin.${NC}"
    echo -e "${BLUE}Firebase Console: https://console.firebase.google.com/${NC}"
    echo ""
    read -p "Enter tuşuna basarak devam edin..."
fi

# Firebase init
echo -e "${BLUE}🚀 Firebase projesi başlatılıyor...${NC}"
firebase init

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Firebase init başarısız!${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Firebase projesi başlatıldı${NC}"

# Dependencies kur
echo -e "${BLUE}📦 Dependencies kuruluyor...${NC}"
npm install

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Dependencies kurulumu başarısız!${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Dependencies kuruldu${NC}"

# Test verileri ekle
echo -e "${BLUE}🌱 Test verileri eklensin mi? (y/n)${NC}"
read -p "" -n 1 -r
echo

if [[ $REPLY =~ ^[Yy]$ ]]
then
    echo -e "${BLUE}🌱 Test verileri ekleniyor...${NC}"
    npm run seed
    
    if [ $? -ne 0 ]; then
        echo -e "${YELLOW}⚠️  Test verileri eklenemedi. Manuel olarak ekleyebilirsiniz.${NC}"
    else
        echo -e "${GREEN}✅ Test verileri eklendi${NC}"
    fi
fi

# Tamamlandı
echo ""
echo -e "${GREEN}🎉 Firebase kurulumu tamamlandı!${NC}"
echo ""
echo "Sonraki adımlar:"
echo "1. .env dosyasını kontrol edin"
echo "2. npm run dev ile uygulamayı başlatın"
echo "3. npm run deploy ile Firebase'e deploy edin"
echo ""

exit 0
