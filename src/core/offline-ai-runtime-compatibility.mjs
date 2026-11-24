const VERSION = /^(\\d+)\\.(\\d+)(?:\\.(\\d+))?(?:[-+][0-9A-Za-z.-]+)?$/;

function parseVersion(value) {
  if (typeof value !== 'string') return null;
  const match = VERSION.exec(value.trim());
  if (!match) return null;
  return [Number(match[1]), Number(match[2]), Number(match[3] ?? 0)];
}

function compareVersions(left, right) {
  for (let index = 0; index < 3; index += 1) {
    if (left[index] !== right[index]) return left[index] < right[index] ? -1 : 1;
  }
  return 0;
}

function within(version, minimum, maximum) {
  return compareVersions(version, minimum) >= 0 && compareVersions(version, maximum) <= 0;
}

/**
 * Conservative LiteRT-LM Android build gate.
 * BUILD_CANDIDATE checks published version ranges only; it is not a build
 * result or proof of ABI/physical-device inference support.
 */
export function assessLiteRtLmBuildCompatibility({
  kotlinPluginVersion,
  runtimeVersion,
  requiredKotlinVersion = '2.3.0',
  gradleVersion,
  requiredGradleVersion = '8.9.0',
  agpVersion,
  minAgpVersion = '8.2.2',
  maxAgpVersion = '9.0.0',
  minSdk
} = {}) {
  const kotlin = parseVersion(kotlinPluginVersion);
  const requiredKotlin = parseVersion(requiredKotlinVersion);
  const runtime = parseVersion(runtimeVersion);
  const gradle = parseVersion(gradleVersion);
  const requiredGradle = parseVersion(requiredGradleVersion);
  const agp = parseVersion(agpVersion);
  const minimumAgp = parseVersion(minAgpVersion);
  const maximumAgp = parseVersion(maxAgpVersion);
  const reasons = [];

  if (![kotlin, requiredKotlin, runtime, gradle, requiredGradle, agp, minimumAgp, maximumAgp].every(Boolean) || !Number.isInteger(minSdk)) {
    return Object.freeze({
      status: 'UNKNOWN',
      reasons: Object.freeze(['Kotlin, LiteRT-LM, Gradle, AGP ve minSdk sürümlerinin tamamı geçerli biçimde belirtilmelidir.'])
    });
  }

  if (compareVersions(kotlin, requiredKotlin) < 0) reasons.push('Kotlin Android plugin ' + kotlinPluginVersion + ', gerekli ' + requiredKotlinVersion + ' sürümünden eski.');
  if (compareVersions(gradle, requiredGradle) < 0) reasons.push('Gradle ' + gradleVersion + ', AGP ' + agpVersion + ' için gereken ' + requiredGradleVersion + ' sürümünden eski.');
  if (!within(agp, minimumAgp, maximumAgp)) reasons.push('AGP ' + agpVersion + ', Kotlin plugin için desteklenen ' + minAgpVersion + '–' + maxAgpVersion + ' aralığının dışında.');
  if (minSdk < 24) reasons.push('LiteRT-LM Android için minSdk 24 veya üzeri gereklidir.');

  if (reasons.length) return Object.freeze({ status: 'BLOCKED', reasons: Object.freeze(reasons) });

  return Object.freeze({
    status: 'BUILD_CANDIDATE',
    reasons: Object.freeze([
      'Kotlin ' + kotlinPluginVersion + ', Gradle ' + gradleVersion + ', AGP ' + agpVersion + ' ve minSdk ' + minSdk + ' belirtilen sürüm koşullarını karşılıyor.',
      'LiteRT-LM ' + runtimeVersion + ' bağımlılık çözümleme, Android derlemesi, ABI ve fiziksel cihaz inference testleri ayrıca gereklidir.'
    ])
  });
}
