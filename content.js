// OCR.space API Key - Buradan ücretsiz alabilirsiniz: https://ocr.space/ocrapi
const OCR_API_KEY = 'K82278610388957'; // Demo key - kendi key'inizi alın

// Captcha algılama ve doldurma
async function detectAndFillCaptcha() {
  console.log('🔍 Captcha aranıyor...');
  
  // const images = document.querySelectorAll('img');
  const img = document.getElementById('guvenlik-kodu-i');
  let foundCount = 0;
  
  // for (const img of images) {
    if (isCaptchaLike(img)) {
      foundCount++;
      console.log(`✓ Potansiyel captcha bulundu (#${foundCount}):`, img.src);
      
      try {
        const text = await extractTextWithOCR(img);
        
        if (text && text.length > 0) {
          console.log('✓ Captcha metni çıkarıldı:', text);
          
          const inputField = findCaptchaInput(img);
          if (inputField) {
            fillInput(inputField, text);
          } else {
            console.warn('⚠️ Input alanı bulunamadı');
          }
        }
      } catch (error) {
        console.error('❌ OCR hatası:', error);
      }
    }
  // }
  
  if (foundCount === 0) {
    console.log('ℹ️ Captcha bulunamadı');
  }
}

// Görselin captcha olup olmadığını kontrol et
function isCaptchaLike(img) {
  // Görsel yüklenmemişse atla
  if (!img.complete || !img.naturalWidth) {
    return false;
  }
  
  const width = img.naturalWidth || img.width;
  const height = img.naturalHeight || img.height;
  
  // Captcha genellikle küçük/orta boyutludur
  if (width < 40 || height < 15 || width > 600 || height > 250) {
    return false;
  }
  
  // Captcha ile ilgili keyword kontrolü
  const parent = img.parentElement?.outerHTML?.toLowerCase() || '';
  const imgAttrs = (
    img.className + ' ' + 
    img.id + ' ' + 
    img.alt + ' ' + 
    img.src + ' ' +
    img.title
  ).toLowerCase();
  
  const captchaKeywords = [
    'captcha', 'security', 'verification', 'verify',
    'code', 'dogrulama', 'güvenlik', 'guvenlik',
    'secimg', 'sec_img', 'validat'
  ];
  
  const hasCaptchaKeyword = captchaKeywords.some(keyword => 
    parent.includes(keyword) || imgAttrs.includes(keyword)
  );
  
  // Aspect ratio kontrolü (captcha'lar genelde yatay)
  const aspectRatio = width / height;
  const isHorizontal = aspectRatio > 1.5 && aspectRatio < 10;
  
  return hasCaptchaKeyword || isHorizontal;
}

// OCR ile görselden metin çıkar
async function extractTextWithOCR(img) {
  try {
    // Canvas'a çiz ve base64'e çevir
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    
    ctx.drawImage(img, 0, 0);
    
    // Base64'e çevir
    const base64Image = canvas.toDataURL('image/png').split(',')[1];
    
    // OCR.space API'ye gönder
    const formData = new FormData();
    formData.append('base64Image', `data:image/png;base64,${base64Image}`);
    formData.append('apikey', OCR_API_KEY);
    formData.append('language', 'eng');
    formData.append('isOverlayRequired', 'false');
    formData.append('detectOrientation', 'true');
    formData.append('scale', 'true');
    formData.append('OCREngine', '2'); // Engine 2 daha iyi sonuç verir
    
    const response = await fetch('https://api.ocr.space/parse/image', {
      method: 'POST',
      body: formData
    });
    
    const result = await response.json();
    
    if (result.ParsedResults && result.ParsedResults[0]) {
      let text = result.ParsedResults[0].ParsedText;
      
      // Metni temizle
      text = text
        .replace(/[\r\n]/g, '') // Satır sonlarını kaldır
        .replace(/[^a-zA-Z0-9]/g, '') // Sadece harf ve rakam
        .toUpperCase()
        .trim();
      
      return text;
    } else if (result.ErrorMessage) {
      console.error('OCR API Error:', result.ErrorMessage);
    }
    
    return null;
  } catch (error) {
    console.error('OCR işlemi hatası:', error);
    return null;
  }
}

