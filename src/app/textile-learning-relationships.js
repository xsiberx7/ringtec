// Conceptual learning relationships only; not a process recipe or machine operation sequence.
export const TEXTILE_LEARNING_RELATIONSHIPS = Object.freeze([
 {from:'BLOWROOM',to:'CARDING',label:'Elyaf hazırlama kavramları'},
 {from:'CARDING',to:'DRAWFRAME',label:'Şerit ve düzgünsüzlük kavramları'},
 {from:'DRAWFRAME',to:'COMBING',label:'Penye hazırlık ilişkisi (ürün seçimine bağlı)'},
 {from:'DRAWFRAME',to:'ROVING',label:'Fitil öncesi kavramsal bağlantı'},
 {from:'ROVING',to:'RING_SPINNING',label:'Ring eğirme öğrenme zinciri'},
 {from:'DRAWFRAME',to:'ROTOR_SPINNING',label:'Rotor eğirme öğrenme zinciri'},
 {from:'RING_SPINNING',to:'WINDING',label:'Bobin hazırlama kavramları'},
 {from:'ROTOR_SPINNING',to:'WINDING',label:'Bobin hazırlama kavramları'},
 {from:'WEAVING',to:'TEXTILE_TESTING',label:'Kumaş testleri ve ölçüm kavramları'},
 {from:'KNITTING',to:'TEXTILE_TESTING',label:'Örme kumaş test kavramları'},
 {from:'DYEING_FINISHING',to:'TEXTILE_TESTING',label:'Terbiye sonrası test başlıkları'}
]);
