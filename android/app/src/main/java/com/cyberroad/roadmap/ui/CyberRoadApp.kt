package com.cyberroad.roadmap.ui

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.cyberroad.roadmap.data.*
import java.time.LocalDate

enum class AppTab(val label: String) {
    ROADMAP("Roadmap"),
    TRACKERS("Trackers"),
    NOSQL_LOG("Log & NoSQL")
}

@Composable
fun CyberRoadApp(
    data: RoadmapData,
    initialState: RoadmapState,
    uiMode: UiMode,
    onUiModeChange: (UiMode) -> Unit,
    onSaveCoreState: (RoadmapState) -> Unit,
    onSaveNote: (String, Int, String) -> Unit,
    onAddLog: (LogEntry) -> Unit,
    onDeleteLog: (Long) -> Unit,
    onAddCustom: (CustomRecord) -> Unit,
    onDeleteCustom: (String) -> Unit,
    onOpenUrl: (String) -> Unit,
    onShareText: (String, String) -> Unit,
    onImportJson: () -> Unit,
    externalStatusMessage: String?
) {
    var state by remember { mutableStateOf(initialState) }
    var activeTab by remember { mutableStateOf(AppTab.ROADMAP) }
    var focusMode by remember { mutableStateOf(false) }
    var showOptional by remember { mutableStateOf(false) }
    var expandedPhases by remember { mutableStateOf(setOf(1)) }
    var openNoteKey by remember { mutableStateOf<String?>(null) }
    var statusMsg by remember { mutableStateOf<String?>(null) }

    LaunchedEffect(externalStatusMessage) {
        if (!externalStatusMessage.isNullOrBlank()) {
            statusMsg = externalStatusMessage
        }
    }

    val today = LocalDate.now().toString()
    val isM3 = uiMode == UiMode.MATERIAL3
    val cs = MaterialTheme.colorScheme

    fun updateState(transform: (RoadmapState) -> RoadmapState) {
        val updated = transform(state)
        state = updated
        onSaveCoreState(updated)
    }

    fun switchUiMode(next: UiMode) {
        onUiModeChange(next)
        statusMsg = "Switched to ${next.label} UI"
        updateState { it.copy(uiMode = next.key) }
    }

    fun markToday(dates: Set<String>): Set<String> = dates + today

    fun toggleTopic(phaseId: Int, idx: Int) {
        val key = "$phaseId-$idx"
        updateState { s ->
            val next = s.checked.toMutableMap()
            next[key] = !(next[key] ?: false)
            s.copy(checked = next, activityDates = markToday(s.activityDates))
        }
    }

    fun calculateStreak(dates: Set<String>): Int {
        var streak = 0
        var d = LocalDate.now()
        if (!dates.contains(d.toString())) {
            d = d.minusDays(1)
        }
        while (dates.contains(d.toString())) {
            streak++
            d = d.minusDays(1)
        }
        return streak
    }

    val liveMainPhases = data.displayOrder.mapNotNull { data.phaseById(it) }
    val totalTopics = liveMainPhases.sumOf { p -> p.topics.count { !it.hidden } }
    val doneTopics = liveMainPhases.sumOf { p ->
        p.topics.count { !it.hidden && (state.checked["${p.id}-${it.originalIndex}"] == true) }
    }
    val overallPct = if (totalTopics > 0) (doneTopics * 100) / totalTopics else 0
    val streak = calculateStreak(state.activityDates)

    val nextTopic: Pair<Phase, Topic>? = remember(state.checked) {
        data.seqOrder.firstNotNullOfOrNull { pid ->
            val p = data.phaseById(pid) ?: return@firstNotNullOfOrNull null
            val t = p.topics.firstOrNull { !it.hidden && state.checked["${p.id}-${it.originalIndex}"] != true }
            if (t != null) p to t else null
        }
    }

    Scaffold(
        containerColor = cs.background,
        floatingActionButton = {
            if (isM3 && activeTab == AppTab.ROADMAP) {
                ExtendedFloatingActionButton(
                    onClick = { focusMode = !focusMode },
                    icon = {
                        Icon(
                            if (focusMode) Icons.Default.VisibilityOff else Icons.Default.CenterFocusStrong,
                            contentDescription = null
                        )
                    },
                    text = { Text(if (focusMode) "Exit Focus" else "Focus Next") },
                    containerColor = cs.primaryContainer,
                    contentColor = cs.onPrimaryContainer
                )
            }
        },
        bottomBar = {
            NavigationBar(
                containerColor = if (isM3) cs.surfaceContainer else cs.surface,
                contentColor = cs.primary
            ) {
                AppTab.entries.forEach { tab ->
                    val icon = when (tab) {
                        AppTab.ROADMAP -> if (isM3) Icons.Default.Map else Icons.Default.Terminal
                        AppTab.TRACKERS -> Icons.Default.TrackChanges
                        AppTab.NOSQL_LOG -> Icons.Default.Storage
                    }
                    NavigationBarItem(
                        selected = activeTab == tab,
                        onClick = { activeTab = tab },
                        icon = { Icon(icon, contentDescription = tab.label) },
                        label = { Text(tab.label, fontSize = 11.sp) },
                        colors = NavigationBarItemDefaults.colors(
                            selectedIconColor = if (isM3) cs.onPrimaryContainer else cs.primary,
                            selectedTextColor = cs.primary,
                            unselectedIconColor = cs.onSurfaceVariant,
                            unselectedTextColor = cs.onSurfaceVariant,
                            indicatorColor = if (isM3) cs.primaryContainer else CyberColors.BorderActive.copy(alpha = 0.4f)
                        )
                    )
                }
            }
        }
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
                .background(cs.background)
        ) {
            // Header
            Surface(
                color = if (isM3) cs.surfaceContainerLow else cs.surface,
                tonalElevation = if (isM3) 3.dp else 0.dp,
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(horizontal = 16.dp, vertical = 12.dp)) {
                    // Row 1: Title + Focus + Export
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier.weight(1f)
                        ) {
                            Icon(
                                if (isM3) Icons.Default.Shield else Icons.Default.Terminal,
                                contentDescription = null,
                                tint = cs.primary,
                                modifier = Modifier.size(18.dp)
                            )
                            Spacer(Modifier.width(8.dp))
                            Text(
                                if (isM3) "CyberRoadmap" else "OPERATION_LOG // RUST",
                                color = cs.primary,
                                fontSize = if (isM3) 18.sp else 12.sp,
                                fontWeight = FontWeight.Bold,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                        }

                        Spacer(Modifier.width(8.dp))

                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            if (!isM3) {
                                OutlinedButton(
                                    onClick = { focusMode = !focusMode },
                                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 2.dp),
                                    shape = RoundedCornerShape(6.dp),
                                    border = BorderStroke(1.dp, if (focusMode) cs.primary else cs.outline),
                                    modifier = Modifier.height(30.dp)
                                ) {
                                    Text(
                                        if (focusMode) "Focus: ON" else "Focus",
                                        fontSize = 11.sp,
                                        color = if (focusMode) cs.primary else cs.onSurfaceVariant
                                    )
                                }
                            }
                            if (isM3) {
                                FilledTonalButton(
                                    onClick = {
                                        val report = buildProgressReport(data, state, doneTopics, totalTopics, overallPct, streak)
                                        onShareText("cyber-roadmap-progress-$today.txt", report)
                                    },
                                    contentPadding = PaddingValues(horizontal = 12.dp, vertical = 2.dp),
                                    modifier = Modifier.height(32.dp)
                                ) {
                                    Icon(Icons.Default.Share, contentDescription = null, modifier = Modifier.size(14.dp))
                                    Spacer(Modifier.width(4.dp))
                                    Text("Export", fontSize = 12.sp)
                                }
                            } else {
                                OutlinedButton(
                                    onClick = {
                                        val report = buildProgressReport(data, state, doneTopics, totalTopics, overallPct, streak)
                                        onShareText("cyber-roadmap-progress-$today.txt", report)
                                    },
                                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 2.dp),
                                    shape = RoundedCornerShape(6.dp),
                                    border = BorderStroke(1.dp, cs.outline),
                                    modifier = Modifier.height(30.dp)
                                ) {
                                    Text("Export", fontSize = 11.sp, color = cs.onSurfaceVariant)
                                }
                            }
                        }
                    }

                    Spacer(Modifier.height(10.dp))

                    // Row 2: Always-visible UI Mode Switcher
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        UiMode.entries.forEach { mode ->
                            val selected = uiMode == mode
                            if (selected) {
                                Button(
                                    onClick = { switchUiMode(mode) },
                                    modifier = Modifier.weight(1f).height(38.dp),
                                    shape = RoundedCornerShape(if (isM3) 20.dp else 6.dp),
                                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp)
                                ) {
                                    Icon(
                                        if (mode == UiMode.MATERIAL3) Icons.Default.AutoAwesome else Icons.Default.Terminal,
                                        contentDescription = null,
                                        modifier = Modifier.size(16.dp)
                                    )
                                    Spacer(Modifier.width(6.dp))
                                    Text(
                                        if (mode == UiMode.ORIGINAL) "Original UI" else "Material 3 UI",
                                        fontSize = 12.sp,
                                        maxLines = 1
                                    )
                                }
                            } else {
                                OutlinedButton(
                                    onClick = { switchUiMode(mode) },
                                    modifier = Modifier.weight(1f).height(38.dp),
                                    shape = RoundedCornerShape(if (isM3) 20.dp else 6.dp),
                                    border = BorderStroke(1.dp, cs.outline),
                                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp)
                                ) {
                                    Icon(
                                        if (mode == UiMode.MATERIAL3) Icons.Default.AutoAwesome else Icons.Default.Terminal,
                                        contentDescription = null,
                                        tint = cs.onSurfaceVariant,
                                        modifier = Modifier.size(16.dp)
                                    )
                                    Spacer(Modifier.width(6.dp))
                                    Text(
                                        if (mode == UiMode.ORIGINAL) "Original UI" else "Material 3 UI",
                                        fontSize = 12.sp,
                                        color = cs.onSurfaceVariant,
                                        maxLines = 1
                                    )
                                }
                            }
                        }
                    }

                    Spacer(Modifier.height(10.dp))

                    // Row 3: Progress + Streak
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            "$doneTopics / $totalTopics topics ($overallPct%)",
                            color = cs.onBackground,
                            fontSize = 13.sp,
                            fontWeight = FontWeight.Bold
                        )
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(
                                Icons.Default.LocalFireDepartment,
                                contentDescription = null,
                                tint = if (isM3) cs.tertiary else cs.secondary,
                                modifier = Modifier.size(16.dp)
                            )
                            Spacer(Modifier.width(4.dp))
                            Text(
                                "$streak day${if (streak == 1) "" else "s"}",
                                color = if (isM3) cs.tertiary else cs.secondary,
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Medium
                            )
                        }
                    }

                    Spacer(Modifier.height(6.dp))

                    LinearProgressIndicator(
                        progress = { overallPct / 100f },
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(if (isM3) 8.dp else 5.dp)
                            .clip(RoundedCornerShape(if (isM3) 8.dp else 3.dp)),
                        color = cs.primary,
                        trackColor = if (isM3) cs.surfaceContainerHighest else cs.outline,
                    )

                    if (statusMsg != null) {
                        Spacer(Modifier.height(6.dp))
                        Text(
                            statusMsg!!,
                            color = cs.primary,
                            fontSize = 11.sp,
                            modifier = Modifier.clickable { statusMsg = null }
                        )
                    }
                }
            }

            HorizontalDivider(color = cs.outline.copy(alpha = if (isM3) 0.25f else 1f))

            when (activeTab) {
                AppTab.ROADMAP -> {
                    val phasesToShow = if (focusMode && nextTopic != null) {
                        listOf(nextTopic.first)
                    } else {
                        liveMainPhases
                    }

                    LazyColumn(
                        modifier = Modifier.fillMaxSize(),
                        contentPadding = PaddingValues(start = 14.dp, end = 14.dp, top = 14.dp, bottom = 84.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        if (nextTopic != null) {
                            item {
                                NextUpCard(
                                    uiMode = uiMode,
                                    phase = nextTopic.first,
                                    topic = nextTopic.second,
                                    stepLabel = data.stepLabel(nextTopic.first),
                                    onOpen = {
                                        expandedPhases = expandedPhases + nextTopic.first.id
                                    },
                                    onOpenUrl = onOpenUrl
                                )
                            }
                        }

                        items(phasesToShow, key = { it.id }) { phase ->
                            val isExpanded = focusMode || expandedPhases.contains(phase.id)
                            PhaseCard(
                                uiMode = uiMode,
                                phase = phase,
                                stepLabel = data.stepLabel(phase),
                                gatePrompt = data.gateText[phase.id],
                                gateValue = state.gates[phase.id] ?: "",
                                checked = state.checked,
                                notes = state.notes,
                                openNoteKey = openNoteKey,
                                isExpanded = isExpanded,
                                onToggleExpand = {
                                    expandedPhases = if (expandedPhases.contains(phase.id)) {
                                        expandedPhases - phase.id
                                    } else {
                                        expandedPhases + phase.id
                                    }
                                },
                                onToggleTopic = { idx -> toggleTopic(phase.id, idx) },
                                onToggleNote = { key -> openNoteKey = if (openNoteKey == key) null else key },
                                onUpdateNote = { key, text ->
                                    state = state.copy(
                                        notes = state.notes.toMutableMap().apply {
                                            if (text.isBlank()) remove(key) else put(key, text)
                                        }
                                    )
                                    onSaveNote(key, phase.id, text)
                                },
                                onUpdateGate = { link ->
                                    updateState { s ->
                                        val nextGates = s.gates.toMutableMap()
                                        nextGates[phase.id] = link
                                        s.copy(gates = nextGates)
                                    }
                                },
                                onOpenUrl = onOpenUrl
                            )
                        }

                        if (!focusMode) {
                            item {
                                if (isM3) {
                                    FilledTonalButton(
                                        onClick = { showOptional = !showOptional },
                                        modifier = Modifier.fillMaxWidth()
                                    ) {
                                        Text(
                                            if (showOptional) "Hide Optional Tracks (${data.optionalOrder.size})"
                                            else "Show Optional Tracks (${data.optionalOrder.size})"
                                        )
                                    }
                                } else {
                                    OutlinedButton(
                                        onClick = { showOptional = !showOptional },
                                        modifier = Modifier.fillMaxWidth(),
                                        shape = RoundedCornerShape(6.dp),
                                        border = BorderStroke(1.dp, cs.outline)
                                    ) {
                                        Text(
                                            if (showOptional) "Hide Optional Tracks (${data.optionalOrder.size})"
                                            else "Show Optional Tracks (${data.optionalOrder.size})",
                                            color = cs.primary,
                                            fontSize = 12.sp
                                        )
                                    }
                                }
                            }

                            if (showOptional) {
                                val optPhases = data.optionalOrder.mapNotNull { data.phaseById(it) }
                                items(optPhases, key = { it.id }) { phase ->
                                    PhaseCard(
                                        uiMode = uiMode,
                                        phase = phase,
                                        stepLabel = data.stepLabel(phase),
                                        gatePrompt = null,
                                        gateValue = "",
                                        checked = state.checked,
                                        notes = state.notes,
                                        openNoteKey = openNoteKey,
                                        isExpanded = expandedPhases.contains(phase.id),
                                        onToggleExpand = {
                                            expandedPhases = if (expandedPhases.contains(phase.id)) {
                                                expandedPhases - phase.id
                                            } else {
                                                expandedPhases + phase.id
                                            }
                                        },
                                        onToggleTopic = { idx -> toggleTopic(phase.id, idx) },
                                        onToggleNote = { key -> openNoteKey = if (openNoteKey == key) null else key },
                                        onUpdateNote = { key, text ->
                                            state = state.copy(
                                                notes = state.notes.toMutableMap().apply {
                                                    if (text.isBlank()) remove(key) else put(key, text)
                                                }
                                            )
                                            onSaveNote(key, phase.id, text)
                                        },
                                        onUpdateGate = {},
                                        onOpenUrl = onOpenUrl
                                    )
                                }
                            }
                        }
                    }
                }

                AppTab.TRACKERS -> {
                    TrackersScreen(
                        uiMode = uiMode,
                        data = data,
                        state = state,
                        onChangeProof = { id, delta ->
                            updateState { s ->
                                val cur = s.proof[id] ?: 0
                                val next = (cur + delta).coerceAtLeast(0)
                                val map = s.proof.toMutableMap().apply { put(id, next) }
                                s.copy(
                                    proof = map,
                                    activityDates = if (delta > 0) markToday(s.activityDates) else s.activityDates
                                )
                            }
                        },
                        onChangeFunnel = { id, delta ->
                            updateState { s ->
                                val cur = s.funnel[id] ?: 0
                                val next = (cur + delta).coerceAtLeast(0)
                                val map = s.funnel.toMutableMap().apply { put(id, next) }
                                s.copy(
                                    funnel = map,
                                    activityDates = if (delta > 0) markToday(s.activityDates) else s.activityDates
                                )
                            }
                        },
                        onUpdateCgpa = { cgpa ->
                            updateState { s -> s.copy(cgpa = cgpa) }
                        }
                    )
                }

                AppTab.NOSQL_LOG -> {
                    LogAndNoSqlScreen(
                        uiMode = uiMode,
                        onUiModeChange = { switchUiMode(it) },
                        state = state,
                        today = today,
                        onAddLog = { text ->
                            val entry = LogEntry(System.currentTimeMillis(), today, text)
                            onAddLog(entry)
                            updateState { s ->
                                s.copy(
                                    logEntries = listOf(entry) + s.logEntries,
                                    activityDates = markToday(s.activityDates)
                                )
                            }
                        },
                        onDeleteLog = { id ->
                            onDeleteLog(id)
                            state = state.copy(logEntries = state.logEntries.filterNot { it.id == id })
                        },
                        onAddCustom = { cat, title, payload ->
                            val rec = CustomRecord(
                                id = "rec_${System.currentTimeMillis()}",
                                category = cat.ifBlank { "general" },
                                title = title,
                                payload = payload,
                                createdAt = today
                            )
                            onAddCustom(rec)
                            state = state.copy(customRecords = listOf(rec) + state.customRecords)
                        },
                        onDeleteCustom = { id ->
                            onDeleteCustom(id)
                            state = state.copy(customRecords = state.customRecords.filterNot { it.id == id })
                        },
                        onBackupJson = {
                            onShareText("cyberroad-nosql-backup-$today.json", "__EXPORT_NOSQL__")
                        },
                        onImportJson = onImportJson
                    )
                }
            }
        }
    }
}

