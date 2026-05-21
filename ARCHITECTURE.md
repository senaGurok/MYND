# MYND Core Architecture Guidelines

Bu proje **Düz Kök Mimarisi (Flat Root Architecture)** ve **Kanca Tabanlı Mantık (Hook-Based Logic)** prensiplerine göre yapılandırılmıştır. Gelecekte yapılacak tüm geliştirmeler aşağıdaki kurallara **kesinlikle** uymalıdır.

## 1. Dizin Yapısı (Directory Structure)

*   **`src/` KLASÖRÜ YASAKTIR.** Tüm kodlar proje kök dizininde (root) bulunmalıdır.
*   **`/components`**: Sadece görsel bileşenler (UI). İçinde iş mantığı (API calls) barındırmaz.
*   **`/hooks`**: Tüm durum yönetimi (useState, useEffect) ve iş mantığı burada olmalıdır.
*   **`/services`**: API çağrıları, localStorage işlemleri ve dış servisler.
*   **`/types`**: TypeScript arayüzleri. Bileşenler arası veri taşınırken buradaki tipler kullanılır.
*   **`/contexts`**: React Context tanımları (örn: ThemeContext). Döngüsel bağımlılığı önlemek için ayrı dosyada tutulur.

## 2. Geliştirme Kuralları (Rules of Engagement)

### Kural 1: Mantık ve Görünüm Ayrımı (Separation of Concerns)
*   ❌ **YANLIŞ:** `InputArea.tsx` içinde `fetch('api/gemini')` yapmak.
*   ✅ **DOĞRU:** `InputArea.tsx`, `useChatLogic` hook'undan gelen `handleSend` fonksiyonunu çağırır. API çağrısı `services/ai/chatEngine.ts` içinde yapılır.

### Kural 2: Döngüsel Bağımlılık Yasağı (No Circular Dependencies)
*   `App.tsx` ana birleştiricidir. Alt bileşenler `App.tsx`'i import EDEMEZ.
*   Ortak veri tipleri için `types/` klasörünü kullanın.
*   Ortak state için `contexts/` klasörünü kullanın.

### Kural 3: Atomik Bileşenler
*   Bir bileşen 300 satırı geçerse, alt bileşenlere bölünmelidir (örn: `MessageBubble` -> `MessageHeader`, `MessageContent`).

## 3. Yeni Özellik Ekleme Prosedürü

Yeni bir özellik (Örn: "Sesli Notlar") eklerken şu sırayı takip edin:

1.  **Tip Tanımlama:** `types/chat.ts` içine gerekli veri yapılarını ekle.
2.  **Servis Katmanı:** `services/audioService.ts` içine API/Mantık fonksiyonlarını ekle.
3.  **Hook Entegrasyonu:** `hooks/useChatLogic.ts` veya yeni bir hook içine state yönetimini ekle.
4.  **UI Bileşeni:** `components/AudioRecorder.tsx` oluştur ve hook'tan gelen veriyi göster.
5.  **Montaj:** `App.tsx` içinde bileşeni yerine yerleştir.

## 4. Dosya Haritası

*   `App.tsx`: Layout Yöneticisi (Logic içermez).
*   `hooks/useChatLogic.ts`: Mesajlaşma, Streaming ve AI mantığı.
*   `hooks/useAppLifecycle.ts`: Auth, Init, Config yükleme.
*   `services/geminiService.ts`: AI Motorları için Facade (Önyüz).
*   `styles/globals.css`: Global stiller ve değişkenler.

---
**BU BELGE, PROJE BÜTÜNLÜĞÜNÜ KORUMAK İÇİN ANAYASA NİTELİĞİNDEDİR.**
