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
import { CalendarIcon, Search, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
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
  phoneNumber: string;
  patientName: string;
  gender: string;
  age: string;
  address: string;
  appointmentId: string;
}

interface PaymentEntry {
  id: string;
  amountPaid: string;
  totalDiscount: string;
  totalBill: string;
  totalClinicCut: string;
  dueBill: string;
  paymentMethod: string;
  paymentStatus: string;
}

const TestsCreate = () => {
  const { user } = useAuth();
  const [isExistingPatient, setIsExistingPatient] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isMember, setIsMember] = useState(false);
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);

  // Patient Details
  const [phoneNumber, setPhoneNumber] = useState("");
  const [patientName, setPatientName] = useState("");
  const [gender, setGender] = useState("");
  const [age, setAge] = useState("");
  const [address, setAddress] = useState("");
  const [appointmentId, setAppointmentId] = useState("");

  // Test Information
  const [subGroup, setSubGroup] = useState("");
  const [testName, setTestName] = useState("");
  const [referralDoctor, setReferralDoctor] = useState("");
  const [doctorPayment, setDoctorPayment] = useState("");
  const [testDate, setTestDate] = useState<Date>(new Date());
  const [discountPercent, setDiscountPercent] = useState("0");
  const [discountAmount, setDiscountAmount] = useState("0.00");
  const [clinicCut, setClinicCut] = useState("0.00");
  const [price, setPrice] = useState("0");

  // Payment Information
  const [amountPaid, setAmountPaid] = useState("0");
  const [totalDiscount, setTotalDiscount] = useState("0.00");
  const [totalBill, setTotalBill] = useState("0.00");
  const [totalClinicCut, setTotalClinicCut] = useState("0.00");
  const [dueBill, setDueBill] = useState("0.00");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [paymentStatus, setPaymentStatus] = useState("pending");

  // Lists
  const [tests, setTests] = useState<any[]>([]);
  const [patientEntries, setPatientEntries] = useState<PatientEntry[]>([]);
  const [paymentEntries, setPaymentEntries] = useState<PaymentEntry[]>([]);

  const addPatientEntry = () => {
    if (!phoneNumber || !patientName || !gender || !age || !address) {
      toast.error("Please fill all required patient fields");
      return;
    }
    const entry: PatientEntry = {
      id: crypto.randomUUID(),
      phoneNumber,
      patientName,
      gender,
      age,
      address,
      appointmentId,
    };
    setPatientEntries([...patientEntries, entry]);
    if (!isExistingPatient) {
      setPhoneNumber("");
      setPatientName("");
      setGender("");
      setAge("");
      setAddress("");
      setAppointmentId("");
    }
    toast.success("Patient info added");
  };

  const removePatientEntry = (id: string) => {
    setPatientEntries(patientEntries.filter((e) => e.id !== id));
  };

  const addPaymentEntry = () => {
    if (tests.length === 0) {
      toast.error("Please add at least one test first");
      return;
    }
    const entry: PaymentEntry = {
      id: crypto.randomUUID(),
      amountPaid,
      totalDiscount,
      totalBill,
      totalClinicCut,
      dueBill,
      paymentMethod,
      paymentStatus,
    };
    setPaymentEntries([...paymentEntries, entry]);
    toast.success("Payment info added");
  };

  const removePaymentEntry = (id: string) => {
    setPaymentEntries(paymentEntries.filter((e) => e.id !== id));
  };

  const removeTest = (index: number) => {
    const updatedTests = tests.filter((_, i) => i !== index);
    setTests(updatedTests);
    // Recalculate totals
    const total = updatedTests.reduce((sum, t) => sum + t.price, 0);
    const discount = updatedTests.reduce((sum, t) => sum + t.discount_amount, 0);
    const clinic = updatedTests.reduce((sum, t) => sum + t.clinic_cut, 0);
    setTotalBill(total.toFixed(2));
    setTotalDiscount(discount.toFixed(2));
    setTotalClinicCut(clinic.toFixed(2));
    setDueBill((total - parseFloat(amountPaid || "0")).toFixed(2));
  };

  const searchPatient = async () => {
    if (!phoneNumber) {
      toast.error("Please enter a phone number");
      return;
    }

    try {
      const { data, error } = await supabase
        .from("patients")
        .select("*")
        .eq("phone_number", phoneNumber)
        .eq("user_id", user?.id)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setPatientName(data.patient_name);
        setGender(data.gender);
        setAge(data.age.toString());
        setAddress(data.address);
        setIsMember(data.is_member || false);
        setSelectedPatientId(data.id);
        toast.success("Patient found!");
      } else {
        toast.error("Patient not found");
        resetPatientFields();
      }
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const resetPatientFields = () => {
    setPatientName("");
    setGender("");
    setAge("");
    setAddress("");
    setIsMember(false);
    setSelectedPatientId(null);
  };

  const generatePatientId = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 12; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  const generateBookingId = () => {
    return `BK${Date.now().toString(36).toUpperCase()}`;
  };

  const addTest = () => {
    if (!subGroup || !testName || !price) {
      toast.error("Please fill required test fields");
      return;
    }

    const newTest = {
      sub_group: subGroup,
      test_name: testName,
      referral_doctor: referralDoctor,
      doctor_payment: parseFloat(doctorPayment) || 0,
      test_date: testDate,
      discount_percent: parseFloat(discountPercent) || 0,
      discount_amount: parseFloat(discountAmount) || 0,
      clinic_cut: parseFloat(clinicCut) || 0,
      price: parseFloat(price) || 0,
    };

    const updatedTests = [...tests, newTest];
    setTests(updatedTests);

    // Calculate totals
    const total = updatedTests.reduce((sum, t) => sum + t.price, 0);
    const discount = updatedTests.reduce((sum, t) => sum + t.discount_amount, 0);
    const clinic = updatedTests.reduce((sum, t) => sum + t.clinic_cut, 0);
    
    setTotalBill(total.toFixed(2));
    setTotalDiscount(discount.toFixed(2));
    setTotalClinicCut(clinic.toFixed(2));
    setDueBill((total - parseFloat(amountPaid || "0")).toFixed(2));

    // Reset test fields
    setSubGroup("");
    setTestName("");
    setReferralDoctor("");
    setDoctorPayment("");
    setDiscountPercent("0");
    setDiscountAmount("0.00");
    setClinicCut("0.00");
    setPrice("0");

    toast.success("Test added!");
  };

  const handleSubmit = async () => {
    if (!patientName || !gender || !age || !phoneNumber || !address) {
      toast.error("Please fill all patient details");
      return;
    }

    if (tests.length === 0) {
      toast.error("Please add at least one test");
      return;
    }

    setIsLoading(true);
    try {
      let patientId = selectedPatientId;

      // Create patient if new
      if (!isExistingPatient || !selectedPatientId) {
        const newPatientId = generatePatientId();
        const { data: patientData, error: patientError } = await supabase
          .from("patients")
          .insert({
            patient_id: newPatientId,
            user_id: user?.id,
            phone_number: phoneNumber,
            patient_name: patientName,
            gender,
            age: parseInt(age),
            address,
            is_member: isMember,
            appointment_id: appointmentId || null,
          })
          .select()
          .single();

        if (patientError) throw patientError;
        patientId = patientData.id;
      }

      // Create booking
      const bookingId = generateBookingId();
      const { error: bookingError } = await supabase
        .from("bookings")
        .insert({
          booking_id: bookingId,
          patient_id: patientId,
          amount_paid: parseFloat(amountPaid) || 0,
          total_discount: parseFloat(totalDiscount) || 0,
          total_bill: parseFloat(totalBill) || 0,
          total_clinic_cut: parseFloat(totalClinicCut) || 0,
          due_bill: parseFloat(dueBill) || 0,
          payment_method: paymentMethod,
          payment_status: paymentStatus,
        });

      if (bookingError) throw bookingError;

      // Create tests
      for (const test of tests) {
        const { error: testError } = await supabase
          .from("tests")
          .insert({
            patient_id: patientId,
            sub_group: test.sub_group,
            test_name: test.test_name,
            referral_doctor: test.referral_doctor,
            doctor_payment: test.doctor_payment,
            test_date: format(test.test_date, "yyyy-MM-dd"),
            discount_percent: test.discount_percent,
            discount_amount: test.discount_amount,
            clinic_cut: test.clinic_cut,
            price: test.price,
          });

        if (testError) throw testError;
      }

      toast.success(`Booking created! ID: ${bookingId}`);
      
      // Reset form
      setPhoneNumber("");
      setPatientName("");
      setGender("");
      setAge("");
      setAddress("");
      setAppointmentId("");
      setTests([]);
      setAmountPaid("0");
      setTotalDiscount("0.00");
      setTotalBill("0.00");
      setTotalClinicCut("0.00");
      setDueBill("0.00");
      setSelectedPatientId(null);
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6">
      <div className="bg-card rounded-xl border border-border/50 shadow-soft overflow-hidden">
        {/* Header with Toggle */}
        <div className="p-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-8">
            <span className="text-sm font-medium text-foreground">Patient Information</span>
            <span className="text-sm font-medium text-muted-foreground">Test Information</span>
            <span className="text-sm font-medium text-muted-foreground">Payment Information</span>
          </div>
          <div className="flex items-center gap-3">
            <span className={cn("text-sm", !isExistingPatient ? "text-foreground font-medium" : "text-muted-foreground")}>
              New Patient
            </span>
            <Switch
              checked={isExistingPatient}
              onCheckedChange={(checked) => {
                setIsExistingPatient(checked);
                resetPatientFields();
                setPhoneNumber("");
              }}
            />
            <span className={cn("text-sm", isExistingPatient ? "text-foreground font-medium" : "text-muted-foreground")}>
              Existing Patient
            </span>
          </div>
        </div>

        {/* Progress Line */}
        <div className="px-6 py-3 border-b border-border">
          <div className="flex items-center">
            <div className="w-3 h-3 rounded-full bg-primary" />
            <div className="flex-1 h-0.5 bg-primary" />
            <div className="w-3 h-3 rounded-full bg-primary" />
            <div className="flex-1 h-0.5 bg-border" />
            <div className="w-3 h-3 rounded-full border-2 border-primary" />
          </div>
        </div>

        <div className="p-6 space-y-8">
          {/* Patient Information */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-foreground">Patient Information</h3>
              <Button variant="link" className="text-sm text-primary p-0 h-auto" onClick={addPatientEntry}>Add</Button>
            </div>

            <div className="grid grid-cols-5 gap-4">
              <div className="space-y-2">
                <Label>Phone Number*</Label>
                <div className="relative">
                  <Input
                    placeholder={isExistingPatient ? "Search by phone number..." : "+91 XXXXX XXXXX"}
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="bg-background pr-10"
                  />
                  {isExistingPatient && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
                      onClick={searchPatient}
                    >
                      <Search className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Patient Name*</Label>
                <Input
                  placeholder="Enter name"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  className={cn("bg-background", isExistingPatient && selectedPatientId && "bg-muted/50")}
                  readOnly={isExistingPatient && !!selectedPatientId}
                />
              </div>

              <div className="space-y-2">
                <Label>Gender*</Label>
                <Select value={gender} onValueChange={setGender} disabled={isExistingPatient && !!selectedPatientId}>
                  <SelectTrigger className={cn("bg-background", isExistingPatient && selectedPatientId && "bg-muted/50")}>
                    <SelectValue placeholder="Select Gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Age*</Label>
                <Input
                  placeholder="Age"
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className={cn("bg-background", isExistingPatient && selectedPatientId && "bg-muted/50")}
                  readOnly={isExistingPatient && !!selectedPatientId}
                />
              </div>

              <div className="space-y-2">
                <Label>Address*</Label>
                <Input
                  placeholder="Address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className={cn("bg-background", isExistingPatient && selectedPatientId && "bg-muted/50")}
                  readOnly={isExistingPatient && !!selectedPatientId}
                />
              </div>
            </div>

            <div className="max-w-xs">
              <Label>Appointment ID</Label>
              <Input
                placeholder="Search by Appointment ID"
                value={appointmentId}
                onChange={(e) => setAppointmentId(e.target.value)}
                className="bg-background mt-2"
              />
            </div>

            {patientEntries.length > 0 && (
              <div className="mt-4 border border-border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead>Phone</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Gender</TableHead>
                      <TableHead>Age</TableHead>
                      <TableHead>Address</TableHead>
                      <TableHead>Appt ID</TableHead>
                      <TableHead className="w-12"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {patientEntries.map((entry) => (
                      <TableRow key={entry.id}>
                        <TableCell>{entry.phoneNumber}</TableCell>
                        <TableCell>{entry.patientName}</TableCell>
                        <TableCell className="capitalize">{entry.gender}</TableCell>
                        <TableCell>{entry.age}</TableCell>
                        <TableCell>{entry.address}</TableCell>
                        <TableCell>{entry.appointmentId || "N/A"}</TableCell>
                        <TableCell>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => removePatientEntry(entry.id)}>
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

          {/* Test Information */}
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <h3 className="text-sm font-semibold text-foreground">Test Information</h3>
              <span 
                className="text-sm text-primary cursor-pointer hover:underline"
                onClick={addTest}
              >
                Add
              </span>
              <div className="flex items-center gap-3 ml-4">
                <span className={cn("text-sm", !isMember ? "text-foreground font-medium" : "text-muted-foreground")}>
                  Non-Member
                </span>
                <Switch checked={isMember} onCheckedChange={setIsMember} />
                <span className={cn("text-sm", isMember ? "text-foreground font-medium" : "text-muted-foreground")}>
                  Member
                </span>
              </div>
            </div>

            <div className="grid grid-cols-5 gap-4">
              <div className="space-y-2">
                <Label>Sub Group*</Label>
                <Select value={subGroup} onValueChange={setSubGroup}>
                  <SelectTrigger className="bg-background">
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="blood">Blood Test</SelectItem>
                    <SelectItem value="urine">Urine Test</SelectItem>
                    <SelectItem value="xray">X-Ray</SelectItem>
                    <SelectItem value="scan">Scan</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Test Name*</Label>
                <Input
                  placeholder="Enter test name"
                  value={testName}
                  onChange={(e) => setTestName(e.target.value)}
                  className="bg-muted/50"
                />
              </div>

              <div className="space-y-2">
                <Label>Referral Doctor</Label>
                <Input
                  placeholder=""
                  value={referralDoctor}
                  onChange={(e) => setReferralDoctor(e.target.value)}
                  className="bg-muted/50"
                />
              </div>

              <div className="space-y-2">
                <Label>Doctor Payment</Label>
                <Input
                  placeholder=""
                  value={doctorPayment}
                  onChange={(e) => setDoctorPayment(e.target.value)}
                  className="bg-muted/50"
                />
              </div>

              <div className="space-y-2">
                <Label>Test Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start text-left font-normal">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {format(testDate, "yyyy-MM-dd")}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={testDate}
                      onSelect={(date) => date && setTestDate(date)}
                      initialFocus
                      className="p-3 pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <div className="grid grid-cols-5 gap-4">
              <div className="space-y-2">
                <Label>Discount(%)*</Label>
                <Input
                  value={discountPercent}
                  onChange={(e) => {
                    setDiscountPercent(e.target.value);
                    const percent = parseFloat(e.target.value) || 0;
                    const priceVal = parseFloat(price) || 0;
                    setDiscountAmount(((priceVal * percent) / 100).toFixed(2));
                  }}
                  className="bg-muted/50"
                />
              </div>

              <div className="space-y-2">
                <Label>Discount Amount</Label>
                <Input
                  value={discountAmount}
                  readOnly
                  className="bg-muted/50"
                />
              </div>

              <div className="space-y-2">
                <Label>Clinic cut</Label>
                <Input
                  value={clinicCut}
                  onChange={(e) => setClinicCut(e.target.value)}
                  className="bg-muted/50"
                />
              </div>

              <div className="space-y-2">
                <Label>Price*</Label>
                <Input
                  value={price}
                  onChange={(e) => {
                    setPrice(e.target.value);
                    const priceVal = parseFloat(e.target.value) || 0;
                    const percent = parseFloat(discountPercent) || 0;
                    setDiscountAmount(((priceVal * percent) / 100).toFixed(2));
                  }}
                  className="bg-background"
                />
              </div>
            </div>

            {tests.length > 0 && (
              <div className="mt-4 border border-border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead>Sub Group</TableHead>
                      <TableHead>Test Name</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Discount</TableHead>
                      <TableHead>Clinic Cut</TableHead>
                      <TableHead>Doctor</TableHead>
                      <TableHead className="w-12"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tests.map((test, index) => (
                      <TableRow key={index}>
                        <TableCell className="capitalize">{test.sub_group}</TableCell>
                        <TableCell>{test.test_name}</TableCell>
                        <TableCell>₹{test.price}</TableCell>
                        <TableCell>₹{test.discount_amount}</TableCell>
                        <TableCell>₹{test.clinic_cut}</TableCell>
                        <TableCell>{test.referral_doctor || "N/A"}</TableCell>
                        <TableCell>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => removeTest(index)}>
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

          {/* Payment Information */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-foreground">Payment Information</h3>
              <Button variant="link" className="text-sm text-primary p-0 h-auto" onClick={addPaymentEntry}>Add</Button>
            </div>

            <div className="grid grid-cols-5 gap-4">
              <div className="space-y-2">
                <Label>Amount Paid*</Label>
                <Input
                  value={amountPaid}
                  onChange={(e) => {
                    setAmountPaid(e.target.value);
                    const paid = parseFloat(e.target.value) || 0;
                    const total = parseFloat(totalBill) || 0;
                    setDueBill((total - paid).toFixed(2));
                  }}
                  className="bg-background"
                />
              </div>

              <div className="space-y-2">
                <Label>Total Discount*</Label>
                <Input value={totalDiscount} readOnly className="bg-muted/50" />
              </div>

              <div className="space-y-2">
                <Label>Total Bill*</Label>
                <Input value={totalBill} readOnly className="bg-muted/50" />
              </div>

              <div className="space-y-2">
                <Label>Total Clinic cut*</Label>
                <Input value={totalClinicCut} readOnly className="bg-muted/50" />
              </div>

              <div className="space-y-2">
                <Label>Due Bill</Label>
                <Input value={dueBill} readOnly className="bg-muted/50" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 max-w-md">
              <div className="space-y-2">
                <Label>Payment Method*</Label>
                <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                  <SelectTrigger className="bg-background">
                    <SelectValue placeholder="Cash" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="card">Card</SelectItem>
                    <SelectItem value="upi">UPI</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Payment Status*</Label>
                <Select value={paymentStatus} onValueChange={setPaymentStatus}>
                  <SelectTrigger className="bg-background">
                    <SelectValue placeholder="Pending" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="partial">Partial</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {paymentEntries.length > 0 && (
              <div className="mt-4 border border-border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead>Amount Paid</TableHead>
                      <TableHead>Total Bill</TableHead>
                      <TableHead>Total Discount</TableHead>
                      <TableHead>Clinic Cut</TableHead>
                      <TableHead>Due Bill</TableHead>
                      <TableHead>Method</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="w-12"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paymentEntries.map((entry) => (
                      <TableRow key={entry.id}>
                        <TableCell>₹{entry.amountPaid}</TableCell>
                        <TableCell>₹{entry.totalBill}</TableCell>
                        <TableCell>₹{entry.totalDiscount}</TableCell>
                        <TableCell>₹{entry.totalClinicCut}</TableCell>
                        <TableCell>₹{entry.dueBill}</TableCell>
                        <TableCell className="capitalize">{entry.paymentMethod}</TableCell>
                        <TableCell className="capitalize">{entry.paymentStatus}</TableCell>
                        <TableCell>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => removePaymentEntry(entry.id)}>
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

        {/* Submit Button */}
        <div className="px-6 pb-6 flex justify-end">
          <Button onClick={handleSubmit} disabled={isLoading} className="bg-primary hover:bg-primary/90">
            {isLoading ? "Submitting..." : "Submit"}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default TestsCreate;