@Composable
private fun AdaptiveCard(
    uiMode: UiMode,
    highlighted: Boolean = false,
    modifier: Modifier = Modifier,
    content: @Composable ColumnScope.() -> Unit
) {
    val cs = MaterialTheme.colorScheme
    if (uiMode == UiMode.MATERIAL3) {
        ElevatedCard(
            modifier = modifier.fillMaxWidth(),
            shape = RoundedCornerShape(24.dp),
            colors = CardDefaults.elevatedCardColors(
                containerColor = if (highlighted) cs.primaryContainer else cs.surfaceContainerLow
            ),
            elevation = CardDefaults.elevatedCardElevation(defaultElevation = if (highlighted) 4.dp else 2.dp),
            content = content
        )
    } else {
        Surface(
            color = if (highlighted) Color(0xFF0F2013) else cs.surface,
            shape = RoundedCornerShape(8.dp),
            border = BorderStroke(1.dp, if (highlighted) CyberColors.BorderActive else cs.outline),
            modifier = modifier.fillMaxWidth()
        ) {
            Column(content = content)
        }
    }
}

@Composable
private fun NextUpCard(
    uiMode: UiMode,
    phase: Phase,
    topic: Topic,
    stepLabel: String,
    onOpen: () -> Unit,
    onOpenUrl: (String) -> Unit
) {
    val cs = MaterialTheme.colorScheme
    val isM3 = uiMode == UiMode.MATERIAL3
    AdaptiveCard(
        uiMode = uiMode,
        highlighted = true,
        modifier = Modifier.clickable(onClick = onOpen)
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Text(
                "NEXT UP · $stepLabel",
                color = if (isM3) cs.onPrimaryContainer else cs.primary,
                fontSize = 11.sp,
                fontWeight = FontWeight.Bold,
                letterSpacing = if (isM3) 0.5.sp else 1.sp
            )
            Spacer(Modifier.height(6.dp))
            Text(
                topic.title,
                color = if (isM3) cs.onPrimaryContainer else cs.onBackground,
                fontSize = if (isM3) 15.sp else 14.sp,
                fontWeight = FontWeight.SemiBold
            )
            Spacer(Modifier.height(8.dp))
            if (isM3) {
                AssistChip(
                    onClick = { onOpenUrl(topic.url) },
                    label = { Text(topic.resourceLabel, maxLines = 1, overflow = TextOverflow.Ellipsis) },
                    leadingIcon = { Icon(Icons.Default.OpenInNew, contentDescription = null, modifier = Modifier.size(16.dp)) }
                )
            } else {
                Text(
                    "Open: ${topic.resourceLabel} ↗",
                    color = cs.primary,
                    fontSize = 12.sp,
                    modifier = Modifier.clickable { onOpenUrl(topic.url) }
                )
            }
        }
    }
}

