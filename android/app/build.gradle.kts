import org.gradle.api.tasks.Sync

val releaseStoreFilePath = System.getenv("BURTEKS_RELEASE_STORE_FILE")
val releaseStorePassword = System.getenv("BURTEKS_RELEASE_STORE_PASSWORD")
val releaseKeyAlias = System.getenv("BURTEKS_RELEASE_KEY_ALIAS")
val releaseKeyPassword = System.getenv("BURTEKS_RELEASE_KEY_PASSWORD")
val releaseSigningValues = listOf(
    releaseStoreFilePath,
    releaseStorePassword,
    releaseKeyAlias,
    releaseKeyPassword
)
val releaseSigningConfigured = releaseSigningValues.all { !it.isNullOrBlank() }
val releaseSigningPartiallyConfigured = releaseSigningValues.any { !it.isNullOrBlank() } &&
    !releaseSigningConfigured

val modelPublisherKeyId = System.getenv("BURTEKS_MODEL_PUBLISHER_KEY_ID").orEmpty()
val modelPublisherPublicKeyDerBase64 = System.getenv("BURTEKS_MODEL_PUBLISHER_PUBLIC_KEY_DER_BASE64").orEmpty()
val modelPublisherKeyConfigured = modelPublisherKeyId.isNotBlank() && modelPublisherPublicKeyDerBase64.isNotBlank()
val modelPublisherKeyPartiallyConfigured = modelPublisherKeyId.isNotBlank() != modelPublisherPublicKeyDerBase64.isNotBlank()

if (modelPublisherKeyPartiallyConfigured) {
    throw org.gradle.api.GradleException(
        "Model publisher trust requires both key ID and DER public key; no key values are logged."
    )
}
if (modelPublisherKeyConfigured &&
    (!modelPublisherKeyId.matches(Regex("[A-Za-z0-9._-]{1,80}")) ||
        !modelPublisherPublicKeyDerBase64.matches(Regex("[A-Za-z0-9+/]+={0,2}")))
) {
    throw org.gradle.api.GradleException("Model publisher key configuration format is invalid.")
}

if (releaseSigningPartiallyConfigured) {
    throw org.gradle.api.GradleException(
        "Release signing requires all BURTEKS_RELEASE_* environment variables; no secret values are logged."
    )
}

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.burteks.ai"
    compileSdk = 35

    buildFeatures {
        buildConfig = true
    }

    defaultConfig {
        applicationId = "com.burteks.ai"
        minSdk = 24
        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
        testInstrumentationRunnerArguments["additionalTestOutputDir"] = "/sdcard/Download/burteks-ai-android-test-output"
        targetSdk = 35
        versionCode = 72
        versionName = "0.3.78-dev"
        buildConfigField("String", "BURTEKS_MODEL_PUBLISHER_KEY_ID", "\"$modelPublisherKeyId\"")
        buildConfigField("String", "BURTEKS_MODEL_PUBLISHER_PUBLIC_KEY_DER_BASE64", "\"$modelPublisherPublicKeyDerBase64\"")
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlin {
        compilerOptions {
            jvmTarget.set(org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17)
        }
    }

    signingConfigs {
        if (releaseSigningConfigured) {
            create("release") {
                storeFile = file(requireNotNull(releaseStoreFilePath))
                storePassword = requireNotNull(releaseStorePassword)
                keyAlias = requireNotNull(releaseKeyAlias)
                keyPassword = requireNotNull(releaseKeyPassword)
            }
        }
    }

    buildTypes {
        getByName("release") {
            isMinifyEnabled = false
            if (releaseSigningConfigured) {
                signingConfig = signingConfigs.getByName("release")
            }
        }
    }
}

dependencies {
    implementation("androidx.webkit:webkit:1.12.1")
    implementation("androidx.core:core-ktx:1.15.0")
    // Bundled ML Kit Latin text recognizer; supports Turkish Latin-script text offline.
    implementation("com.google.mlkit:text-recognition:16.0.1")
    // Pinned official LiteRT-LM Android runtime; CPU-first integration gate.
    implementation("com.google.ai.edge.litertlm:litertlm-android:0.18.1")
    testImplementation("junit:junit:4.13.2")
    testImplementation("org.json:json:20240303")
    androidTestImplementation("androidx.test.ext:junit:1.2.1")
    androidTestImplementation("androidx.test:runner:1.6.2")
    androidTestImplementation("androidx.test.espresso:espresso-core:3.6.1")
}

val syncWebAssets by tasks.registering(Sync::class) {
    from(rootProject.projectDir.parentFile.resolve("src/app")) {
        into("app")
    }
    from(rootProject.projectDir.parentFile.resolve("src/core")) {
        into("core")
    }
    from(rootProject.projectDir.parentFile.resolve("src/service-worker.js")) {
        into(".")
    }
    into(layout.projectDirectory.dir("src/main/assets/www"))
}

tasks.named("preBuild").configure {
    dependsOn(syncWebAssets)
}
