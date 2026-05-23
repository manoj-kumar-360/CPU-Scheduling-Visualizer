const processTable = document.querySelector("#processTable tbody");
const gantt = document.querySelector("#gantt");
const metrics = document.querySelector("#metrics");
const queueDiv = document.querySelector("#queue");
const algoSelect = document.querySelector("#algorithm");
const quantumBox = document.querySelector("#quantumBox");
const generateBtn = document.querySelector("#generate");
const timeLabels = document.querySelector("#timeLabels");
const speedSelect = document.querySelector('#speed');

// Ensure clean initial state
document.addEventListener('DOMContentLoaded', ()=>{
  if (gantt) gantt.innerHTML = "";
  if (timeLabels) timeLabels.innerHTML = "";
  // Clamp number inputs to their min attribute on user input
  document.addEventListener('input', (e)=>{
    const t = e.target;
    if (t && t.tagName === 'INPUT' && t.type === 'number') {
      const minAttr = t.getAttribute('min');
      const minVal = (minAttr !== null) ? parseFloat(minAttr) : null;
      const current = parseFloat(t.value);
      if (!isNaN(current) && minVal !== null && current < minVal) {
        t.value = String(minVal);
      }
    }
  });
});

algoSelect.addEventListener("change", updateFields);
generateBtn.addEventListener("click", generateProcesses);

function updateFields() {
  const algo = algoSelect.value;
  const priorityHeaders = document.querySelectorAll(".priority-header");
  quantumBox.style.display = (algo === "RR") ? "inline-block" : "none";
  priorityHeaders.forEach(h => h.style.display = (algo === "Priority") ? "table-cell" : "none");
  document.querySelectorAll(".priority-cell").forEach(c => {
    c.style.display = (algo === "Priority") ? "table-cell" : "none";
  });
}

function generateProcesses() {
  const numRaw = document.getElementById("numProcesses").value;
  const num = parseInt(numRaw);
  if (isNaN(num) || num < 1) {
    alert("Number of Processes must be a positive integer (≥ 1).");
    return;
  }
  processTable.innerHTML = "";
  for (let i = 1; i <= num; i++) {
    const row = processTable.insertRow();
    row.innerHTML = `
      <td>P${i}</td>
      <td><input type="number" min="0" placeholder="Arrival Time"></td>
      <td><input type="number" min="1" placeholder="Burst Time"></td>
      <td class="priority-cell" style="display:${algoSelect.value === 'Priority' ? 'table-cell' : 'none'}">
        <input type="number" min="1" placeholder="Priority">
      </td>
    `;
  }
}

document.getElementById("run").onclick = async () => {
  const algo = algoSelect.value;
  const quantumInput = document.getElementById("quantum");
  const quantumParsed = parseInt(quantumInput.value);
  const quantum = (algo === 'RR') ? (isNaN(quantumParsed) ? NaN : quantumParsed) : 2;
  const processes = [];
  if (algo === 'RR') {
    if (isNaN(quantum) || quantum < 1) {
      alert("For Round Robin, Time Quantum must be a positive integer (≥ 1).");
      return;
    }
  }
  for (let r of processTable.rows) {
    const name = r.cells[0].innerText;
    const arrival = parseInt(r.cells[1].children[0].value);
    const burst = parseInt(r.cells[2].children[0].value);
    const priorityCell = r.cells[3]?.children[0];
    const priority = priorityCell ? parseInt(priorityCell.value) : 1;
    if (isNaN(arrival) || arrival < 0) {
      alert(`${name}: Arrival Time must be an integer ≥ 0.`);
      return;
    }
    if (isNaN(burst) || burst < 1) {
      alert(`${name}: Burst Time must be a positive integer (≥ 1).`);
      return;
    }
    if (algo === 'Priority' && (isNaN(priority) || priority < 1)) {
      alert(`${name}: Priority must be a positive integer (≥ 1).`);
      return;
    }
    processes.push({ name, arrival, burst, priority, remaining: burst });
  }
  if (processes.length === 0) {
    alert("Please generate and fill at least one process.");
    return;
  }
  await simulate(algo, processes, quantum);
};