@Composable
private fun PhaseCard(
    uiMode: UiMode,
    phase: Phase,
    stepLabel: String,
    gatePrompt: String?,
    gateValue: String,
    checked: Map<String, Boolean>,
    notes: Map<String, String>,
    openNoteKey: String?,
    isExpanded: Boolean,
    onToggleExpand: () -> Unit,
    onToggleTopic: (Int) -> Unit,
    onToggleNote: (String) -> Unit,
    onUpdateNote: (String, String) -> Unit,
    onUpdateGate: (String) -> Unit,
    onOpenUrl: (String) -> Unit
) {
    val cs = MaterialTheme.colorScheme
    val isM3 = uiMode == UiMode.MATERIAL3
    val live = phase.topics.filter { !it.hidden }
    val done = live.count { checked["${phase.id}-${it.originalIndex}"] == true }
    val gatePassed = Regex("^https?://\\S+$").matches(gateValue.trim())

    AdaptiveCard(uiMode = uiMode, highlighted = false) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable(onClick = onToggleExpand),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(stepLabel, color = cs.primary, fontSize = 11.sp, fontWeight = FontWeight.SemiBold, letterSpacing = if (isM3) 0.4.sp else 1.sp)
                        if (gatePassed) {
                            Spacer(Modifier.width(8.dp))
                            Text("GATE PASSED", color = if (isM3) cs.tertiary else cs.primary, fontSize = 10.sp, fontWeight = FontWeight.Bold)
                        }
                    }
                    Spacer(Modifier.height(2.dp))
                    Text(phase.title, color = cs.onBackground, fontSize = if (isM3) 17.sp else 15.sp, fontWeight = FontWeight.Bold)
                    Text(phase.tagline, color = cs.onSurfaceVariant, fontSize = 12.sp)
                }
                Spacer(Modifier.width(8.dp))
                Column(horizontalAlignment = Alignment.End) {
                    Text("$done/${live.size}", color = if (isM3) cs.secondary else cs.secondary, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                    Icon(
                        if (isExpanded) Icons.Default.KeyboardArrowUp else Icons.Default.KeyboardArrowDown,
                        contentDescription = null,
                        tint = cs.onSurfaceVariant
                    )
                }
            }

            if (isExpanded) {
                Spacer(Modifier.height(10.dp))
                HorizontalDivider(color = cs.outline.copy(alpha = if (isM3) 0.25f else 1f))

                phase.video?.let { v ->
                    Spacer(Modifier.height(8.dp))
                    if (isM3) {
                        AssistChip(
                            onClick = { onOpenUrl(v.url) },
                            label = { Text("Video: ${v.title}", maxLines = 1, overflow = TextOverflow.Ellipsis) },
                            leadingIcon = { Icon(Icons.Default.PlayArrow, contentDescription = null, modifier = Modifier.size(16.dp)) }
                        )
                    } else {
                        Text(
                            "▶ Video: ${v.title}",
                            color = cs.primary,
                            fontSize = 12.sp,
                            modifier = Modifier.clickable { onOpenUrl(v.url) }
                        )
                    }
                }

                if (phase.books.isNotEmpty()) {
                    Spacer(Modifier.height(6.dp))
                    phase.books.forEach { b ->
                        Text(
                            "📖 ${b.title} — ${b.author}" + if (b.note.isNotBlank()) " (${b.note})" else "",
                            color = cs.onSurfaceVariant,
                            fontSize = 11.sp
                        )
                    }
                }

                Spacer(Modifier.height(8.dp))

                var lastSub: String? = null
                live.forEach { topic ->
                    if (topic.subGroup != null && topic.subGroup != lastSub) {
                        lastSub = topic.subGroup
                        Spacer(Modifier.height(10.dp))
                        Text(
                            topic.subGroup,
                            color = cs.primary,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Bold
                        )
                    }

                    val key = "${phase.id}-${topic.originalIndex}"
                    val isChecked = checked[key] == true
                    val noteText = notes[key] ?: ""
                    val noteOpen = openNoteKey == key

                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 4.dp)
                            .clip(RoundedCornerShape(if (isM3) 14.dp else 6.dp))
                            .background(if (isM3 && isChecked) cs.surfaceContainerHighest.copy(alpha = 0.4f) else Color.Transparent)
                            .clickable { onToggleTopic(topic.originalIndex) }
                            .padding(8.dp)
                    ) {
                        Row(verticalAlignment = Alignment.Top) {
                            if (isM3) {
                                Checkbox(
                                    checked = isChecked,
                                    onCheckedChange = { onToggleTopic(topic.originalIndex) },
                                    modifier = Modifier.size(22.dp).padding(top = 2.dp)
                                )
                            } else {
                                Icon(
                                    if (isChecked) Icons.Default.CheckCircle else Icons.Default.RadioButtonUnchecked,
                                    contentDescription = null,
                                    tint = if (isChecked) cs.primary else cs.onSurfaceVariant.copy(alpha = 0.6f),
                                    modifier = Modifier.size(18.dp).padding(top = 2.dp)
                                )
                            }
                            Spacer(Modifier.width(10.dp))
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    topic.title,
                                    color = if (isChecked) cs.onSurfaceVariant else cs.onSurface,
                                    fontSize = 13.sp,
                                    textDecoration = if (isChecked) TextDecoration.LineThrough else TextDecoration.None
                                )
                                topic.depth?.let { dep ->
                                    Spacer(Modifier.height(2.dp))
                                    Text(dep, color = cs.onSurfaceVariant.copy(alpha = 0.8f), fontSize = 11.sp)
                                }
                                Spacer(Modifier.height(6.dp))
                                Row(
                                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Text(
                                        "${topic.resourceLabel} ↗",
                                        color = cs.primary,
                                        fontSize = 11.sp,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis,
                                        modifier = Modifier
                                            .weight(1f, fill = false)
                                            .clickable { onOpenUrl(topic.url) }
                                    )
                                    Text(
                                        "D${topic.difficulty}",
                                        color = if (isM3) cs.tertiary else cs.secondary,
                                        fontSize = 10.sp,
                                        fontWeight = FontWeight.Bold
                                    )
                                    Text(
                                        if (noteText.isNotEmpty()) "note*" else "+note",
                                        color = if (noteText.isNotEmpty()) cs.secondary else cs.onSurfaceVariant,
                                        fontSize = 11.sp,
                                        modifier = Modifier.clickable { onToggleNote(key) }
                                    )
                                }

                                if (topic.more.isNotEmpty()) {
                                    Spacer(Modifier.height(3.dp))
                                    topic.more.forEach { m ->
                                        Text(
                                            "  • ${m.label} ↗",
                                            color = cs.primary.copy(alpha = 0.85f),
                                            fontSize = 11.sp,
                                            modifier = Modifier.clickable { onOpenUrl(m.url) }
                                        )
                                    }
                                }
                            }
                        }

                        if (noteOpen) {
                            Spacer(Modifier.height(6.dp))
                            OutlinedTextField(
                                value = noteText,
                                onValueChange = { onUpdateNote(key, it) },
                                placeholder = { Text("Write a quick note...", fontSize = 12.sp) },
                                shape = RoundedCornerShape(if (isM3) 14.dp else 4.dp),
                                modifier = Modifier.fillMaxWidth(),
                                textStyle = LocalTextStyle.current.copy(fontSize = 12.sp, color = cs.onSurface)
                            )
                        }
                    }
                }

                if (!phase.optional && gatePrompt != null) {
                    Spacer(Modifier.height(10.dp))
                    HorizontalDivider(color = cs.outline.copy(alpha = if (isM3) 0.25f else 1f))
                    Spacer(Modifier.height(8.dp))
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text("GATE · PROOF LINK", color = cs.secondary, fontSize = 11.sp, fontWeight = FontWeight.SemiBold)
                        Text(
                            if (gatePassed) "passed" else "not passed",
                            color = if (gatePassed) cs.primary else cs.onSurfaceVariant,
                            fontSize = 11.sp
                        )
                    }
                    Spacer(Modifier.height(4.dp))
                    Text("Paste link to $gatePrompt", color = cs.onSurfaceVariant, fontSize = 11.sp)
                    Spacer(Modifier.height(6.dp))
                    OutlinedTextField(
                        value = gateValue,
                        onValueChange = onUpdateGate,
                        placeholder = { Text("https://github.com/you/proof", fontSize = 12.sp) },
                        shape = RoundedCornerShape(if (isM3) 14.dp else 4.dp),
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth(),
                        textStyle = LocalTextStyle.current.copy(fontSize = 12.sp, color = cs.onSurface)
                    )
                }
            }
        }
    }
}

