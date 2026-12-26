package com.cyberroad.roadmap.ui

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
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
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.cyberroad.roadmap.data.*
import java.time.LocalDate

enum class AppTab(val label: String) {
    ROADMAP("Roadmap"),
    LEVELS("Levels"),
    NOSQL_LOG("Log & DB")
}

private fun isGatePassed(gates: Map<Int, String>, phaseId: Int): Boolean =
    Regex("^https?://\\S+$").matches((gates[phaseId] ?: "").trim())

@Composable
fun CyberRoadApp(
    data: RoadmapData,
    initialState: RoadmapState,
    themeMode: AppThemeMode,
    onThemeModeChange: (AppThemeMode) -> Unit,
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
    val isNothing = themeMode.isNothing

    fun updateState(transform: (RoadmapState) -> RoadmapState) {
        val updated = transform(state)
        state = updated
        onSaveCoreState(updated)
    }

    fun switchTheme(next: AppThemeMode) {
        onThemeModeChange(next)
        statusMsg = "Theme: ${next.label}"
        updateState { it.copy(uiTheme = next.key) }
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
        if (!dates.contains(d.toString())) d = d.minusDays(1)
        while (dates.contains(d.toString())) {
            streak++
            d = d.minusDays(1)
        }
        return streak
    }

    val orderedPhases = data.order.mapNotNull { data.phaseById(it) }
    val totalTopics = orderedPhases.sumOf { it.topics.size }
    val doneTopics = orderedPhases.sumOf { p ->
        p.topics.count { state.checked["${p.id}-${it.originalIndex}"] == true }
    }
    val overallPct = if (totalTopics > 0) (doneTopics * 100) / totalTopics else 0
    val streak = calculateStreak(state.activityDates)

    val nextTopic: Pair<Phase, Topic>? = remember(state.checked) {
        data.order.firstNotNullOfOrNull { pid ->
            val p = data.phaseById(pid) ?: return@firstNotNullOfOrNull null
            val t = p.topics.firstOrNull { state.checked["${p.id}-${it.originalIndex}"] != true }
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
                    text = {
                        Text(
                            if (isNothing) (if (focusMode) "EXIT FOCUS" else "FOCUS NEXT")
                            else (if (focusMode) "Exit Focus" else "Focus Next"),
                            fontFamily = if (isNothing) NdotFontFamily else FontFamily.Default
                        )
                    },
                    containerColor = if (isNothing) cs.primary else cs.primaryContainer,
                    contentColor = if (isNothing) cs.onPrimary else cs.onPrimaryContainer,
                    shape = RoundedCornerShape(if (isNothing) 28.dp else 16.dp)
                )
            }
        },
        bottomBar = {
            NavigationBar(
                containerColor = if (isNothing) cs.surfaceContainerLow else cs.surfaceContainer,
                contentColor = cs.primary
            ) {
                AppTab.entries.forEach { tab ->
                    val icon = when (tab) {
                        AppTab.ROADMAP -> Icons.Default.Code
                        AppTab.LEVELS -> Icons.Default.Layers
                        AppTab.NOSQL_LOG -> Icons.Default.Storage
                    }
                    NavigationBarItem(
                        selected = activeTab == tab,
                        onClick = { activeTab = tab },
                        icon = { Icon(icon, contentDescription = tab.label) },
                        label = {
                            Text(
                                if (isNothing) tab.label.uppercase() else tab.label,
                                fontSize = 11.sp,
                                fontFamily = if (isNothing) NdotFontFamily else FontFamily.Default,
                                maxLines = 1
                            )
                        }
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
            Surface(
                color = cs.surfaceContainerLow,
                tonalElevation = if (isNothing) 0.dp else 3.dp,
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
                            if (isNothing) {
                                Box(
                                    modifier = Modifier
                                        .size(10.dp)
                                        .clip(RoundedCornerShape(5.dp))
                                        .background(cs.primary)
                                )
                            } else {
                                Icon(
                                    Icons.Default.Terminal,
                                    contentDescription = null,
                                    tint = cs.primary,
                                    modifier = Modifier.size(20.dp)
                                )
                            }
                            Spacer(Modifier.width(8.dp))
                            Text(
                                if (isNothing) "CYBERPROG (1)" else "CyberProgramming",
                                fontFamily = if (isNothing) NdotFontFamily else FontFamily.Default,
                                fontSize = 18.sp,
                                fontWeight = FontWeight.Bold,
                                letterSpacing = if (isNothing) 1.2.sp else 0.sp,
                                color = cs.onSurface,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                        }

                        FilledTonalButton(
                            onClick = {
                                val report = buildProgressReport(data, state, doneTopics, totalTopics, overallPct, streak)
                                onShareText("programming-roadmap-progress-$today.txt", report)
                            },
                            contentPadding = PaddingValues(horizontal = 12.dp, vertical = 2.dp),
                            shape = RoundedCornerShape(if (isNothing) 20.dp else 16.dp),
                            modifier = Modifier.height(34.dp)
                        ) {
                            Icon(Icons.Default.Share, contentDescription = null, modifier = Modifier.size(15.dp))
                            Spacer(Modifier.width(6.dp))
                            Text(
                                if (isNothing) "EXPORT" else "Export",
                                fontSize = 11.sp,
                                fontFamily = if (isNothing) NdotFontFamily else FontFamily.Default
                            )
                        }
                    }

                    Spacer(Modifier.height(10.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        AppThemeMode.entries.forEach { mode ->
                            val selected = themeMode == mode
                            val btnShape = RoundedCornerShape(20.dp)
                            if (selected) {
                                Button(
                                    onClick = { switchTheme(mode) },
                                    modifier = Modifier.weight(1f).height(34.dp),
                                    shape = btnShape,
                                    contentPadding = PaddingValues(horizontal = 6.dp, vertical = 2.dp)
                                ) {
                                    Text(
                                        mode.label,
                                        fontSize = 10.sp,
                                        fontFamily = if (isNothing) NdotFontFamily else FontFamily.Default,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis
                                    )
                                }
                            } else {
                                OutlinedButton(
                                    onClick = { switchTheme(mode) },
                                    modifier = Modifier.weight(1f).height(34.dp),
                                    shape = btnShape,
                                    border = BorderStroke(1.dp, cs.outline),
                                    contentPadding = PaddingValues(horizontal = 6.dp, vertical = 2.dp)
                                ) {
                                    Text(
                                        mode.label,
                                        fontSize = 10.sp,
                                        fontFamily = if (isNothing) NdotFontFamily else FontFamily.Default,
                                        color = cs.onSurfaceVariant,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis
                                    )
                                }
                            }
                        }
                    }

                    Spacer(Modifier.height(10.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            if (isNothing) "$doneTopics/$totalTopics TOPICS · $overallPct%" else "$doneTopics / $totalTopics topics ($overallPct%)",
                            fontFamily = if (isNothing) NdotFontFamily else FontFamily.Default,
                            fontSize = 13.sp,
                            fontWeight = FontWeight.Bold,
                            color = cs.onBackground
                        )
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(
                                Icons.Default.LocalFireDepartment,
                                contentDescription = null,
                                tint = cs.primary,
                                modifier = Modifier.size(16.dp)
                            )
                            Spacer(Modifier.width(4.dp))
                            Text(
                                if (isNothing) "$streak DAY${if (streak == 1) "" else "S"}" else "$streak day${if (streak == 1) "" else "s"}",
                                fontFamily = if (isNothing) NdotFontFamily else FontFamily.Default,
                                color = cs.primary,
                                fontSize = 12.sp,
                                fontWeight = FontWeight.SemiBold
                            )
                        }
                    }

                    Spacer(Modifier.height(6.dp))

                    if (isNothing) {
                        NothingDotProgressBar(
                            progress = overallPct / 100f,
                            activeColor = cs.primary,
                            inactiveColor = cs.surfaceContainerHighest
                        )
                    } else {
                        LinearProgressIndicator(
                            progress = { overallPct / 100f },
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(8.dp)
                                .clip(RoundedCornerShape(8.dp)),
                            color = cs.primary,
                            trackColor = cs.surfaceContainerHighest,
                        )
                    }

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

            HorizontalDivider(color = cs.outline.copy(alpha = if (isNothing) 0.8f else 0.2f))

            when (activeTab) {
                AppTab.ROADMAP -> {
                    val phasesToShow = if (focusMode && nextTopic != null) {
                        listOf(nextTopic.first)
                    } else {
                        orderedPhases
                    }

                    LazyColumn(
                        modifier = Modifier.fillMaxSize(),
                        contentPadding = PaddingValues(start = 14.dp, end = 14.dp, top = 14.dp, bottom = 88.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        if (nextTopic != null) {
                            item {
                                NextUpCard(
                                    isNothing = isNothing,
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
                                isNothing = isNothing,
                                phase = phase,
                                stepLabel = data.stepLabel(phase),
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
                    }
                }

                AppTab.LEVELS -> {
                    LevelsScreen(isNothing = isNothing, data = data, state = state)
                }

                AppTab.NOSQL_LOG -> {
                    LogAndNoSqlScreen(
                        isNothing = isNothing,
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
                            onShareText("programming-roadmap-nosql-$today.json", "__EXPORT_NOSQL__")
                        },
                        onImportJson = onImportJson
                    )
                }
            }
        }
    }
}

@Composable
private fun NothingDotProgressBar(
    progress: Float,
    activeColor: androidx.compose.ui.graphics.Color,
    inactiveColor: androidx.compose.ui.graphics.Color,
    dots: Int = 28
) {
    Canvas(modifier = Modifier.fillMaxWidth().height(10.dp)) {
        val clamped = progress.coerceIn(0f, 1f)
        val activeCount = (clamped * dots).toInt()
        val step = size.width / dots
        val radius = minOf(step * 0.34f, size.height * 0.42f)
        val cy = size.height / 2f
        for (i in 0 until dots) {
            val cx = step * i + step / 2f
            drawCircle(
                color = if (i < activeCount) activeColor else inactiveColor,
                radius = radius,
                center = Offset(cx, cy)
            )
        }
    }
}

@Composable
private fun ThemeCard(
    isNothing: Boolean,
    highlighted: Boolean = false,
    modifier: Modifier = Modifier,
    content: @Composable ColumnScope.() -> Unit
) {
    val cs = MaterialTheme.colorScheme
    if (isNothing) {
        Surface(
            modifier = modifier.fillMaxWidth(),
            shape = RoundedCornerShape(18.dp),
            color = if (highlighted) cs.surfaceContainerHigh else cs.surfaceContainerLow,
            border = BorderStroke(1.dp, if (highlighted) cs.primary else cs.outline)
        ) {
            Column(content = content)
        }
    } else {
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
}

@Composable
private fun NextUpCard(
    isNothing: Boolean,
    topic: Topic,
    stepLabel: String,
    onOpen: () -> Unit,
    onOpenUrl: (String) -> Unit
) {
    val cs = MaterialTheme.colorScheme
    ThemeCard(isNothing = isNothing, highlighted = true, modifier = Modifier.clickable(onClick = onOpen)) {
        Column(modifier = Modifier.padding(16.dp)) {
            Text(
                "NEXT UP · $stepLabel",
                color = if (isNothing) cs.primary else cs.onPrimaryContainer,
                fontFamily = if (isNothing) NdotFontFamily else FontFamily.Default,
                fontSize = 11.sp,
                fontWeight = FontWeight.Bold
            )
            Spacer(Modifier.height(4.dp))
            Text(
                topic.title,
                color = if (isNothing) cs.onSurface else cs.onPrimaryContainer,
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
    isNothing: Boolean,
    phase: Phase,
    stepLabel: String,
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
    val done = phase.topics.count { checked["${phase.id}-${it.originalIndex}"] == true }
    val gatePassed = isGatePassed(mapOf(phase.id to gateValue), phase.id)

    ThemeCard(isNothing = isNothing) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth().clickable(onClick = onToggleExpand),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(
                            stepLabel,
                            color = cs.primary,
                            fontFamily = if (isNothing) NdotFontFamily else FontFamily.Default,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold
                        )
                        if (phase.level.isNotBlank()) {
                            Spacer(Modifier.width(8.dp))
                            Text(phase.level, color = cs.secondary, fontSize = 10.sp)
                        }
                        if (gatePassed) {
                            Spacer(Modifier.width(8.dp))
                            Text("GATE PASSED", color = cs.primary, fontSize = 10.sp, fontWeight = FontWeight.Bold)
                        }
                    }
                    Spacer(Modifier.height(2.dp))
                    Text(
                        if (isNothing) phase.title.uppercase() else phase.title,
                        color = cs.onSurface,
                        fontFamily = if (isNothing) NdotFontFamily else FontFamily.Default,
                        fontSize = 16.sp,
                        fontWeight = FontWeight.Bold
                    )
                    Text(phase.tagline, color = cs.onSurfaceVariant, fontSize = 12.sp)
                }
                Spacer(Modifier.width(8.dp))
                Column(horizontalAlignment = Alignment.End) {
                    Text(
                        "$done/${phase.topics.size}",
                        color = cs.secondary,
                        fontFamily = if (isNothing) NdotFontFamily else FontFamily.Default,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold
                    )
                    Icon(
                        if (isExpanded) Icons.Default.KeyboardArrowUp else Icons.Default.KeyboardArrowDown,
                        contentDescription = null,
                        tint = cs.onSurfaceVariant
                    )
                }
            }

            if (isExpanded) {
                Spacer(Modifier.height(10.dp))
                HorizontalDivider(color = cs.outline.copy(alpha = if (isNothing) 0.7f else 0.25f))
                Spacer(Modifier.height(8.dp))

                if (phase.why.isNotBlank()) {
                    Text("WHY: ${phase.why}", color = cs.onSurfaceVariant, fontSize = 11.sp)
                    Spacer(Modifier.height(4.dp))
                }
                if (phase.canDo.isNotBlank()) {
                    Text("TARGET: ${phase.canDo}", color = cs.onSurface, fontSize = 11.sp)
                    Spacer(Modifier.height(4.dp))
                }
                if (phase.stop.isNotEmpty()) {
                    Text("SKIP FOR NOW: ${phase.stop.joinToString(" · ")}", color = cs.onSurfaceVariant, fontSize = 11.sp)
                    Spacer(Modifier.height(6.dp))
                }

                var lastSub: String? = null
                phase.topics.forEach { topic ->
                    if (topic.subGroup != null && topic.subGroup != lastSub) {
                        lastSub = topic.subGroup
                        Spacer(Modifier.height(10.dp))
                        Text(
                            if (isNothing) topic.subGroup.uppercase() else topic.subGroup,
                            color = cs.primary,
                            fontFamily = if (isNothing) NdotFontFamily else FontFamily.Default,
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
                                    fontWeight = FontWeight.Medium,
                                    textDecoration = if (isChecked) TextDecoration.LineThrough else TextDecoration.None
                                )
                                topic.why?.let {
                                    Spacer(Modifier.height(2.dp))
                                    Text(it, color = cs.onSurfaceVariant, fontSize = 11.sp)
                                }
                                if (topic.learn.isNotEmpty()) {
                                    Spacer(Modifier.height(6.dp))
                                    Column(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .clip(RoundedCornerShape(10.dp))
                                            .background(cs.surfaceContainer)
                                            .padding(8.dp),
                                        verticalArrangement = Arrangement.spacedBy(3.dp)
                                    ) {
                                        Text(
                                            "WHAT TO LEARN",
                                            color = cs.primary,
                                            fontFamily = if (isNothing) NdotFontFamily else FontFamily.Default,
                                            fontSize = 10.sp,
                                            fontWeight = FontWeight.Bold
                                        )
                                        topic.learn.forEach { entry ->
                                            Text("${entry.label}: ${entry.text}", color = cs.onSurface, fontSize = 11.sp)
                                        }
                                    }
                                }
                                topic.depth?.let { dep ->
                                    Spacer(Modifier.height(4.dp))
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
                                        modifier = Modifier.weight(1f, fill = false).clickable { onOpenUrl(topic.url) }
                                    )
                                    Text("D${topic.difficulty}", color = cs.secondary, fontSize = 10.sp, fontWeight = FontWeight.Bold)
                                    Text(
                                        if (noteText.isNotEmpty()) "note*" else "+note",
                                        color = if (noteText.isNotEmpty()) cs.primary else cs.onSurfaceVariant,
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
                                if (topic.video.isNotEmpty()) {
                                    Spacer(Modifier.height(3.dp))
                                    topic.video.forEach { v ->
                                        Text(
                                            "  ▶ ${v.label} ↗" + (v.note?.let { " — $it" } ?: ""),
                                            color = cs.secondary,
                                            fontSize = 11.sp,
                                            modifier = Modifier.clickable { onOpenUrl(v.url) }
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

                if (phase.gate.isNotBlank()) {
                    Spacer(Modifier.height(10.dp))
                    HorizontalDivider(color = cs.outline.copy(alpha = if (isNothing) 0.7f else 0.25f))
                    Spacer(Modifier.height(8.dp))
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text(
                            "GATE · PROOF LINK",
                            color = cs.primary,
                            fontFamily = if (isNothing) NdotFontFamily else FontFamily.Default,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold
                        )
                        Text(
                            if (gatePassed) "passed" else "not passed",
                            color = if (gatePassed) cs.primary else cs.onSurfaceVariant,
                            fontSize = 11.sp
                        )
                    }
                    Spacer(Modifier.height(4.dp))
                    Text("Paste link to ${phase.gate}", color = cs.onSurfaceVariant, fontSize = 11.sp)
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
private fun LevelsScreen(isNothing: Boolean, data: RoadmapData, state: RoadmapState) {
    val cs = MaterialTheme.colorScheme
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Text(
                "PROFICIENCY LEVELS",
                color = cs.primary,
                fontFamily = if (isNothing) NdotFontFamily else FontFamily.Default,
                fontSize = 12.sp,
                fontWeight = FontWeight.Bold
            )
        }
        items(data.levels) { lvl ->
            ThemeCard(isNothing = isNothing) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Text(
                        if (isNothing) lvl.name.uppercase() else lvl.name,
                        color = cs.primary,
                        fontFamily = if (isNothing) NdotFontFamily else FontFamily.Default,
                        fontSize = 14.sp,
                        fontWeight = FontWeight.Bold
                    )
                    Spacer(Modifier.height(4.dp))
                    Text(lvl.text, color = cs.onSurface, fontSize = 12.sp)
                }
            }
        }
        item {
            Spacer(Modifier.height(6.dp))
            Text(
                "PHASE COMPLETION",
                color = cs.primary,
                fontFamily = if (isNothing) NdotFontFamily else FontFamily.Default,
                fontSize = 12.sp,
                fontWeight = FontWeight.Bold
            )
        }
        items(data.order.mapNotNull { data.phaseById(it) }) { phase ->
            val done = phase.topics.count { state.checked["${phase.id}-${it.originalIndex}"] == true }
            val gateOk = isGatePassed(state.gates, phase.id)
            ThemeCard(isNothing = isNothing, highlighted = gateOk) {
                Row(
                    modifier = Modifier.padding(14.dp).fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text("${data.stepLabel(phase)} · ${phase.title}", color = cs.onSurface, fontSize = 13.sp, fontWeight = FontWeight.Bold)
                        Text(phase.level, color = cs.onSurfaceVariant, fontSize = 11.sp)
                    }
                    Text(
                        "$done/${phase.topics.size}" + if (gateOk) " ✓" else "",
                        color = cs.primary,
                        fontFamily = if (isNothing) NdotFontFamily else FontFamily.Default,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold
                    )
                }
            }
        }
    }
}

@Composable
private fun LogAndNoSqlScreen(
    isNothing: Boolean,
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
    var customCat by remember { mutableStateOf("snippet") }
    var customTitle by remember { mutableStateOf("") }
    var customPayload by remember { mutableStateOf("") }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            ThemeCard(isNothing = isNothing) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Text(
                        "CYBERPROGRAMMING · v${com.cyberroad.roadmap.BuildConfig.VERSION_NAME}",
                        color = cs.primary,
                        fontFamily = if (isNothing) NdotFontFamily else FontFamily.Default,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold
                    )
                    Spacer(Modifier.height(2.dp))
                    Text(
                        "Rust NoSQL (redb) · state (1) · notes (${state.notes.size}) · logs (${state.logEntries.size}) · custom (${state.customRecords.size})",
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
            ThemeCard(isNothing = isNothing) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Text(
                        "DAILY LOG · $today",
                        color = cs.primary,
                        fontFamily = if (isNothing) NdotFontFamily else FontFamily.Default,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold
                    )
                    Spacer(Modifier.height(6.dp))
                    OutlinedTextField(
                        value = logDraft,
                        onValueChange = { logDraft = it },
                        placeholder = { Text("What did you build or debug today?", fontSize = 12.sp) },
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
                        OutlinedButton(onClick = { onAddLog("Light day, kept the streak") }) {
                            Text("Minimum Day", fontSize = 12.sp)
                        }
                    }
                }
            }
        }

        items(state.logEntries, key = { it.id }) { entry ->
            ThemeCard(isNothing = isNothing) {
                Row(
                    modifier = Modifier.padding(12.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(entry.date, color = cs.primary, fontSize = 10.sp)
                        Text(entry.text, color = cs.onSurface, fontSize = 12.sp)
                    }
                    IconButton(onClick = { onDeleteLog(entry.id) }, modifier = Modifier.size(28.dp)) {
                        Icon(Icons.Default.Delete, contentDescription = "Delete", tint = cs.onSurfaceVariant, modifier = Modifier.size(16.dp))
                    }
                }
            }
        }

        item {
            ThemeCard(isNothing = isNothing) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Text(
                        "CUSTOM NoSQL DATA STORE",
                        color = cs.primary,
                        fontFamily = if (isNothing) NdotFontFamily else FontFamily.Default,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold
                    )
                    Spacer(Modifier.height(4.dp))
                    Text("Store code snippets, CLI commands, repo links, or notes.", color = cs.onSurfaceVariant, fontSize = 11.sp)
                    Spacer(Modifier.height(6.dp))
                    OutlinedTextField(
                        value = customCat,
                        onValueChange = { customCat = it },
                        label = { Text("Category (e.g. snippet, repo, note)", fontSize = 11.sp) },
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
                        label = { Text("Details / Code / Notes", fontSize = 11.sp) },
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
            ThemeCard(isNothing = isNothing) {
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
    sb.appendLine("PROGRAMMING ROADMAP — PROGRESS EXPORT (Rust NoSQL + Kotlin)")
    sb.appendLine("Overall: $done/$total topics ($pct%)")
    sb.appendLine("Current streak: $streak day(s)")
    sb.appendLine()
    data.order.mapNotNull { data.phaseById(it) }.forEach { phase ->
        val pDone = phase.topics.count { state.checked["${phase.id}-${it.originalIndex}"] == true }
        sb.appendLine("${data.stepLabel(phase)} — ${phase.title} ($pDone/${phase.topics.size})")
    }
    sb.appendLine()
    sb.appendLine("=== DAILY LOG ===")
    state.logEntries.reversed().forEach { sb.appendLine("${it.date} — ${it.text}") }
    return sb.toString()
}
