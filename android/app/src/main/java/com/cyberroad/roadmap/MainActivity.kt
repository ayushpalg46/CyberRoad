package com.cyberroad.roadmap

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.core.content.FileProvider
import androidx.core.view.WindowCompat
import com.cyberroad.roadmap.data.CyberRoadDb
import com.cyberroad.roadmap.data.RoadmapRepository
import com.cyberroad.roadmap.data.loadRoadmapData
import com.cyberroad.roadmap.ui.AppThemeMode
import com.cyberroad.roadmap.ui.CyberRoadApp
import com.cyberroad.roadmap.ui.CyberRoadTheme
import java.io.File

class MainActivity : ComponentActivity() {

    private lateinit var db: CyberRoadDb
    private lateinit var repo: RoadmapRepository
    private var statusMessage by mutableStateOf<String?>(null)
    private var currentThemeMode by mutableStateOf(AppThemeMode.MATERIAL3)

    private val importLauncher = registerForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        if (uri == null) return@registerForActivityResult
        try {
            val raw = contentResolver.openInputStream(uri)?.bufferedReader()?.use { it.readText() } ?: return@registerForActivityResult
            if (repo.importFullNoSqlSnapshot(raw)) {
                statusMessage = "NoSQL snapshot restored. Restarting view..."
                recreate()
            } else {
                statusMessage = "Invalid NoSQL backup file."
            }
        } catch (e: Exception) {
            statusMessage = "Import failed: ${e.message}"
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val dbFile = File(filesDir, "cyberroad.redb")
        db = CyberRoadDb.open(dbFile.absolutePath)
        repo = RoadmapRepository(db)

        val roadmapData = loadRoadmapData(this)
        val initialState = repo.loadState()
        currentThemeMode = AppThemeMode.fromKey(initialState.uiTheme)

        setContent {
            LaunchedEffect(currentThemeMode) {
                val isLight = currentThemeMode != AppThemeMode.NOTHING_DARK
                val controller = WindowCompat.getInsetsController(window, window.decorView)
                controller.isAppearanceLightStatusBars = isLight
                controller.isAppearanceLightNavigationBars = isLight
                @Suppress("DEPRECATION")
                window.statusBarColor = when (currentThemeMode) {
                    AppThemeMode.MATERIAL3 -> 0xFFF1F4F9.toInt()
                    AppThemeMode.NOTHING_DARK -> 0xFF000000.toInt()
                    AppThemeMode.NOTHING_LIGHT -> 0xFFF4F4F4.toInt()
                }
                @Suppress("DEPRECATION")
                window.navigationBarColor = when (currentThemeMode) {
                    AppThemeMode.MATERIAL3 -> 0xFFECEFF5.toInt()
                    AppThemeMode.NOTHING_DARK -> 0xFF0E0E0E.toInt()
                    AppThemeMode.NOTHING_LIGHT -> 0xFFECECEC.toInt()
                }
            }

            CyberRoadTheme(themeMode = currentThemeMode) {
                CyberRoadApp(
                    data = roadmapData,
                    initialState = initialState,
                    themeMode = currentThemeMode,
                    onThemeModeChange = { next -> currentThemeMode = next },
                    onSaveCoreState = { repo.saveCoreState(it) },
                    onSaveNote = { key, phaseId, text -> repo.saveNote(key, phaseId, text) },
                    onAddLog = { repo.addLog(it) },
                    onDeleteLog = { repo.deleteLog(it) },
                    onAddCustom = { repo.putCustomRecord(it) },
                    onDeleteCustom = { repo.deleteCustomRecord(it) },
                    onOpenUrl = { url ->
                        runCatching {
                            startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
                        }
                    },
                    onShareText = { filename, content ->
                        val payload = if (content == "__EXPORT_NOSQL__") {
                            repo.exportFullNoSqlSnapshot()
                        } else {
                            content
                        }
                        shareFile(filename, payload)
                    },
                    onImportJson = {
                        importLauncher.launch(arrayOf("application/json", "*/*"))
                    },
                    externalStatusMessage = statusMessage
                )
            }
        }
    }

    private fun shareFile(filename: String, content: String) {
        val outFile = File(cacheDir, filename)
        outFile.writeText(content)
        val uri = FileProvider.getUriForFile(this, "${packageName}.fileprovider", outFile)
        val intent = Intent(Intent.ACTION_SEND).apply {
            type = if (filename.endsWith(".json")) "application/json" else "text/plain"
            putExtra(Intent.EXTRA_STREAM, uri)
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }
        startActivity(Intent.createChooser(intent, "Save or share $filename"))
    }

    override fun onDestroy() {
        super.onDestroy()
        if (::db.isInitialized) {
            db.close()
        }
    }
}
