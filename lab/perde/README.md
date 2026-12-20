# Perde

Hata kaydını bir destek talebine eklemeden önce yaygın hassas alanları kendi bilgisayarında maskele. Aynı girdi içinde tekrar eden bir adres aynı etiketi alır. Böylece bir isteğin sonraki denemede başarılı olduğunu görebilirsin.

## Hızlı deneme

Node.js 22 veya üzeri yeterli. Bu klasörde çalıştır. Paket kurulumu, hesap ve ağ bağlantısı gerekmez.

```sh
node perde.mjs ornek.log --stats
```

```text
10:03:14 POST /orders user=<EMAIL_1> ip=<IP_1>
Authorization: <SECRET_1>
10:03:15 GET /orders/42?token=<SECRET_2>&view=short status=503
10:03:17 retry user=<EMAIL_1> ip=<IP_1> status=200
```

İlk deneme 503, ikincisi 200 döndü. İki satırdaki kullanıcı ve IP aynı. Özet, ayrı bir hata akışına iki e-posta, iki IP ve iki gizli alan eşleşmesi yazar.

## Kullanım

| Komut | Sonuç |
| --- | --- |
| `node perde.mjs kayit.log -o paylas.log` | Yeni bir dosya açar. Mevcut dosyanın üzerine yazmaz. |
| `node perde.mjs kayit.log --check` | İçeriği yazmadan sayıları gösterir. Eşleşme varsa 1, yoksa 0 döner. |
| `node perde.mjs - --stats` | Standart girdiden okur. Maskelenmiş metni stdout, sayıları stderr üzerinden verir. |
| `node --test` | Yapay verilerle testleri çalıştırır. |

Kullanım veya dosya hatası 2 koduyla sonuçlanır. Etiket sözlüğü her çalıştırmada yeniden oluşur. Çıktı dosyası belirtmediğinde sonuç terminale yazılır.

## Paylaşmadan önce

**Çıktıyı elle gözden geçir.** Araç örüntü eşleştirir. IPv4, yaygın ASCII e-posta biçimleri, Authorization ve Cookie başlıkları ile password, token, api_key gibi alanları tanır. Özel alan adları, tek başına duran sırlar, IPv6, serbest metindeki kişisel bilgiler ve çok satırlı değerler gözden kaçabilir. Sürüm numaraları da IP gibi algılanabilir. Sıfır eşleşme, paylaşımın güvenli olduğunu kanıtlamaz.

Kısa UTF-8 metinlerini bellekte işler. Çıktıyı hata ayıklama metni olarak kullan. Yapısal JSON veya başka bir dosya biçiminin korunması garanti edilmez.

## Tasarım notu

[Better Stack](https://betterstack.com/log-management) günlükleri bir arada incelemeye, [Sentry](https://docs.sentry.io/platforms/python/data-management/sensitive-data/) ise veriyi uygulamadan çıkmadan önce filtrelemeye yönelik araçlar sunuyor. Perde, bu akışların dışında kalan tek seferlik destek paylaşımlarına odaklanıyor. Uygulamaya SDK eklemeden hazır bir kayıt parçasıyla çalışıyor.

[eg4dev](https://eg4dev.vercel.app/)
