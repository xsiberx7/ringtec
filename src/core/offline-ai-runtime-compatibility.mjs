const VERSION = /^(\\d+)\\.(\\d+)\\.(\\d+)(?:[-+][0-9A-Za-z.-]+)?$/;

function parseVersion(value) {
  if (typeof value !== 'string') return null;
  const match = VERSION.exec(value.trim());
  if (!match) return null;
  return match.slice(1, 4).map(Number);
}

function compareVersions(left, right) {
  for (let index = 0; index < 3; index += 1) {
    if (left[index] !== right[index]) return left[index] < right[index] ? -1 : 1;
  }
  return 0;
}

/**
 * Conservative LiteRT-LM Android build gate. BUILD_CANDIDATE is not proof
 * that Gradle, AGP, ABI, or a physical device will work.
 */
export function assessLiteRtLmBuildCompatibility({
  kotlinPluginVersion, runtimeVersion, requiredKotlinVersion = '2.3.0', minSdk
} = {}) {
  const kotlin = parseVersion(kotlinPluginVersion);
  const required = parseVersion(requiredKotlinVersion);
  const runtime = parseVersion(runtimeVersion);
  const reasons = [];
  if (!kotlin || !required || !runtime) return Object.freeze({ status: 'UNKNOWN', reasons: Object.freeze(['Kotlin, LiteRT-LM ve gerekli Kotlin sürümleri açık semver biçiminde belirtilmelidir.']) });
  if (!Number.isInteger(minSdk)) return Object.freeze({ status: 'UNKNOWN', reasons: Object.freeze(['Android minSdk değeri belirtilmelidir.']) });
  if (compareVersions(kotlin, required) < 0) reasons.push('Kotlin Android plugin ' + kotlinPluginVersion + ', gerekli ' + requiredKotlinVersion + ' sürümünden eski.');
  if (minSdk < 24) reasons.push('LiteRT-LM Android için minSdk 24 veya üzeri gereklidir.');
  if (reasons.length) return Object.freeze({ status: 'BLOCKED', reasons: Object.freeze(reasons) });
  return Object.freeze({ status: 'BUILD_CANDIDATE', reasons: Object.freeze([
    'Kotlin ' + kotlinPluginVersion + ' ve minSdk ' + minSdk + ', belirtilen asgari sürüm koşullarını karşılıyor.',
    'LiteRT-LM ' + runtimeVersion + ' için Gradle/AGP, bağımlılık çözümleme, ABI ve cihaz doğrulaması ayrıca yapılmalıdır.'
  ]) });
}
