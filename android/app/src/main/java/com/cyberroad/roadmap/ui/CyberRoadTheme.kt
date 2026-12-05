package com.cyberroad.roadmap.ui

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily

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

private val DarkScheme = darkColorScheme(
    primary = CyberColors.Accent,
    secondary = CyberColors.Amber,
    background = CyberColors.Bg,
    surface = CyberColors.Surface,
    onPrimary = CyberColors.Bg,
    onSecondary = CyberColors.Bg,
    onBackground = CyberColors.TextPrimary,
    onSurface = CyberColors.TextBody,
    outline = CyberColors.Border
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
fun CyberRoadTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = DarkScheme,
        typography = MonoTypography,
        content = content
    )
}
