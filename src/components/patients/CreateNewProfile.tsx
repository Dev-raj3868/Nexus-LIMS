import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { toast } from "sonner";
import { CalendarIcon, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface PatientEntry {
  id: string;
  name: string;
  gender: string;
  age: string;
  contact: string;
  address: string;
}

interface ClinicEntry {
  id: string;
  membershipId: string;
  startDate: string;
  endDate: string;
  isMember: boolean;
}

interface HealthEntry {
  id: string;
  chronicDisease: string;
}

const CreateNewProfile = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [isMember, setIsMember] = useState(false);

  // Patient Details
  const [patientName, setPatientName] = useState("");
  const [gender, setGender] = useState("");
  const [age, setAge] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [address, setAddress] = useState("");

  // Clinic Details
  const [membershipId, setMembershipId] = useState("");
  const [membershipStartDate, setMembershipStartDate] = useState<Date | undefined>();
  const [membershipEndDate, setMembershipEndDate] = useState<Date | undefined>();

  // Health Details
  const [chronicDisease, setChronicDisease] = useState("");

  // Table entries
  const [patientEntries, setPatientEntries] = useState<PatientEntry[]>([]);
  const [clinicEntries, setClinicEntries] = useState<ClinicEntry[]>([]);
  const [healthEntries, setHealthEntries] = useState<HealthEntry[]>([]);

  const handleAddPatientDetails = () => {
    if (!patientName || !gender || !age || !contactNumber || !address) {
      toast.error("Please fill all patient details fields");
      return;
    }
    const newEntry: PatientEntry = {
      id: crypto.randomUUID(),
      name: patientName,
      gender,
      age,
      contact: contactNumber,
      address,
    };
    setPatientEntries([...patientEntries, newEntry]);
    setPatientName("");
    setGender("");
    setAge("");
    setContactNumber("");
    setAddress("");
    toast.success("Patient details added");
  };

  const handleAddClinicDetails = () => {
    const newEntry: ClinicEntry = {
      id: crypto.randomUUID(),
      membershipId: membershipId || "N/A",
      startDate: membershipStartDate ? format(membershipStartDate, "dd-MM-yyyy") : "N/A",
      endDate: membershipEndDate ? format(membershipEndDate, "dd-MM-yyyy") : "N/A",
      isMember,
    };
    setClinicEntries([...clinicEntries, newEntry]);
    setMembershipId("");
    setMembershipStartDate(undefined);
    setMembershipEndDate(undefined);
    setIsMember(false);
    toast.success("Clinic details added");
  };

  const handleAddHealthDetails = () => {
    if (!chronicDisease) {
      toast.error("Please enter chronic disease details");
      return;
    }
    const newEntry: HealthEntry = {
      id: crypto.randomUUID(),
      chronicDisease,
    };
    setHealthEntries([...healthEntries, newEntry]);
    setChronicDisease("");
    toast.success("Health details added");
  };

  const removePatientEntry = (id: string) => {
    setPatientEntries(patientEntries.filter((e) => e.id !== id));
  };

  const removeClinicEntry = (id: string) => {
    setClinicEntries(clinicEntries.filter((e) => e.id !== id));
  };

  const removeHealthEntry = (id: string) => {
    setHealthEntries(healthEntries.filter((e) => e.id !== id));
  };

  const generatePatientId = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 12; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  const handleSave = async () => {
    if (!patientName || !gender || !age || !contactNumber || !address) {
      toast.error("Please fill all required fields");
      return;
    }

    if (!user) {
      toast.error("Please login to add patients");
      navigate("/auth");
      return;
    }

    setIsLoading(true);
    try {
      const patientId = generatePatientId();
      const { error } = await supabase
        .from("patients")
        .insert({
          patient_id: patientId,
          user_id: user.id,
          phone_number: contactNumber,
          patient_name: patientName,
          gender,
          age: parseInt(age),
          address,
          is_member: isMember,
        });

      if (error) throw error;

      toast.success("Patient profile created successfully!");
      
      // Reset form
      setPatientName("");
      setGender("");
      setAge("");
      setContactNumber("");
      setAddress("");
      setMembershipId("");
      setMembershipStartDate(undefined);
      setMembershipEndDate(undefined);
      setChronicDisease("");
      setIsMember(false);
    } catch (error: any) {
      toast.error(error.message || "Error creating patient profile");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-card rounded-xl border border-border/50 shadow-soft overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-border bg-gradient-to-r from-pink-soft/30 to-green-soft/30">
        <h2 className="text-lg font-semibold text-foreground">Profile Details</h2>
      </div>

      {/* Progress Steps */}
      <div className="px-6 py-4 border-b border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-primary-foreground" />
              </div>
              <span className="text-sm font-medium text-foreground">Patient Details</span>
            </div>
            <div className="w-40 h-0.5 bg-primary" />
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-primary-foreground" />
              </div>
              <span className="text-sm font-medium text-foreground">Patient Clinic Details</span>
            </div>
            <div className="w-40 h-0.5 bg-primary" />
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full border-2 border-primary flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-transparent" />
              </div>
              <span className="text-sm font-medium text-muted-foreground">Patient Health Details</span>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-8">
        {/* Patient Details Section */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-foreground">Patient Details</h3>
            <Button 
              variant="link" 
              className="text-sm text-primary p-0 h-auto"
              onClick={handleAddPatientDetails}
            >
              Add
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name*</Label>
              <Input
                id="name"
                placeholder="Patient Name"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                className="bg-background"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="gender">Gender</Label>
              <Select value={gender} onValueChange={setGender}>
                <SelectTrigger className="bg-background">
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="age">Age</Label>
              <Input
                id="age"
                placeholder="25"
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="bg-background"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="contact">Contact Number*</Label>
              <Input
                id="contact"
                placeholder="+91 XXXXX XXXXX"
                value={contactNumber}
                onChange={(e) => setContactNumber(e.target.value)}
                className="bg-background"
              />
            </div>
          </div>

          <div className="max-w-xs">
            <Label htmlFor="address">Address*</Label>
            <Input
              id="address"
              placeholder="Enter address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="bg-background mt-2"
            />
          </div>

          {/* Patient Details Table */}
          {patientEntries.length > 0 && (
            <div className="mt-4 border border-border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead>Name</TableHead>
                    <TableHead>Gender</TableHead>
                    <TableHead>Age</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Address</TableHead>
                    <TableHead className="w-12"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {patientEntries.map((entry) => (
                    <TableRow key={entry.id}>
                      <TableCell>{entry.name}</TableCell>
                      <TableCell className="capitalize">{entry.gender}</TableCell>
                      <TableCell>{entry.age}</TableCell>
                      <TableCell>{entry.contact}</TableCell>
                      <TableCell>{entry.address}</TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => removePatientEntry(entry.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>

        {/* Patient Clinic Details Section */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-foreground">Patient Clinic Details</h3>
            <Button 
              variant="link" 
              className="text-sm text-primary p-0 h-auto"
              onClick={handleAddClinicDetails}
            >
              Add
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="membershipId">Membership ID</Label>
              <Input
                id="membershipId"
                placeholder="Membership ID"
                value={membershipId}
                onChange={(e) => setMembershipId(e.target.value)}
                className="bg-muted/50"
              />
            </div>
            
            <div className="space-y-2">
              <Label>Membership Start Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !membershipStartDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {membershipStartDate ? format(membershipStartDate, "dd-MM-yyyy") : "dd-mm-yyyy"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={membershipStartDate}
                    onSelect={setMembershipStartDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            
            <div className="space-y-2">
              <Label>Membership End Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !membershipEndDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {membershipEndDate ? format(membershipEndDate, "dd-MM-yyyy") : "dd-mm-yyyy"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={membershipEndDate}
                    onSelect={setMembershipEndDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className={`text-sm font-medium ${!isMember ? 'text-muted-foreground' : 'text-foreground'}`}>
              Non-Member
            </span>
            <Switch
              checked={isMember}
              onCheckedChange={setIsMember}
            />
            <span className={`text-sm font-medium ${isMember ? 'text-primary' : 'text-muted-foreground'}`}>
              Member
            </span>
          </div>

          {/* Clinic Details Table */}
          {clinicEntries.length > 0 && (
            <div className="mt-4 border border-border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead>Membership ID</TableHead>
                    <TableHead>Start Date</TableHead>
                    <TableHead>End Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-12"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {clinicEntries.map((entry) => (
                    <TableRow key={entry.id}>
                      <TableCell>{entry.membershipId}</TableCell>
                      <TableCell>{entry.startDate}</TableCell>
                      <TableCell>{entry.endDate}</TableCell>
                      <TableCell>
                        <span className={cn(
                          "px-2 py-1 rounded-full text-xs font-medium",
                          entry.isMember ? "bg-green-soft text-green-700" : "bg-muted text-muted-foreground"
                        )}>
                          {entry.isMember ? "Member" : "Non-Member"}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => removeClinicEntry(entry.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>

        {/* Patient Health Details Section */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-foreground">Patient Health Details</h3>
            <Button 
              variant="link" 
              className="text-sm text-primary p-0 h-auto"
              onClick={handleAddHealthDetails}
            >
              Add
            </Button>
          </div>
          
          <div className="max-w-xs">
            <Label htmlFor="chronicDisease">Chronic Disease</Label>
            <Input
              id="chronicDisease"
              placeholder="Enter chronic disease if any"
              value={chronicDisease}
              onChange={(e) => setChronicDisease(e.target.value)}
              className="bg-muted/50 mt-2"
            />
          </div>

          {/* Health Details Table */}
          {healthEntries.length > 0 && (
            <div className="mt-4 border border-border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead>Chronic Disease</TableHead>
                    <TableHead className="w-12"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {healthEntries.map((entry) => (
                    <TableRow key={entry.id}>
                      <TableCell>{entry.chronicDisease}</TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => removeHealthEntry(entry.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      </div>

      {/* Save Button */}
      <div className="px-6 pb-6 flex justify-end">
        <Button 
          variant="gradient" 
          onClick={handleSave} 
          disabled={isLoading}
          className="bg-primary hover:bg-primary/90"
        >
          {isLoading ? "Saving..." : "Save"}
        </Button>
      </div>
    </div>
  );
};

export default CreateNewProfile;
