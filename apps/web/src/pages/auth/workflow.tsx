import { SideBar } from "@/components/SideBar";
import { ReactFlow, Controls, Background } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Plus } from "lucide-react";
import { useState, useEffect } from "react";

function Workflow() {
  const [isSideBarOpen, setIsSideBarOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsSideBarOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="w-screen h-screen relative">
      <div className="absolute inset-0">
        <ReactFlow fitView>
          <Controls />
          <Background />
        </ReactFlow>
      </div>

      <div className="absolute inset-0 flex justify-center items-center pointer-events-none">
        <div
          className="flex flex-col items-center z-10 pointer-events-auto"
          onClick={() => setIsSideBarOpen(!isSideBarOpen)}
        >
          <div className="flex w-[120px] h-[120px] justify-center items-center cursor-pointer border-1 border-black border-dashed rounded-md">
            <Plus />
          </div>
          <p className="text-lg mt-2">Add first step...</p>
        </div>
      </div>

      <SideBar isOpen={isSideBarOpen} onClose={() => setIsSideBarOpen(false)} />
    </div>
  );
}

export default Workflow;
