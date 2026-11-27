# RINGTEX — Rieter RING-only calculation catalog

**Applicability boundary:** every item below is exclusively for Rieter RING ring-spinning machines and ring yarns. Lycra/elastane items apply only to a verified compatible Rieter RING core-yarn configuration. Other manufacturers, machine families and textile processes are not supported.

This catalog defines the intended calculation coverage. It is not a claim that every calculation is already implemented or that every Rieter machine supports every option. Each Rieter RING-specific calculation remains disabled until its model, year, configuration, attachment and source revision are identified.

Status vocabulary:
- **Implemented core**: deterministic generic calculation exists and is covered by unit tests.
- **Planned**: calculation is in the product scope but needs implementation and tests.
- **Source-gated**: formula may be implemented only after the applicable Rieter manual/technical data and process convention are verified.
- **Measurement-required**: requires measured plant/process input; it must not be inferred from theoretical values.

## 1. Yarn count and conversion
- Ne, Nm, tex and dtex conversion; reciprocal conversion.
- Final yarn count from component linear densities.
- Count conversion between mass/length conventions.
- Count deviation and percentage difference between target and measured count (**Implemented core; measurement-required inputs**).

## 2. Twist and spindle kinematics
- TPM ↔ TPI conversion.
- Twist coefficient under explicitly named metric/English conventions (**Implemented core**: αm = TPM / √Nm, where Nm = 1000 / tex; αe = TPI / √Ne, with Ne = 590.5 / tex and TPI = TPM / 39.3701).
- Twist from spindle rpm and delivery speed; delivery speed from target twist and rpm.
- Spindle rpm from target twist and delivery speed.
- Bilezik çevresi, iğ frekansı, açısal hız ve bilezik çapında referans çevresel hız (**Implemented core**; gerçek kopça hızı değildir; kopça gecikmesi/kayması veya aşınması hesaplanmaz).
- Twist/production trade-off scenarios.
- Actual twist deviation using measured yarn twist (**Implemented core; measurement-required inputs**).

## Roving (fitil) feed and consumption
- Fitil Ne, Nm, tex and dtex conversion (**Implemented core**).
- Total draft = roving tex / output component tex (**Implemented core**, generic linear-density relation).
- Required roving tex = output component tex × total draft (**Implemented core**).
- Roving feed speed = ring delivery speed / total draft (**Implemented core**).
- Hourly roving input from roving tex, feed speed, active spindle count, entered efficiency and explicit waste scenario (**Implemented core**).
- Required roving bobbin count from target roving mass and net mass per bobbin (**Implemented core**).
- Fitil bobini net ağırlığı ve fitil tex değerinden bobin uzunluğu (**Implemented core**).
- İğ devri, TPM ve doğrusal yoğunluk çekim oranından fitil besleme hızı (**Implemented core**, theoretical kinematic estimate).
- Dolu bobin gross ağırlığı ve masura darasından tahmini bobin bitiş süresi; kalan net fitil ağırlığından kalan süre (**Implemented core**, continuous-running estimate).
- Explicit installed/active spindle counts with 1824-spindle scenario support for total machine roving kg/h (**Implemented core**).
- For core yarn, the roving output component is the sheath tex; elastane remains a separate feed and consumption calculation.
- Machine-specific total/zone draft distribution, break draft, roller settings and approved operating range remain **Source-gated**.

## 3. Drafting and feed systems
- Total draft from input/output linear densities.
- Multiplication of verified drafting-zone ratios.
- Roving count to final yarn count relationship.
- Front/intermediate/back-zone draft and draft distribution (**Source-gated**).
- Break draft, apron/roller geometry and roller setting relationships (**Source-gated**).
- Core-yarn elastane draft from delivery/feed speed ratio.
- Elastane feed speed from delivery speed and draft ratio.
- Final elastane tex from undrafted filament tex and draft ratio.
- Draft sensitivity and reverse calculation for target elastane share.

## 4. Lycra/elastane core yarn
- Final core-yarn tex = sheath tex + final elastane tex.
- Elastane mass share = final elastane tex / final yarn tex × 100.
- Sheath mass share and component mass balance.
- Elastane feed ratio from delivery and feed speeds.
- Elastane kg/h, sheath kg/h and total core-yarn kg/h.
- Component kg/shift, kg/day and kg/order-sized scenario (**scenario only; not order management**).
- Required elastane input tex for a target final share and selected draft.
- Required feed speed for target delivery and draft.
- Compare different elastane filament finenesses, drafts and target shares.
- Lycra package consumption, change interval and package count (**Source-gated + package specification required**).
- Core-centering, eccentricity, cover factor, hairiness, strength and elongation are not safely predictable from these simple mass-balance equations; they require validated empirical models or measured test data.

