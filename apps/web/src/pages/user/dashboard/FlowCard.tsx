import { Card, CardContent } from "@/components/ui/card";
import { ChevronRight, Trash2 } from "lucide-react";

type Props = {
  name: string;
  nodesCount: number;
  edgesCount: number;
  onClick: () => void;
  onDelete: () => void;
};

export default function FlowCard({
  name,
  nodesCount,
  edgesCount,
  onClick,
  onDelete,
}: Props) {
  const initial = (name?.[0] || "F").toUpperCase();

  return (
    <div className="group relative">
      <Card
        onClick={onClick}
        className="transition-all duration-200 hover:shadow-md hover:border-primary/30 cursor-pointer"
      >
        <CardContent className="p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <span className="font-semibold">{initial}</span>
              </div>
              <div className="min-w-0">
                <p className="font-semibold truncate">
                  {name || "Untitled Flow"}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {nodesCount} nodes • {edgesCount} edges
                </p>
              </div>
            </div>
            <ChevronRight className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-1" />
          </div>
        </CardContent>
      </Card>

      <button
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        className="absolute top-2 right-2 p-2 rounded-full bg-destructive text-destructive-foreground opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive/90"
        aria-label="Delete flow"
        title="Delete flow"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}