async function simulate(algo, processes, quantum) {
  if (gantt) gantt.innerHTML = "";
  if (timeLabels) timeLabels.innerHTML = "";
  metrics.innerHTML = "";
  queueDiv.style.display = "none";

  let timeline = [];
  let time = 0;
  // Queue playback events for time-synced visualization (only used by RR)
  const queueEvents = [];

  if (algo === "FCFS") {
    processes.sort((a,b)=>a.arrival-b.arrival);
    for (let p of processes) {
      if (time < p.arrival) {
        // Optional: record idle time to visualize gaps
        timeline.push({ name:"IDLE", start: time, end: p.arrival });
        time = p.arrival;
      }
      timeline.push({ name:p.name, start:time, end:time+p.burst });
      time += p.burst;
    }
  } else if (algo === "SJF") {
    let completed = new Set();
    while (completed.size < processes.length) {
      let available = processes.filter(p=>!completed.has(p)&&p.arrival<=time);
      if(available.length===0){
        // jump to next arrival and show idle
        const next = Math.min(...processes.filter(p=>!completed.has(p)).map(p=>p.arrival));
        if (time < next) timeline.push({ name:"IDLE", start: time, end: next });
        time = next;
        continue;
      }
      available.sort((a,b)=>a.burst-b.burst || a.arrival-b.arrival);
      let p=available[0];
      timeline.push({name:p.name,start:time,end:time+p.burst});
      time+=p.burst;
      completed.add(p);
    }
  } else if (algo === "Priority") {
    let completed = new Set();
    while (completed.size < processes.length) {
      let available = processes.filter(p=>!completed.has(p)&&p.arrival<=time);
      if(available.length===0){
        const next = Math.min(...processes.filter(p=>!completed.has(p)).map(p=>p.arrival));
        if (time < next) timeline.push({ name:"IDLE", start: time, end: next });
        time = next;
        continue;
      }
      available.sort((a,b)=>a.priority-b.priority || a.arrival-b.arrival);
      let p=available[0];
      timeline.push({name:p.name,start:time,end:time+p.burst});
      time+=p.burst;
      completed.add(p);
    }
  } else if (algo === "RR") {
  queueDiv.style.display = "block";

  const arrived = [...processes].sort((a,b)=>a.arrival-b.arrival);
  let idx = 0;                 // next unseen arrival index
  let queue = [];

  if (arrived.length === 0) {
    // nothing to do
  } else {
    // start from first arrival
    time = arrived[0].arrival;

    // enqueue all processes that arrive at or before start time
    while (idx < arrived.length && arrived[idx].arrival <= time) {
      queue.push(arrived[idx++]);
    }
    // record initial queue snapshot at the start time
    queueEvents.push({ at: time, names: queue.map(p=>p.name) });

    while (queue.length > 0 || idx < arrived.length) {

      if (queue.length === 0) {
        // CPU idle until next arrival
        const nextArrival = arrived[idx].arrival;
        if (time < nextArrival) {
          timeline.push({ name: "IDLE", start: time, end: nextArrival });
        }
        time = nextArrival;

        // enqueue everything that has now arrived
        while (idx < arrived.length && arrived[idx].arrival <= time) {
          queue.push(arrived[idx++]);
        }
        // snapshot after idle jump
        queueEvents.push({ at: time, names: queue.map(p=>p.name) });
        continue;
      }

      // Dequeue head
      const p = queue.shift();

      const exec = Math.min(p.remaining, quantum);
      timeline.push({ name: p.name, start: time, end: time + exec });
      time += exec;
      p.remaining -= exec;

      // Enqueue any new arrivals that showed up during this quantum
      let newEnqueued = false;
      while (idx < arrived.length && arrived[idx].arrival <= time) {
        queue.push(arrived[idx++]);
        newEnqueued = true;
      }

      // If current process not finished, put it at the tail
      if (p.remaining > 0) {
        queue.push(p);
      }
      // snapshot after each time slice completes (state after requeue if any)
      queueEvents.push({ at: time, names: queue.map(q=>q.name) });
    }
  }
}



  // ---- Gantt chart ----
  if (!timeline.length) {
    metrics.innerHTML = `<p>No timeline to render.</p>`;
    return;
  }

  const totalTime = timeline[timeline.length-1].end;
  if (gantt && timeLabels) {
    const palette = ["#60a5fa","#34d399","#f472b6","#fbbf24","#a78bfa","#fb7185","#4ade80","#38bdf8","#f59e0b","#22d3ee"];
    const processNames = [...new Set(timeline.map(t=>t.name).filter(n=>n!=="IDLE"))];
    const colorByProcess = Object.fromEntries(processNames.map((n,i)=>[n, palette[i % palette.length]]));
    const unitWidthPercent = 100 / Math.max(1,totalTime);
    gantt.style.setProperty('--unit', unitWidthPercent + '%');

    // map UI speed to ms-per-unit
    const speed = (speedSelect && speedSelect.value) || 'normal';
    const msPerUnit = speed === 'slow' ? 700 : speed === 'fast' ? 260 : 500;
    let accumulatedMs = 0;
    const ganttWidth = Math.max(1, gantt.clientWidth);

    // Helper to convert a timeline time to playback ms relative to first start
    const baseStart = timeline[0]?.start ?? 0;
    const toMs = (t) => Math.max(0, (t - baseStart) * msPerUnit);

    // Precompute last segment index per process for completion labels (ignore IDLE)
    const lastIndexByProcess = {};
    timeline.forEach((seg, idx) => { if (seg.name!=="IDLE") lastIndexByProcess[seg.name] = idx; });

    for (let idx = 0; idx < timeline.length; idx++) {
      const t = timeline[idx];
      const leftPxRaw = (t.start / totalTime) * ganttWidth;
      const widthPxRaw = ((t.end - t.start) / totalTime) * ganttWidth;
      const leftPx = Math.max(0, Math.round(leftPxRaw));
      const maxWidth = Math.max(0, ganttWidth - leftPx);
      const finalWidthPx = Math.max(0, Math.min(Math.round(widthPxRaw), maxWidth));
      const segMs = Math.max(0, (t.end - t.start) * msPerUnit);

      const div = document.createElement("div");
      div.className = "block" + (t.name==="IDLE" ? " idle" : "");
      div.style.left = `${leftPx}px`;
      div.style.width = `0px`;
      div.style.backgroundColor = (t.name==="IDLE") ? "#e5e7eb" : (colorByProcess[t.name] || "#cbd5e1");
      div.title = `${t.name}: ${t.start} → ${t.end} (Δ ${t.end - t.start})`;
      div.style.transition = `width ${segMs}ms linear, opacity 180ms ease`;

      const labelEl = document.createElement("span");
      labelEl.className = "block-label";
      labelEl.textContent = (t.name==="IDLE") ? "Idle" : t.name;
      div.appendChild(labelEl);

      // Show start time on every non-idle segment
      if (t.name !== "IDLE") {
        const startEl = document.createElement("span");
        startEl.className = "start-time";
        startEl.textContent = t.start;
        div.appendChild(startEl);
      }

      if (t.name!=="IDLE" && lastIndexByProcess[t.name] === idx) {
        const endEl = document.createElement("span");
        endEl.className = "end-time";
        endEl.textContent = t.end;
        div.appendChild(endEl);
      }
      gantt.appendChild(div);

      setTimeout(() => {
        div.classList.add('active');
        div.style.opacity = '1';
        div.style.width = `${finalWidthPx}px`;
        setTimeout(() => { div.classList.remove('active'); }, segMs);
      }, accumulatedMs);

      // Flash the running chip in queue at the start of each non-idle segment
      if (t.name !== "IDLE") {
        setTimeout(() => {
          flashRunningChip(t.name);
        }, accumulatedMs);
      }
      accumulatedMs += segMs;
    }

    // Schedule queue snapshots to be displayed in sync with playback
    if (queueEvents.length) {
      // Ensure queue container is visible
      queueDiv.style.display = "block";
      queueEvents.forEach(evt => {
        const when = toMs(evt.at);
        setTimeout(() => updateQueueFromNames(evt.names), when);
      });
    }

    // No static ticks: rely on hover tooltips for start/end times
    timeLabels.innerHTML = "";

    await sleep((timeline[timeline.length-1].end - (timeline[0]?.start ?? 0)) * msPerUnit + 50);
  }

  // ---- Metrics ----
  let waiting = {}, turnaround = {};
  for (let p of processes) {
    const segments = timeline.filter(t=>t.name===p.name);
    if (!segments.length) {
      waiting[p.name] = 0;
      turnaround[p.name] = 0;
      continue;
    }
    const finish = segments[segments.length-1].end;
    turnaround[p.name] = finish - p.arrival;
    waiting[p.name] = turnaround[p.name] - p.burst; // valid for preemptive & non-preemptive
  }
  const awt = (Object.values(waiting).reduce((a,b)=>a+b,0)/processes.length).toFixed(2);
  const att = (Object.values(turnaround).reduce((a,b)=>a+b,0)/processes.length).toFixed(2);
  // Build per-process table
  const rows = processes.map(p => {
    const segments = timeline.filter(t=>t.name===p.name);
    const completion = segments.length ? segments[segments.length-1].end : 0;
    const tat = turnaround[p.name] || 0;
    const wt = waiting[p.name] || 0;
    return `<tr>
      <td>${p.name}</td>
      <td>${p.arrival}</td>
      <td>${p.burst}</td>
      <td>${completion}</td>
      <td>${wt}</td>
      <td>${tat}</td>
    </tr>`;
  }).join("");

  metrics.innerHTML = `
    <div style="overflow-x:auto;">
      <table style="margin:auto; min-width: 540px; border-collapse: collapse;">
        <thead>
          <tr>
            <th>Process</th>
            <th>Arrival</th>
            <th>Burst</th>
            <th>Completion</th>
            <th>Waiting</th>
            <th>Turnaround</th>
          </tr>
        </thead>
        <tbody>
          ${rows}
        </tbody>
      </table>
    </div>
    <p>Average Waiting Time: <b>${awt}</b></p>
    <p>Average Turnaround Time: <b>${att}</b></p>
  `;
}

function updateQueue(queue) {
  if (!queueDiv) return;
  // Show a dash when empty, to make “no ready tasks” obvious
  const chips = queue.length
    ? queue.map(p => `<span>${p.name}</span>`).join("")
    : `<span class="empty-chip">—</span>`;

  queueDiv.innerHTML = `<strong>Ready Queue:</strong> ${chips}`;
}


// Render queue from array of names (playback snapshots)
function updateQueueFromNames(names) {
  if (!queueDiv) return;
  const chips = (names && names.length)
    ? names.map(n => `<span>${n}</span>`).join("")
    : `<span class="empty-chip">—</span>`;
  queueDiv.innerHTML = `<strong>Ready Queue:</strong> ${chips}`;
}

// Briefly highlight a chip in the queue as it starts running
function flashRunningChip(name) {
  if (!queueDiv) return;
  const spans = Array.from(queueDiv.querySelectorAll('span'));
  const chip = spans.find(s => s.textContent === name);
  if (!chip) return;
  chip.classList.add('running');
  setTimeout(() => chip.classList.remove('running'), 180);
}



// Sleep helper used to wait for the animation before showing metrics
function sleep(ms){ return new Promise(resolve => setTimeout(resolve, ms)); }
