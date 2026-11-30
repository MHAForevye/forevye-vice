# Forevye Vice v1.9.0

Forevye Vice, Canvas tabanlı, GitHub Pages üzerinde yayınlanabilen ve mobil tarayıcı ile masaüstünde oynanabilen açık dünya sürüş / keşif oyunudur. Projede 45 girilebilir iç mekân, araçlar, trafik, polis takibi, ekipman seçimi ve birinci şahıs dolaşım bulunur. Harici oyun motoru veya sunucu gerektirmez.

## Kontroller

### PC
- **Araç:** WASD / ok tuşlarıyla sür, Shift ile NOS, S / aşağı ok / Space ile frenle. E ile in-bin.
- **Yaya:** WASD ile yürü, Shift ile koş, Space veya J ile demirliğe yaklaşıp hedefli zıpla. E ile kapı / araç etkileşimi.
- **Bakış / nişan:** Sağ fare tuşunu basılı tutup sürükle. Dışarıda karakterin baktığı yönü, içeride birinci şahıs kamerayı döndürür.
- **Ekipman:** Q ile seçim menüsünü aç. Oyun alanında boş bir noktaya yaklaşık yarım saniye basılı tutarak da açabilirsin. Yumruk, susturuculu Glock 19 Gen 6 ve 10 çanta seçeneği bulunur.
- **Ateş:** F. Araç kullanırken ateş edilemez.

### Mobil
- Sol joystick: araç / yaya hareketi. Sürüşte sağdaki gaz, fren ve NOS butonlarını kullan.
- Sağ üstteki **BAKIŞ** alanını sürükleyerek kamerayı veya nişan yönünü çevir. İç mekânda yatay sürükleme görüşü döndürür; dikey sürükleme bakış yüksekliğini ayarlar.
- **ATEŞ**, **İN / BİN / GİR / ÇIK**, **ZIPLA**, **KOŞ** butonları duruma göre görünür.
- Telefonu yatay veya dikey kullanabilirsin; ekran güvenli alanları ve boyut değişimleri desteklenir.

## Silah, nişan ve isabet görselleri

- Yaya modunda nişangâh yönündeki en yakın trafik / polis aracı için ekranda hedef köşelikleri ve mesafe etiketi görünür.
- İç mekânda nişangâh, görüş konisine giren güvenlik veya ziyaretçiyi işaretler.
- Ateş anında kısa silah geri tepmesi, namlu parlaması ve mermi izi çizilir. İsabet edilen araç / NPC üzerinde kısa vurulma parlaması ve parçacıklar görünür.
- Boşa giden dış mekân atışlarında merminin ulaştığı noktada kısa süreli darbe izi kalır.
- Araç hasarı arttıkça ön cam çatlağı, kaporta çizikleri ve ezik izleri belirginleşir; ağır hasarda motordan duman ve kıvılcım çıkar.
- Ateş sırasında kısa ağır çekim ve gri ton efekti kullanılır.

## Oyun sistemleri

- 10 araçlık garaj: Murat 124, Tofaş Şahin, Renault 12 Toros, Fiat Egea, BMW M3 ve diğer seçenekler.
- Araç fiziği, trafik yapay zekâsı, sinyal, yakın geçiş, lastik izleri, gece / gündüz, far ve motor sesleri.
- 15 ev, 8 banka (FOREVYE ve NEXUS dâhil), 5 eczane, 3 pastane, 12 farklı dükkân ve 2 otel.
- Mobilya çarpışmaları, birinci şahıs görüş, hareketli ziyaretçiler ve bankalarda farklı sayılarda güvenlik.
- Başlangıçta 33 mermi; silahlı güvenlikten 50 mermi düşer.
- Banka kasası, kasa kilidi, çanta kapasitesi, para kaydı ve polis aranma sistemi.
- Sabit zaman adımlı fizik güncellemesi, sınırlandırılmış parçacık havuzu ve yeniden kullanılan çizim tamponları.
- Service worker ile çevrimdışı önbellek ve ana ekrana ekleme desteği.

## GitHub Pages (PC ve mobil)

1. ZIP'i çıkar.
2. Çıkan dosyaları ve `js` klasörünü doğrudan GitHub deposunun köküne yükle (`index.html` kökte olmalı).
3. Repo → **Settings → Pages** → **Deploy from a branch** seç.
4. Branch `main`, klasör `/ (root)` olarak ayarla ve kaydet.
5. GitHub Pages adresini hem telefonda hem bilgisayarda aç. HTTPS üzerinden servis worker / çevrimdışı önbellek etkinleşir.

## Yerel çalıştırma

`index.html` dosyasını bir HTTP sunucusu üzerinden aç. Örneğin Python kuruluysa proje klasöründe `python -m http.server 8000` komutuyla başlatıp `http://localhost:8000` adresine gidebilirsin.

## Dosyalar

- `index.html`: sayfa, metadata ve dokunmatik kamera pedi
- `style.css`: mobil / masaüstü arayüzü
- `js/config.js`: sürüm, hız, fizik ve renk ayarları
- `js/sprites.js`: araç, silah ve çevre görselleri
- `js/world.js`: 45 bina ve iç mekân planı
- `js/touch.js`: mobil joystick ve tuşlar
- `js/game.js`: fizik, NPC, polis, silah, kamera ve çizim döngüsü
- `sw.js`: çevrimdışı önbellek
