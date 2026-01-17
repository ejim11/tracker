"use client";

import React, { useState, useEffect } from "react";
import {
  CheckCircle2,
  Circle,
  Calendar,
  TrendingUp,
  Target,
  Flame,
} from "lucide-react";

interface Task {
  task: string;
  done: boolean;
}

interface DayEntry {
  date: string;
  kenkeputa: Task;
  learning: Task;
  sideProject: Task;
}

export default function Top3Tracker() {
  const [entries, setEntries] = useState<DayEntry[]>([]);
  const [todayEntry, setTodayEntry] = useState<DayEntry | null>(null);
  const [kenkeputa, setKenkeputa] = useState<string>("");
  const [learning, setLearning] = useState<string>("");
  const [sideProject, setSideProject] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    loadFromLocalStorage();
  }, []);

  const loadFromLocalStorage = () => {
    try {
      const storedEntries = localStorage.getItem("top3-tracker-entries");
      if (storedEntries) {
        const parsedEntries: DayEntry[] = JSON.parse(storedEntries);
        parsedEntries.sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
        );
        setEntries(parsedEntries);

        const today = new Date().toISOString().split("T")[0];
        const todayData = parsedEntries.find((e) => e.date === today);
        if (todayData) {
          setTodayEntry(todayData);
          setKenkeputa(todayData.kenkeputa.task);
          setLearning(todayData.learning.task);
          setSideProject(todayData.sideProject.task);
        }
      }
    } catch (error) {
      console.error("Error loading from localStorage:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveToLocalStorage = (updatedEntries: DayEntry[]) => {
    try {
      localStorage.setItem(
        "top3-tracker-entries",
        JSON.stringify(updatedEntries),
      );
    } catch (error) {
      console.error("Error saving to localStorage:", error);
    }
  };

  const saveToday = () => {
    const today = new Date().toISOString().split("T")[0];
    const entry: DayEntry = {
      date: today,
      kenkeputa: { task: kenkeputa, done: todayEntry?.kenkeputa.done || false },
      learning: { task: learning, done: todayEntry?.learning.done || false },
      sideProject: {
        task: sideProject,
        done: todayEntry?.sideProject.done || false,
      },
    };

    const existingIndex = entries.findIndex((e) => e.date === today);
    let updatedEntries: DayEntry[];

    if (existingIndex !== -1) {
      updatedEntries = [...entries];
      updatedEntries[existingIndex] = entry;
    } else {
      updatedEntries = [entry, ...entries];
    }

    setTodayEntry(entry);
    setEntries(updatedEntries);
    saveToLocalStorage(updatedEntries);
  };

  const toggleDone = (category: keyof Omit<DayEntry, "date">) => {
    if (!todayEntry) return;

    const today = new Date().toISOString().split("T")[0];
    const updated: DayEntry = {
      ...todayEntry,
      [category]: { ...todayEntry[category], done: !todayEntry[category].done },
    };

    const existingIndex = entries.findIndex((e) => e.date === today);
    const updatedEntries = [...entries];
    updatedEntries[existingIndex] = updated;

    setTodayEntry(updated);
    setEntries(updatedEntries);
    saveToLocalStorage(updatedEntries);
  };

  const getStreak = (): number => {
    let streak = 0;
    const sortedEntries = [...entries].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );

    for (const entry of sortedEntries) {
      const allDone =
        entry.kenkeputa.done && entry.learning.done && entry.sideProject.done;
      if (allDone) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  };

  const getCompletionRate = (): number => {
    if (entries.length === 0) return 0;
    const last7 = entries.slice(0, 7);
    const totalTasks = last7.length * 3;
    const completedTasks = last7.reduce((sum, entry) => {
      return (
        sum +
        (entry.kenkeputa.done ? 1 : 0) +
        (entry.learning.done ? 1 : 0) +
        (entry.sideProject.done ? 1 : 0)
      );
    }, 0);
    return Math.round((completedTasks / totalTasks) * 100);
  };

  const formatDate = (dateStr: string): string => {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (dateStr === today.toISOString().split("T")[0]) return "Today";
    if (dateStr === yesterday.toISOString().split("T")[0]) return "Yesterday";

    const options: Intl.DateTimeFormatOptions = {
      month: "short",
      day: "numeric",
      weekday: "short",
    };
    return date.toLocaleDateString("en-US", options);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  const streak = getStreak();
  const completionRate = getCompletionRate();
  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">
            Daily Top 3 Tracker
          </h1>
          <p className="text-purple-200">
            Kenkeputa • Learning • Side Projects
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-white/10 backdrop-blur-lg rounded-lg p-4 border border-white/20">
            <div className="flex items-center gap-2 mb-2">
              <Flame className="text-orange-400" size={20} />
              <span className="text-purple-200 text-sm">Streak</span>
            </div>
            <div className="text-3xl font-bold text-white">{streak}</div>
            <div className="text-xs text-purple-300">perfect days</div>
          </div>

          <div className="bg-white/10 backdrop-blur-lg rounded-lg p-4 border border-white/20">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="text-green-400" size={20} />
              <span className="text-purple-200 text-sm">7-Day Rate</span>
            </div>
            <div className="text-3xl font-bold text-white">
              {completionRate}%
            </div>
            <div className="text-xs text-purple-300">completion</div>
          </div>

          <div className="bg-white/10 backdrop-blur-lg rounded-lg p-4 border border-white/20">
            <div className="flex items-center gap-2 mb-2">
              <Target className="text-blue-400" size={20} />
              <span className="text-purple-200 text-sm">Total Days</span>
            </div>
            <div className="text-3xl font-bold text-white">
              {entries.length}
            </div>
            <div className="text-xs text-purple-300">tracked</div>
          </div>
        </div>

        {/* Today's Priorities */}
        <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6 mb-6 border border-white/20">
          <div className="flex items-center gap-2 mb-6">
            <Calendar className="text-purple-300" size={24} />
            <h2 className="text-2xl font-bold text-white">
              Today&apos;s Top 3
            </h2>
          </div>

          <div className="space-y-4">
            {/* Kenkeputa */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-purple-200 flex items-center gap-2">
                <span className="w-2 h-2 bg-blue-400 rounded-full"></span>
                Kenkeputa (Main Work)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={kenkeputa}
                  onChange={(e) => setKenkeputa(e.target.value)}
                  placeholder="e.g., Complete authentication module"
                  className="flex-1 px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-purple-300/50 focus:outline-none focus:border-purple-400"
                />
                {todayEntry && (
                  <button
                    onClick={() => toggleDone("kenkeputa")}
                    className="px-4 py-3 rounded-lg hover:bg-white/10 transition-colors"
                    aria-label="Toggle Kenkeputa completion"
                  >
                    {todayEntry.kenkeputa.done ? (
                      <CheckCircle2 className="text-green-400" size={24} />
                    ) : (
                      <Circle className="text-white/30" size={24} />
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* Learning */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-purple-200 flex items-center gap-2">
                <span className="w-2 h-2 bg-green-400 rounded-full"></span>
                Learning
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={learning}
                  onChange={(e) => setLearning(e.target.value)}
                  placeholder="e.g., TypeScript course - Generics chapter"
                  className="flex-1 px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-purple-300/50 focus:outline-none focus:border-purple-400"
                />
                {todayEntry && (
                  <button
                    onClick={() => toggleDone("learning")}
                    className="px-4 py-3 rounded-lg hover:bg-white/10 transition-colors"
                    aria-label="Toggle Learning completion"
                  >
                    {todayEntry.learning.done ? (
                      <CheckCircle2 className="text-green-400" size={24} />
                    ) : (
                      <Circle className="text-white/30" size={24} />
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* Side Project */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-purple-200 flex items-center gap-2">
                <span className="w-2 h-2 bg-orange-400 rounded-full"></span>
                Side Project
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={sideProject}
                  onChange={(e) => setSideProject(e.target.value)}
                  placeholder="e.g., Bodi app - implement workout tracker"
                  className="flex-1 px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-purple-300/50 focus:outline-none focus:border-purple-400"
                />
                {todayEntry && (
                  <button
                    onClick={() => toggleDone("sideProject")}
                    className="px-4 py-3 rounded-lg hover:bg-white/10 transition-colors"
                    aria-label="Toggle Side Project completion"
                  >
                    {todayEntry.sideProject.done ? (
                      <CheckCircle2 className="text-green-400" size={24} />
                    ) : (
                      <Circle className="text-white/30" size={24} />
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={saveToday}
            className="w-full mt-6 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all"
          >
            {todayEntry
              ? "Update Today's Priorities"
              : "Set Today's Priorities"}
          </button>
        </div>

        {/* History */}
        <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6 border border-white/20">
          <h2 className="text-2xl font-bold text-white mb-4">History</h2>

          {entries.length === 0 ? (
            <p className="text-purple-200 text-center py-8">
              No entries yet. Set your first Top 3 above!
            </p>
          ) : (
            <div className="space-y-3">
              {entries.slice(0, 10).map((entry) => {
                const allDone =
                  entry.kenkeputa.done &&
                  entry.learning.done &&
                  entry.sideProject.done;
                const isToday = entry.date === today;

                return (
                  <div
                    key={entry.date}
                    className={`p-4 rounded-lg border ${
                      isToday
                        ? "bg-purple-500/20 border-purple-400"
                        : allDone
                          ? "bg-green-500/10 border-green-500/30"
                          : "bg-white/5 border-white/10"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-semibold text-purple-200">
                        {formatDate(entry.date)}
                      </span>
                      {allDone && (
                        <span className="text-xs bg-green-500/20 text-green-300 px-2 py-1 rounded">
                          Perfect Day
                        </span>
                      )}
                    </div>

                    <div className="space-y-2 text-sm">
                      <div className="flex items-start gap-2">
                        {entry.kenkeputa.done ? (
                          <CheckCircle2
                            className="text-green-400 flex-shrink-0 mt-0.5"
                            size={16}
                          />
                        ) : (
                          <Circle
                            className="text-white/30 flex-shrink-0 mt-0.5"
                            size={16}
                          />
                        )}
                        <span
                          className={
                            entry.kenkeputa.done
                              ? "text-white"
                              : "text-purple-300/70"
                          }
                        >
                          {entry.kenkeputa.task || "No task set"}
                        </span>
                      </div>

                      <div className="flex items-start gap-2">
                        {entry.learning.done ? (
                          <CheckCircle2
                            className="text-green-400 flex-shrink-0 mt-0.5"
                            size={16}
                          />
                        ) : (
                          <Circle
                            className="text-white/30 flex-shrink-0 mt-0.5"
                            size={16}
                          />
                        )}
                        <span
                          className={
                            entry.learning.done
                              ? "text-white"
                              : "text-purple-300/70"
                          }
                        >
                          {entry.learning.task || "No task set"}
                        </span>
                      </div>

                      <div className="flex items-start gap-2">
                        {entry.sideProject.done ? (
                          <CheckCircle2
                            className="text-green-400 flex-shrink-0 mt-0.5"
                            size={16}
                          />
                        ) : (
                          <Circle
                            className="text-white/30 flex-shrink-0 mt-0.5"
                            size={16}
                          />
                        )}
                        <span
                          className={
                            entry.sideProject.done
                              ? "text-white"
                              : "text-purple-300/70"
                          }
                        >
                          {entry.sideProject.task || "No task set"}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Tips */}
        <div className="mt-6 p-4 bg-white/5 rounded-lg border border-white/10">
          <p className="text-sm text-purple-200">
            <span className="font-semibold">💡 Pro Tip:</span> Set your Top 3
            during your 7:15-7:30am morning routine. Check them off throughout
            the day. Update during your 4pm wrap-up time.
          </p>
        </div>
      </div>
    </div>
  );
}
