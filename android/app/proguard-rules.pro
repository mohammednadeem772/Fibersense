# Add project specific ProGuard rules here.
# By default, the flags in this file are appended to flags specified
# in /usr/local/Cellar/android-sdk/24.3.3/tools/proguard/proguard-android.txt
# You can edit the include path and order by changing the proguardFiles
# directive in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# Add any project specific keep options here:
# React Native
-keep class com.facebook.react.** { *; }
-keep class com.facebook.hermes.** { *; }
-keep class com.facebook.react.bridge.** { *; }
-keep class com.facebook.react.uimanager.** { *; }
-keep class com.facebook.react.views.** { *; }
-keepattributes *Annotation*

# CRITICAL: Keep classes that implement ReactModule for Native Module registration
# This ensures R8 does not strip the bridge required for Geolocation.
-keep class * implements com.facebook.react.bridge.ReactModule {
    public boolean canOverrideExistingModule();
}
# Keep the Facebook JNI classes
-keep class com.facebook.jni.** { *; }

# React Native Geolocation (Enhanced)
-keep class com.reactnativecommunity.geolocation.** { *; }
-keep class com.reactnativecommunity.geolocation.* { *; }
-keepclassmembers class com.reactnativecommunity.geolocation.** { *; }

# Google Play Services Location & Maps
-keep class com.google.android.gms.location.** { *; }
-keep class com.google.android.gms.common.** { *; }
-dontwarn com.google.android.gms.**
-keep class com.google.android.gms.maps.** { *; } # RN Maps dependency
-keep class com.agontuk.RNFusedLocation.** { *; }
-dontwarn com.google.maps.android.** # New for Maps

# React Native Maps
-keep class com.airbnb.android.react.maps.** { *; }

# AsyncStorage
-keep class com.reactnativecommunity.asyncstorage.** { *; }

# Keep all native methods
-keepclasseswithmembernames class * {
    native <methods>;
}

# Keep crash reporting
-keepattributes SourceFile,LineNumberTable
-keep class com.google.firebase.crashlytics.** { *; }

# Geolocation specific
-keep class android.location.** { *; }
-keep interface android.location.** { *; }
