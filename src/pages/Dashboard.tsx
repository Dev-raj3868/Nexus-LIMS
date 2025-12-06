import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, FileText, TestTube, TrendingUp, Clock, CheckCircle } from "lucide-react";

const stats = [
  { label: "Total Patients", value: "1,284", icon: Users, trend: "+12%", color: "text-primary" },
  { label: "Tests Today", value: "48", icon: TestTube, trend: "+5%", color: "text-accent-foreground" },
  { label: "Reports Generated", value: "156", icon: FileText, trend: "+8%", color: "text-secondary-foreground" },
  { label: "Revenue", value: "₹45,200", icon: TrendingUp, trend: "+15%", color: "text-primary" },
];

const recentPatients = [
  { id: 1, name: "Rahul Sharma", phone: "+91 98765 43210", test: "Complete Blood Count", status: "completed" },
  { id: 2, name: "Priya Patel", phone: "+91 87654 32109", test: "Lipid Profile", status: "pending" },
  { id: 3, name: "Amit Kumar", phone: "+91 76543 21098", test: "Thyroid Panel", status: "processing" },
  { id: 4, name: "Sneha Reddy", phone: "+91 65432 10987", test: "Liver Function", status: "completed" },
  { id: 5, name: "Vikram Singh", phone: "+91 54321 09876", test: "Kidney Function", status: "pending" },
];

const Dashboard = () => {
  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back! Here's what's happening today.</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-muted-foreground">Today</p>
          <p className="text-lg font-semibold text-foreground">
            {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={index} className="border-border/50 shadow-soft hover:shadow-medium transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="text-2xl font-bold text-foreground mt-1">{stat.value}</p>
                  <p className="text-sm text-green-medium mt-1">{stat.trend} from last week</p>
                </div>
                <div className={`w-12 h-12 rounded-xl bg-pink-soft flex items-center justify-center ${stat.color}`}>
                  <stat.icon className="w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Patients */}
      <Card className="border-border/50 shadow-soft">
        <CardHeader className="border-b border-border">
          <CardTitle className="text-lg font-semibold">Recent Patients</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {recentPatients.map((patient) => (
              <div key={patient.id} className="flex items-center justify-between p-4 hover:bg-muted/30 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-soft to-green-soft flex items-center justify-center">
                    <span className="text-sm font-semibold text-primary">
                      {patient.name.split(" ").map(n => n[0]).join("")}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{patient.name}</p>
                    <p className="text-sm text-muted-foreground">{patient.phone}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-foreground">{patient.test}</p>
                  <div className="flex items-center gap-1 justify-end mt-1">
                    {patient.status === "completed" && (
                      <>
                        <CheckCircle className="w-4 h-4 text-green-medium" />
                        <span className="text-sm text-green-medium">Completed</span>
                      </>
                    )}
                    {patient.status === "pending" && (
                      <>
                        <Clock className="w-4 h-4 text-gold" />
                        <span className="text-sm text-gold">Pending</span>
                      </>
                    )}
                    {patient.status === "processing" && (
                      <>
                        <Clock className="w-4 h-4 text-primary" />
                        <span className="text-sm text-primary">Processing</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