@Composable
private fun TrackersScreen(
    uiMode: UiMode,
    data: RoadmapData,
    state: RoadmapState,
    onChangeProof: (String, Int) -> Unit,
    onChangeFunnel: (String, Int) -> Unit,
    onUpdateCgpa: (String) -> Unit
) {
    val cs = MaterialTheme.colorScheme
    val isM3 = uiMode == UiMode.MATERIAL3

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Text("PROOF OF WORK", color = cs.primary, fontSize = 12.sp, fontWeight = FontWeight.Bold, letterSpacing = 1.sp)
        }
        items(data.proofItems, key = { it.id }) { item ->
            val count = state.proof[item.id] ?: 0
            CounterRow(
                uiMode = uiMode,
                label = item.label,
                hint = item.hint,
                valueText = "$count/${item.target}",
                met = count >= item.target,
                onDec = { onChangeProof(item.id, -1) },
                onInc = { onChangeProof(item.id, 1) }
            )
        }

        item {
            Spacer(Modifier.height(8.dp))
            Text("JOB FUNNEL", color = cs.primary, fontSize = 12.sp, fontWeight = FontWeight.Bold, letterSpacing = 1.sp)
        }
        items(data.funnelItems, key = { it.id }) { item ->
            val count = state.funnel[item.id] ?: 0
            val text = if (item.target != null) "$count/${item.target}" else "$count"
            CounterRow(
                uiMode = uiMode,
                label = item.label,
                hint = item.hint,
                valueText = text,
                met = item.target != null && count >= item.target,
                onDec = { onChangeFunnel(item.id, -1) },
                onInc = { onChangeFunnel(item.id, 1) }
            )
        }

        item {
            AdaptiveCard(uiMode = uiMode) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Text("CURRENT CGPA", color = cs.onSurfaceVariant, fontSize = 11.sp)
                    Spacer(Modifier.height(6.dp))
                    OutlinedTextField(
                        value = state.cgpa,
                        onValueChange = onUpdateCgpa,
                        placeholder = { Text("e.g. 8.2", fontSize = 12.sp) },
                        shape = RoundedCornerShape(if (isM3) 14.dp else 4.dp),
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth(),
                        textStyle = LocalTextStyle.current.copy(fontSize = 13.sp, color = cs.onSurface)
                    )
                }
            }
        }
    }
}