**Important convention:** the current helper uses draft ratio = delivery speed / elastane feed speed, greater than 1, and final elastane tex = undrafted elastane tex / draft ratio. Actual attachment documentation must confirm this exact convention before production use. No generic draft, tension, overfeed or Lycra setting is prescribed.

## 5. Rieter machine configuration
- Model, machine generation, frame length, spindle count and active spindle count.
- Spindle gauge, ring diameter, ring rail/package dimensions and approved option set (**Source-gated**).
- Spindle speed limits by machine/option and operating configuration (**Source-gated**).
- Delivery system, drafting arrangement and compatible roving/yarn ranges (**Source-gated**).
- Machine-specific Lycra/core-yarn attachment compatibility and configuration (**Source-gated**).
- Parameter comparison by model, year, configuration and source revision.

## 6. Production and packages
- Theoretical kg/h from final yarn tex, delivery speed and active spindle count.
- Efficiency-adjusted scenario output using an explicitly entered factor.
- kg/shift, kg/day and elapsed time for a target mass.
- Required delivery speed or active spindle count for a target theoretical output (**Source-gated by machine limits**).
- Cop net mass from gross mass minus cardboard tube tare.
- **Implemented core (Stage 33):** required whole-cop count from target net mass and user-entered net mass per cop; planned net mass from whole-cop count and net mass per cop. Gross-to-net cop mass continues to use the existing canonical gross-minus-tare calculations.
- **Implemented core (Stage 34):** A/B comparison of the required whole-cop counts for the same target net mass using two independently entered gross cop masses and tube tares; displays each scenario's net mass, count, planned mass and rounding surplus.
- **Implemented core (Stage 30):** ideal annular-cylinder cop envelope volume from user-entered outer diameter, core diameter and usable width.
- **Implemented core (Stage 30; measurement-required):** estimated capacity and fill percentage using user-entered apparent packed-yarn bulk density and measured net yarn mass. This is not a Rieter constant.
- **Implemented core (Stage 32):** theoretical yarn length from net yarn mass and tex, net mass from length and tex, and equal-mass/equal-length comparisons for two user-entered tex values. Tex is g/1000 m; gross package mass must be reduced by the entered tube tare before using net mass.
- Package build, winding length, winding angle, traverse and package diameter evolution (**Source-gated**; no winding model is inferred by Stage 30).
- Production loss, end-break waste and restart waste only from measured/entered assumptions (**Measurement-required**).

## 7. Capacity and utilization
- Theoretical production capacity from verified Rieter RING configuration and explicitly entered process inputs (**Source-gated**).
- Efficiency/utilization scenario comparison using explicit assumptions; no electrical energy or power metrics.

## 8. Quality and process indicators (not quality management)
- Count/twist deviation, CV% from entered mean and standard deviation, minimum/maximum measurement range and mean-relative range, plus end-break rate from manually entered breaks and active-spindle-hours (**Implemented core; measurement-required inputs**).
- Strength, elongation, hairiness and imperfections remain measurement-only; no prediction from machine settings.
- Statistical averages, ranges, standard deviation, CV% and before/after comparisons.
- Core-yarn elastane share deviation from target based on measured component or laboratory data.
- No quality value is generated as a guaranteed machine outcome from machine settings alone.

## 9. Reverse solving and optimization
- Solve one unknown from a validated equation (count, delivery, twist, draft, feed speed, component tex, production, package count).
- Sensitivity tables and bounded scenario comparison.
- Multi-objective scenarios for production, target count/twist, elastane share and production capacity, with explicit constraints.
- Never optimize against undocumented Rieter limits or unverified Lycra attachment settings.

## Formula and source governance
Every calculation must record: stable ID, formula and convention, units, input bounds, machine applicability, assumptions, source title/revision/page or URL, verification status, tests and version. OCR/PDF extracted values remain candidates until reviewed. No undocumented Rieter constants or machine limits may be filled with guessed values.


