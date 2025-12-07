import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, FileText, TestTube, TrendingUp, Clock, CheckCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { format } from "date-fns";

interface DashboardStats {
  totalPatients: number;
  testsToday: number;
  totalBookings: number;
  totalRevenue: number;
}

interface RecentPatient {
  id: string;
  patient_name: string;
  phone_number: string;
  created_at: string;
}

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    totalPatients: 0,
    testsToday: 0,
    totalBookings: 0,
    totalRevenue: 0,
  });
  const [recentPatients, setRecentPatients] = useState<RecentPatient[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    if (!user) return;

    setIsLoading(true);
    try {
      // Fetch total patients
      const { count: patientsCount } = await supabase
        .from("patients")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id);

      // Fetch tests today
      const today = new Date().toISOString().split("T")[0];
      const { count: testsCount } = await supabase
        .from("tests")
        .select("*, patients!inner(user_id)", { count: "exact", head: true })
        .eq("patients.user_id", user.id)
        .eq("test_date", today);

      // Fetch total bookings and revenue
      const { data: bookingsData } = await supabase
        .from("bookings")
        .select("total_bill, patients!inner(user_id)")
        .eq("patients.user_id", user.id);

      const totalBookings = bookingsData?.length || 0;
      const totalRevenue = bookingsData?.reduce((sum, b) => sum + (b.total_bill || 0), 0) || 0;

      // Fetch recent patients
      const { data: recentData } = await supabase
        .from("patients")
        .select("id, patient_name, phone_number, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(5);

      setStats({
        totalPatients: patientsCount || 0,
        testsToday: testsCount || 0,
        totalBookings,
        totalRevenue,
      });

      setRecentPatients(recentData || []);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const statsData = [
    { label: "Total Patients", value: stats.totalPatients.toString(), icon: Users, color: "text-primary" },
    { label: "Tests Today", value: stats.testsToday.toString(), icon: TestTube, color: "text-accent-foreground" },
    { label: "Total Bookings", value: stats.totalBookings.toString(), icon: FileText, color: "text-secondary-foreground" },
    { label: "Revenue", value: `₹${stats.totalRevenue.toLocaleString()}`, icon: TrendingUp, color: "text-primary" },
  ];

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
        {statsData.map((stat, index) => (
          <Card key={index} className="border-border/50 shadow-soft hover:shadow-medium transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="text-2xl font-bold text-foreground mt-1">
                    {isLoading ? "..." : stat.value}
                  </p>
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
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">Loading...</div>
          ) : recentPatients.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              No patients yet. Start by adding your first patient.
            </div>
          ) : (
            <div className="divide-y divide-border">
              {recentPatients.map((patient) => (
                <div key={patient.id} className="flex items-center justify-between p-4 hover:bg-muted/30 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-soft to-green-soft flex items-center justify-center">
                      <span className="text-sm font-semibold text-primary">
                        {patient.patient_name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{patient.patient_name}</p>
                      <p className="text-sm text-muted-foreground">{patient.phone_number}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(patient.created_at), "dd MMM yyyy")}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
