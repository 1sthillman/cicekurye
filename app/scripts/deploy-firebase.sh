#!/bin/bash

# Firebase Deployment Script
# Bu script Firebase'e otomatik deployment yapar

echo "🔥 Firebase Deployment Başlıyor..."

# Renk kodları
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Firebase CLI kontrolü
if ! command -v firebase &> /dev/null
then
    echo -e "${RED}❌ Firebase CLI bulunamadı!${NC}"
    echo "Kurulum için: npm install -g firebase-tools"
    exit 1
fi

echo -e "${GREEN}✅ Firebase CLI bulundu${NC}"

# Login kontrolü
echo -e "${BLUE}🔐 Firebase login kontrol ediliyor...${NC}"
firebase login:list

# .env dosyası kontrolü
if [ ! -f .env ]; then
    echo -e "${RED}❌ .env dosyası bulunamadı!${NC}"
    echo "Lütfen .env.example dosyasını .env olarak kopyalayın ve Firebase config değerlerini girin."
    exit 1
fi

echo -e "${GREEN}✅ .env dosyası bulundu${NC}"

# Build
echo -e "${BLUE}📦 Uygulama build ediliyor...${NC}"
npm run build

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Build başarısız!${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Build tamamlandı${NC}"

# Firestore rules deploy
echo -e "${BLUE}🔒 Firestore güvenlik kuralları deploy ediliyor...${NC}"
firebase deploy --only firestore:rules

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Firestore rules deployment başarısız!${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Firestore rules deploy edildi${NC}"

# Firestore indexes deploy
echo -e "${BLUE}📊 Firestore indexes deploy ediliyor...${NC}"
firebase deploy --only firestore:indexes

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Firestore indexes deployment başarısız!${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Firestore indexes deploy edildi${NC}"

# Storage rules deploy
echo -e "${BLUE}📁 Storage güvenlik kuralları deploy ediliyor...${NC}"
firebase deploy --only storage:rules

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Storage rules deployment başarısız!${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Storage rules deploy edildi${NC}"

# Hosting deploy
echo -e "${BLUE}🌐 Hosting deploy ediliyor...${NC}"
firebase deploy --only hosting

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Hosting deployment başarısız!${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Hosting deploy edildi${NC}"

# Tamamlandı
echo ""
echo -e "${GREEN}🎉 Firebase deployment tamamlandı!${NC}"
echo ""
echo "Uygulamanız şu adreste yayında:"
firebase hosting:channel:list

exit 0
