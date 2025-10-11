import { X } from "lucide-react";
import { Input } from "../ui/input";
import { cn } from "@/lib/utils";
import { useMemo, useState } from "react";
import { IAction } from "@repo/types";
import { actions } from "@repo/actions";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  handleNewNodes: (id: string) => void;
};

// type Item = {
//   id: string;
//   title: string;
//   description: string;
//   icon: React.ComponentType<{ size?: number; className?: string }>;
//   section: string;
//   tags?: string[];
//   type?: string;
// };

/* const ITEMS: Item[] = [
  {
    id: FlowType.triggerSchedule,
    title: "Schedule",
    description: "Run at a specific time or interval",
    icon: Clock,
    section: "Triggers",
    tags: ["cron", "interval", "timer"],
    type: "schedule",
  },
]; */

export const SideBar = ({ isOpen, onClose, handleNewNodes }: Props) => {
  const [q, setQ] = useState("");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const sections = useMemo(() => {
    const lowered = q.trim().toLowerCase();
    const filtered = lowered.length
      ? actions.filter((it) => {
          const hay =
            `${it.title} ${it.description} ${it.service}`.toLowerCase();
          return hay.includes(lowered);
        })
      : actions;

    const bySection = filtered.reduce<Record<string, IAction[]>>((acc, it) => {
      acc[it.service] = acc[it.service] || [];
      acc[it.service].push(it);
      return acc;
    }, {});

    const names = Object.keys(bySection).sort((a, b) => a.localeCompare(b));
    return { names, bySection, total: filtered.length };
  }, [q]);

  const toggle = (name: string) =>
    setExpanded((s) => ({ ...s, [name]: !s[name] }));

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 transition-all duration-300",
        isOpen ? "visible" : "invisible"
      )}
    >
      <div
        onClick={onClose}
        className={cn(
          "absolute inset-0 bg-black/40 backdrop-blur-[1px] transition-opacity duration-300",
          isOpen ? "opacity-100" : "opacity-0"
        )}
      />
      <div
        className={cn(
          "absolute right-0 top-0 h-full w-[400px] bg-white shadow-2xl flex flex-col transition-transform duration-300",
          isOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        <div className="p-3 border-b flex items-center gap-2">
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            type="text"
            placeholder="Search nodes..."
          />
          <button
            onClick={onClose}
            className="p-2 rounded-md hover:bg-gray-100 active:scale-95"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-3 pt-2 text-xs text-gray-500">
          {q ? `Results: ${sections.total}` : "Browse nodes"}
        </div>

        <div className="flex-1 overflow-y-auto">
          {sections.names.length === 0 && (
            <div className="px-4 py-8 text-sm text-gray-500">No results</div>
          )}

          {sections.names.map((name) => {
            const list = sections.bySection[name] || [];
            const open =
              expanded[name] ??
              (q.length > 0 ? true : list.length <= 6 ? true : false);
            return (
              <div key={name} className="py-2">
                <button
                  onClick={() => toggle(name)}
                  className="w-full flex items-center justify-between px-4 py-2 hover:bg-gray-50"
                >
                  <div className="text-sm font-semibold">
                    {name.charAt(0).toUpperCase() + name.slice(1)}
                  </div>
                  <div className="text-xs text-gray-500">{list.length}</div>
                </button>

                <div
                  className={cn(
                    "transition-[grid-template-rows] duration-300 grid",
                    open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  )}
                >
                  <div className="overflow-hidden">
                    <ul className="py-1">
                      {list.map((it) => {
                        const Icon = it.icon;
                        return (
                          <li key={it.id}>
                            <button
                              onClick={() => handleNewNodes(it.id)}
                              className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-gray-50 active:bg-gray-100 cursor-pointer"
                            >
                              <Icon
                                size={20}
                                className="mt-0.5 text-gray-600"
                              />
                              <div>
                                <p className="text-sm font-medium leading-5">
                                  {it.title}
                                </p>
                                <p className="text-xs text-gray-500 leading-4">
                                  {it.description}
                                </p>
                              </div>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
