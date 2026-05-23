# CPU Scheduling Algorithm Visualizer

A fully interactive and animated simulation tool for visualizing CPU Scheduling Algorithms used in Operating Systems. This project helps students easily understand how different scheduling methods affect process execution and performance metrics.

---

## 📌 Abstract

In modern multitasking operating systems, an efficient CPU scheduling mechanism is essential to optimize process execution, reduce waiting time, and improve overall system performance. This project presents a visual simulation of major CPU scheduling algorithms using an interactive web-based interface. The tool enables learners to input processes dynamically, visualize real-time execution using animated Gantt charts, and evaluate performance metrics such as Waiting Time and Turnaround Time. Through this project, complex scheduling behavior becomes easier to analyze and compare.

---

## 🎯 Project Objective

To simulate and compare various CPU Scheduling techniques by visually displaying:
- Execution timeline through **Gantt Charts**
- Dynamic **Ready Queue** operations
- CPU Idle periods
- Performance metrics:
  - Waiting Time
  - Turnaround Time
  - Completion Time
  - Average WT & TAT

This tool enhances conceptual understanding through **real-time animated visualization**.

---

## 🧠 Implemented Scheduling Algorithms

### 1️⃣ First-Come, First-Served (FCFS)
A simple non-preemptive technique where the CPU executes processes in the order they arrive. Although easy to implement, it can lead to the convoy effect where short processes wait behind long ones, resulting in higher average waiting time.

### 2️⃣ Shortest Job First (SJF)
A non-preemptive algorithm that selects the process with the smallest burst time next. It minimizes average waiting time and improves efficiency, but longer processes may suffer from starvation if shorter ones keep arriving.

### 3️⃣ Priority Scheduling
A non-preemptive scheduling method where each process is assigned a priority value, and the CPU selects the highest-priority job first (lower number = higher priority). While it allows critical tasks to execute earlier, low-priority processes may face indefinite blocking or starvation without aging techniques.

### 4️⃣ Round Robin (RR)
A preemptive scheduling strategy designed for time-sharing systems. Each process receives the CPU for a fixed time quantum and is then rotated back into the ready queue if incomplete. This guarantees fairness and quick response times but requires an optimal quantum to balance efficiency vs. context-switch overhead.

---

## 🚀 Features

- Smooth & modern **UI with CSS animations**
- Adjustable **Time Quantum** for RR
- **Speed Modes**: Slow / Normal / Fast
- Automatic calculation of:
  - Completion Time
  - Turnaround Time
  - Waiting Time
  - Average TAT & WT
- Ready queue visualization and highlighting
- CPU idle time clearly represented
- Input validation and error handling

---

## 📐 System Design & Implementation

### 📁 Project Folder Structure

📦 CPU Scheduling Visualizer
├── index.html → User Interface Layout
├── style.css → Styling & Animations
└── script.js → Scheduling Logic + Visualization + Metrics Calculation


### Architecture Summary
- **HTML5** for UI structure  
- **CSS3** for styling & smooth animations  
- **JavaScript (ES6)** for scheduling logic, timelines, and dynamic rendering  

---

## 🔁 Workflow / Simulation Steps

1️⃣ User selects scheduling algorithm  
2️⃣ Inputs process details  
3️⃣ JavaScript validates input  
4️⃣ Timeline is generated based on selected algorithm  
5️⃣ Gantt Chart animates CPU execution  
6️⃣ Queue animation displays process flow  
7️⃣ Metrics are calculated and shown

---

## 📊 Performance Analysis Output

The simulation computes:
- **Completion Time**
- **Turnaround Time (TAT)**
- **Waiting Time (WT)**
- **Average WT & Average TAT**

These metrics are vital for evaluating **fairness, responsiveness, throughput, and CPU utilization** among different scheduling methods.

---

## 🖥️ How to Use

1. Download/Clone the repository  
2. Ensure all files are in the same folder  
3. Open `index.html` in any modern browser  
4. Provide input → Click **Run**  
5. Observe execution animation and results

No installations or dependencies required — **100% client-side**.

---

## 📌 Learning Outcomes

- Understand how CPU scheduling impacts performance
- Identify starvation, blocking, and convoy effects
- Compare real differences between algorithms visually
- Hands-on learning of core **Operating System** concepts

---

## 🚧 Future Enhancements

- Support **Preemptive Priority** & **SRTF (Preemptive SJF)**
- Export results as **CSV / PDF**
- Add **dark mode** and improved color legend
- Add real-time throughput & CPU utilization stats
- Allow drag-drop process ordering

---

## 🏁 Conclusion

This project successfully demonstrates real-time visualization of CPU scheduling algorithms and highlights performance differences through practical implementation. It acts as an effective educational tool for understanding theoretical OS concepts through an interactive and engaging interface.