@Composable
private fun CounterRow(
    uiMode: UiMode,
    label: String,
    hint: String,
    valueText: String,
    met: Boolean,
    onDec: () -> Unit,
    onInc: () -> Unit
) {
    val cs = MaterialTheme.colorScheme
    val isM3 = uiMode == UiMode.MATERIAL3

    AdaptiveCard(uiMode = uiMode) {
        Row(
            modifier = Modifier.padding(14.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(label, color = if (met) cs.primary else cs.onSurface, fontSize = 13.sp, fontWeight = FontWeight.Medium)
                if (hint.isNotBlank()) {
                    Text(hint, color = cs.onSurfaceVariant, fontSize = 11.sp)
                }
            }
            Spacer(Modifier.width(8.dp))
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                if (isM3) {
                    FilledTonalIconButton(onClick = onDec, modifier = Modifier.size(34.dp)) {
                        Icon(Icons.Default.Remove, contentDescription = "Decrease", modifier = Modifier.size(16.dp))
                    }
                    Text(valueText, color = cs.onBackground, fontSize = 13.sp, fontWeight = FontWeight.Bold)
                    FilledTonalIconButton(onClick = onInc, modifier = Modifier.size(34.dp)) {
                        Icon(Icons.Default.Add, contentDescription = "Increase", modifier = Modifier.size(16.dp))
                    }
                } else {
                    OutlinedButton(
                        onClick = onDec,
                        contentPadding = PaddingValues(0.dp),
                        shape = RoundedCornerShape(4.dp),
                        modifier = Modifier.size(32.dp),
                        border = BorderStroke(1.dp, cs.outline)
                    ) { Text("-", color = cs.onSurfaceVariant) }
                    Text(valueText, color = cs.onBackground, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                    OutlinedButton(
                        onClick = onInc,
                        contentPadding = PaddingValues(0.dp),
                        shape = RoundedCornerShape(4.dp),
                        modifier = Modifier.size(32.dp),
                        border = BorderStroke(1.dp, cs.primary)
                    ) { Text("+", color = cs.primary) }
                }
            }
        }
    }
}

