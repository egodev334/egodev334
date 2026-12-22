# Dolap

Evdeki gıdaları son tüketim tarihine göre sıralayan Türkçe bir web uygulaması. **Önce tüket** bölümü bugünü ve sonraki iki takvim gününü kapsar. Süresi geçen ürünler bu bölümde görünmez. Tüketilen ve listeden çıkarılan ürünler geçmişte ayrı etiketlerle gösterilir.

## Çalıştırma

Klasörü bilgisayarına indir. Node.js 22 veya üzeriyle bu klasörde çalıştır.

```sh
node serve.mjs
```

[Dolap’ı aç](http://127.0.0.1:47823/). Sunucu yalnızca bu bilgisayardan bağlantı kabul eder. Durdurmak için Ctrl+C kullan. Paket kurulumu, hesap ve internet bağlantısı gerekmez.

## Örnek akış

1. Boş listede **Örnek dolabı dene** düğmesine bas. Altı örnek üründen üçünün yaklaşan tarihler filtresinde göründüğünü kontrol et. Örnek modundaki değişiklikler kaydedilmez.
2. **Örneği kapat** ile asıl listeye dön. **Ürün ekle** ile “Süt”, “500 ml” ve “Yarın” bilgilerini kaydet. Ambalajdaki son tüketim tarihini esas al.
3. Miktarı kalem simgesiyle düzenle. Bir paketi bitirdiğinde **Tükettim** düğmesine bas. Tarihi geçen bir ürün için **Listeden çıkar** seçeneği bulunur.
4. **Geçmiş** ekranında işlem tarihini görebilir veya **Geri al** ile kaydı dolaba döndürebilirsin. Arama kutusu seçili listede ürün adlarını Türkçe harflerle arar.

## Veriler ve sınırlar

Kayıtlar tarayıcının yerel deposunda kalır. Özel pencereyi kapatmak veya site verilerini temizlemek kayıtları silebilir. Tek sekmede kullan. Cihazlar arası eşitleme, bulut yedeği ve arka plan bildirimleri yoktur. Aynı gıdanın farklı tarihlerdeki paketlerini ayrı ayrı ekle. Miktar serbest metindir ve işlem paketin tümüne uygulanır.

Tarih hesabı cihazın yerel takvimini kullanır. Uygulama saklama koşullarını veya bir gıdanın tüketime uygunluğunu değerlendirmez.

## Test

```sh
node --test stock.test.cjs
```

Testler öncelik sıralaması, sınır tarihleri, kayıt doğrulama, tüketim, geri alma ve aynı isimli paketleri kapsar.

## Ürün araştırması

[NoWaste](https://www.nowasteapp.com/post/reduce-food-waste-with-expiry-tracking/) tarih filtresini ve tüketim durumlarını, [KitchenPal](https://kitchenpalapp.com/en/) ise evdeki malzemelerle öğün planlamayı öne çıkarıyor. Dolap, tek kişinin bir sonraki birkaç öğün için elindeki ürünleri hızla seçebilmesine odaklanıyor. Üç günlük liste ve geçici örnek dolap bu amaçla tasarlandı.
