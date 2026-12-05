package com.cyberroad.roadmap.ui

import android.os.Build
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.dynamicDarkColorScheme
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

private val Material3FallbackDarkScheme = darkColorScheme(
    primary = Color(0xFF7ADCA0),
    onPrimary = Color(0xFF00391D),
    primaryContainer = Color(0xFF00522D),
    onPrimaryContainer = Color(0xFF96F9BA),
    secondary = Color(0xFFB6CCB8),
    onSecondary = Color(0xFF223526),
    secondaryContainer = Color(0xFF384B3C),
    onSecondaryContainer = Color(0xFFD2E8D4),
    tertiary = Color(0xFFE5C467),
    onTertiary = Color(0xFF3C2F00),
    background = Color(0xFF101411),
    onBackground = Color(0xFFE0E4DF),
    surface = Color(0xFF101411),
    onSurface = Color(0xFFE0E4DF),
    surfaceVariant = Color(0xFF404942),
    onSurfaceVariant = Color(0xFFC0C9C0),
    surfaceContainerLowest = Color(0xFF0B0F0C),
    surfaceContainerLow = Color(0xFF181D19),
    surfaceContainer = Color(0xFF1C211D),
    surfaceContainerHigh = Color(0xFF262B27),
    surfaceContainerHighest = Color(0xFF313632),
    outline = Color(0xFF8A938B)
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
                dynamicDarkColorScheme(context)
            } else {
                Material3FallbackDarkScheme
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
