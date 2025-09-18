// import {
//   //   ReactFlow,
//   applyNodeChanges,
//   applyEdgeChanges,
//   addEdge,
// } from "@xyflow/react";
// import "@xyflow/react/dist/style.css";
// // import {
// //   Select,
// //   SelectContent,
// //   SelectItem,
// //   SelectTrigger,
// //   SelectValue,
// // } from "@/components/ui/select";
// import { useCallback, useState } from "react";
// import * as Types from "@repo/types";
import { ServiceType } from "@repo/types";

// const initialNodes = [
//   {
//     id: "n1",
//     position: { x: 0, y: 0 },
//     data: { label: "Node 1" },
//     type: "textUpdater",
//   },
//   { id: "n2", position: { x: 0, y: 100 }, data: { label: "Node 2" } },
// ];

// type ServiceKey = keyof typeof Types.ServiceType;

// const initialEdges = [{ id: "n1-n2", source: "n1", target: "n2" }];

function HomePage() {
//   const [nodes, setNodes] = useState(initialNodes);
//   const [edges, setEdges] = useState(initialEdges);

//   const onNodesChange = useCallback(
//     (changes: any) =>
//       setNodes((nodesSnapshot) => applyNodeChanges(changes, nodesSnapshot)),
//     []
//   );
//   const onEdgesChange = useCallback(
//     (changes: any) =>
//       setEdges((edgesSnapshot) => applyEdgeChanges(changes, edgesSnapshot)),
//     []
//   );
//   const onConnect = useCallback(
//     (params: any) =>
//       setEdges((edgesSnapshot) => addEdge(params, edgesSnapshot)),
//     []
//   );

  //   function test() {
  //     // const keys = Object.keys(ServiceType) as any;
  //     // keys.map((val) => {
  //     //   return <p>{val}</p>;
  //     // });
  //     SERVICE_TYPES.map((v) => {
  //       console.log("v: ", v);
  //       return <p key={v}>{v}</p>;
  //     });

  //     // for (const key in serviceT) {
  //     // }
  //     return <p>test</p>;
  //   }

  //   function SelectUpdaterNode(props) {
  //     const onChange = useCallback((evt) => {
  //       console.log(evt.target.value);
  //     }, []);

  //     return (
  //       <div className="flex justify-center space-x-4">
  //         <Select>
  //           <SelectTrigger className="w-[100px]">
  //             <SelectValue className="" placeholder="Service" />
  //           </SelectTrigger>
  //           <SelectContent>
  //             <SelectItem value="google">Clock</SelectItem>
  //           </SelectContent>
  //         </Select>
  //         <Select>
  //           <SelectTrigger className="">
  //             <SelectValue placeholder="Action" />
  //           </SelectTrigger>
  //           <SelectContent>
  //             <SelectItem value="17">17:00</SelectItem>
  //           </SelectContent>
  //         </Select>
  //       </div>
  //     );
  //   }
  return (
    <>
      {Object.keys(ServiceType).map((v: any) => {
        console.log("v: ", v);
        return <p key={v}>{v}</p>;
      })}
    </>
  );
}

export default HomePage;