@Composable
private fun LogAndNoSqlScreen(
    uiMode: UiMode,
    onUiModeChange: (UiMode) -> Unit,
    state: RoadmapState,
    today: String,
    onAddLog: (String) -> Unit,
    onDeleteLog: (Long) -> Unit,
    onAddCustom: (String, String, String) -> Unit,
    onDeleteCustom: (String) -> Unit,
    onBackupJson: () -> Unit,
    onImportJson: () -> Unit
) {
    val cs = MaterialTheme.colorScheme
    val isM3 = uiMode == UiMode.MATERIAL3
    var logDraft by remember { mutableStateOf("") }
    var customCat by remember { mutableStateOf("ctf") }
    var customTitle by remember { mutableStateOf("") }
    var customPayload by remember { mutableStateOf("") }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            AdaptiveCard(uiMode = uiMode) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Text("UNIFIED RUST NoSQL (redb)", color = cs.primary, fontSize = 11.sp, fontWeight = FontWeight.Bold, letterSpacing = 1.sp)
                    Spacer(Modifier.height(4.dp))
                    Text(
                        "Collections: state (1) · notes (${state.notes.size}) · logs (${state.logEntries.size}) · custom (${state.customRecords.size})",
                        color = cs.onSurfaceVariant,
                        fontSize = 11.sp
                    )
                    Spacer(Modifier.height(8.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        if (isM3) {
                            FilledTonalButton(onClick = onBackupJson, modifier = Modifier.weight(1f)) {
                                Text("Backup JSON", fontSize = 12.sp)
                            }
                            OutlinedButton(onClick = onImportJson, modifier = Modifier.weight(1f)) {
                                Text("Restore JSON", fontSize = 12.sp)
                            }
                        } else {
                            OutlinedButton(
                                onClick = onBackupJson,
                                shape = RoundedCornerShape(6.dp),
                                border = BorderStroke(1.dp, cs.primary),
                                modifier = Modifier.weight(1f)
                            ) { Text("Backup JSON", fontSize = 11.sp, color = cs.primary) }
                            OutlinedButton(
                                onClick = onImportJson,
                                shape = RoundedCornerShape(6.dp),
                                border = BorderStroke(1.dp, cs.outline),
                                modifier = Modifier.weight(1f)
                            ) { Text("Restore JSON", fontSize = 11.sp, color = cs.onSurfaceVariant) }
                        }
                    }
                }
            }
        }

        item {
            AdaptiveCard(uiMode = uiMode) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Text("DAILY LOG · $today", color = cs.primary, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                    Spacer(Modifier.height(6.dp))
                    OutlinedTextField(
                        value = logDraft,
                        onValueChange = { logDraft = it },
                        placeholder = { Text("What did you ship or learn today?", fontSize = 12.sp) },
                        shape = RoundedCornerShape(if (isM3) 14.dp else 4.dp),
                        modifier = Modifier.fillMaxWidth(),
                        textStyle = LocalTextStyle.current.copy(fontSize = 12.sp, color = cs.onSurface)
                    )
                    Spacer(Modifier.height(8.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(
                            onClick = {
                                if (logDraft.isNotBlank()) {
                                    onAddLog(logDraft.trim())
                                    logDraft = ""
                                }
                            },
                            shape = RoundedCornerShape(if (isM3) 16.dp else 6.dp)
                        ) { Text("Save Log", fontSize = 12.sp) }
                        OutlinedButton(
                            onClick = { onAddLog("Light day, kept the streak") },
                            shape = RoundedCornerShape(if (isM3) 16.dp else 6.dp),
                            border = BorderStroke(1.dp, cs.outline)
                        ) { Text("Minimum Day", fontSize = 12.sp, color = cs.secondary) }
                    }
                }
            }
        }

        items(state.logEntries, key = { it.id }) { entry ->
            AdaptiveCard(uiMode = uiMode) {
                Row(
                    modifier = Modifier.padding(12.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(entry.date, color = cs.secondary, fontSize = 10.sp)
                        Text(entry.text, color = cs.onSurface, fontSize = 12.sp)
                    }
                    IconButton(onClick = { onDeleteLog(entry.id) }, modifier = Modifier.size(28.dp)) {
                        Icon(Icons.Default.Delete, contentDescription = "Delete", tint = cs.onSurfaceVariant, modifier = Modifier.size(16.dp))
                    }
                }
            }
        }

        item {
            AdaptiveCard(uiMode = uiMode) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Text("CUSTOM NoSQL DATA STORE", color = cs.primary, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                    Spacer(Modifier.height(4.dp))
                    Text("Store CTF flags, lab IPs, cert notes, or any extra records.", color = cs.onSurfaceVariant, fontSize = 11.sp)
                    Spacer(Modifier.height(6.dp))
                    OutlinedTextField(
                        value = customCat,
                        onValueChange = { customCat = it },
                        label = { Text("Category (e.g. ctf, lab, cert)", fontSize = 11.sp) },
                        shape = RoundedCornerShape(if (isM3) 14.dp else 4.dp),
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth(),
                        textStyle = LocalTextStyle.current.copy(fontSize = 12.sp, color = cs.onSurface)
                    )
                    Spacer(Modifier.height(6.dp))
                    OutlinedTextField(
                        value = customTitle,
                        onValueChange = { customTitle = it },
                        label = { Text("Title", fontSize = 11.sp) },
                        shape = RoundedCornerShape(if (isM3) 14.dp else 4.dp),
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth(),
                        textStyle = LocalTextStyle.current.copy(fontSize = 12.sp, color = cs.onSurface)
                    )
                    Spacer(Modifier.height(6.dp))
                    OutlinedTextField(
                        value = customPayload,
                        onValueChange = { customPayload = it },
                        label = { Text("Details / JSON / Notes", fontSize = 11.sp) },
                        shape = RoundedCornerShape(if (isM3) 14.dp else 4.dp),
                        modifier = Modifier.fillMaxWidth(),
                        textStyle = LocalTextStyle.current.copy(fontSize = 12.sp, color = cs.onSurface)
                    )
                    Spacer(Modifier.height(8.dp))
                    Button(
                        onClick = {
                            if (customTitle.isNotBlank()) {
                                onAddCustom(customCat.trim(), customTitle.trim(), customPayload.trim())
                                customTitle = ""
                                customPayload = ""
                            }
                        },
                        shape = RoundedCornerShape(if (isM3) 16.dp else 6.dp)
                    ) { Text("Insert Document", fontSize = 12.sp) }
                }
            }
        }

        items(state.customRecords, key = { it.id }) { rec ->
            AdaptiveCard(uiMode = uiMode) {
                Row(
                    modifier = Modifier.padding(12.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text("[${rec.category}] · ${rec.createdAt}", color = cs.primary, fontSize = 10.sp)
                        Text(rec.title, color = cs.onBackground, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                        if (rec.payload.isNotBlank()) {
                            Text(rec.payload, color = cs.onSurfaceVariant, fontSize = 11.sp)
                        }
                    }
                    IconButton(onClick = { onDeleteCustom(rec.id) }, modifier = Modifier.size(28.dp)) {
                        Icon(Icons.Default.Delete, contentDescription = "Delete", tint = cs.onSurfaceVariant, modifier = Modifier.size(16.dp))
                    }
                }
            }
        }
    }
}

private fun buildProgressReport(
    data: RoadmapData,
    state: RoadmapState,
    done: Int,
    total: Int,
    pct: Int,
    streak: Int
): String {
    val sb = StringBuilder()
    sb.appendLine("CYBERSECURITY ROADMAP — PROGRESS EXPORT (Rust NoSQL + Kotlin)")
    sb.appendLine("Overall: $done/$total topics ($pct%)")
    sb.appendLine("Current streak: $streak day(s)")
    sb.appendLine()
    data.displayOrder.mapNotNull { data.phaseById(it) }.forEach { phase ->
        val live = phase.topics.filter { !it.hidden }
        val pDone = live.count { state.checked["${phase.id}-${it.originalIndex}"] == true }
        sb.appendLine("${data.stepLabel(phase)} — ${phase.title} ($pDone/${live.size})")
    }
    sb.appendLine()
    sb.appendLine("=== DAILY LOG ===")
    state.logEntries.reversed().forEach { sb.appendLine("${it.date} — ${it.text}") }
    return sb.toString()
}
