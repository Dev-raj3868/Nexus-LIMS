import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { toast } from "sonner";
import { CalendarIcon, Search, User } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface PatientData {
  id: string;
  patient_id: string;
  patient_name: string;
  gender: string;
  phone_number: string;
  age: number;
  address: string;
  created_at: string;
}

const ExistingPatientSearch = () => {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [searchResults, setSearchResults] = useState<PatientData[]>([]);

  // Search fields
  const [patientId, setPatientId] = useState("");
  const [patientName, setPatientName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [fromDate, setFromDate] = useState<Date | undefined>();
  const [toDate, setToDate] = useState<Date | undefined>();

  const handleSearch = async () => {
    if (!user) {
      toast.error("Please login to search patients");
      return;
    }

    if (!patientId && !patientName && !phoneNumber && !fromDate && !toDate) {
      toast.error("Please enter at least one search criteria");
      return;
    }

    setIsLoading(true);
    try {
      let query = supabase
        .from("patients")
        .select("*")
        .eq("user_id", user.id);

      if (patientId) {
        query = query.ilike("patient_id", `%${patientId}%`);
      }
      if (patientName) {
        query = query.ilike("patient_name", `%${patientName}%`);
      }
      if (phoneNumber) {
        query = query.ilike("phone_number", `%${phoneNumber}%`);
      }
      if (fromDate) {
        query = query.gte("created_at", fromDate.toISOString());
      }
      if (toDate) {
        query = query.lte("created_at", toDate.toISOString());
      }

      const { data, error } = await query.order("created_at", { ascending: false });

      if (error) throw error;

      setSearchResults(data || []);
      
      if (data && data.length === 0) {
        toast.info("No patients found matching your criteria");
      } else if (data) {
        toast.success(`Found ${data.length} patient(s)`);
      }
    } catch (error: any) {
      toast.error(error.message || "Error searching for patients");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm">
        <User className="w-4 h-4 text-primary" />
        <span className="text-primary">Clinic Patient</span>
        <span className="text-muted-foreground">&gt;</span>
        <span className="font-semibold text-foreground">Existing Patient Profile Search</span>
      </div>

      {/* Search Box */}
      <div className="bg-card rounded-xl border-2 border-primary/30 p-6 shadow-soft">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Patient ID"
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              className="pl-10 bg-background"
            />
          </div>
          
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Patient Name"
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              className="pl-10 bg-background"
            />
          </div>
          
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Patient Phone Number"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="pl-10 bg-background"
            />
          </div>
          
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal",
                  !fromDate && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {fromDate ? format(fromDate, "dd-MM-yyyy") : "From Date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={fromDate}
                onSelect={setFromDate}
                initialFocus
              />
            </PopoverContent>
          </Popover>
          
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal",
                  !toDate && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {toDate ? format(toDate, "dd-MM-yyyy") : "To Date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={toDate}
                onSelect={setToDate}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>

        <div className="flex justify-end mt-4">
          <Button 
            variant="gradient" 
            onClick={handleSearch} 
            disabled={isLoading}
            className="bg-primary hover:bg-primary/90"
          >
            {isLoading ? "Searching..." : "Search"}
          </Button>
        </div>
      </div>

      {/* Search Results */}
      {searchResults.length > 0 && (
        <div className="bg-card rounded-xl border border-border/50 shadow-soft overflow-hidden">
          <div className="p-4 border-b border-border bg-muted/30">
            <h3 className="text-sm font-semibold text-foreground">Search Results ({searchResults.length})</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left font-medium text-foreground">Patient ID</th>
                  <th className="px-4 py-3 text-left font-medium text-foreground">Patient Name</th>
                  <th className="px-4 py-3 text-left font-medium text-foreground">Gender</th>
                  <th className="px-4 py-3 text-left font-medium text-foreground">Phone Number</th>
                  <th className="px-4 py-3 text-left font-medium text-foreground">Age</th>
                  <th className="px-4 py-3 text-left font-medium text-foreground">Address</th>
                  <th className="px-4 py-3 text-left font-medium text-foreground">Created At</th>
                </tr>
              </thead>
              <tbody>
                {searchResults.map((patient) => (
                  <tr key={patient.id} className="border-t border-border hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3 font-medium">{patient.patient_id}</td>
                    <td className="px-4 py-3">{patient.patient_name}</td>
                    <td className="px-4 py-3 capitalize">{patient.gender}</td>
                    <td className="px-4 py-3">{patient.phone_number}</td>
                    <td className="px-4 py-3">{patient.age}</td>
                    <td className="px-4 py-3">{patient.address}</td>
                    <td className="px-4 py-3">{format(new Date(patient.created_at), "dd-MM-yyyy")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExistingPatientSearch;
