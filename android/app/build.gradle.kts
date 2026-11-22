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

    defaultConfig {
        applicationId = "com.burteks.ai"
        minSdk = 24
        targetSdk = 35
        versionCode = 22
        versionName = "0.3.28-dev"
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
    // Pinned official LiteRT-LM Android runtime; CPU-first integration gate.
    implementation("com.google.ai.edge.litertlm:litertlm-android:0.18.1")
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
