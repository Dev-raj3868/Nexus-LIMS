import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon, Search } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const TestsGet = () => {
  const { user } = useAuth();
  const [searchId, setSearchId] = useState("");
  const [patientName, setPatientName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [searchDate, setSearchDate] = useState<Date>(new Date());
  const [receptionistName, setReceptionistName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<any[]>([]);

  const handleSearch = async () => {
    if (!user) return;

    setIsLoading(true);
    try {
      let query = supabase
        .from("tests")
        .select(`
          *,
          patients!inner (
            patient_id,
            patient_name,
            phone_number,
            user_id
          )
        `)
        .eq("patients.user_id", user.id);

      if (searchId) {
        query = query.ilike("patients.patient_id", `%${searchId}%`);
      }

      if (patientName) {
        query = query.ilike("patients.patient_name", `%${patientName}%`);
      }

      if (phoneNumber) {
        query = query.ilike("patients.phone_number", `%${phoneNumber}%`);
      }

      if (searchDate) {
        query = query.eq("test_date", format(searchDate, "yyyy-MM-dd"));
      }

      const { data, error } = await query;

      if (error) throw error;

      setResults(data || []);
      
      if (data?.length === 0) {
        toast.info("No tests found matching your criteria");
      }
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6">
      {/* Breadcrumb */}
      <div className="mb-6">
        <span className="text-primary">Diagnostics</span>
        <span className="text-muted-foreground"> &gt; </span>
        <span className="text-primary">Diagnostic Billing</span>
        <span className="text-muted-foreground"> &gt; </span>
        <span className="font-semibold text-foreground">Search</span>
      </div>

      {/* Search Box */}
      <div className="bg-card rounded-xl border-2 border-primary/30 p-6 shadow-soft">
        <div className="grid grid-cols-5 gap-4 mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary" />
            <Input
              placeholder="ID"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              className="pl-10 bg-background border-border text-primary placeholder:text-primary"
            />
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary" />
            <Input
              placeholder="Patient Name"
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              className="pl-10 bg-background border-border text-primary placeholder:text-primary"
            />
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary" />
            <Input
              placeholder="Phone Number"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="pl-10 bg-background border-border text-primary placeholder:text-primary"
            />
          </div>

          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal border-border",
                  !searchDate && "text-muted-foreground"
                )}
              >
                {searchDate ? format(searchDate, "dd-MM-yyyy") : "Select date"}
                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={searchDate}
                onSelect={(date) => date && setSearchDate(date)}
                initialFocus
                className="p-3 pointer-events-auto"
              />
            </PopoverContent>
          </Popover>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary" />
            <Input
              placeholder="Receptionist Name"
              value={receptionistName}
              onChange={(e) => setReceptionistName(e.target.value)}
              className="pl-10 bg-background border-border text-primary placeholder:text-primary"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <Button 
            onClick={handleSearch} 
            disabled={isLoading}
            className="bg-primary hover:bg-primary/90"
          >
            {isLoading ? "Searching..." : "Search"}
          </Button>
        </div>
      </div>

      {/* Results Table */}
      {results.length > 0 && (
        <div className="mt-6 bg-card rounded-xl border border-border/50 shadow-soft overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient ID</TableHead>
                <TableHead>Patient Name</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Test Name</TableHead>
                <TableHead>Test Date</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Sub Group</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {results.map((test) => (
                <TableRow key={test.id}>
                  <TableCell>{test.patients?.patient_id}</TableCell>
                  <TableCell>{test.patients?.patient_name}</TableCell>
                  <TableCell>{test.patients?.phone_number}</TableCell>
                  <TableCell>{test.test_name}</TableCell>
                  <TableCell>{test.test_date}</TableCell>
                  <TableCell>₹{test.price}</TableCell>
                  <TableCell>{test.sub_group}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
};

export default TestsGet;