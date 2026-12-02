
import { useMemo, useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import type { Doc } from "../convex/_generated/dataModel";

import {
  Bell, Search, Plus, Home, CheckSquare,
  BriefcaseBusiness, Wallet, MoreHorizontal,
  ArrowUpRight, ArrowDownRight, CalendarDays,
  Copy, ChevronRight, NotebookPen, CircleCheck,
  Circle, CreditCard, ShoppingBag, Users, Settings,
  TrendingUp, Sparkles, X
} from "lucide-react";

type Page = "Home" | "Tasks" | "Work" | "Money" | "Notes" | "More";
type Task = Doc<"tasks">;

const nav = [
  { label: "Home" as Page, icon: Home },
  { label: "Tasks" as Page, icon: CheckSquare },
  { label: "Work" as Page, icon: BriefcaseBusiness },
  { label: "Money" as Page, icon: Wallet },
  { label: "More" as Page, icon: MoreHorizontal }
];

export default function App() {
  const [page, setPage] = useState<Page>("Home");
  const [adding, setAdding] = useState(false);
  const [value, setValue] = useState("");
  const [search, setSearch] = useState(false);

  // Convex database connection
  const tasksFromDB = useQuery(api.tasks.list);
  const tasks = tasksFromDB ?? [];

  const createTask = useMutation(api.tasks.create);
  const setCompleted = useMutation(api.tasks.setCompleted);

  const [saving, setSaving] = useState(false);

  const done = useMemo(
    () => tasks.filter(t => t.completed).length,
    [tasks]
  );

  const pending = tasks.length - done;

  const toggle = async (id: Task["_id"], completed: boolean) => {
    try {
      await setCompleted({ id, completed: !completed });
    } catch (error) {
      console.error("Could not update task:", error);
      alert("Unable to update task. Please try again.");
    }
  };

  const add = async () => {
    if (!value.trim() || saving) return;

    setSaving(true);

    try {
      await createTask({
        title: value.trim(),
        category: "Personal"
      });

      setValue("");
      setAdding(false);
    } catch (error) {
      console.error("Could not create task:", error);
      alert("Unable to save task. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const taskList = (items: Task[]) =>
    items.slice(0, 3).map(task => (
      <TaskRow
        key={task._id}
        task={task}
        toggle={toggle}
      />
    ));

  return (
    <div className="min-h-screen bg-[#f8f7fc] pb-24 text-[#20213a]">
      <main className="mx-auto max-w-[760px] px-4 sm:px-6">

        {/* HEADER */}
        <header className="flex items-center justify-between py-5">
          <button
            onClick={() => setPage("Home")}
            className="flex items-center gap-2.5"
          >
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#7028d8] text-white">
              <Sparkles size={21} />
            </span>

            <span className="text-left">
              <b className="block text-lg">MyLife</b>
              <small className="text-[10px] uppercase tracking-[.18em] text-[#9896aa]">
                Personal space
              </small>
            </span>
          </button>

          <div className="flex gap-2">
            <button className="icon" onClick={() => setSearch(!search)}>
              <Search size={19} />
            </button>

            <button className="icon relative">
              <Bell size={19} />
              <i className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-pink-500" />
            </button>

            <span className="grid h-9 w-9 place-items-center rounded-full bg-[#eee5ff] font-bold text-[#7028d8]">
              H
            </span>
          </div>
        </header>

        {search && (
          <input
            placeholder="Search tasks, notes, projects..."
            className="mb-4 w-full rounded-xl border bg-white p-3 text-sm outline-none"
          />
        )}

        {/* HOME PAGE */}
        {page === "Home" && (
          <>
            <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#7028d8] to-[#9464e2] p-5 text-white shadow-xl shadow-purple-200/60">
              <p className="text-sm text-white/75">
                Your personal dashboard
              </p>

              <h1 className="mt-2 text-2xl font-bold">
                Good morning! ☀️
              </h1>

              <p className="mt-1 text-sm text-white/80">
                A fresh day to make progress.
              </p>

              <div className="mt-5 flex gap-2 text-xs">
                <span className="rounded-full bg-white/15 px-3 py-1.5">
                  {pending} tasks pending
                </span>
                <span className="rounded-full bg-white/15 px-3 py-1.5">
                  {done} completed
                </span>
              </div>
            </section>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <Metric
                label="Today's tasks"
                value={String(tasks.length)}
                note={`${done} completed`}
                icon={<CheckSquare />}
                tone="purple"
              />

              <Metric
                label="Active projects"
                value="04"
                note="2 due this week"
                icon={<BriefcaseBusiness />}
                tone="blue"
              />

              <Metric
                label="Monthly income"
                value="৳65,000"
                note="This month"
                icon={<ArrowUpRight />}
                tone="green"
              />

              <Metric
                label="Monthly expenses"
                value="৳38,500"
                note="This month"
                icon={<ArrowDownRight />}
                tone="rose"
              />
            </div>

            <section className="mt-7">
              <Heading title="Quick access" />

              <div className="mt-3 grid grid-cols-4 gap-2.5">
                <Quick label="Tasks" icon={<CheckSquare />} click={() => setPage("Tasks")} tone="purple" />
                <Quick label="Work" icon={<BriefcaseBusiness />} click={() => setPage("Work")} tone="blue" />
                <Quick label="Money" icon={<Wallet />} click={() => setPage("Money")} tone="green" />
                <Quick label="Notes" icon={<NotebookPen />} click={() => setPage("Notes")} tone="orange" />
              </div>
            </section>

            <section className="mt-7">
              <Heading
                title="Today's tasks"
                action="View all"
                click={() => setPage("Tasks")}
              />

              <div className="mt-3 rounded-3xl border border-[#eeebf4] bg-white p-3">
                {tasks.length === 0 ? (
                  <EmptyTasks />
                ) : (
                  taskList(tasks)
                )}

                <button
                  onClick={() => setAdding(true)}
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#d9c9f5] py-3 text-sm font-semibold text-[#7028d8]"
                >
                  <Plus size={17} />
                  Add a task
                </button>
              </div>
            </section>

            <section className="mt-7">
              <Heading
                title="Upcoming payments"
                action="View all"
                click={() => setPage("Money")}
              />

              <div className="mt-3 rounded-3xl border border-[#eeebf4] bg-white p-4">
                <Bill name="House rent" date="05 Dec" amount="৳12,000" />
                <Bill name="Internet bill" date="08 Dec" amount="৳1,000" />
              </div>
            </section>

            <section className="mt-7">
              <Heading
                title="Monthly overview"
                action="See report"
                click={() => setPage("Money")}
              />

              <div className="mt-3 rounded-3xl border border-[#eeebf4] bg-white p-4">
                <p className="text-xs text-[#9693a8]">
                  Available balance
                </p>

                <b className="mt-1 block text-2xl">৳26,500</b>

                <div className="mt-4 flex h-2 overflow-hidden rounded-full bg-[#f0eef5]">
                  <div className="w-[63%] bg-[#7a3cdb]" />
                  <div className="w-[37%] bg-[#f3a6b2]" />
                </div>

                <div className="mt-3 flex justify-between text-xs text-[#77758a]">
                  <span>Income <b className="text-[#25243a]">৳65,000</b></span>
                  <span>Expenses <b className="text-[#25243a]">৳38,500</b></span>
                </div>
              </div>
            </section>
          </>
        )}

        {/* OTHER MODULES */}
        {page !== "Home" && (
          <Module
            page={page}
            tasks={tasks}
            toggle={toggle}
            add={() => setAdding(true)}
          />
        )}
      </main>

      {/* BOTTOM NAVIGATION */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#eeeaf5] bg-white/95 px-2 pb-[max(env(safe-area-inset-bottom),8px)] pt-2 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[620px] justify-around">
          {nav.map(({ label, icon: Icon }) => (
            <button
              key={label}
              onClick={() => setPage(label)}
              className={`flex min-w-[58px] flex-col items-center gap-1 rounded-2xl px-3 py-2 text-[10px] font-semibold ${
                page === label
                  ? "bg-[#f1eaff] text-[#7028d8]"
                  : "text-[#9996a9]"
              }`}
            >
              <Icon size={19} />
              {label}
            </button>
          ))}
        </div>
      </nav>

      {/* ADD TASK MODAL */}
      {adding && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/30 p-3 sm:items-center">
          <div className="w-full max-w-md rounded-3xl bg-white p-5">
            <div className="flex justify-between">
              <b className="text-lg">Add a task</b>

              <button onClick={() => setAdding(false)}>
                <X />
              </button>
            </div>

            <input
              autoFocus
              value={value}
              onChange={e => setValue(e.target.value)}
              onKeyDown={e => e.key === "Enter" && add()}
              placeholder="What do you need to do?"
              className="mt-4 w-full rounded-xl border p-3 text-sm"
            />

            <button
              onClick={add}
              disabled={saving || !value.trim()}
              className="mt-3 w-full rounded-xl bg-[#7028d8] py-3 font-bold text-white disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save task"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* METRIC CARD */

function Metric({
  label, value, note, icon, tone
}: {
  label: string;
  value: string;
  note: string;
  icon: React.ReactNode;
  tone: string;
}) {
  const colors: Record<string, string> = {
    purple: "bg-purple-50 text-purple-700",
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    rose: "bg-rose-50 text-rose-600"
  };

  return (
    <div className="rounded-3xl border border-[#eeebf4] bg-white p-4 shadow-sm">
      <span className={`grid h-9 w-9 place-items-center rounded-xl ${colors[tone]}`}>
        {icon}
      </span>

      <p className="mt-3 text-xs text-[#9693a8]">{label}</p>
      <b className="mt-0.5 block text-xl">{value}</b>
      <small className="text-[10px] text-[#aaa7b7]">{note}</small>
    </div>
  );
}

/* SECTION HEADING */

function Heading({
  title, action, click
}: {
  title: string;
  action?: string;
  click?: () => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <h2 className="text-base font-bold">{title}</h2>

      {action && (
        <button onClick={click} className="text-xs font-semibold text-[#7b43d3]">
          {action}
        </button>
      )}
    </div>
  );
}

/* QUICK ACCESS */

function Quick({
  label, icon, click, tone
}: {
  label: string;
  icon: React.ReactNode;
  click: () => void;
  tone: string;
}) {
  const colors: Record<string, string> = {
    purple: "bg-purple-50 text-purple-700",
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    orange: "bg-orange-50 text-orange-600"
  };

  return (
    <button
      onClick={click}
      className="flex flex-col items-center gap-2 rounded-2xl border border-[#eeebf4] bg-white px-1 py-3 shadow-sm"
    >
      <span className={`grid h-10 w-10 place-items-center rounded-xl ${colors[tone]}`}>
        {icon}
      </span>

      <span className="text-[11px] font-semibold">{label}</span>
    </button>
  );
}

/* TASK ROW - CONNECTED TO CONVEX */

function TaskRow({
  task, toggle
}: {
  task: Task;
  toggle: (id: Task["_id"], completed: boolean) => void;
}) {
  return (
    <div className="flex items-center gap-3 border-b border-[#f1eff5] py-3 last:border-0">
      <button
        onClick={() => toggle(task._id, task.completed)}
        className={task.completed ? "text-green-600" : "text-[#b9b4c7]"}
        aria-label={task.completed ? "Mark incomplete" : "Mark completed"}
      >
        {task.completed
          ? <CircleCheck size={20} />
          : <Circle size={20} />
        }
      </button>

      <div className="min-w-0 flex-1">
        <p className={`truncate text-sm font-semibold ${
          task.completed ? "text-gray-400 line-through" : ""
        }`}>
          {task.title}
        </p>

        <p className="mt-1 text-[10px] text-[#a09daf]">
          {task.category} · {task.dueDate || "No due date"}
        </p>
      </div>

      <span className="text-[10px] text-[#aaa7b7]">
        {task.completed ? "Done" : "Pending"}
      </span>
    </div>
  );
}

function EmptyTasks() {
  return (
    <div className="py-7 text-center">
      <CheckSquare className="mx-auto text-[#b9a0e6]" size={30} />
      <p className="mt-2 text-sm font-semibold">No tasks yet</p>
      <p className="mt-1 text-xs text-gray-400">
        Add your first task to get started.
      </p>
    </div>
  );
}

/* BILL ROW */

function Bill({
  name, date, amount
}: {
  name: string;
  date: string;
  amount: string;
}) {
  return (
    <div className="flex items-center justify-between border-b border-[#f1eff5] py-3 last:border-0">
      <div>
        <b className="text-sm">{name}</b>
        <p className="text-[10px] text-[#a09daf]">Due {date}</p>
      </div>

      <div className="text-right">
        <b className="text-sm">{amount}</b>
        <p className="text-[10px] font-semibold text-orange-500">
          Upcoming
        </p>
      </div>
    </div>
  );
}

/* MODULE PAGES */

function Module({
  page, tasks, toggle, add
}: {
  page: Page;
  tasks: Task[];
  toggle: (id: Task["_id"], completed: boolean) => void;
  add: () => void;
}) {
  const [tab, setTab] = useState("All");
  const [note, setNote] = useState("");
  const [notes, setNotes] = useState([
    "Client menu requirements",
    "Monthly household checklist",
    "Portfolio ideas"
  ]);

  const completed = tasks.filter(t => t.completed);
  const pending = tasks.filter(t => !t.completed);

  const visibleTasks =
    tab === "Completed" ? completed :
    tab === "Upcoming" ? pending :
    tasks;

  return (
    <div className="pt-2">
      <p className="text-xs text-[#9a96aa]">MyLife / {page}</p>

      <div className="mt-1 flex items-center justify-between">
        <h1 className="text-2xl font-extrabold">
          {page === "Work" ? "Graphic Design Work" : page}
        </h1>

        <button
          onClick={page === "Tasks" ? add : () => setTab("New")}
          className="grid h-11 w-11 place-items-center rounded-2xl bg-[#7028d8] text-white"
        >
          <Plus />
        </button>
      </div>

      <p className="mt-1 text-sm text-[#9693a8]">
        {page === "Tasks"
          ? "Plan your day, one task at a time."
          : page === "Work"
          ? "Manage projects, clients and payments."
          : page === "Money"
          ? "Keep your personal finances organized."
          : page === "Notes"
          ? "Your personal space for important thoughts."
          : "Your everyday tools in one place."
        }
      </p>

      {/* TASKS */}
      {page === "Tasks" && (
        <>
          <div className="mt-5 grid grid-cols-3 gap-2">
            {[
              ["Total", tasks.length],
              ["Done", completed.length],
              ["Pending", pending.length]
            ].map(([label, count]) => (
              <div key={String(label)} className="rounded-2xl border bg-white p-3">
                <small className="text-gray-400">{label}</small>
                <b className="block text-xl">{count}</b>
              </div>
            ))}
          </div>

          <div className="mt-5 flex gap-2 overflow-auto">
            {["All", "Today", "Upcoming", "Completed"].map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold ${
                  tab === t
                    ? "bg-[#7028d8] text-white"
                    : "border bg-white text-gray-500"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="mt-3 rounded-3xl border bg-white p-3">
            {visibleTasks.length === 0 ? (
              <EmptyTasks />
            ) : (
              visibleTasks.map(task => (
                <TaskRow
                  key={task._id}
                  task={task}
                  toggle={toggle}
                />
              ))
            )}
          </div>
        </>
      )}

      {/* GRAPHIC DESIGN WORK */}
      {page === "Work" && (
        <>
          <div className="mt-5 rounded-3xl bg-gradient-to-br from-[#7028d8] to-[#9b73e9] p-5 text-white">
            <small className="text-white/75">Your creative workspace</small>
            <h2 className="mt-1 text-xl font-bold">
              Make great work happen.
            </h2>
            <p className="mt-1 text-xs text-white/75">
              Projects, clients and payments in one place.
            </p>

            <div className="mt-4 grid grid-cols-3 gap-2">
              {[["04", "Active"], ["02", "Due soon"], ["08", "Clients"]].map(([v, l]) => (
                <div className="rounded-xl bg-white/15 p-2" key={l}>
                  <b className="block text-lg">{v}</b>
                  <small className="text-white/75">{l}</small>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2">
            {["Projects", "Clients", "Payments"].map(t => (
              <button
                onClick={() => setTab(t)}
                className={`rounded-xl border bg-white p-3 text-xs font-semibold ${
                  tab === t ? "border-purple-300 text-purple-700" : "text-gray-500"
                }`}
                key={t}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="mt-4 rounded-3xl border bg-white p-4">
            <Heading title={tab === "All" ? "Recent projects" : tab} />

            {[
              ["Restaurant menu design", "Fiverr", "In progress"],
              ["Social media banner", "Local client", "Revision"],
              ["Business flyer", "Upwork", "Waiting"]
            ].map(([name, client, status]) => (
              <div className="flex justify-between border-b py-3 last:border-0" key={name}>
                <div>
                  <b className="text-sm">{name}</b>
                  <p className="text-[10px] text-gray-400">{client}</p>
                </div>
                <span className="h-fit rounded-full bg-purple-50 px-2 py-1 text-[10px] text-purple-700">
                  {status}
                </span>
              </div>
            ))}
          </div>
        </>
      )}

      {/* MONEY */}
      {page === "Money" && (
        <>
          <div className="mt-5 rounded-3xl bg-gradient-to-br from-[#7028d8] to-[#9464e2] p-5 text-white">
            <small className="text-white/75">Monthly balance</small>
            <h2 className="mt-1 text-3xl font-extrabold">৳26,500</h2>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-white/15 p-3">
                <small>Income</small>
                <b className="block">৳65,000</b>
              </div>

              <div className="rounded-xl bg-white/15 p-3">
                <small>Expenses</small>
                <b className="block">৳38,500</b>
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            {["Income", "Expenses", "Borrow & Lend", "Bills"].map((t, i) => (
              <button
                onClick={() => setTab(t)}
                className="rounded-2xl border bg-white p-4 text-left text-sm font-bold"
                key={t}
              >
                <span className="mb-2 block text-purple-700">
                  {[
                    <TrendingUp key="income" />,
                    <ArrowDownRight key="expense" />,
                    <Users key="borrow" />,
                    <CreditCard key="bills" />
                  ][i]}
                </span>
                {t}
                <ChevronRight className="float-right" size={16} />
              </button>
            ))}
          </div>

          <div className="mt-5 rounded-3xl border bg-white p-4">
            <Heading title={tab === "All" ? "Upcoming bills" : tab} />

            <Bill name="House rent" date="05 Dec" amount="৳12,000" />
            <Bill name="Credit card" date="10 Dec" amount="৳5,500" />
            <Bill name="Electricity" date="15 Dec" amount="৳1,200" />
          </div>
        </>
      )}

      {/* NOTES */}
      {page === "Notes" && (
        <>
          <div className="mt-5 rounded-3xl bg-gradient-to-br from-[#7028d8] to-[#9b73e9] p-5 text-white">
            <small className="text-white/75">Your personal notebook</small>
            <h2 className="mt-1 text-xl font-bold">
              Keep important things close.
            </h2>
          </div>

          <div className="mt-5 flex gap-2">
            <input
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="Write a quick note..."
              className="min-w-0 flex-1 rounded-xl border bg-white px-3 py-3 text-sm"
            />

            <button
              onClick={() => {
                if (note.trim()) {
                  setNotes([note, ...notes]);
                  setNote("");
                }
              }}
              className="rounded-xl bg-[#7028d8] px-4 text-white"
            >
              <Plus />
            </button>
          </div>

          <div className="mt-5 rounded-3xl border bg-white p-4">
            <Heading title="Recent notes" />

            {notes.map((n, i) => (
              <div className="flex justify-between gap-2 border-b py-3 last:border-0" key={i}>
                <span className="text-sm font-semibold">{n}</span>

                <button
                  onClick={() => navigator.clipboard?.writeText(n)}
                  className="rounded-lg bg-purple-50 p-2 text-purple-700"
                >
                  <Copy size={15} />
                </button>
              </div>
            ))}
          </div>
        </>
      )}

      {/* MORE */}
      {page === "More" && (
        <div className="mt-5 grid grid-cols-2 gap-3">
          {[
            { name: "Family & Personal", icon: <Users /> },
            { name: "Shopping & Wishlist", icon: <ShoppingBag /> },
            { name: "Calendar", icon: <CalendarDays /> },
            { name: "Reports", icon: <TrendingUp /> },
            { name: "Settings", icon: <Settings /> },
            { name: "Documents", icon: <NotebookPen /> }
          ].map(item => (
            <button
              key={item.name}
              className="flex items-center gap-3 rounded-2xl border bg-white p-4 text-left text-sm font-semibold"
            >
              <span className="text-purple-700">{item.icon}</span>
              {item.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
