import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";

type Task = {
  id: string;
  type: string;
  status: string;
  application_id: string;
  due_at: string;
  title?: string;
};

function getTodayRange() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return {
    start: start.toISOString(),
    end: end.toISOString(),
  };
}

export default function TodayDashboard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  //------------------------------
  // Fetch today's tasks
  //------------------------------
  async function fetchTasks() {
    setLoading(true);
    setError(null);

    try {
      const { start, end } = getTodayRange();

      const { data, error } = await supabase
        .from("tasks")
        .select("*")
        .eq("status", "open")
        .gte("due_at", start)
        .lt("due_at", end)
        .order("due_at", { ascending: true });

      if (error) {
        console.error(error);
        setError("Failed to load tasks");
        setTasks([]);
        return;
      }

      setTasks(data ?? []);
    } catch (err: any) {
      console.error(err);
      setError("Failed to load tasks");
    } finally {
      setLoading(false);
    }
  }

  //------------------------------
  // Mark task as complete
  //------------------------------
  async function markComplete(id: string) {
    try {
      setUpdatingId(id);
      const { error } = await supabase
        .from("tasks")
        .update({ status: "completed", updated_at: new Date().toISOString() })
        .eq("id", id);

      if (error) {
        console.error(error);
        alert("Failed to update task");
        return;
      }

      // Re-fetch tasks after update
      await fetchTasks();
    } catch (err: any) {
      console.error(err);
      alert("Failed to update task");
    } finally {
      setUpdatingId(null);
    }
  }

  useEffect(() => {
    fetchTasks();
  }, []);

  if (loading) return <div>Loading tasks...</div>;
  if (error) return <div style={{ color: "red" }}>{error}</div>;

  // Render today's tasks
  return (
    <main style={{ padding: "1.5rem" }}>
      <h1>Today&apos;s Tasks</h1>
      {tasks.length === 0 && <p>No tasks due today 🎉</p>}

      {tasks.length > 0 && (
        <table style={{ borderCollapse: "collapse", marginTop: "1rem" }}>
          <thead>
            <tr>
              <th style={{ padding: "0.5rem", borderBottom: "1px solid #ccc" }}>Title</th>
              <th style={{ padding: "0.5rem", borderBottom: "1px solid #ccc" }}>Type</th>
              <th style={{ padding: "0.5rem", borderBottom: "1px solid #ccc" }}>Application</th>
              <th style={{ padding: "0.5rem", borderBottom: "1px solid #ccc" }}>Due At</th>
              <th style={{ padding: "0.5rem", borderBottom: "1px solid #ccc" }}>Status</th>
              <th style={{ padding: "0.5rem", borderBottom: "1px solid #ccc" }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((t) => (
              <tr key={t.id}>
                <td style={{ padding: "0.5rem", borderBottom: "1px solid #eee" }}>
                  {t.title ?? "Task"}
                </td>
                <td style={{ padding: "0.5rem", borderBottom: "1px solid #eee" }}>
                  {t.type}
                </td>
                <td style={{ padding: "0.5rem", borderBottom: "1px solid #eee" }}>
                  {t.application_id}
                </td>
                <td style={{ padding: "0.5rem", borderBottom: "1px solid #eee" }}>
                  {new Date(t.due_at).toLocaleString()}
                </td>
                <td style={{ padding: "0.5rem", borderBottom: "1px solid #eee" }}>
                  {t.status}
                </td>
                <td style={{ padding: "0.5rem", borderBottom: "1px solid #eee" }}>
                  {t.status !== "completed" && (
                    <button
                      onClick={() => markComplete(t.id)}
                      disabled={updatingId === t.id}
                    >
                      {updatingId === t.id ? "Updating..." : "Mark Complete"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
