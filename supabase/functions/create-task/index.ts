// LearnLynk Tech Test - Task 3: Edge Function create-task

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

type CreateTaskPayload = {
  application_id: string;
  task_type: string;
  due_at: string;
  title?: string; // optional
};

const VALID_TYPES = ["call", "email", "review"];

serve(async (req: Request) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const body = (await req.json()) as Partial<CreateTaskPayload>;
    const { application_id, task_type, due_at, title } = body;

    //------------------------------
    // 1. Validate Required Fields
    //------------------------------
    if (!application_id || !task_type || !due_at) {
      return new Response(JSON.stringify({ error: "Missing required fields" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    //------------------------------
    // 2. Validate task type
    //------------------------------
    if (!VALID_TYPES.includes(task_type)) {
      return new Response(JSON.stringify({ error: "Invalid task type" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    //------------------------------
    // 3. Validate due date
    //------------------------------
    const dueDate = new Date(due_at);
    const now = new Date();

    if (isNaN(dueDate.getTime()) || dueDate <= now) {
      return new Response(JSON.stringify({ error: "due_at must be a future date" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    //------------------------------
    // 4. Insert task
    //------------------------------
    const { data, error } = await supabase
      .from("tasks")
      .insert({
        application_id,
        type: task_type,
        due_at,
        tenant_id: crypto.randomUUID(),        // for test, replace with JWT later
        title: title ?? "New Task",            // default title if not provided
      })
      .select()
      .single();

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    //------------------------------
    // 5. Broadcast Realtime Event
    //------------------------------
    await supabase
      .channel("task-events")
      .send({
        type: "task.created",
        task_id: data.id,
      });

    //------------------------------
    // 6. Return success response
    //------------------------------
    return new Response(
      JSON.stringify({
        success: true,
        task_id: data.id,
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );

  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
});