## Formula coverage audit — 26 November 2026
The canonical Rieter RING engine currently registers 105 calculation definitions across yarn count/twist, roving, drafting, core yarn, production planning, package mass/length/geometry, reverse solving, kinematics and measurement-based quality indicators. This is a useful implemented core, not exhaustive production coverage.
Priority gaps for subsequent implementation/review:
- Package build and winding geometry: diameter growth, package density profile, winding length/angle and traverse relationships; source-gated until package and winding-system documentation is available.
- Drafting-zone distribution: break/main/total draft and roller/apron setting calculations; source-gated to the exact drafting arrangement and Rieter manual.
- Time-loss decomposition (**Implemented core, Stage 217**): one-off end-break/piecing, doffing, cleaning/maintenance and other stoppage-minute scenarios; available time and theoretical lost output are calculated from user-entered kg/h. This does not classify measured quality/material losses or persist operational records. Detailed cause-specific production/yarn loss models remain measurement- and method-gated.
- Roving and component material balance: shift/day/target-batch input demand, waste split and bobbin-change interval; generic balance can be implemented, while machine-specific values remain explicit inputs.
- Balloon/traveller mechanics: actual traveller speed, balloon diameter/shape, yarn tension and friction require measured traveller speed or validated physical/empirical models. Spindle RPM multiplied by ring circumference is only a reference peripheral speed, not actual traveller speed.
- Energy, power and specific energy are not in the current RING calculation engine and must not be inferred without measured machine power/energy data.
- Machine limits, spindle-speed envelopes, approved ring/traveller combinations, spindle gauge, attachments and model-specific settings remain blocked pending exact Rieter model/year/configuration documentation.
- Laboratory quality statistics beyond the existing count/twist deviation, CV, range and break-rate indicators need clearly defined test methods and actual measured data; Uster/imperfection/strength/hairiness outputs must not be predicted from settings alone.

The existing `ring.traveller.speed` calculation ID is retained for compatibility, but its label and formula explicitly identify the result as a ring-diameter reference peripheral speed based on spindle RPM. It does not calculate actual traveller speed.


## 11. Fitil hesapları — Rieter RING beslemesi
- Ne/Nm/tex/dtex dönüşümleri ve tex'ten karşılıklı numara çıktıları (**Implemented core**).
- Fitil / iplik bileşeni doğrusal yoğunluklarından toplam çekim ve ters fitil tex hesabı (**Implemented core**).
- Flyer devri / fitil teslim hızından teorik büküm; flyer devri / bükümden ters teslim hızı (**Implemented core**).
- Açıkça girilen tex, teslim hızı, aktif flyer sayısı ve verim senaryosundan teorik fitil kapasitesi (**Implemented core**).
- Brüt bobin ağırlığı eksi masura darası ile net ağırlık; net ağırlık/tex ile uzunluk ve uzunluktan net ağırlık (**Implemented core**).
- Rieter RING teslim hızı, toplam çekim ve aktif iğ sayısından fitil tüketimi (**Implemented core**).
- Fitil ile iplik/kılıf bileşeni arasındaki matematiksel çekim oranı (**Implemented core; machine compatibility is not inferred**).
- Hedef fitil kütlesi ve senaryo kapasitesinden teorik üretim süresi (**Implemented core**).

All values are user-entered theoretical inputs; no sensor, camera, laboratory or external live-machine measurement is required. Active flyer count is not inferred from a Rieter model. Efficiency is a scenario input. Machine-specific draft/speed limits, flyer arrangement and compatibility remain source-gated to the exact Rieter model and configuration. Bobbin length assumes nominal uniform tex and does not infer package density or winding geometry.


## Birleşik KOPS hesaplama merkezi

Mevcut `ring-cop-target`, `ring-yarn-mass-length` ve `ring-package-geometry` hesaplama modülleri tek bir Türkçe **KOPS hesaplama merkezi** altında sunulur. Merkez; brüt/net kops ağırlığı ve masura darası, hedef kops adedi ve A/B senaryo karşılaştırması, tex üzerinden net iplik kütlesi/uzunluğu dönüşümleri ve ölçülmüş kops geometrisi/doluluk senaryolarını bir araya getirir. Var olan kanonik formüller yeniden kullanılır; yinelenen formül veya yeni makine sabiti eklenmez. Geometri kapasitesi yalnızca açıkça girilen görünür paket yoğunluğuna bağlıdır.


