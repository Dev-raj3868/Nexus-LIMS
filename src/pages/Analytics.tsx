import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Filter, TrendingUp, Users, TestTube, IndianRupee } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import { format, subDays, subMonths, subYears, startOfDay, endOfDay, parseISO } from "date-fns";

interface ChartData {
  date: string;
  count: number;
  revenue?: number;
}

const Analytics = () => {
  const { user } = useAuth();
  const [dateRange, setDateRange] = useState("month");
  const [filterType, setFilterType] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  
  const [totalPatients, setTotalPatients] = useState(0);
  const [totalTests, setTotalTests] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [growthRate, setGrowthRate] = useState(0);
  
  const [testsData, setTestsData] = useState<ChartData[]>([]);
  const [revenueData, setRevenueData] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(true);

  const getDateRange = useMemo(() => {
    const now = new Date();
    let start: Date;
    let end = endOfDay(now);

    if (fromDate && toDate) {
      start = startOfDay(parseISO(fromDate));
      end = endOfDay(parseISO(toDate));
    } else {
      switch (dateRange) {
        case "today":
          start = startOfDay(now);
          break;
        case "week":
          start = subDays(now, 7);
          break;
        case "month":
          start = subMonths(now, 1);
          break;
        case "year":
          start = subYears(now, 1);
          break;
        default:
          start = subMonths(now, 1);
      }
    }

    return { start, end };
  }, [dateRange, fromDate, toDate]);

  const fetchAnalytics = async () => {
    if (!user) return;
    
    setLoading(true);
    const { start, end } = getDateRange;

    try {
      // Fetch total patients
      const { count: patientsCount } = await supabase
        .from("patients")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id);

      // Fetch tests within date range
      const { data: testsInRange, count: testsCount } = await supabase
        .from("tests")
        .select("*, patients!inner(user_id)", { count: "exact" })
        .eq("patients.user_id", user.id)
        .gte("test_date", format(start, "yyyy-MM-dd"))
        .lte("test_date", format(end, "yyyy-MM-dd"));

      // Fetch bookings for revenue
      const { data: bookings } = await supabase
        .from("bookings")
        .select("*, patients!inner(user_id)")
        .eq("patients.user_id", user.id)
        .gte("created_at", start.toISOString())
        .lte("created_at", end.toISOString());

      const revenue = bookings?.reduce((sum, b) => sum + (b.amount_paid || 0), 0) || 0;

      // Calculate growth rate (compare with previous period)
      const periodLength = end.getTime() - start.getTime();
      const prevStart = new Date(start.getTime() - periodLength);
      const prevEnd = start;

      const { data: prevBookings } = await supabase
        .from("bookings")
        .select("*, patients!inner(user_id)")
        .eq("patients.user_id", user.id)
        .gte("created_at", prevStart.toISOString())
        .lte("created_at", prevEnd.toISOString());

      const prevRevenue = prevBookings?.reduce((sum, b) => sum + (b.amount_paid || 0), 0) || 0;
      const growth = prevRevenue > 0 ? ((revenue - prevRevenue) / prevRevenue) * 100 : 0;

      setTotalPatients(patientsCount || 0);
      setTotalTests(testsCount || 0);
      setTotalRevenue(revenue);
      setGrowthRate(Math.round(growth));

      // Prepare chart data
      const testsChartData: { [key: string]: number } = {};
      const revenueChartData: { [key: string]: number } = {};

      testsInRange?.forEach((test) => {
        const date = test.test_date;
        testsChartData[date] = (testsChartData[date] || 0) + 1;
      });

      bookings?.forEach((booking) => {
        const date = format(new Date(booking.created_at), "yyyy-MM-dd");
        revenueChartData[date] = (revenueChartData[date] || 0) + (booking.amount_paid || 0);
      });

      setTestsData(
        Object.entries(testsChartData)
          .map(([date, count]) => ({ date: format(parseISO(date), "MMM dd"), count }))
          .sort((a, b) => a.date.localeCompare(b.date))
      );

      setRevenueData(
        Object.entries(revenueChartData)
          .map(([date, revenue]) => ({ date: format(parseISO(date), "MMM dd"), count: 0, revenue }))
          .sort((a, b) => a.date.localeCompare(b.date))
      );
    } catch (error) {
      console.error("Error fetching analytics:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [user, dateRange]);

  const handleApplyFilters = () => {
    fetchAnalytics();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
          <p className="text-muted-foreground">View your lab performance metrics</p>
        </div>
      </div>

      {/* Filter Section */}
      <Card className="border border-border/50 shadow-soft">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Filter className="w-5 h-5 text-primary" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>Date Range</Label>
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select date range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="week">This Week</SelectItem>
                  <SelectItem value="month">This Month</SelectItem>
                  <SelectItem value="year">This Year</SelectItem>
                  <SelectItem value="custom">Custom Range</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Filter By</Label>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select filter type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="patients">Patients</SelectItem>
                  <SelectItem value="tests">Tests</SelectItem>
                  <SelectItem value="revenue">Revenue</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>From Date</Label>
              <Input 
                type="date" 
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>To Date</Label>
              <Input 
                type="date" 
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
              />
            </div>
          </div>
          <div className="mt-4 flex justify-end">
            <Button onClick={handleApplyFilters} className="bg-primary hover:bg-primary/90">
              <Filter className="w-4 h-4 mr-2" />
              Apply Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border border-border/50 shadow-soft">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Patients</p>
                <h3 className="text-2xl font-bold text-foreground">{totalPatients}</h3>
              </div>
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Users className="w-6 h-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-border/50 shadow-soft">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Tests</p>
                <h3 className="text-2xl font-bold text-foreground">{totalTests}</h3>
              </div>
              <div className="w-12 h-12 rounded-full bg-secondary/50 flex items-center justify-center">
                <TestTube className="w-6 h-6 text-secondary-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-border/50 shadow-soft">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Revenue</p>
                <h3 className="text-2xl font-bold text-foreground">₹{totalRevenue.toLocaleString()}</h3>
              </div>
              <div className="w-12 h-12 rounded-full bg-accent/30 flex items-center justify-center">
                <IndianRupee className="w-6 h-6 text-accent-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-border/50 shadow-soft">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Growth Rate</p>
                <h3 className={`text-2xl font-bold ${growthRate >= 0 ? "text-green-600" : "text-red-600"}`}>
                  {growthRate >= 0 ? "+" : ""}{growthRate}%
                </h3>
              </div>
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border border-border/50 shadow-soft">
          <CardHeader>
            <CardTitle>Tests Over Time</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            {loading ? (
              <div className="h-full flex items-center justify-center">
                <p className="text-muted-foreground">Loading...</p>
              </div>
            ) : testsData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={testsData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="count" fill="hsl(var(--primary))" name="Tests" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center">
                <p className="text-muted-foreground">No test data for this period</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border border-border/50 shadow-soft">
          <CardHeader>
            <CardTitle>Revenue Trend</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            {loading ? (
              <div className="h-full flex items-center justify-center">
                <p className="text-muted-foreground">Loading...</p>
              </div>
            ) : revenueData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip formatter={(value) => [`₹${value}`, "Revenue"]} />
                  <Line 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={2}
                    dot={{ fill: "hsl(var(--primary))" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center">
                <p className="text-muted-foreground">No revenue data for this period</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Analytics;