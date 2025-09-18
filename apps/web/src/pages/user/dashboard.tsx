import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { ServiceType } from "@repo/types"



function Dashboard() {
  return (
    <>
    <div className="flex justify-center">
      <h1 className="text-3xl">Dashboard</h1>
    </div>
    <div className="m-5">
      <Card>
        <CardHeader>
          <CardTitle>Services</CardTitle>
          <CardDescription>All available Services</CardDescription>
        </CardHeader>
        {
          Object.keys(ServiceType).map((type) => (
            <p>{type}</p>
          ))
        }
        <CardContent>
          <p>Test</p>
        </CardContent>
      </Card>
    </div>
    </>
  )
}

export default Dashboard
