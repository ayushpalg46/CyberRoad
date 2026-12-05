package com.cyberroad.roadmap.ui

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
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
    TRACKERS("Trackers"),
    NOSQL_LOG("Log & NoSQL")
}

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
    val streak = calculateStreak(state.activityDates)

    val nextTopic: Pair<Phase, Topic>? = remember(state.checked) {
        data.seqOrder.firstNotNullOfOrNull { pid ->
            val p = data.phaseById(pid) ?: return@firstNotNullOfOrNull null
            val t = p.topics.firstOrNull { !it.hidden && state.checked["${p.id}-${it.originalIndex}"] != true }
            if (t != null) p to t else null
        }
    }

    Scaffold(
        containerColor = CyberColors.Bg,
        bottomBar = {
            NavigationBar(
                containerColor = CyberColors.Surface,
                contentColor = CyberColors.Accent
            ) {
                AppTab.entries.forEach { tab ->
                    val icon = when (tab) {
                        AppTab.ROADMAP -> Icons.Default.Terminal
                        AppTab.TRACKERS -> Icons.Default.TrackChanges
                        AppTab.NOSQL_LOG -> Icons.Default.Storage
                    }
                    NavigationBarItem(
                        selected = activeTab == tab,
                        onClick = { activeTab = tab },
                        icon = { Icon(icon, contentDescription = tab.label) },
                        label = { Text(tab.label, fontSize = 11.sp) },
                        colors = NavigationBarItemDefaults.colors(
                            selectedIconColor = CyberColors.Accent,
                            selectedTextColor = CyberColors.Accent,
                            unselectedIconColor = CyberColors.TextDim,
                            unselectedTextColor = CyberColors.TextDim,
                            indicatorColor = CyberColors.BorderActive.copy(alpha = 0.4f)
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
                .background(CyberColors.Bg)
        ) {
            // Top Header
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(CyberColors.Surface)
                    .padding(horizontal = 16.dp, vertical = 12.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(
                            Icons.Default.Terminal,
                            contentDescription = null,
                            tint = CyberColors.Accent,
                            modifier = Modifier.size(16.dp)
                        )
                        Spacer(Modifier.width(6.dp))
                        Text(
                            "OPERATION_LOG // RUST+NOSQL",
                            color = CyberColors.Accent,
                            fontSize = 11.sp,
                            letterSpacing = 1.sp
                        )
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedButton(
                            onClick = { focusMode = !focusMode },
                            contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                            border = BorderStroke(1.dp, if (focusMode) CyberColors.Accent else CyberColors.Border),
                            modifier = Modifier.height(28.dp)
                        ) {
                            Text(
                                if (focusMode) "Focus: ON" else "Focus",
                                fontSize = 11.sp,
                                color = if (focusMode) CyberColors.Accent else CyberColors.TextMuted
                            )
                        }
                        OutlinedButton(
                            onClick = {
                                val report = buildProgressReport(data, state, doneTopics, totalTopics, overallPct, streak)
                                onShareText("cyber-roadmap-progress-$today.txt", report)
                            },
                            contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                            border = BorderStroke(1.dp, CyberColors.Border),
                            modifier = Modifier.height(28.dp)
                        ) {
                            Text("Export", fontSize = 11.sp, color = CyberColors.TextMuted)
                        }
                    }
                }

                Spacer(Modifier.height(8.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        "$doneTopics / $totalTopics topics ($overallPct%)",
                        color = CyberColors.TextPrimary,
                        fontSize = 14.sp,
                        fontWeight = FontWeight.Bold
                    )
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(
                            Icons.Default.LocalFireDepartment,
                            contentDescription = null,
                            tint = CyberColors.Amber,
                            modifier = Modifier.size(15.dp)
                        )
                        Spacer(Modifier.width(4.dp))
                        Text(
                            "$streak day${if (streak == 1) "" else "s"}",
                            color = CyberColors.Amber,
                            fontSize = 12.sp
                        )
                    }
                }

                Spacer(Modifier.height(6.dp))

                LinearProgressIndicator(
                    progress = { overallPct / 100f },
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(5.dp)
                        .clip(RoundedCornerShape(3.dp)),
                    color = CyberColors.Accent,
                    trackColor = CyberColors.Border,
                )

                if (statusMsg != null) {
                    Spacer(Modifier.height(6.dp))
                    Text(
                        statusMsg!!,
                        color = CyberColors.Accent,
                        fontSize = 11.sp,
                        modifier = Modifier.clickable { statusMsg = null }
                    )
                }
            }

            HorizontalDivider(color = CyberColors.Border)

            when (activeTab) {
                AppTab.ROADMAP -> {
                    val phasesToShow = if (focusMode && nextTopic != null) {
                        listOf(nextTopic.first)
                    } else {
                        liveMainPhases
                    }

                    LazyColumn(
                        modifier = Modifier.fillMaxSize(),
                        contentPadding = PaddingValues(14.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        if (nextTopic != null) {
                            item {
                                NextUpCard(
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
                                OutlinedButton(
                                    onClick = { showOptional = !showOptional },
                                    modifier = Modifier.fillMaxWidth(),
                                    border = BorderStroke(1.dp, CyberColors.Border)
                                ) {
                                    Text(
                                        if (showOptional) "Hide Optional Tracks (${data.optionalOrder.size})"
                                        else "Show Optional Tracks (${data.optionalOrder.size})",
                                        color = CyberColors.Accent,
                                        fontSize = 12.sp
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
private fun NextUpCard(
    phase: Phase,
    topic: Topic,
    stepLabel: String,
    onOpen: () -> Unit,
    onOpenUrl: (String) -> Unit
) {
    Surface(
        color = Color(0xFF0F2013),
        shape = RoundedCornerShape(8.dp),
        border = BorderStroke(1.dp, CyberColors.BorderActive),
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onOpen)
    ) {
        Column(modifier = Modifier.padding(14.dp)) {
            Text(
                "NEXT UP · $stepLabel",
                color = CyberColors.Accent,
                fontSize = 11.sp,
                letterSpacing = 1.sp
            )
            Spacer(Modifier.height(4.dp))
            Text(topic.title, color = CyberColors.TextPrimary, fontSize = 13.sp, fontWeight = FontWeight.Medium)
            Spacer(Modifier.height(6.dp))
            Text(
                "Open: ${topic.resourceLabel} ↗",
                color = CyberColors.Accent,
                fontSize = 12.sp,
                modifier = Modifier.clickable { onOpenUrl(topic.url) }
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
    val live = phase.topics.filter { !it.hidden }
    val done = live.count { checked["${phase.id}-${it.originalIndex}"] == true }
    val gatePassed = Regex("^https?://\\S+$").matches(gateValue.trim())

    Surface(
        color = CyberColors.Surface,
        shape = RoundedCornerShape(8.dp),
        border = BorderStroke(1.dp, if (isExpanded) CyberColors.BorderActive else CyberColors.Border),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(14.dp)) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable(onClick = onToggleExpand),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(stepLabel, color = CyberColors.Accent, fontSize = 11.sp, letterSpacing = 1.sp)
                        if (gatePassed) {
                            Spacer(Modifier.width(8.dp))
                            Text("GATE PASSED", color = CyberColors.Accent, fontSize = 10.sp)
                        }
                    }
                    Spacer(Modifier.height(2.dp))
                    Text(phase.title, color = CyberColors.TextPrimary, fontSize = 15.sp, fontWeight = FontWeight.Bold)
                    Text(phase.tagline, color = CyberColors.TextDim, fontSize = 12.sp)
                }
                Spacer(Modifier.width(8.dp))
                Column(horizontalAlignment = Alignment.End) {
                    Text("$done/${live.size}", color = CyberColors.Amber, fontSize = 12.sp)
                    Icon(
                        if (isExpanded) Icons.Default.KeyboardArrowUp else Icons.Default.KeyboardArrowDown,
                        contentDescription = null,
                        tint = CyberColors.TextMuted
                    )
                }
            }

            if (isExpanded) {
                Spacer(Modifier.height(10.dp))
                HorizontalDivider(color = CyberColors.Border)

                phase.video?.let { v ->
                    Spacer(Modifier.height(8.dp))
                    Text(
                        "▶ Video: ${v.title}",
                        color = CyberColors.Accent,
                        fontSize = 12.sp,
                        modifier = Modifier.clickable { onOpenUrl(v.url) }
                    )
                }

                if (phase.books.isNotEmpty()) {
                    Spacer(Modifier.height(6.dp))
                    phase.books.forEach { b ->
                        Text(
                            "📖 ${b.title} — ${b.author}" + if (b.note.isNotBlank()) " (${b.note})" else "",
                            color = CyberColors.TextMuted,
                            fontSize = 11.sp
                        )
                    }
                }

                Spacer(Modifier.height(8.dp))

                var lastSub: String? = null
                live.forEach { topic ->
                    if (topic.subGroup != null && topic.subGroup != lastSub) {
                        lastSub = topic.subGroup
                        Spacer(Modifier.height(8.dp))
                        Text(
                            topic.subGroup,
                            color = CyberColors.Accent,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.SemiBold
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
                            .clip(RoundedCornerShape(6.dp))
                            .clickable { onToggleTopic(topic.originalIndex) }
                            .padding(6.dp)
                    ) {
                        Row(verticalAlignment = Alignment.Top) {
                            Icon(
                                if (isChecked) Icons.Default.CheckCircle else Icons.Default.RadioButtonUnchecked,
                                contentDescription = null,
                                tint = if (isChecked) CyberColors.Accent else CyberColors.TextDim,
                                modifier = Modifier.size(18.dp).padding(top = 2.dp)
                            )
                            Spacer(Modifier.width(8.dp))
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    topic.title,
                                    color = if (isChecked) CyberColors.TextDim else CyberColors.TextBody,
                                    fontSize = 13.sp,
                                    textDecoration = if (isChecked) TextDecoration.LineThrough else TextDecoration.None
                                )
                                topic.depth?.let { dep ->
                                    Spacer(Modifier.height(2.dp))
                                    Text(dep, color = CyberColors.TextDim, fontSize = 11.sp)
                                }
                                Spacer(Modifier.height(4.dp))
                                Row(
                                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Text(
                                        "${topic.resourceLabel} ↗",
                                        color = CyberColors.Accent,
                                        fontSize = 11.sp,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis,
                                        modifier = Modifier
                                            .weight(1f, fill = false)
                                            .clickable { onOpenUrl(topic.url) }
                                    )
                                    Text(
                                        "D${topic.difficulty}",
                                        color = CyberColors.Amber,
                                        fontSize = 10.sp
                                    )
                                    Text(
                                        if (noteText.isNotEmpty()) "note*" else "+note",
                                        color = if (noteText.isNotEmpty()) CyberColors.Amber else CyberColors.TextDim,
                                        fontSize = 11.sp,
                                        modifier = Modifier.clickable { onToggleNote(key) }
                                    )
                                }

                                if (topic.more.isNotEmpty()) {
                                    Spacer(Modifier.height(3.dp))
                                    topic.more.forEach { m ->
                                        Text(
                                            "  • ${m.label} ↗",
                                            color = CyberColors.Accent.copy(alpha = 0.85f),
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
                                placeholder = { Text("Write a quick note...", fontSize = 12.sp, color = CyberColors.TextDim) },
                                modifier = Modifier.fillMaxWidth(),
                                textStyle = LocalTextStyle.current.copy(fontSize = 12.sp, color = CyberColors.TextBody)
                            )
                        }
                    }
                }

                if (!phase.optional && gatePrompt != null) {
                    Spacer(Modifier.height(10.dp))
                    HorizontalDivider(color = CyberColors.Border)
                    Spacer(Modifier.height(8.dp))
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text("GATE · PROOF LINK", color = CyberColors.Amber, fontSize = 11.sp)
                        Text(
                            if (gatePassed) "passed" else "not passed",
                            color = if (gatePassed) CyberColors.Accent else CyberColors.TextDim,
                            fontSize = 11.sp
                        )
                    }
                    Spacer(Modifier.height(4.dp))
                    Text("Paste link to $gatePrompt", color = CyberColors.TextDim, fontSize = 11.sp)
                    Spacer(Modifier.height(6.dp))
                    OutlinedTextField(
                        value = gateValue,
                        onValueChange = onUpdateGate,
                        placeholder = { Text("https://github.com/you/proof", fontSize = 12.sp, color = CyberColors.TextDim) },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth(),
                        textStyle = LocalTextStyle.current.copy(fontSize = 12.sp, color = CyberColors.TextBody)
                    )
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
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Text("PROOF OF WORK", color = CyberColors.Accent, fontSize = 12.sp, letterSpacing = 1.sp)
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
            Text("JOB FUNNEL", color = CyberColors.Accent, fontSize = 12.sp, letterSpacing = 1.sp)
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
            Surface(
                color = CyberColors.Surface,
                shape = RoundedCornerShape(8.dp),
                border = BorderStroke(1.dp, CyberColors.Border),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(12.dp)) {
                    Text("CURRENT CGPA", color = CyberColors.TextMuted, fontSize = 11.sp)
                    Spacer(Modifier.height(6.dp))
                    OutlinedTextField(
                        value = state.cgpa,
                        onValueChange = onUpdateCgpa,
                        placeholder = { Text("e.g. 8.2", fontSize = 12.sp, color = CyberColors.TextDim) },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth(),
                        textStyle = LocalTextStyle.current.copy(fontSize = 13.sp, color = CyberColors.TextBody)
                    )
                }
            }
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
    Surface(
        color = CyberColors.Surface,
        shape = RoundedCornerShape(8.dp),
        border = BorderStroke(1.dp, CyberColors.Border),
        modifier = Modifier.fillMaxWidth()
    ) {
        Row(
            modifier = Modifier.padding(12.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(label, color = if (met) CyberColors.Accent else CyberColors.TextBody, fontSize = 13.sp)
                if (hint.isNotBlank()) {
                    Text(hint, color = CyberColors.TextDim, fontSize = 11.sp)
                }
            }
            Spacer(Modifier.width(8.dp))
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                OutlinedButton(
                    onClick = onDec,
                    contentPadding = PaddingValues(0.dp),
                    modifier = Modifier.size(30.dp),
                    border = BorderStroke(1.dp, CyberColors.Border)
                ) { Text("-", color = CyberColors.TextMuted) }
                Text(valueText, color = CyberColors.TextPrimary, fontSize = 12.sp)
                OutlinedButton(
                    onClick = onInc,
                    contentPadding = PaddingValues(0.dp),
                    modifier = Modifier.size(30.dp),
                    border = BorderStroke(1.dp, CyberColors.BorderActive)
                ) { Text("+", color = CyberColors.Accent) }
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
            Surface(
                color = CyberColors.Surface,
                shape = RoundedCornerShape(8.dp),
                border = BorderStroke(1.dp, CyberColors.Border),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(12.dp)) {
                    Text("UNIFIED RUST NoSQL (redb)", color = CyberColors.Accent, fontSize = 11.sp, letterSpacing = 1.sp)
                    Spacer(Modifier.height(4.dp))
                    Text(
                        "Collections: state (1) · notes (${state.notes.size}) · logs (${state.logEntries.size}) · custom (${state.customRecords.size})",
                        color = CyberColors.TextMuted,
                        fontSize = 11.sp
                    )
                    Spacer(Modifier.height(8.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedButton(
                            onClick = onBackupJson,
                            border = BorderStroke(1.dp, CyberColors.BorderActive),
                            modifier = Modifier.weight(1f)
                        ) { Text("Backup JSON", fontSize = 11.sp, color = CyberColors.Accent) }
                        OutlinedButton(
                            onClick = onImportJson,
                            border = BorderStroke(1.dp, CyberColors.Border),
                            modifier = Modifier.weight(1f)
                        ) { Text("Restore JSON", fontSize = 11.sp, color = CyberColors.TextMuted) }
                    }
                }
            }
        }

        item {
            Surface(
                color = CyberColors.Surface,
                shape = RoundedCornerShape(8.dp),
                border = BorderStroke(1.dp, CyberColors.Border),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(12.dp)) {
                    Text("DAILY LOG · $today", color = CyberColors.Accent, fontSize = 11.sp)
                    Spacer(Modifier.height(6.dp))
                    OutlinedTextField(
                        value = logDraft,
                        onValueChange = { logDraft = it },
                        placeholder = { Text("What did you ship or learn today?", fontSize = 12.sp, color = CyberColors.TextDim) },
                        modifier = Modifier.fillMaxWidth(),
                        textStyle = LocalTextStyle.current.copy(fontSize = 12.sp, color = CyberColors.TextBody)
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
                            colors = ButtonDefaults.buttonColors(containerColor = CyberColors.Accent, contentColor = CyberColors.Bg)
                        ) { Text("Save Log", fontSize = 12.sp) }
                        OutlinedButton(
                            onClick = { onAddLog("Light day, kept the streak") },
                            border = BorderStroke(1.dp, CyberColors.Border)
                        ) { Text("Minimum Day", fontSize = 12.sp, color = CyberColors.Amber) }
                    }
                }
            }
        }

        items(state.logEntries, key = { it.id }) { entry ->
            Surface(
                color = CyberColors.SurfaceAlt,
                shape = RoundedCornerShape(6.dp),
                border = BorderStroke(1.dp, CyberColors.Border),
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier.padding(10.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(entry.date, color = CyberColors.Amber, fontSize = 10.sp)
                        Text(entry.text, color = CyberColors.TextBody, fontSize = 12.sp)
                    }
                    IconButton(onClick = { onDeleteLog(entry.id) }, modifier = Modifier.size(28.dp)) {
                        Icon(Icons.Default.Delete, contentDescription = "Delete", tint = CyberColors.TextDim, modifier = Modifier.size(16.dp))
                    }
                }
            }
        }

        item {
            Surface(
                color = CyberColors.Surface,
                shape = RoundedCornerShape(8.dp),
                border = BorderStroke(1.dp, CyberColors.Border),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(12.dp)) {
                    Text("CUSTOM NoSQL DATA STORE", color = CyberColors.Accent, fontSize = 11.sp)
                    Spacer(Modifier.height(4.dp))
                    Text("Store CTF flags, lab IPs, cert notes, or any extra records.", color = CyberColors.TextDim, fontSize = 11.sp)
                    Spacer(Modifier.height(6.dp))
                    OutlinedTextField(
                        value = customCat,
                        onValueChange = { customCat = it },
                        label = { Text("Category (e.g. ctf, lab, cert)", fontSize = 11.sp) },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth(),
                        textStyle = LocalTextStyle.current.copy(fontSize = 12.sp, color = CyberColors.TextBody)
                    )
                    Spacer(Modifier.height(6.dp))
                    OutlinedTextField(
                        value = customTitle,
                        onValueChange = { customTitle = it },
                        label = { Text("Title", fontSize = 11.sp) },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth(),
                        textStyle = LocalTextStyle.current.copy(fontSize = 12.sp, color = CyberColors.TextBody)
                    )
                    Spacer(Modifier.height(6.dp))
                    OutlinedTextField(
                        value = customPayload,
                        onValueChange = { customPayload = it },
                        label = { Text("Details / JSON / Notes", fontSize = 11.sp) },
                        modifier = Modifier.fillMaxWidth(),
                        textStyle = LocalTextStyle.current.copy(fontSize = 12.sp, color = CyberColors.TextBody)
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
                        colors = ButtonDefaults.buttonColors(containerColor = CyberColors.Accent, contentColor = CyberColors.Bg)
                    ) { Text("Insert Document", fontSize = 12.sp) }
                }
            }
        }

        items(state.customRecords, key = { it.id }) { rec ->
            Surface(
                color = CyberColors.SurfaceAlt,
                shape = RoundedCornerShape(6.dp),
                border = BorderStroke(1.dp, CyberColors.Border),
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier.padding(10.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text("[${rec.category}] · ${rec.createdAt}", color = CyberColors.Accent, fontSize = 10.sp)
                        Text(rec.title, color = CyberColors.TextPrimary, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                        if (rec.payload.isNotBlank()) {
                            Text(rec.payload, color = CyberColors.TextMuted, fontSize = 11.sp)
                        }
                    }
                    IconButton(onClick = { onDeleteCustom(rec.id) }, modifier = Modifier.size(28.dp)) {
                        Icon(Icons.Default.Delete, contentDescription = "Delete", tint = CyberColors.TextDim, modifier = Modifier.size(16.dp))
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
