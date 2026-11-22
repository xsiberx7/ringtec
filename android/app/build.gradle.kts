import org.gradle.api.tasks.Sync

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
        versionCode = 20
        versionName = "0.3.25-dev"
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.webkit:webkit:1.12.1")
    implementation("androidx.core:core-ktx:1.15.0")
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
