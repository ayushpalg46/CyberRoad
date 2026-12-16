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
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import com.cyberroad.roadmap.R

enum class AppThemeMode(val key: String, val label: String) {
    MATERIAL3("m3", "Material 3"),
    NOTHING_DARK("nothing_dark", "Nothing Black"),
    NOTHING_LIGHT("nothing_light", "Nothing White");

    val isNothing: Boolean
        get() = this == NOTHING_DARK || this == NOTHING_LIGHT

    companion object {
        fun fromKey(key: String?): AppThemeMode =
            entries.find { it.key == key } ?: MATERIAL3
    }
}

val NdotFontFamily = FontFamily(Font(R.font.ndot))

private val NothingRed = Color(0xFFD71921)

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

private val NothingDarkScheme = darkColorScheme(
    primary = NothingRed,
    onPrimary = Color(0xFFFFFFFF),
    primaryContainer = Color(0xFF181818),
    onPrimaryContainer = Color(0xFFFFFFFF),
    secondary = Color(0xFFFFFFFF),
    onSecondary = Color(0xFF000000),
    secondaryContainer = Color(0xFF222222),
    onSecondaryContainer = Color(0xFFFFFFFF),
    tertiary = NothingRed,
    onTertiary = Color(0xFFFFFFFF),
    background = Color(0xFF000000),
    onBackground = Color(0xFFFFFFFF),
    surface = Color(0xFF000000),
    onSurface = Color(0xFFF2F2F2),
    surfaceVariant = Color(0xFF1C1C1C),
    onSurfaceVariant = Color(0xFF9E9E9E),
    surfaceContainerLowest = Color(0xFF000000),
    surfaceContainerLow = Color(0xFF0E0E0E),
    surfaceContainer = Color(0xFF141414),
    surfaceContainerHigh = Color(0xFF1E1E1E),
    surfaceContainerHighest = Color(0xFF2A2A2A),
    outline = Color(0xFF2C2C2C)
)

private val NothingLightScheme = lightColorScheme(
    primary = NothingRed,
    onPrimary = Color(0xFFFFFFFF),
    primaryContainer = Color(0xFFFFFFFF),
    onPrimaryContainer = Color(0xFF000000),
    secondary = Color(0xFF000000),
    onSecondary = Color(0xFFFFFFFF),
    secondaryContainer = Color(0xFFE5E5E5),
    onSecondaryContainer = Color(0xFF000000),
    tertiary = NothingRed,
    onTertiary = Color(0xFFFFFFFF),
    background = Color(0xFFF4F4F4),
    onBackground = Color(0xFF000000),
    surface = Color(0xFFF4F4F4),
    onSurface = Color(0xFF111111),
    surfaceVariant = Color(0xFFE6E6E6),
    onSurfaceVariant = Color(0xFF5C5C5C),
    surfaceContainerLowest = Color(0xFFFFFFFF),
    surfaceContainerLow = Color(0xFFFFFFFF),
    surfaceContainer = Color(0xFFECECEC),
    surfaceContainerHigh = Color(0xFFE2E2E2),
    surfaceContainerHighest = Color(0xFFD6D6D6),
    outline = Color(0xFFCFCFCF)
)

private val BaseTypo = Typography()
private val NothingTypography = Typography(
    displayLarge = BaseTypo.displayLarge.copy(fontFamily = NdotFontFamily),
    headlineMedium = BaseTypo.headlineMedium.copy(fontFamily = NdotFontFamily),
    titleLarge = BaseTypo.titleLarge.copy(fontFamily = NdotFontFamily),
    titleMedium = BaseTypo.titleMedium.copy(fontFamily = NdotFontFamily),
    titleSmall = BaseTypo.titleSmall.copy(fontFamily = NdotFontFamily),
    bodyLarge = BaseTypo.bodyLarge.copy(fontFamily = FontFamily.Monospace),
    bodyMedium = BaseTypo.bodyMedium.copy(fontFamily = FontFamily.Monospace),
    bodySmall = BaseTypo.bodySmall.copy(fontFamily = FontFamily.Monospace),
    labelLarge = BaseTypo.labelLarge.copy(fontFamily = NdotFontFamily),
    labelMedium = BaseTypo.labelMedium.copy(fontFamily = NdotFontFamily),
    labelSmall = BaseTypo.labelSmall.copy(fontFamily = FontFamily.Monospace),
)

@Composable
fun CyberRoadTheme(
    themeMode: AppThemeMode = AppThemeMode.MATERIAL3,
    content: @Composable () -> Unit
) {
    val context = LocalContext.current
    val colorScheme = when (themeMode) {
        AppThemeMode.MATERIAL3 -> {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                dynamicLightColorScheme(context)
            } else {
                Material3LightScheme
            }
        }
        AppThemeMode.NOTHING_DARK -> NothingDarkScheme
        AppThemeMode.NOTHING_LIGHT -> NothingLightScheme
    }
    val typography = if (themeMode.isNothing) NothingTypography else Typography()

    MaterialTheme(
        colorScheme = colorScheme,
        typography = typography,
        content = content
    )
}
