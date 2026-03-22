# 🔐 Text Captcha Auto-Fill Chrome Extension

Metin tabanlı captcha'ları otomatik olarak algılayan ve dolduran Chrome eklentisi.

## ✨ Özellikler

- ✅ Otomatik captcha algılama
- ✅ OCR.space API ile metin tanıma
- ✅ Otomatik input doldurma
- ✅ Görsel bildirimler
- ✅ DOM değişikliklerini izleme

## 📦 Kurulum

### 1. Dosyaları İndirin

Tüm dosyaları bir klasöre kaydedin:
- `manifest.json`
- `content.js`
- `background.js`
- `popup.html`
- `popup.js`
- `README.md`

### 2. İkon Oluşturun

`icons` klasörü oluşturun ve içine 3 adet PNG dosyası ekleyin:
- `icon16.png` (16x16 piksel)
- `icon48.png` (48x48 piksel)
- `icon128.png` (128x128 piksel)

**Hızlı ikon oluşturma:** 
- Online araç: https://www.favicon-generator.org/
- Emoji kullanarak: 🔐 emojisini PNG'ye çevirin

### 3. Chrome'a Yükleyin

1. Chrome'da `chrome://extensions/` adresine gidin
2. Sağ üstte "Geliştirici modu"nu aktifleştirin
3. "Paketlenmemiş öğe yükle" butonuna tıklayın
4. Proje klasörünü seçin

## 🔑 API Key Alma (Önemli!)

Bu eklenti OCR.space API kullanır. Ücretsiz API key almak için:

1. https://ocr.space/ocrapi adresine gidin
2. "Register for free API key" butonuna tıklayın
3. Email adresinizi girin
4. Size gönderilen API key'i kopyalayın
5. `content.js` dosyasındaki bu satırı bulun:
   ```javascript
   const OCR_API_KEY = 'K87899142388957'; // Demo key
   ```
6. Kendi key'inizle değiştirin:
   ```javascript
   const OCR_API_KEY = 'SİZİN_API_KEYINIZ';
   ```

**Not:** Demo key sınırlı isteklere izin verir. Kendi key'inizi kullanmanız önerilir.

## 🚀 Kullanım

1. Eklentiyi yükledikten sonra captcha içeren bir sayfaya gidin
2. Eklenti otomatik olarak captcha'ları tarayacak
3. Bulunan captcha'lar otomatik doldurulacak

**Manuel tarama için:**
- Eklenti ikonuna tıklayın
- "Şimdi Tara" butonuna basın

## 🎯 Nasıl Çalışır?

1. **Algılama:** Sayfadaki tüm görselleri tarar
2. **Doğrulama:** Boyut ve keyword bazlı captcha tespiti
3. **OCR:** Canvas'a çizer ve OCR.space API'ye gönderir
4. **Doldurma:** Çıkarılan metni ilgili input alanına yazar

## ⚠️ Önemli Notlar

- Bu eklenti **sadece eğitim amaçlıdır**
- Bazı sitelerde kullanımı hizmet şartlarına aykırı olabilir
- OCR başarı oranı görsel kalitesine bağlıdır
- Karmaşık captcha'larda başarı oranı düşebilir

## 🐛 Sorun Giderme

**Eklenti çalışmıyor:**
- Sayfayı yenileyin (F5)
- Console'u açın (F12) ve hata mesajlarını kontrol edin
- API key'inizi kontrol edin

**Captcha algılanmıyor:**
- Manuel tarama yapın
- Console'da `detectAndFillCaptcha()` fonksiyonunu çalıştırın

**OCR hatalı sonuç veriyor:**
- Görsel kalitesi düşük olabilir
- API key limitiniz dolmuş olabilir

## 📝 Lisans

MIT License - Eğitim amaçlı kullanım için serbesttir.