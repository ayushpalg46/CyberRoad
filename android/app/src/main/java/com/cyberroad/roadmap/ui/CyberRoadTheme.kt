package com.cyberroad.roadmap.ui

import android.os.Build
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.dynamicLightColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontFamily

enum class UiMode(val key: String, val label: String) {
    ORIGINAL("original", "Original"),
    MATERIAL3("material3", "Material 3");

    companion object {
        fun fromKey(key: String?): UiMode =
            if (key == MATERIAL3.key) MATERIAL3 else ORIGINAL
    }
}

object CyberColors {
    val Bg = Color(0xFF0A0E0C)
    val Surface = Color(0xFF0D1310)
    val SurfaceAlt = Color(0xFF0A120C)
    val Border = Color(0xFF1E2B22)
    val BorderActive = Color(0xFF2A4A32)
    val Accent = Color(0xFF4ADE80)
    val Amber = Color(0xFFE0B84A)
    val TextPrimary = Color(0xFFE8F0E8)
    val TextBody = Color(0xFFD8E4D8)
    val TextMuted = Color(0xFF8A9B8A)
    val TextDim = Color(0xFF5A6B5A)
}

private val OriginalDarkScheme = darkColorScheme(
    primary = CyberColors.Accent,
    secondary = CyberColors.Amber,
    background = CyberColors.Bg,
    surface = CyberColors.Surface,
    surfaceVariant = CyberColors.SurfaceAlt,
    onPrimary = CyberColors.Bg,
    onSecondary = CyberColors.Bg,
    onBackground = CyberColors.TextPrimary,
    onSurface = CyberColors.TextBody,
    onSurfaceVariant = CyberColors.TextMuted,
    outline = CyberColors.Border
)

private val Material3LightScheme = lightColorScheme(
    primary = Color(0xFF0B57D0),
    onPrimary = Color(0xFFFFFFFF),
    primaryContainer = Color(0xFFD3E3FD),
    onPrimaryContainer = Color(0xFF041E49),
    secondary = Color(0xFF00639B),
    onSecondary = Color(0xFFFFFFFF),
    secondaryContainer = Color(0xFFC2E7FF),
    onSecondaryContainer = Color(0xFF001D35),
    tertiary = Color(0xFF146C2E),
    onTertiary = Color(0xFFFFFFFF),
    tertiaryContainer = Color(0xFFC4EED0),
    onTertiaryContainer = Color(0xFF072711),
    background = Color(0xFFF8F9FC),
    onBackground = Color(0xFF1A1C1E),
    surface = Color(0xFFF8F9FC),
    onSurface = Color(0xFF1A1C1E),
    surfaceVariant = Color(0xFFE1E3E8),
    onSurfaceVariant = Color(0xFF44474E),
    surfaceContainerLowest = Color(0xFFFFFFFF),
    surfaceContainerLow = Color(0xFFF1F4F9),
    surfaceContainer = Color(0xFFECEFF5),
    surfaceContainerHigh = Color(0xFFE6E9F0),
    surfaceContainerHighest = Color(0xFFE0E3EA),
    outline = Color(0xFF74777F)
)

private val BaseMono = Typography()
private val MonoTypography = Typography(
    displayLarge = BaseMono.displayLarge.copy(fontFamily = FontFamily.Monospace),
    headlineMedium = BaseMono.headlineMedium.copy(fontFamily = FontFamily.Monospace),
    titleLarge = BaseMono.titleLarge.copy(fontFamily = FontFamily.Monospace),
    titleMedium = BaseMono.titleMedium.copy(fontFamily = FontFamily.Monospace),
    bodyLarge = BaseMono.bodyLarge.copy(fontFamily = FontFamily.Monospace),
    bodyMedium = BaseMono.bodyMedium.copy(fontFamily = FontFamily.Monospace),
    bodySmall = BaseMono.bodySmall.copy(fontFamily = FontFamily.Monospace),
    labelMedium = BaseMono.labelMedium.copy(fontFamily = FontFamily.Monospace),
    labelSmall = BaseMono.labelSmall.copy(fontFamily = FontFamily.Monospace),
)

@Composable
fun CyberRoadTheme(
    uiMode: UiMode = UiMode.ORIGINAL,
    content: @Composable () -> Unit
) {
    val context = LocalContext.current
    val colorScheme = when (uiMode) {
        UiMode.ORIGINAL -> OriginalDarkScheme
        UiMode.MATERIAL3 -> {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                dynamicLightColorScheme(context)
            } else {
                Material3LightScheme
            }
        }
    }
    val typography = if (uiMode == UiMode.ORIGINAL) MonoTypography else Typography()

    MaterialTheme(
        colorScheme = colorScheme,
        typography = typography,
        content = content
    )
}
