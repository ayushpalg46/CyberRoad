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

private val Material3DarkScheme = darkColorScheme(
    primary = Color(0xFFA8C7FA),
    onPrimary = Color(0xFF062E6F),
    primaryContainer = Color(0xFF0842A0),
    onPrimaryContainer = Color(0xFFD3E3FD),
    secondary = Color(0xFF7FCFFF),
    onSecondary = Color(0xFF003355),
    secondaryContainer = Color(0xFF004A77),
    onSecondaryContainer = Color(0xFFC2E7FF),
    tertiary = Color(0xFF6DD58C),
    onTertiary = Color(0xFF0A3818),
    tertiaryContainer = Color(0xFF0F5223),
    onTertiaryContainer = Color(0xFFC4EED0),
    background = Color(0xFF111318),
    onBackground = Color(0xFFE2E2E9),
    surface = Color(0xFF111318),
    onSurface = Color(0xFFE2E2E9),
    surfaceVariant = Color(0xFF44474E),
    onSurfaceVariant = Color(0xFFC4C6D0),
    surfaceContainerLowest = Color(0xFF0C0E13),
    surfaceContainerLow = Color(0xFF191C20),
    surfaceContainer = Color(0xFF1D2024),
    surfaceContainerHigh = Color(0xFF282A2F),
    surfaceContainerHighest = Color(0xFF33353A),
    outline = Color(0xFF8E9099)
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
                Material3DarkScheme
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
