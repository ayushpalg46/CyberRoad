package com.cyberroad.roadmap.ui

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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.cyberroad.roadmap.data.*
import java.time.LocalDate

enum class AppTab(val label: String) {
    ROADMAP("Roadmap"),
    CAREER_MAP("Career"),
    TRACKERS("Trackers"),
    NOSQL_LOG("Log & DB")
}

private fun isGatePassed(gates: Map<Int, String>, phaseId: Int): Boolean =
    Regex("^https?://\\S+$").matches((gates[phaseId] ?: "").trim())

@Composable
fun CyberRoadApp(
    data: RoadmapData,
    initialState: RoadmapState,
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
    val cs = MaterialTheme.colorScheme

    fun updateState(transform: (RoadmapState) -> RoadmapState) {
        val updated = transform(state)
        state = updated
        onSaveCoreState(updated)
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

    val applyTotal = liveMainPhases.sumOf { p -> p.topics.count { !it.hidden && it.applyReady } }
    val applyDone = liveMainPhases.sumOf { p ->
        p.topics.count { !it.hidden && it.applyReady && (state.checked["${p.id}-${it.originalIndex}"] == true) }
    }
    val gateTotal = liveMainPhases.count { !it.optional }
    val gatesPassed = liveMainPhases.count { !it.optional && isGatePassed(state.gates, it.id) }
    val topicPct = if (applyTotal > 0) (applyDone * 100) / applyTotal else 0
    val gatePct = if (gateTotal > 0) (gatesPassed * 100) / gateTotal else 0
    val careerPct = minOf(topicPct, gatePct)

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
            if (activeTab == AppTab.ROADMAP) {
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
                containerColor = cs.surfaceContainer,
                contentColor = cs.primary
            ) {
                AppTab.entries.forEach { tab ->
                    val icon = when (tab) {
                        AppTab.ROADMAP -> Icons.Default.Map
                        AppTab.CAREER_MAP -> Icons.Default.Explore
                        AppTab.TRACKERS -> Icons.Default.TrackChanges
                        AppTab.NOSQL_LOG -> Icons.Default.Storage
                    }
                    NavigationBarItem(
                        selected = activeTab == tab,
                        onClick = { activeTab = tab },
                        icon = { Icon(icon, contentDescription = tab.label) },
                        label = { Text(tab.label, fontSize = 11.sp, maxLines = 1) }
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
            // Material 3 Header
            Surface(
                color = cs.surfaceContainerLow,
                tonalElevation = 3.dp,
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(horizontal = 16.dp, vertical = 12.dp)) {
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
                                Icons.Default.Shield,
                                contentDescription = null,
                                tint = cs.primary,
                                modifier = Modifier.size(20.dp)
                            )
                            Spacer(Modifier.width(8.dp))
                            Text(
                                "CyberRoadmap",
                                style = MaterialTheme.typography.titleMedium,
                                fontWeight = FontWeight.Bold,
                                color = cs.onSurface,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                        }

                        FilledTonalButton(
                            onClick = {
                                val report = buildProgressReport(data, state, doneTopics, totalTopics, overallPct, streak)
                                onShareText("cyber-roadmap-progress-$today.txt", report)
                            },
                            contentPadding = PaddingValues(horizontal = 12.dp, vertical = 2.dp),
                            modifier = Modifier.height(34.dp)
                        ) {
                            Icon(Icons.Default.Share, contentDescription = null, modifier = Modifier.size(15.dp))
                            Spacer(Modifier.width(6.dp))
                            Text("Export", fontSize = 12.sp)
                        }
                    }

                    Spacer(Modifier.height(10.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            "$doneTopics / $totalTopics topics ($overallPct%)",
                            style = MaterialTheme.typography.bodyMedium,
                            fontWeight = FontWeight.Bold,
                            color = cs.onBackground
                        )
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(
                                Icons.Default.LocalFireDepartment,
                                contentDescription = null,
                                tint = cs.tertiary,
                                modifier = Modifier.size(16.dp)
                            )
                            Spacer(Modifier.width(4.dp))
                            Text(
                                "$streak day${if (streak == 1) "" else "s"}",
                                color = cs.tertiary,
                                fontSize = 12.sp,
                                fontWeight = FontWeight.SemiBold
                            )
                        }
                    }

                    Spacer(Modifier.height(6.dp))

                    LinearProgressIndicator(
                        progress = { overallPct / 100f },
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(8.dp)
                            .clip(RoundedCornerShape(8.dp)),
                        color = cs.primary,
                        trackColor = cs.surfaceContainerHighest,
                    )

                    if (statusMsg != null) {
                        Spacer(Modifier.height(6.dp))
                        Text(
                            statusMsg!!,
                            color = cs.primary,
                            fontSize = 12.sp,
                            modifier = Modifier.clickable { statusMsg = null }
                        )
                    }
                }
            }

            HorizontalDivider(color = cs.outline.copy(alpha = 0.2f))

            when (activeTab) {
                AppTab.ROADMAP -> {
                    val phasesToShow = if (focusMode && nextTopic != null) {
                        listOf(nextTopic.first)
                    } else {
                        liveMainPhases
                    }

                    LazyColumn(
                        modifier = Modifier.fillMaxSize(),
                        contentPadding = PaddingValues(start = 14.dp, end = 14.dp, top = 14.dp, bottom = 88.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        if (!focusMode) {
                            item {
                                CareerLevelCard(
                                    data = data,
                                    careerPct = careerPct,
                                    topicPct = topicPct,
                                    gatePct = gatePct,
                                    applyDone = applyDone,
                                    applyTotal = applyTotal,
                                    gatesPassed = gatesPassed,
                                    gateTotal = gateTotal
                                )
                            }
                        }

                        if (nextTopic != null) {
                            item {
                                NextUpCard(
                                    phase = nextTopic.first,
                                    topic = nextTopic.second,
                                    stepLabel = data.stepLabel(nextTopic.first),
                                    onOpen = { expandedPhases = expandedPhases + nextTopic.first.id },
                                    onOpenUrl = onOpenUrl
                                )
                            }
                        }

                        items(phasesToShow, key = { it.id }) { phase ->
                            val isExpanded = focusMode || expandedPhases.contains(phase.id)
                            PhaseCard(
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
                                FilledTonalButton(
                                    onClick = { showOptional = !showOptional },
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    Text(
                                        if (showOptional) "Hide Optional Tracks (${data.optionalOrder.size})"
                                        else "Show Optional Tracks (${data.optionalOrder.size})"
                                    )
                                }
                            }

                            if (showOptional) {
                                val optPhases = data.optionalOrder.mapNotNull { data.phaseById(it) }
                                items(optPhases, key = { it.id }) { phase ->
                                    PhaseCard(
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

                AppTab.CAREER_MAP -> {
                    CareerAndMapScreen(data = data, state = state)
                }

                AppTab.TRACKERS -> {
                    TrackersScreen(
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
private fun M3Card(
    highlighted: Boolean = false,
    modifier: Modifier = Modifier,
    content: @Composable ColumnScope.() -> Unit
) {
    val cs = MaterialTheme.colorScheme
    ElevatedCard(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(24.dp),
        colors = CardDefaults.elevatedCardColors(
            containerColor = if (highlighted) cs.primaryContainer else cs.surfaceContainerLow
        ),
        elevation = CardDefaults.elevatedCardElevation(defaultElevation = if (highlighted) 4.dp else 2.dp),
        content = content
    )
}

@Composable
private fun CareerLevelCard(
    data: RoadmapData,
    careerPct: Int,
    topicPct: Int,
    gatePct: Int,
    applyDone: Int,
    applyTotal: Int,
    gatesPassed: Int,
    gateTotal: Int
) {
    val cs = MaterialTheme.colorScheme
    val tier = data.currentTier(careerPct)
    val tierIdx = data.careerTiers.indexOf(tier)

    M3Card {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text("CAREER LEVEL", color = cs.primary, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                Text(tier.label, color = cs.tertiary, fontSize = 12.sp, fontWeight = FontWeight.Bold)
            }
            Spacer(Modifier.height(8.dp))
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                data.careerTiers.forEachIndexed { idx, _ ->
                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .height(6.dp)
                            .clip(RoundedCornerShape(3.dp))
                            .background(if (idx <= tierIdx) cs.primary else cs.surfaceContainerHighest)
                    )
                }
            }
            Spacer(Modifier.height(8.dp))
            Text(tier.note, color = cs.onSurfaceVariant, fontSize = 12.sp)
            Spacer(Modifier.height(6.dp))
            Text(
                "Apply-ready: $applyDone/$applyTotal ($topicPct%) · Gates: $gatesPassed/$gateTotal ($gatePct%)",
                color = cs.onSurface,
                fontSize = 11.sp,
                fontWeight = FontWeight.Medium
            )
        }
    }
}

@Composable
private fun NextUpCard(
    phase: Phase,
    topic: Topic,
    stepLabel: String,
    onOpen: () -> Unit,
    onOpenUrl: (String) -> Unit
) {
    val cs = MaterialTheme.colorScheme
    M3Card(highlighted = true, modifier = Modifier.clickable(onClick = onOpen)) {
        Column(modifier = Modifier.padding(16.dp)) {
            Text(
                "NEXT UP · $stepLabel",
                color = cs.onPrimaryContainer,
                fontSize = 11.sp,
                fontWeight = FontWeight.Bold
            )
            Spacer(Modifier.height(4.dp))
            Text(
                topic.title,
                color = cs.onPrimaryContainer,
                fontSize = 15.sp,
                fontWeight = FontWeight.SemiBold
            )
            Spacer(Modifier.height(8.dp))
            AssistChip(
                onClick = { onOpenUrl(topic.url) },
                label = { Text(topic.resourceLabel, maxLines = 1, overflow = TextOverflow.Ellipsis) },
                leadingIcon = { Icon(Icons.Default.OpenInNew, contentDescription = null, modifier = Modifier.size(16.dp)) }
            )
        }
    }
}

@Composable
private fun PhaseCard(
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
    val live = phase.topics.filter { !it.hidden }
    val done = live.count { checked["${phase.id}-${it.originalIndex}"] == true }
    val gatePassed = Regex("^https?://\\S+$").matches(gateValue.trim())

    M3Card {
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
                        Text(stepLabel, color = cs.primary, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                        if (gatePassed) {
                            Spacer(Modifier.width(8.dp))
                            Text("GATE PASSED", color = cs.tertiary, fontSize = 10.sp, fontWeight = FontWeight.Bold)
                        }
                    }
                    Spacer(Modifier.height(2.dp))
                    Text(phase.title, color = cs.onSurface, fontSize = 16.sp, fontWeight = FontWeight.Bold)
                    Text(phase.tagline, color = cs.onSurfaceVariant, fontSize = 12.sp)
                }
                Spacer(Modifier.width(8.dp))
                Column(horizontalAlignment = Alignment.End) {
                    Text("$done/${live.size}", color = cs.secondary, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                    Icon(
                        if (isExpanded) Icons.Default.KeyboardArrowUp else Icons.Default.KeyboardArrowDown,
                        contentDescription = null,
                        tint = cs.onSurfaceVariant
                    )
                }
            }

            if (isExpanded) {
                Spacer(Modifier.height(10.dp))
                HorizontalDivider(color = cs.outline.copy(alpha = 0.25f))

                phase.video?.let { v ->
                    Spacer(Modifier.height(8.dp))
                    AssistChip(
                        onClick = { onOpenUrl(v.url) },
                        label = { Text("Video: ${v.title}", maxLines = 1, overflow = TextOverflow.Ellipsis) },
                        leadingIcon = { Icon(Icons.Default.PlayArrow, contentDescription = null, modifier = Modifier.size(16.dp)) }
                    )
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
                        Text(topic.subGroup, color = cs.primary, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                    }

                    val key = "${phase.id}-${topic.originalIndex}"
                    val isChecked = checked[key] == true
                    val noteText = notes[key] ?: ""
                    val noteOpen = openNoteKey == key

                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 4.dp)
                            .clip(RoundedCornerShape(14.dp))
                            .background(if (isChecked) cs.surfaceContainerHighest.copy(alpha = 0.5f) else cs.surfaceContainerLowest.copy(alpha = 0.4f))
                            .clickable { onToggleTopic(topic.originalIndex) }
                            .padding(10.dp)
                    ) {
                        Row(verticalAlignment = Alignment.Top) {
                            Checkbox(
                                checked = isChecked,
                                onCheckedChange = { onToggleTopic(topic.originalIndex) },
                                modifier = Modifier.size(22.dp).padding(top = 2.dp)
                            )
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
                                    Text(dep, color = cs.onSurfaceVariant, fontSize = 11.sp)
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
                                        color = cs.tertiary,
                                        fontSize = 10.sp,
                                        fontWeight = FontWeight.Bold
                                    )
                                    if (topic.applyReady) {
                                        Text("AR", color = cs.secondary, fontSize = 10.sp, fontWeight = FontWeight.Bold)
                                    }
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
                                            color = cs.primary,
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
                                shape = RoundedCornerShape(14.dp),
                                modifier = Modifier.fillMaxWidth()
                            )
                        }
                    }
                }

                if (!phase.optional && gatePrompt != null) {
                    Spacer(Modifier.height(10.dp))
                    HorizontalDivider(color = cs.outline.copy(alpha = 0.25f))
                    Spacer(Modifier.height(8.dp))
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text("GATE · PROOF LINK", color = cs.secondary, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                        Text(
                            if (gatePassed) "passed" else "not passed",
                            color = if (gatePassed) cs.tertiary else cs.onSurfaceVariant,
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
                        shape = RoundedCornerShape(14.dp),
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            }
        }
    }
}

@Composable
private fun CareerAndMapScreen(data: RoadmapData, state: RoadmapState) {
    val cs = MaterialTheme.colorScheme
    fun arDone(ids: List<Int>): Boolean {
        if (ids.isEmpty()) return false
        return ids.all { id ->
            val p = data.phaseById(id) ?: return@all false
            val topicsOk = p.topics.filter { !it.hidden && it.applyReady }.all {
                state.checked["$id-${it.originalIndex}"] == true
            }
            topicsOk && isGatePassed(state.gates, id)
        }
    }
    val currentStageIdx = when {
        !arDone(listOf(1, 2, 3, 4)) -> 0
        !arDone(listOf(10, 9, 13)) -> 1
        else -> 2
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Text("PATH TO INCIDENT RESPONDER", color = cs.primary, fontSize = 12.sp, fontWeight = FontWeight.Bold)
        }
        items(data.irLadder.size) { idx ->
            val st = data.irLadder[idx]
            val isCurrent = idx == currentStageIdx
            M3Card(highlighted = isCurrent) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(st.label, color = cs.tertiary, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                        Text(st.title, color = cs.onSurface, fontSize = 14.sp, fontWeight = FontWeight.Bold)
                        if (isCurrent) {
                            Text("YOU ARE HERE", color = cs.primary, fontSize = 10.sp, fontWeight = FontWeight.Bold)
                        }
                    }
                    Text(st.whenText, color = cs.secondary, fontSize = 11.sp)
                    Spacer(Modifier.height(4.dp))
                    Text(st.roles, color = cs.onSurface, fontSize = 12.sp)
                    Text(st.focus, color = cs.onSurfaceVariant, fontSize = 11.sp)
                }
            }
        }

        item {
            Spacer(Modifier.height(6.dp))
            Text("SKILLS MAP (14 EMPLOYER SKILLS)", color = cs.primary, fontSize = 12.sp, fontWeight = FontWeight.Bold)
        }
        items(data.skillsMap.size) { idx ->
            val sk = data.skillsMap[idx]
            M3Card {
                Column(modifier = Modifier.padding(14.dp)) {
                    Row(horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
                        Text("${idx + 1}. ${sk.skill}", color = cs.onSurface, fontSize = 13.sp, fontWeight = FontWeight.Bold, modifier = Modifier.weight(1f))
                        Text(sk.tag, color = cs.secondary, fontSize = 11.sp)
                    }
                    Spacer(Modifier.height(4.dp))
                    Text(sk.where, color = cs.onSurfaceVariant, fontSize = 12.sp)
                }
            }
        }

        item {
            Spacer(Modifier.height(6.dp))
            Text("TARGET EMPLOYERS", color = cs.primary, fontSize = 12.sp, fontWeight = FontWeight.Bold)
        }
        items(data.targets) { t ->
            M3Card {
                Column(modifier = Modifier.padding(14.dp)) {
                    Row(horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
                        Text(t.name, color = cs.onSurface, fontSize = 14.sp, fontWeight = FontWeight.Bold)
                        Text(t.kind, color = cs.secondary, fontSize = 11.sp)
                    }
                    Text(t.where, color = cs.onSurfaceVariant, fontSize = 11.sp)
                    Spacer(Modifier.height(4.dp))
                    Text("Route: ${t.route}", color = cs.onSurface, fontSize = 12.sp)
                    Text("Prepare: ${t.prepare}", color = cs.onSurfaceVariant, fontSize = 11.sp)
                    Text("Caveat: ${t.caveat}", color = cs.tertiary, fontSize = 11.sp)
                }
            }
        }

        item {
            Spacer(Modifier.height(6.dp))
            Text("WHERE THE FIELD IS HEADING (2030–2032)", color = cs.primary, fontSize = 12.sp, fontWeight = FontWeight.Bold)
        }
        items(data.futureTrends) { f ->
            M3Card {
                Column(modifier = Modifier.padding(14.dp)) {
                    Text(f.trend, color = cs.onSurface, fontSize = 13.sp, fontWeight = FontWeight.Bold)
                    Spacer(Modifier.height(4.dp))
                    Text(f.evidence, color = cs.onSurfaceVariant, fontSize = 11.sp)
                    Text("In roadmap: ${f.maps}", color = cs.primary, fontSize = 11.sp)
                }
            }
        }

        item {
            Spacer(Modifier.height(6.dp))
            Text("COLLEGE SYLLABUS MAP", color = cs.primary, fontSize = 12.sp, fontWeight = FontWeight.Bold)
        }
        items(data.syllabusRows) { r ->
            M3Card {
                Column(modifier = Modifier.padding(14.dp)) {
                    Row(horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
                        Text(r.course, color = cs.onSurface, fontSize = 13.sp, fontWeight = FontWeight.Bold, modifier = Modifier.weight(1f))
                        Text(r.phases, color = cs.primary, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                    }
                    Text(r.src, color = cs.secondary, fontSize = 11.sp)
                    Spacer(Modifier.height(4.dp))
                    Text(r.use, color = cs.onSurfaceVariant, fontSize = 11.sp)
                }
            }
        }
    }
}

@Composable
private fun TrackersScreen(
    data: RoadmapData,
    state: RoadmapState,
    onChangeProof: (String, Int) -> Unit,
    onChangeFunnel: (String, Int) -> Unit,
    onUpdateCgpa: (String) -> Unit
) {
    val cs = MaterialTheme.colorScheme
    fun fCount(id: String) = state.funnel[id] ?: 0
    fun rate(a: String, b: String): String {
        val denom = fCount(b)
        return if (denom > 0) "${(fCount(a) * 100) / denom}%" else "–"
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Text("PROOF OF WORK", color = cs.primary, fontSize = 12.sp, fontWeight = FontWeight.Bold)
        }
        items(data.proofItems, key = { it.id }) { item ->
            val count = state.proof[item.id] ?: 0
            CounterRow(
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
            Text("JOB FUNNEL", color = cs.primary, fontSize = 12.sp, fontWeight = FontWeight.Bold)
            Spacer(Modifier.height(6.dp))
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                RateChip("Reply", rate("replies", "applications"), Modifier.weight(1f))
                RateChip("Interview", rate("interviews", "applications"), Modifier.weight(1f))
                RateChip("Offer", rate("offers", "interviews"), Modifier.weight(1f))
            }
        }
        items(data.funnelItems, key = { it.id }) { item ->
            val count = state.funnel[item.id] ?: 0
            val text = if (item.target != null) "$count/${item.target}" else "$count"
            CounterRow(
                label = item.label,
                hint = item.hint,
                valueText = text,
                met = item.target != null && count >= item.target,
                onDec = { onChangeFunnel(item.id, -1) },
                onInc = { onChangeFunnel(item.id, 1) }
            )
        }

        item {
            M3Card {
                Column(modifier = Modifier.padding(14.dp)) {
                    Text("CURRENT CGPA", color = cs.onSurfaceVariant, fontSize = 11.sp)
                    Spacer(Modifier.height(6.dp))
                    OutlinedTextField(
                        value = state.cgpa,
                        onValueChange = onUpdateCgpa,
                        placeholder = { Text("e.g. 8.2", fontSize = 12.sp) },
                        shape = RoundedCornerShape(14.dp),
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            }
        }
    }
}

@Composable
private fun RateChip(label: String, value: String, modifier: Modifier = Modifier) {
    val cs = MaterialTheme.colorScheme
    ElevatedCard(
        modifier = modifier,
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.elevatedCardColors(containerColor = cs.surfaceContainer)
    ) {
        Column(
            modifier = Modifier.padding(10.dp).fillMaxWidth(),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(label, color = cs.onSurfaceVariant, fontSize = 11.sp)
            Text(value, color = cs.onSurface, fontSize = 14.sp, fontWeight = FontWeight.Bold)
        }
    }
}

@Composable
private fun CounterRow(
    label: String,
    hint: String,
    valueText: String,
    met: Boolean,
    onDec: () -> Unit,
    onInc: () -> Unit
) {
    val cs = MaterialTheme.colorScheme
    M3Card {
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
                FilledTonalIconButton(onClick = onDec, modifier = Modifier.size(34.dp)) {
                    Icon(Icons.Default.Remove, contentDescription = "Decrease", modifier = Modifier.size(16.dp))
                }
                Text(valueText, color = cs.onBackground, fontSize = 13.sp, fontWeight = FontWeight.Bold)
                FilledTonalIconButton(onClick = onInc, modifier = Modifier.size(34.dp)) {
                    Icon(Icons.Default.Add, contentDescription = "Increase", modifier = Modifier.size(16.dp))
                }
            }
        }
    }
}

@Composable
private fun LogAndNoSqlScreen(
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
            M3Card {
                Column(modifier = Modifier.padding(14.dp)) {
                    Text("UNIFIED RUST NoSQL (redb)", color = cs.primary, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                    Spacer(Modifier.height(4.dp))
                    Text(
                        "Collections: state (1) · notes (${state.notes.size}) · logs (${state.logEntries.size}) · custom (${state.customRecords.size})",
                        color = cs.onSurfaceVariant,
                        fontSize = 11.sp
                    )
                    Spacer(Modifier.height(8.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        FilledTonalButton(onClick = onBackupJson, modifier = Modifier.weight(1f)) {
                            Text("Backup JSON", fontSize = 12.sp)
                        }
                        OutlinedButton(onClick = onImportJson, modifier = Modifier.weight(1f)) {
                            Text("Restore JSON", fontSize = 12.sp)
                        }
                    }
                }
            }
        }

        item {
            M3Card {
                Column(modifier = Modifier.padding(14.dp)) {
                    Text("DAILY LOG · $today", color = cs.primary, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                    Spacer(Modifier.height(6.dp))
                    OutlinedTextField(
                        value = logDraft,
                        onValueChange = { logDraft = it },
                        placeholder = { Text("What did you ship or learn today?", fontSize = 12.sp) },
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier.fillMaxWidth()
                    )
                    Spacer(Modifier.height(8.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(
                            onClick = {
                                if (logDraft.isNotBlank()) {
                                    onAddLog(logDraft.trim())
                                    logDraft = ""
                                }
                            }
                        ) { Text("Save Log", fontSize = 12.sp) }
                        OutlinedButton(
                            onClick = { onAddLog("Light day, kept the streak") }
                        ) { Text("Minimum Day", fontSize = 12.sp) }
                    }
                }
            }
        }

        items(state.logEntries, key = { it.id }) { entry ->
            M3Card {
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
            M3Card {
                Column(modifier = Modifier.padding(14.dp)) {
                    Text("CUSTOM NoSQL DATA STORE", color = cs.primary, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                    Spacer(Modifier.height(4.dp))
                    Text("Store CTF flags, lab IPs, cert notes, or any extra records.", color = cs.onSurfaceVariant, fontSize = 11.sp)
                    Spacer(Modifier.height(6.dp))
                    OutlinedTextField(
                        value = customCat,
                        onValueChange = { customCat = it },
                        label = { Text("Category (e.g. ctf, lab, cert)", fontSize = 11.sp) },
                        shape = RoundedCornerShape(14.dp),
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                    Spacer(Modifier.height(6.dp))
                    OutlinedTextField(
                        value = customTitle,
                        onValueChange = { customTitle = it },
                        label = { Text("Title", fontSize = 11.sp) },
                        shape = RoundedCornerShape(14.dp),
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                    Spacer(Modifier.height(6.dp))
                    OutlinedTextField(
                        value = customPayload,
                        onValueChange = { customPayload = it },
                        label = { Text("Details / JSON / Notes", fontSize = 11.sp) },
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier.fillMaxWidth()
                    )
                    Spacer(Modifier.height(8.dp))
                    Button(
                        onClick = {
                            if (customTitle.isNotBlank()) {
                                onAddCustom(customCat.trim(), customTitle.trim(), customPayload.trim())
                                customTitle = ""
                                customPayload = ""
                            }
                        }
                    ) { Text("Insert Document", fontSize = 12.sp) }
                }
            }
        }

        items(state.customRecords, key = { it.id }) { rec ->
            M3Card {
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
    sb.appendLine("CYBERSECURITY ROADMAP — PROGRESS EXPORT (Rust NoSQL + Kotlin Material 3)")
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
