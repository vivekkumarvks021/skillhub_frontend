import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

export default function AdminDashboard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Admin Dashboard</CardTitle>

        <CardDescription>
          Manage users, employers, products, orders and platform activities.
        </CardDescription>
      </CardHeader>
    </Card>
  );
}
