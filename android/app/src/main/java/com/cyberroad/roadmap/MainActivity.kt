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
import com.cyberroad.roadmap.ui.CyberRoadApp
import com.cyberroad.roadmap.ui.CyberRoadTheme
import com.cyberroad.roadmap.ui.UiMode
import java.io.File

class MainActivity : ComponentActivity() {

    private lateinit var db: CyberRoadDb
    private lateinit var repo: RoadmapRepository
    private var statusMessage by mutableStateOf<String?>(null)
    private var currentUiMode by mutableStateOf(UiMode.ORIGINAL)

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
        currentUiMode = UiMode.fromKey(initialState.uiMode)

        setContent {
            LaunchedEffect(currentUiMode) {
                val isLight = currentUiMode == UiMode.MATERIAL3
                val controller = WindowCompat.getInsetsController(window, window.decorView)
                controller.isAppearanceLightStatusBars = isLight
                controller.isAppearanceLightNavigationBars = isLight
                @Suppress("DEPRECATION")
                window.statusBarColor = if (isLight) 0xFFF1F4F9.toInt() else 0xFF0A0E0C.toInt()
                @Suppress("DEPRECATION")
                window.navigationBarColor = if (isLight) 0xFFECEFF5.toInt() else 0xFF0A0E0C.toInt()
            }

            CyberRoadTheme(uiMode = currentUiMode) {
                CyberRoadApp(
                    data = roadmapData,
                    initialState = initialState,
                    uiMode = currentUiMode,
                    onUiModeChange = { nextMode -> currentUiMode = nextMode },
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