// Captcha input alanını bul
function findCaptchaInput(img) {
  console.log('🔍 Input alanı aranıyor...');
  
  // 1. Önce parent'larda ara
  let parent = img.parentElement;
  
  for (let i = 0; i < 6; i++) {
    if (!parent) break;
    
    const inputs = parent.querySelectorAll(
      'input[type="text"], input:not([type]), input[type="password"]'
    );
    
    for (const input of inputs) {
      if (input.offsetParent === null) continue; // Gizli input'ları atla
      
      const inputAttrs = (
        input.className + ' ' + 
        input.id + ' ' + 
        input.name + ' ' + 
        input.placeholder
      ).toLowerCase();
      
      const captchaKeywords = [
        'captcha', 'security', 'verification', 'verify',
        'code', 'dogrulama', 'güvenlik', 'valid'
      ];
      
      if (captchaKeywords.some(keyword => inputAttrs.includes(keyword))) {
        console.log('✓ Input bulundu (keyword match):', input);
        return input;
      }
    }
    
    parent = parent.parentElement;
  }
  
  // 2. Form içinde ara
  const form = img.closest('form');
  if (form) {
    const inputs = Array.from(
      form.querySelectorAll('input[type="text"], input:not([type])')
    ).filter(input => input.offsetParent !== null);
    
    if (inputs.length > 0) {
      // En yakın input'u bul
      const imgRect = img.getBoundingClientRect();
      let closestInput = null;
      let minDistance = Infinity;
      
      inputs.forEach(input => {
        const inputRect = input.getBoundingClientRect();
        const distance = Math.sqrt(
          Math.pow(imgRect.top - inputRect.top, 2) + 
          Math.pow(imgRect.left - inputRect.left, 2)
        );
        
        if (distance < minDistance) {
          minDistance = distance;
          closestInput = input;
        }
      });
      
      if (closestInput) {
        console.log('✓ Input bulundu (form proximity):', closestInput);
        return closestInput;
      }
    }
  }
  
  // 3. Sonraki sibling'lerde ara
  let nextElement = img.nextElementSibling;
  let depth = 0;
  
  while (nextElement && depth < 10) {
    if (nextElement.tagName === 'INPUT' && 
        (nextElement.type === 'text' || !nextElement.type)) {
      console.log('✓ Input bulundu (next sibling):', nextElement);
      return nextElement;
    }
    
    const input = nextElement.querySelector(
      'input[type="text"], input:not([type])'
    );
    if (input && input.offsetParent !== null) {
      console.log('✓ Input bulundu (next sibling child):', input);
      return input;
    }
    
    nextElement = nextElement.nextElementSibling;
    depth++;
  }
  
  return null;
}

// Input alanını doldur
function fillInput(input, text) {
  console.log('📝 Input dolduruluyor:', text);
  
  // Focus
  input.focus();
  
  // Mevcut değeri temizle
  input.value = '';
  
  // Değeri native setter ile ata
  const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
    window.HTMLInputElement.prototype, 
    'value'
  ).set;
  nativeInputValueSetter.call(input, text);
  
  // Event'leri tetikle
  const events = [
    new Event('input', { bubbles: true }),
    new Event('change', { bubbles: true }),
    new InputEvent('input', { bubbles: true, cancelable: true }),
    new KeyboardEvent('keydown', { bubbles: true }),
    new KeyboardEvent('keyup', { bubbles: true }),
    new KeyboardEvent('keypress', { bubbles: true })
  ];
  
  events.forEach(event => input.dispatchEvent(event));
  
  // Görsel feedback
  const originalBg = input.style.backgroundColor;
  input.style.transition = 'background-color 0.3s ease';
  input.style.backgroundColor = '#d4edda';
  
  setTimeout(() => {
    input.style.backgroundColor = originalBg;
  }, 2500);
  
  console.log('✅ Input başarıyla dolduruldu!');
  
  // Bildirim göster
  showNotification(`✓ Captcha dolduruldu: ${text}`);
}

// Bildirim göster
function showNotification(message) {
  // Önceki bildirimleri kaldır
  const oldNotif = document.getElementById('captcha-autofill-notification');
  if (oldNotif) oldNotif.remove();
  
  const notification = document.createElement('div');
  notification.id = 'captcha-autofill-notification';
  notification.textContent = message;
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    padding: 16px 24px;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    z-index: 2147483647;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif;
    font-size: 14px;
    font-weight: 500;
    animation: slideIn 0.3s ease-out;
  `;
  
  // Animasyon
  const style = document.createElement('style');
  style.textContent = `
    @keyframes slideIn {
      from {
        transform: translateX(400px);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }
  `;
  document.head.appendChild(style);
  
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    notification.style.opacity = '0';
    notification.style.transform = 'translateX(400px)';
    setTimeout(() => notification.remove(), 500);
  }, 4000);
}

// Sayfa yüklendiğinde çalıştır
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    setTimeout(detectAndFillCaptcha, 2000);
  });
} else {
  setTimeout(detectAndFillCaptcha, 2000);
}

// DOM değişikliklerini izle
let debounceTimer;
const observer = new MutationObserver((mutations) => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    for (const mutation of mutations) {
      if (mutation.addedNodes.length > 0) {
        const hasImage = Array.from(mutation.addedNodes).some(node => 
          node.tagName === 'IMG' || 
          (node.querySelectorAll && node.querySelectorAll('img').length > 0)
        );
        
        if (hasImage) {
          setTimeout(detectAndFillCaptcha, 1000);
          break;
        }
      }
    }
  }, 500);
});

observer.observe(document.body, {
  childList: true,
  subtree: true
});

console.log('🔐 Text Captcha Auto-Fill eklentisi yüklendi!');

// Global fonksiyon olarak export et (popup'tan çağrılabilir)
window.detectAndFillCaptcha = detectAndFillCaptcha;