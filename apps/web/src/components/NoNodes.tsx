import { Plus } from "lucide-react";
import { Dispatch, SetStateAction } from "react";

export function NoNodes({
  isSideBarOpen,
  setIsSideBarOpen,
}: {
  isSideBarOpen: boolean;
  setIsSideBarOpen: Dispatch<SetStateAction<boolean>>;
}) {
  return (
    <div className="absolute inset-0 flex justify-center items-center pointer-events-none">
      <div
        className="flex flex-col items-center z-10 pointer-events-auto"
        onClick={() => setIsSideBarOpen(!isSideBarOpen)}
      >
        <div className="flex w-[120px] h-[120px] mt-8 justify-center items-center cursor-pointer border-1 border-black border-dashed rounded-md">
          <Plus />
        </div>
        <p className="text-lg mt-2">Add first step...</p>
      </div>
    </div>
  );
}
