export function validateLearningRelationshipCatalog(relationships, topicIndex) {
  if (!Array.isArray(relationships) || !Array.isArray(topicIndex)) throw new TypeError('Bağlantı ve konu katalogları diziler olmalıdır.');
  const known = new Set(topicIndex.map(item => item.id));
  const seen = new Set();
  for (const edge of relationships) {
    if (!edge || typeof edge !== 'object') throw new TypeError('Bağlantı nesnesi geçersiz.');
    if (!known.has(edge.from) || !known.has(edge.to)) throw new TypeError('Öğrenme bağlantısının uç konusu katalogda bulunmalıdır.');
    if (edge.from === edge.to) throw new TypeError('Bir konu kendisine bağlanamaz.');
    if (typeof edge.label !== 'string' || !edge.label.trim()) throw new TypeError('Bağlantı açıklaması gereklidir.');
    const key = edge.from + '->' + edge.to;
    if (seen.has(key)) throw new TypeError('Yinelenen öğrenme bağlantısı.');
    seen.add(key);
  }
  return true;
}