## Çekim bölgeleri — üç silindir hız hesabı (Stage 126)

Mevcut **Çekim & silindir** ekranı genişletildi; ayrı bir çekim ekranı veya yinelenen toplam çekim formülü oluşturulmadı. Kullanıcının girdiği arka, orta ve ön silindir çapı/devirlerinden çevresel hızlar hesaplanır; koparma çekimi orta/arka, ana çekim ön/orta, toplam çekim ön/arka hız oranıdır. Bölgesel çekimlerin çarpımı ayrıca kontrol sonucu olarak gösterilir. Fitil ve çıkış bileşeni tex değerlerinden hesaplanan toplam çekim ile silindir hızlarından bulunan toplam çekim karşılaştırılır. Üç silindirli bölgesel ilişki genel teorik modeldir; yalnızca makinenin gerçek çekim düzeni bu yerleşime uyuyorsa uygulanır. Kayma, apron davranışı ve makineye özgü ayarlar/limitler tahmin edilmez.


## 10. Balloon geometry — Stage 128
- Maximum balloon diameter / balloon height ratio (**Implemented core; user-entered geometry**).
- Ideal right-circular-cone envelope slant length, lateral area and volume (**Implemented core; envelope approximation only**).
- Circumference at maximum balloon diameter and corresponding spindle-based boundary peripheral reference speed (**Implemented core; not actual yarn or traveller speed**).
- Actual balloon profile, yarn trajectory, tension, force, friction, balloon stability and machine-specific limits remain **Measurement-required / Source-gated**; these are not inferred by the cone approximation.


## Stage 129 — Hedef iplik oluşturma planlayıcısı

Yeni birleşik ekran, mevcut canonical count conversion, drafting, delivery ve production hesaplarını tekrar yazmadan bağlar. Hedef count/fitil count, toplam çekim, TPM/RPM'den teorik çıkış ve aktif iğ/verim senaryolu üretimi aynı sonuç görünümünde sunar; opsiyonel ön silindir hız referansı kullanıcı verileriyle hesaplanır. Bu ekran bir ayar reçetesi veya makine uygunluk doğrulaması değildir.


## Stage 130 — Çekim tutarlılığı karşılaştırması

Stage 129 planlayıcıya isteğe bağlı üç silindir çap/devir alanları ekle. Altı değer birlikte girilirse mevcut kanonik üç-silindir toplam çekim hesabı kullanılır; numara/fitil tex oranı ile yüzde farkı karşılaştırmalı gösterilir. Eksik alanları reddet. Üç silindirli teorik düzen varsayımını açıkla; Rieter makine ayarı/limit veya üretim reçetesi çıkarma.


## Stage 131 — Planlayıcı giriş doğrulaması
Hedef iplik planlayıcısı zorunlu sayısal girişleri geçerli/pozitif olarak kontrol eder; isteğe bağlı ön silindir çap/devir referansını eşleşen giriş çifti olarak doğrular ve üç silindir karşılaştırması için altı pozitif değer gerektirir. Doğrulama yalnızca giriş bütünlüğü içindir, makine uygunluk doğrulaması değildir.


## Stage 132 — Çekim bölgeleri ayrıntılı çıktı
Hedef iplik planlayıcısı, üç silindir girişleri mevcut olduğunda kanonik formüllerle koparma çekimini, ana çekimi ve toplam çekimi verir. Ayrıca `ring.draft.roller-vs-linear-density-difference` üzerinden silindir hızlarından bulunan toplam çekimin fitil/hedef tex oranına göre yüzde farkını gösterir. Bu fark yalnızca teorik sayısal karşılaştırmadır.


## Historical Stage 133 — Soru merkezi giriş noktası (superseded; not in current product)
Bu tarihsel kayıt Stage 134 ile yürürlükten kaldırılmıştır. Güncel RINGTEX'te soru merkezi, sohbet, AI yanıtı, AI öğretmeni veya akademi özelliği yoktur; uygulama yalnızca Rieter RING mühendislik hesaplama merkezidir.


## Filtre modülü koruma denetimi — 26 Kasım 2026

