plugins { id("com.android.application"); id("org.jetbrains.kotlin.android") }
android { namespace="com.kodyacademy.widgets"; compileSdk=35
 defaultConfig { applicationId="com.kodyacademy.widgets"; minSdk=26; targetSdk=34; versionCode=6; versionName="0.5.1" }
 compileOptions { sourceCompatibility=JavaVersion.VERSION_17; targetCompatibility=JavaVersion.VERSION_17 }
 kotlinOptions { jvmTarget="17" }
}