Filtre (Filter), Fitil/Roving'den ayrı ve korunması gereken mevcut modül olarak kullanıcı gereksiniminde tanımlanmıştır. Ancak incelenen güncel main kaynak ağacında Filtre modül kimliği, ekranı, formülü veya işlev kodu bulunamamıştır; erişilebilir eski RINGTEX aşama dallarında da Filtre'ye ait kaynak dosyası saptanmamıştır. Önceki konuşma kayıtlarında modülün adı ve ayrı tutulması gereği mevcut olsa da ekran/işlev/formül ayrıntısı yer almamaktadır. Bu nedenle Filtre işlevleri uydurulmayacak; modül geri kazanım işi açık kalacak ve kaynak/işlev tanımı bulunmadan tamamlandı olarak işaretlenmeyecektir. Fitil ve Elastan/Lycra ayrı modüller olarak korunur.


## Stage 218 — Rieter G 37 machine-length calculation

**Implemented core, source-bound:** Rieter G 37 Turkish V7 brochure, document 3218-v7, page 26. The standard G 37 length equation is (L=(N/2\times g)+IMD+C), with IMD 600 mm when installed and C selected from the published suction/end configuration table. The standard G 37 capacity limits remain distinct from G 38: single-sided suction is documented up to 1,632 spindles; double-sided suction begins at 1,296 and requires IMD; without-IMD limits are 1,248 for all material groups and 1,440 only for 70 mm / 100% cotton. The brochure's 144-spindle minimum is on request and requires explicit selection. The separate G 37 1200 economic variant is constrained to the documented 1,200 spindle, 70 mm, single-sided, ROBOload, no-IMD configuration. These values must not be transferred to G 38 or other G 37 configurations. Service clearances and building layout remain outside the formula.


## Stage 219 — G 38 machine-width reference

Added a read-only G 38 machine-width reference to the existing machine-geometry screen using the official Turkish V5 brochure (3236-v5 tr 2410), page 31: 660 mm at spindle center, 1,062 mm with doffer inside, 1,380 mm with doffer outside, and 1,586 mm with optional ROBOSpin. These are distinct published reference dimensions, not additive components or a substitute for the machine-specific order/layout drawing. The same source-qualified values are recorded in the immutable G 38 reference catalog. No calculation formula, default, or machine configuration assumption was introduced.


## Stage 220 — G 38 ring, tube and DUI reference matrix

Expose the existing source-recorded G 38 V5 page 31 options in the machine-geometry screen: ring diameters by 70/75 mm spindle gauge, tube-length ranges by gauge, general DUI 18/20 spindle-range notation, and the DUI 16 condition with LENA 28 plus a 34 mm ring. Preserve the brochure's parenthesized 54 mm ring notation for the 75 mm gauge. This is a read-only reference table, not a compatibility validator, default selection, or parts recommendation; exact installed configuration must be checked against machine order data and Rieter documentation.


## Stage 221 — G 37 bilezik, masura, DUI ve makine genişliği referansları

G 37 Türkçe V7 broşürü (3218-v7), sayfa 27'deki halka/bilezik çaplarını 70/75 mm iğ aralığına göre; masura boyu aralıklarını; DUI 18/20 genel Rieter iğ aralığı notunu ve DUI 16'nın LENA 28 + 34 mm bilezik koşulunu salt okunur olarak göster. 75 mm satırındaki 54 mm bilezik değerini kaynakta olduğu gibi parantez içinde koru. Makine genişliği referanslarını 660 mm (iğ merkezi), 1.062 mm (doffer bankı içeride), 1.380 mm (doffer bankı dışarıda) ve opsiyonel ROBOspin ile 1.586 mm olarak ayrı koşullar halinde göster. Genişlikler toplanmaz; servis boşluğu veya bina yerleşim hesabı değildir. G37 kaynak kataloğuna ayrı makine kaydı olarak ekle ve mobil yatay tablo kaydırması ile kaynak metinleri için regresyon testleri yaz.


## K 46 — official component evidence update (Stage 224)

Rieter's official HPS 25 spindle brochure lists K 46 among compatible machine models. It gives HPS 25 component data: application for Ne 20 and finer counts, up to 25,000 rpm spindle-component speed, 18.5 mm wharve diameter, DUI 18/20, and tube length up to 230 mm. These values describe the HPS 25 spindle component, not the complete K 46 machine. The compatibility table does not prove that HPS 25 is installed on any particular K 46 serial number. Therefore this evidence does not establish a K 46 rated spindle speed, operating recommendation, or machine configuration. K 46 remains PARTIAL_SOURCE_DATA pending original machine-specific documentation and installed-equipment verification.
